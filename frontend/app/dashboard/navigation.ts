import {
  Activity,
  BookOpen,
  Boxes,
  CircleGauge,
  KeyRound,
  PanelsTopLeft,
  Route,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const dashboardNavigation: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: CircleGauge },
  { label: "Projects", href: "/dashboard/projects", icon: PanelsTopLeft },
  { label: "Guardrails", href: "/dashboard/guardrails", icon: ShieldCheck },
  { label: "Providers", href: "/dashboard/providers", icon: Boxes },
  { label: "Routing rules", href: "/dashboard/routing", icon: Route },
  { label: "API keys", href: "/dashboard/api-keys", icon: KeyRound },
  { label: "Usage logs", href: "/dashboard/usage", icon: Activity },
];

export const dashboardUtilityNavigation: DashboardNavItem[] = [
  { label: "Documentation", href: "/docs", icon: BookOpen },
  { label: "Settings", href: "/dashboard/settings", icon: Settings2 },
];

export const dashboardWorkspace = {
  name: "Acme workspace",
  plan: "Enterprise plan",
};

export const dashboardActivity = [
  { label: "Requests protected", value: "1.28M", change: "+18.4%", tone: "positive" },
  { label: "Threats blocked", value: "24.8K", change: "+8.2%", tone: "positive" },
  { label: "Policy coverage", value: "98.4%", change: "+2.1%", tone: "positive" },
  { label: "Avg. latency", value: "142ms", change: "-12ms", tone: "neutral" },
] as const;
