'use client'

import { Bell, ChevronDown, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ThemeToggle from "../../components/theme-toggle";
import {
  dashboardNavigation,
  dashboardUtilityNavigation,
  dashboardWorkspace,
} from "./navigation";

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      <nav className="dashboard-nav" aria-label="Workspace navigation">
        <p className="dashboard-nav-label">Workspace</p>
        {dashboardNavigation.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
          return (
            <Link
              className={`dashboard-nav-link${isActive ? " active" : ""}`}
              href={href}
              key={href}
              onClick={onNavigate}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <nav className="dashboard-nav dashboard-nav-utility" aria-label="Utility navigation">
        {dashboardUtilityNavigation.map(({ label, href, icon: Icon }) => (
          <Link className="dashboard-nav-link" href={href} key={href} onClick={onNavigate}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    const storedUser = window.sessionStorage.getItem("trustforge-user");
    if (!storedUser) {
      router.replace("/");
      return;
    }

    try {
      JSON.parse(storedUser);
      setHasSession(true);
    } catch {
      window.sessionStorage.removeItem("trustforge-user");
      router.replace("/");
    }
  }, [router]);

  function handleSignOut() {
    window.sessionStorage.removeItem("trustforge-user");
    router.replace("/");
  }

  let userName = "Jordan Davis";
  if (typeof window !== "undefined") {
    const storedUser = window.sessionStorage.getItem("trustforge-user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser) as { name?: string };
        if (user.name) userName = user.name;
      } catch {
        userName = "Jordan Davis";
      }
    }
  }

  if (hasSession !== true) return null;

  return (
    <div className="dashboard-shell">
      <aside className={`dashboard-sidebar${isMobileNavOpen ? " is-open" : ""}`}>
        <div className="dashboard-brand-row">
          <Link className="dashboard-brand" href="/dashboard" aria-label="TrustForge dashboard">
            <span className="dashboard-brand-mark"><ShieldCheck aria-hidden="true" /></span>
            <span>trustforge</span>
          </Link>
          <button
            className="dashboard-close-button"
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsMobileNavOpen(false)}
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="workspace-switcher">
          <span className="workspace-avatar">A</span>
          <span className="workspace-copy">
            <strong>{dashboardWorkspace.name}</strong>
            <small>{dashboardWorkspace.plan}</small>
          </span>
          <ChevronDown aria-hidden="true" />
        </div>

        <NavigationLinks onNavigate={() => setIsMobileNavOpen(false)} />

        <div className="dashboard-sidebar-footer">
          <div className="dashboard-status"><span /> All systems operational</div>
          <button className="dashboard-logout" type="button" onClick={handleSignOut}>
            <LogOut aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {isMobileNavOpen && (
        <button
          className="dashboard-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="dashboard-menu-button"
            type="button"
            aria-label="Open navigation"
            onClick={() => setIsMobileNavOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
          <div className="dashboard-breadcrumb"><span>Workspace</span><span>/</span><strong>Overview</strong></div>
          <div className="dashboard-topbar-actions">
            <ThemeToggle />
            <button className="dashboard-icon-button" type="button" aria-label="Notifications">
              <Bell aria-hidden="true" />
              <span className="notification-dot" />
            </button>
            <div className="dashboard-user"><span className="dashboard-user-avatar">{userName.slice(0, 2).toUpperCase()}</span><span>{userName}</span><ChevronDown aria-hidden="true" /></div>
          </div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
