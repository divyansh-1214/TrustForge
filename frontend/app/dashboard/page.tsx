import { ArrowUpRight, CheckCircle2, ChevronRight, Clock3, ShieldAlert, Sparkles } from "lucide-react";
import Link from "next/link";
import { dashboardActivity } from "./navigation";

const recentEvents = [
  { title: "PII detection policy updated", detail: "Production guardrails", time: "12 min ago", icon: ShieldAlert, tone: "amber" },
  { title: "API key created", detail: "Acme production", time: "36 min ago", icon: Sparkles, tone: "green" },
  { title: "Routing rule deployed", detail: "GPT-4o fallback policy", time: "1 hr ago", icon: CheckCircle2, tone: "blue" },
  { title: "Usage report generated", detail: "February 2025", time: "3 hrs ago", icon: Clock3, tone: "slate" },
] as const;

export default function DashboardPage() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-page-heading">
        <div>
          <p className="dashboard-eyebrow">Monday, February 24, 2025</p>
          <h1>Good morning, Jordan.</h1>
          <p className="dashboard-subtitle">Here&apos;s what&apos;s happening across your AI workspace.</p>
        </div>
        <Link className="dashboard-primary-button" href="/dashboard/guardrails">
          <span>Review guardrails</span>
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>

      <section className="dashboard-metrics" aria-label="Workspace metrics">
        {dashboardActivity.map(({ label, value, change, tone }) => (
          <article className="dashboard-metric-card" key={label}>
            <div className="metric-card-topline"><span>{label}</span><ArrowUpRight aria-hidden="true" /></div>
            <strong>{value}</strong>
            <p className={tone === "positive" ? "metric-positive" : "metric-neutral"}>{change} <span>vs last month</span></p>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-panel traffic-panel">
          <div className="dashboard-panel-heading">
            <div><p className="panel-kicker">Protection overview</p><h2>Request activity</h2></div>
            <button className="dashboard-select" type="button">Last 30 days <ChevronRight aria-hidden="true" /></button>
          </div>
          <div className="dashboard-chart-summary"><strong>482,904</strong><span className="metric-positive">+14.6%</span><small>protected requests</small></div>
          <div className="dashboard-line-chart" aria-label="Protected requests trend for the last 30 days" role="img">
            <div className="chart-lines"><span /><span /><span /><span /></div>
            <svg viewBox="0 0 760 180" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="dashboardChartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a9ebbb" stopOpacity=".5" /><stop offset="1" stopColor="#a9ebbb" stopOpacity="0" /></linearGradient></defs>
              <path d="M0 144C28 135 47 139 71 130s38-8 61-18 37 14 60 2 39-20 63-13 33 22 58 10 33-13 56-6 38-28 61-25 39 25 62 13 38-18 61-13 36 14 59 3 37-26 61-21 42 19 62 9 40-31 76-38v147H0Z" fill="url(#dashboardChartFill)" />
              <path d="M0 144C28 135 47 139 71 130s38-8 61-18 37 14 60 2 39-20 63-13 33 22 58 10 33-13 56-6 38-28 61-25 39 25 62 13 38-18 61-13 36 14 59 3 37-26 61-21 42 19 62 9 40-31 76-38" fill="none" stroke="#2b7655" strokeLinecap="round" strokeWidth="3" />
              <circle cx="760" cy="63" fill="#2b7655" r="5" />
            </svg>
          </div>
          <div className="dashboard-chart-axis"><span>Jan 26</span><span>Feb 02</span><span>Feb 09</span><span>Feb 16</span><span>Today</span></div>
        </article>

        <article className="dashboard-panel health-panel">
          <div className="dashboard-panel-heading"><div><p className="panel-kicker">System health</p><h2>Guardrail coverage</h2></div><span className="health-indicator"><span /> Healthy</span></div>
          <div className="coverage-ring"><div><strong>98.4%</strong><span>protected</span></div></div>
          <div className="coverage-legend"><span><i className="legend-green" /> Active policies <strong>12</strong></span><span><i className="legend-gray" /> Draft policies <strong>3</strong></span><span><i className="legend-light" /> Without policy <strong>1</strong></span></div>
          <Link className="panel-link" href="/dashboard/guardrails">Manage guardrails <ArrowUpRight aria-hidden="true" /></Link>
        </article>
      </section>

      <section className="dashboard-panel events-panel">
        <div className="dashboard-panel-heading"><div><p className="panel-kicker">Activity</p><h2>Recent events</h2></div><Link className="panel-link" href="/dashboard/usage">View all activity <ArrowUpRight aria-hidden="true" /></Link></div>
        <div className="events-list">
          {recentEvents.map(({ title, detail, time, icon: Icon, tone }) => (
            <div className="event-row" key={title}>
              <span className={`event-icon ${tone}`}><Icon aria-hidden="true" /></span>
              <span className="event-copy"><strong>{title}</strong><small>{detail}</small></span>
              <time>{time}</time>
              <ChevronRight className="event-chevron" aria-hidden="true" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
