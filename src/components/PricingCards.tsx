"use client";

import { useSession } from "next-auth/react";
import { Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying out the service",
    features: [
      { text: "5 uploads per month", included: true },
      { text: "10 MB max file size", included: true },
      { text: "Standard processing speed", included: true },
      { text: "Priority processing", included: false },
      { text: "API access", included: false },
    ],
    cta: "Current Plan",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19.99",
    period: "/month",
    description: "For professionals and regular users",
    features: [
      { text: "100 uploads per month", included: true },
      { text: "50 MB max file size", included: true },
      { text: "Priority processing", included: true },
      { text: "Email support", included: true },
      { text: "API access", included: false },
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "$49.99",
    period: "/month",
    description: "For teams and heavy users",
    features: [
      { text: "Unlimited uploads", included: true },
      { text: "200 MB max file size", included: true },
      { text: "Priority processing", included: true },
      { text: "Priority email support", included: true },
      { text: "API access", included: true },
    ],
    cta: "Upgrade to Enterprise",
    popular: false,
  },
];

export default function PricingCards() {
  const { data: session } = useSession();
  const router = useRouter();
  const currentPlan = (session?.user as any)?.plan || "free";

  const handleUpgrade = async (planId: string) => {
    if (!session) {
      router.push("/register");
      return;
    }

    if (planId === "free" || planId === currentPlan) return;

    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to start checkout");
        return;
      }

      // Redirect to Stripe Checkout
      window.location.href = data.url;
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
      {plans.map((plan) => {
        const isCurrent = currentPlan === plan.id;

        return (
          <div
            key={plan.id}
            className={`relative bg-white dark:bg-gray-900 rounded-2xl border-2 p-8 ${
              plan.popular
                ? "border-indigo-500 shadow-lg shadow-indigo-100 dark:shadow-indigo-950"
                : "border-gray-200 dark:border-gray-800"
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <span className="bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
                  Most Popular
                </span>
              </div>
            )}

            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {plan.name}
            </h3>
            <p className="text-sm text-gray-500 mt-1">{plan.description}</p>

            <div className="mt-6 mb-8">
              <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                {plan.price}
              </span>
              <span className="text-gray-500 ml-1">{plan.period}</span>
            </div>

            <ul className="space-y-3 mb-8">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  {feature.included ? (
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <X className="h-4 w-4 text-gray-300 flex-shrink-0" />
                  )}
                  <span
                    className={
                      feature.included
                        ? "text-gray-700 dark:text-gray-300"
                        : "text-gray-400"
                    }
                  >
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleUpgrade(plan.id)}
              disabled={isCurrent}
              className={`w-full py-2.5 rounded-lg font-medium transition ${
                isCurrent
                  ? "bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed"
                  : plan.popular
                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                    : "bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100"
              }`}
            >
              {isCurrent ? "Current Plan" : plan.cta}
            </button>
          </div>
        );
      })}
    </div>
  );
}
