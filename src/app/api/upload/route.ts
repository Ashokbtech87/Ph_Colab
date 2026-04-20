import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { uploadFileToDrive, getInputFolder } from "@/lib/gdrive";
import { canUpload, getMaxFileSizeMB, Plan } from "@/lib/plans";
import archiver from "archiver";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userPlan = ((session.user as any).plan || "free") as Plan;

    // Check upload limits
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const uploadsThisMonth = await prisma.job.count({
      where: {
        userId,
        createdAt: { gte: startOfMonth },
      },
    });

    if (!canUpload(userPlan, uploadsThisMonth)) {
      return NextResponse.json(
        {
          error: "Upload limit reached for your plan. Please upgrade.",
        },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("image") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "image/tiff",
      "image/bmp",
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Upload PNG, JPEG, WEBP, TIFF, or BMP." },
        { status: 400 }
      );
    }

    // Check file size
    const maxSize = getMaxFileSizeMB(userPlan) * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          error: `File too large. Max ${getMaxFileSizeMB(userPlan)}MB for ${userPlan} plan.`,
        },
        { status: 400 }
      );
    }

    // Create job record
    const job = await prisma.job.create({
      data: {
        userId,
        inputFileName: file.name,
        status: "uploading",
      },
    });

    // Create ZIP from the uploaded image
    const imageBuffer = Buffer.from(await file.arrayBuffer());
    const zipBuffer = await createZipFromImage(imageBuffer, file.name, job.id);

    // Upload ZIP to Google Drive input folder
    const inputFolderId = await getInputFolder();
    const zipFileName = `${job.id}.zip`;
    const { fileId: driveFileId } = await uploadFileToDrive(
      zipBuffer,
      zipFileName,
      "application/zip",
      inputFolderId
    );

    // Update job with Drive file ID and set to processing
    await prisma.job.update({
      where: { id: job.id },
      data: {
        inputDriveFileId: driveFileId,
        status: "processing",
      },
    });

    return NextResponse.json({
      jobId: job.id,
      status: "processing",
      message: "Image uploaded and sent for processing",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}

async function createZipFromImage(
  imageBuffer: Buffer,
  fileName: string,
  jobId: string
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const archive = archiver("zip", { zlib: { level: 9 } });

    archive.on("data", (chunk) => chunks.push(chunk));
    archive.on("end", () => resolve(Buffer.concat(chunks)));
    archive.on("error", reject);

    // Add the image to the ZIP
    archive.append(imageBuffer, { name: fileName });

    // Add a metadata JSON file
    archive.append(
      JSON.stringify({
        jobId,
        originalFileName: fileName,
        timestamp: new Date().toISOString(),
      }),
      { name: "metadata.json" }
    );

    archive.finalize();
  });
}
