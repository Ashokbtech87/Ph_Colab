"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import UploadForm from "@/components/UploadForm";
import JobList from "@/components/JobList";
import { PLANS } from "@/lib/plans";
import type { Plan } from "@/lib/plans";

interface OutputFile {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string | null;
}

interface Job {
  id: string;
  status: string;
  inputFileName: string;
  outputFiles: OutputFile[];
  errorMessage: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      if (res.ok) {
        setJobs(data.jobs);
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetchJobs();
    }
  }, [status, router, fetchJobs]);

  // Auto-refresh jobs that are still processing
  useEffect(() => {
    const hasProcessing = jobs.some(
      (j) => j.status === "processing" || j.status === "uploading"
    );
    if (!hasProcessing) return;

    const interval = setInterval(fetchJobs, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, [jobs, fetchJobs]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) return null;

  const userPlan = ((session.user as any)?.plan || "free") as Plan;
  const planConfig = PLANS[userPlan];

  const uploadsThisMonth = jobs.filter((j) => {
    const jobDate = new Date(j.createdAt);
    const now = new Date();
    return (
      jobDate.getMonth() === now.getMonth() &&
      jobDate.getFullYear() === now.getFullYear()
    );
  }).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Plan Usage Banner */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-500">Current Plan:</span>
            <span className="ml-2 font-semibold text-indigo-600 uppercase">
              {planConfig.name}
            </span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {planConfig.maxUploadsPerMonth === -1
              ? `${uploadsThisMonth} uploads this month (unlimited)`
              : `${uploadsThisMonth} / ${planConfig.maxUploadsPerMonth} uploads this month`}
          </div>
        </div>
        {planConfig.maxUploadsPerMonth !== -1 && (
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{
                width: `${Math.min(
                  (uploadsThisMonth / planConfig.maxUploadsPerMonth) * 100,
                  100
                )}%`,
              }}
            />
          </div>
        )}
      </div>

      <div className="grid gap-6">
        <UploadForm onUploadComplete={fetchJobs} />
        <JobList jobs={jobs} loading={loading} onRefresh={fetchJobs} />
      </div>
    </div>
  );
}
