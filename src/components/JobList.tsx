"use client";

import {
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
  FileImage,
  RefreshCw,
} from "lucide-react";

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

interface JobListProps {
  jobs: Job[];
  loading: boolean;
  onRefresh: () => void;
}

const statusConfig = {
  uploading: {
    icon: Loader2,
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950",
    label: "Uploading",
    animate: true,
  },
  processing: {
    icon: Loader2,
    color: "text-yellow-500",
    bg: "bg-yellow-50 dark:bg-yellow-950",
    label: "Processing",
    animate: true,
  },
  completed: {
    icon: CheckCircle2,
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-950",
    label: "Completed",
    animate: false,
  },
  failed: {
    icon: XCircle,
    color: "text-red-500",
    bg: "bg-red-50 dark:bg-red-950",
    label: "Failed",
    animate: false,
  },
} as const;

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString();
}

export default function JobList({ jobs, loading, onRefresh }: JobListProps) {
  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      const res = await fetch(`/api/download/${fileId}`);
      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert("Failed to download file");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Your Jobs
        </h2>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="text-gray-500 hover:text-indigo-600 transition p-1"
          title="Refresh"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {loading && jobs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          Loading jobs...
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FileImage className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>No jobs yet. Upload an image to get started!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const status =
              statusConfig[job.status as keyof typeof statusConfig] ||
              statusConfig.processing;
            const StatusIcon = status.icon;

            return (
              <div
                key={job.id}
                className={`rounded-lg border border-gray-100 dark:border-gray-800 p-4 ${status.bg}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <StatusIcon
                      className={`h-5 w-5 ${status.color} ${
                        status.animate ? "animate-spin" : ""
                      }`}
                    />
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {job.inputFileName}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full ${status.color} ${status.bg}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="text-xs text-gray-500 mb-2">
                  <Clock className="h-3 w-3 inline mr-1" />
                  {formatDate(job.createdAt)}
                </div>

                {job.errorMessage && (
                  <p className="text-sm text-red-600 mt-1">
                    {job.errorMessage}
                  </p>
                )}

                {job.status === "completed" &&
                  job.outputFiles.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                        Output Files ({job.outputFiles.length})
                      </p>
                      {job.outputFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-700"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileImage className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                              {file.fileName}
                            </span>
                            <span className="text-xs text-gray-400 flex-shrink-0">
                              {formatFileSize(file.fileSize)}
                            </span>
                          </div>
                          <button
                            onClick={() =>
                              handleDownload(file.id, file.fileName)
                            }
                            className="flex items-center gap-1 text-indigo-600 hover:text-indigo-700 text-sm font-medium flex-shrink-0 ml-2"
                          >
                            <Download className="h-4 w-4" />
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                {job.status === "processing" && (
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
                    Your image is being processed by AI. This may take a few
                    minutes. Refresh to check status.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
