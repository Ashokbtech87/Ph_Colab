export type Plan = "free" | "pro" | "enterprise";

export interface PlanConfig {
  name: string;
  maxUploadsPerMonth: number;
  maxFileSizeMB: number;
  priority: boolean;
  price: number; // monthly in cents
  stripePriceId: string;
}

export const PLANS: Record<Plan, PlanConfig> = {
  free: {
    name: "Free",
    maxUploadsPerMonth: 5,
    maxFileSizeMB: 10,
    priority: false,
    price: 0,
    stripePriceId: "",
  },
  pro: {
    name: "Pro",
    maxUploadsPerMonth: 100,
    maxFileSizeMB: 50,
    priority: true,
    price: 1999, // $19.99
    stripePriceId: process.env.STRIPE_PRO_PRICE_ID || "",
  },
  enterprise: {
    name: "Enterprise",
    maxUploadsPerMonth: -1, // unlimited
    maxFileSizeMB: 200,
    priority: true,
    price: 4999, // $49.99
    stripePriceId: process.env.STRIPE_ENTERPRISE_PRICE_ID || "",
  },
};

export function canUpload(plan: Plan, uploadsThisMonth: number): boolean {
  const config = PLANS[plan];
  if (config.maxUploadsPerMonth === -1) return true;
  return uploadsThisMonth < config.maxUploadsPerMonth;
}

export function getMaxFileSizeMB(plan: Plan): number {
  return PLANS[plan].maxFileSizeMB;
}
