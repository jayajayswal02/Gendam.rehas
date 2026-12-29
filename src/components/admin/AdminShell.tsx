"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "./ui/ToastProvider";
import { AdminSidebar, type AdminNavUser } from "./AdminSidebar";
import styles from "./AdminShell.module.css";

/* Line art: trataka candle, focus spiral, and a lotus celebration along the bottom. */
function ShellArt() {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg className={styles.candle} viewBox="0 0 120 200" focusable="false">
        <circle cx="60" cy="55" r="40" className={styles.halo} />
        <circle cx="60" cy="55" r="40" className={styles.halo} />
        <path className={styles.flame} d="M60 20C80 46 84 68 60 84C36 68 42 48 60 20Z" />
        <path className={styles.flame} d="M60 50c10 13 10 24 0 30c-10-6-10-17 0-30z" />
        <path d="M60 84v12M42 96h36v82H42zM42 108q9 14 14 0M28 178h64q-8 14-32 14t-32-14z" />
      </svg>

      <svg className={styles.focus} viewBox="0 0 120 120" focusable="false">
        <path
          className={styles.spiral}
          d="M60 60a4 4 0 0 1 8 0a8 8 0 0 1-16 0a12 12 0 0 1 24 0a16 16 0 0 1-32 0a20 20 0 0 1 40 0a24 24 0 0 1-48 0a28 28 0 0 1 56 0a32 32 0 0 1-64 0a36 36 0 0 1 72 0a40 40 0 0 1-80 0"
        />
      </svg>

      <svg
        className={styles.celebration}
        viewBox="0 0 600 140"
        preserveAspectRatio="xMidYMax meet"
        focusable="false"
      >
        <path d="M0 125Q75 105 150 125T300 125T450 125T600 125" className={styles.wave} />
        <path d="M0 133Q75 115 150 133T300 133T450 133T600 133" className={styles.wave} />
        <g className={styles.lotus}>
          <path d="M300 122C278 98 282 68 300 46C318 68 322 98 300 122Z" />
          <path d="M300 122C270 114 254 94 254 68C280 74 298 96 300 122ZM300 122C330 114 346 94 346 68C320 74 302 96 300 122Z" />
          <path d="M300 122C265 132 236 118 222 96C252 88 286 100 300 122ZM300 122C335 132 364 118 378 96C348 88 314 100 300 122Z" />
        </g>
        <g>
          <path d="M60 95q8 8 0 17q-8-9 0-17z" className={styles.petal} />
          <path d="M130 80l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" className={styles.petal} />
          <circle cx="195" cy="105" r="3" className={styles.petal} />
          <path d="M245 70q8 8 0 17q-8-9 0-17z" className={styles.petal} />
          <circle cx="300" cy="35" r="3" className={styles.petal} />
          <path d="M360 62l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" className={styles.petal} />
          <path d="M420 98q8 8 0 17q-8-9 0-17z" className={styles.petal} />
          <circle cx="480" cy="85" r="3" className={styles.petal} />
          <path d="M545 82l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" className={styles.petal} />
        </g>
      </svg>
    </div>
  );
}

export function AdminShell({
  user,
  children,
}: {
  user: AdminNavUser;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  /* The native dialog traps focus and closes on Escape. */
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!mobileOpen || !drawer) return;

    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileOpen(false);
    };

    drawer.showModal();
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      drawer.close();
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const response = await fetch("/api/admin/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      document.cookie = "gendam-admin-section=; path=/; max-age=0";
      toast("Signed out safely.", "info");
      router.push("/admin/login");
      router.refresh();
    } catch {
      setMobileOpen(false);
      toast("Could not sign out. Please try again.", "error");
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarProps = {
    collapsed,
    loggingOut,
    onClose: () => setMobileOpen(false),
    onLogout: handleLogout,
    onToggleCollapse: () => setCollapsed((value) => !value),
  };

  return (
    <div className={cn(styles.shell, collapsed && styles.collapsed)}>
      <ShellArt />

      <aside className={styles.aside}>
        <AdminSidebar {...sidebarProps} />
      </aside>

      <dialog
        ref={drawerRef}
        className={styles.drawer}
        aria-label="Admin navigation"
        onClose={(event) => {
          if (!event.currentTarget.open) setMobileOpen(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setMobileOpen(false);
        }}
      >
        {mobileOpen && (
          <div className={styles.panel}>
            <AdminSidebar {...sidebarProps} isMobile />
          </div>
        )}
      </dialog>

      <div className={styles.content}>
        <header className={styles.header}>
          <div className={styles.group}>
            <button
              type="button"
              className={styles.menu}
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation drawer"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
            >
              <Menu aria-hidden="true" />
            </button>
            <p className={styles.title}>Rehas Gendam administration</p>
          </div>

          <div className={styles.group}>
            <Link
              href="/en"
              target="_blank"
              rel="noopener"
              className={styles.live}
              aria-label="View live site (opens in a new tab)"
            >
              <ExternalLink aria-hidden="true" />
              <span>View live site</span>
            </Link>

            <Link href="/admin/profile" className={styles.profile} aria-label={`Profile of ${user.name}`}>
              <span className={styles.avatar}>{user.name.charAt(0).toUpperCase()}</span>
              <span className={styles.user}>
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
            </Link>
          </div>
        </header>

        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}