import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { downloadFileFromDrive } from "@/lib/gdrive";

export async function GET(
  req: Request,
  { params }: { params: { fileId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { fileId } = params;

    // Find the output file and verify ownership
    const outputFile = await prisma.outputFile.findUnique({
      where: { id: fileId },
      include: {
        job: {
          select: { userId: true },
        },
      },
    });

    if (!outputFile) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    if (outputFile.job.userId !== userId) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // Download from Drive
    const buffer = await downloadFileFromDrive(outputFile.driveFileId);

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": outputFile.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${outputFile.fileName}"`,
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Failed to download file" },
      { status: 500 }
    );
  }
}
