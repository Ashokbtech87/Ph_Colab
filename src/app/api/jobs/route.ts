import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { checkJobOutput } from "@/lib/gdrive";

// GET /api/jobs - List all jobs for the current user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const jobs = await prisma.job.findMany({
      where: { userId },
      include: {
        outputFiles: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // For jobs still processing, check if output is ready
    for (const job of jobs) {
      if (job.status === "processing") {
        const outputFiles = await checkJobOutput(job.id);
        if (outputFiles && outputFiles.length > 0) {
          // Output is ready, update the job
          await prisma.job.update({
            where: { id: job.id },
            data: { status: "completed" },
          });
          job.status = "completed";

          // Save output file records
          for (const file of outputFiles) {
            await prisma.outputFile.upsert({
              where: { id: `${job.id}-${file.name}` },
              create: {
                id: `${job.id}-${file.name}`,
                jobId: job.id,
                fileName: file.name || "unknown",
                fileSize: parseInt(file.size || "0"),
                driveFileId: file.id!,
                mimeType: file.mimeType || null,
              },
              update: {},
            });
          }

          // Re-fetch output files
          job.outputFiles = await prisma.outputFile.findMany({
            where: { jobId: job.id },
          });
        }
      }
    }

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("Jobs fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}
