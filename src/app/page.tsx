import Link from "next/link";
import { ArrowRight, Upload, Zap, Download, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
            Process Images with
            <br />
            <span className="text-yellow-300">AI-Powered Automation</span>
          </h1>
          <p className="mt-6 text-xl text-indigo-100 max-w-2xl mx-auto">
            Upload your images, and our cloud-based AI pipeline processes them
            automatically. Download your results in minutes.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link
              href="/register"
              className="bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center gap-2"
            >
              Start Free <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/pricing"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-16">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-indigo-100 dark:bg-indigo-900 rounded-2xl flex items-center justify-center mb-6">
                <Upload className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                1. Upload Image
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Drag and drop or select your image file. We support PNG, JPEG,
                WEBP, TIFF, and BMP formats.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-purple-100 dark:bg-purple-900 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                2. AI Processing
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Your image is automatically sent to our cloud GPU pipeline
                for AI-powered processing. No manual steps needed.
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-pink-100 dark:bg-pink-900 rounded-2xl flex items-center justify-center mb-6">
                <Download className="h-8 w-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                3. Download Results
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                When processing is complete, download your enhanced images
                directly from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                Enterprise-Grade Security
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-6 w-6 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Encrypted file transfer
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      All files are encrypted in transit and at rest
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="h-6 w-6 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Auto-delete after processing
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Your images are automatically removed after download
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="h-6 w-6 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Secure authentication
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      OAuth 2.0 and encrypted credential storage
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Ready to get started?</h3>
              <p className="text-indigo-100 mb-6">
                Join thousands of users processing images with our AI pipeline.
                Free tier available.
              </p>
              <Link
                href="/register"
                className="inline-block bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
