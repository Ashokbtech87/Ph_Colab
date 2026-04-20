import { google, drive_v3 } from "googleapis";
import { Readable } from "stream";

const SCOPES = ["https://www.googleapis.com/auth/drive.file"];

function getAuth() {
  const credentials = JSON.parse(
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY || "{}"
  );
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: SCOPES,
  });
  return auth;
}

function getDrive(): drive_v3.Drive {
  return google.drive({ version: "v3", auth: getAuth() });
}

// Get or create a folder by name under a parent
async function getOrCreateFolder(
  drive: drive_v3.Drive,
  name: string,
  parentId?: string
): Promise<string> {
  const query = parentId
    ? `name='${name}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`
    : `name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;

  const res = await drive.files.list({
    q: query,
    fields: "files(id, name)",
    spaces: "drive",
  });

  if (res.data.files && res.data.files.length > 0) {
    return res.data.files[0].id!;
  }

  const folder = await drive.files.create({
    requestBody: {
      name,
      mimeType: "application/vnd.google-apps.folder",
      ...(parentId ? { parents: [parentId] } : {}),
    },
    fields: "id",
  });

  // Share folder with the shared Drive email so Colab can access it
  const sharedEmail = process.env.GOOGLE_DRIVE_SHARED_EMAIL;
  if (sharedEmail) {
    await drive.permissions.create({
      fileId: folder.data.id!,
      requestBody: {
        role: "writer",
        type: "user",
        emailAddress: sharedEmail,
      },
    });
  }

  return folder.data.id!;
}

export async function getRootFolder(): Promise<string> {
  const drive = getDrive();
  return getOrCreateFolder(drive, "ImageProcessorSaaS");
}

export async function getInputFolder(): Promise<string> {
  const drive = getDrive();
  const rootId = await getRootFolder();
  return getOrCreateFolder(drive, "input", rootId);
}

export async function getOutputFolder(): Promise<string> {
  const drive = getDrive();
  const rootId = await getRootFolder();
  return getOrCreateFolder(drive, "output", rootId);
}

export async function uploadFileToDrive(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  folderId: string
): Promise<{ fileId: string; webViewLink: string }> {
  const drive = getDrive();

  const readable = new Readable();
  readable.push(buffer);
  readable.push(null);

  const res = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: [folderId],
    },
    media: {
      mimeType,
      body: readable,
    },
    fields: "id, webViewLink",
  });

  return {
    fileId: res.data.id!,
    webViewLink: res.data.webViewLink || "",
  };
}

export async function downloadFileFromDrive(fileId: string): Promise<Buffer> {
  const drive = getDrive();
  const res = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "arraybuffer" }
  );
  return Buffer.from(res.data as ArrayBuffer);
}

export async function listFilesInFolder(
  folderId: string
): Promise<drive_v3.Schema$File[]> {
  const drive = getDrive();
  const res = await drive.files.list({
    q: `'${folderId}' in parents and trashed=false`,
    fields: "files(id, name, size, mimeType, createdTime)",
    orderBy: "createdTime desc",
  });
  return res.data.files || [];
}

// Check output folder for a completed job (looks for folder named with jobId)
export async function checkJobOutput(
  jobId: string
): Promise<drive_v3.Schema$File[] | null> {
  const drive = getDrive();
  const outputFolderId = await getOutputFolder();

  // Look for a subfolder named with the jobId
  const res = await drive.files.list({
    q: `name='${jobId}' and mimeType='application/vnd.google-apps.folder' and '${outputFolderId}' in parents and trashed=false`,
    fields: "files(id, name)",
  });

  if (!res.data.files || res.data.files.length === 0) {
    return null; // Not done yet
  }

  const jobOutputFolderId = res.data.files[0].id!;

  // List all files in the job's output folder
  const files = await drive.files.list({
    q: `'${jobOutputFolderId}' in parents and trashed=false`,
    fields: "files(id, name, size, mimeType, createdTime)",
  });

  return files.data.files || [];
}

export async function getFileMetadata(fileId: string) {
  const drive = getDrive();
  const res = await drive.files.get({
    fileId,
    fields: "id, name, size, mimeType, webViewLink, createdTime",
  });
  return res.data;
}
