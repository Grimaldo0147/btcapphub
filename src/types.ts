export type AppItem = {
  name: string;
  slug: string;
  logo: string;
  logoImage?: string;
  category: string;
  description: string;
  fullDescription: string;
  website: string;
  xUrl: string;
  featured: boolean;
  verified?: boolean;
  auditStatus: "Audited" | "Not Audited" | "Unknown";
  riskLevel: "Low" | "Medium" | "High" | "Unknown";
  createdAt: number;
};