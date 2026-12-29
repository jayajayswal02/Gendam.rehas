"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpenText,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileText,
  FolderTree,
  Globe,
  HelpCircle,
  HardDrive,
  Languages,
  Layers,
  LayoutDashboard,
  LogOut,
  Magnet,
  Mail,
  MessageSquareText,
  MousePointerClick,
  Phone,
  SearchCheck,
  Settings,
  Tags,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { cn } from "@/lib/utils";
import styles from "./AdminSidebar.module.css";

export interface AdminNavUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Website Analytics", href: "/admin/analytics", icon: BarChart3 },
      { label: "Contact Clicks", href: "/admin/contact-clicks", icon: MousePointerClick },
    ],
  },
  {
    label: "Blog",
    items: [
      { label: "All Blogs", href: "/admin/blogs", icon: BookOpenText },
      { label: "Create New Blog", href: "/admin/blogs/new", icon: FilePlus2 },
      {
        label: "Categories",
        href: "/admin/blogs/categories",
        icon: FolderTree,
      },
      { label: "Tags", href: "/admin/blogs/tags", icon: Tags },
      {
        label: "Comments",
        href: "/admin/blogs/comments",
        icon: MessageSquareText,
      },
    ],
  },
  {
    label: "Content & Media",
    items: [
      { label: "Content Management", href: "/admin/content", icon: FileText },
      { label: "English Content", href: "/admin/content/english", icon: Globe },
      { label: "Hindi Content", href: "/admin/content/hindi", icon: Languages },
      {
        label: "Categories Management",
        href: "/admin/categories",
        icon: Layers,
      },
      { label: "Drive Storage", href: "/admin/media", icon: HardDrive },
    ],
  },
  {
    label: "Management",
    items: [
      { label: "User Management", href: "/admin/users", icon: Users },
      { label: "Contact Messages", href: "/admin/messages", icon: Mail },
      { label: "Lead Magnet", href: "/admin/leads", icon: Magnet },
      {
        label: "Contact Settings",
        href: "/admin/contact-settings",
        icon: Phone,
      },
      { label: "FAQ Management", href: "/admin/faq", icon: HelpCircle },
      { label: "SEO Management", href: "/admin/seo", icon: SearchCheck },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Admin Profile", href: "/admin/profile", icon: UserCircle2 },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

const HREFS = NAV_GROUPS.flatMap((group) =>
  group.items.map((item) => item.href),
);

/* The longest matching link wins, so /admin/blogs/new does not also light up All Blogs. */
const matchHref = (path: string) =>
  HREFS.filter((href) => path === href || path.startsWith(`${href}/`)).sort(
    (a, b) => b.length - a.length,
  )[0];

const setSectionCookie = (href: string) => {
  document.cookie = `gendam-admin-section=${href}; path=/; max-age=86400; samesite=lax`;
};

/* Line art: swinging pocket watch, focused gaze, blooming lotus. */
function GendamArt() {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg
        viewBox="0 0 200 170"
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
      >
        <g className={styles.pendulum}>
          <path d="M100 4V95" className={styles.chain} />
          <circle cx="100" cy="101" r="6" />
          <circle cx="100" cy="132" r="25" />
          <circle cx="100" cy="132" r="20" />
          <path d="M100 115v4M100 145v4M83 132h4M113 132h4M100 132V121M100 132l9 6" />
        </g>
        <path d="M50 152Q100 180 150 152" className={styles.trail} />
      </svg>

      <svg
        viewBox="0 0 200 120"
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
      >
        <circle cx="100" cy="60" r="34" className={styles.ripple} />
        <circle cx="100" cy="60" r="34" className={styles.ripple} />
        <g className={styles.eye}>
          <path d="M20 60Q100-5 180 60Q100 125 20 60Z" />
          <path d="M32 46Q100-14 168 46" />
          <circle cx="100" cy="60" r="28" />
          <path
            className={styles.spiral}
            d="M100 60a4 4 0 0 1 8 0a8 8 0 0 1-16 0a12 12 0 0 1 24 0a16 16 0 0 1-32 0a20 20 0 0 1 40 0a24 24 0 0 1-48 0"
          />
        </g>
      </svg>

      <svg
        viewBox="0 0 200 150"
        preserveAspectRatio="xMidYMax meet"
        focusable="false"
      >
        <g className={styles.lotus}>
          <path d="M100 130C78 105 82 75 100 55C118 75 122 105 100 130Z" />
          <path d="M100 130C70 122 55 100 55 76C80 82 98 102 100 130ZM100 130C130 122 145 100 145 76C120 82 102 102 100 130Z" />
          <path d="M100 130C65 140 35 125 22 103C52 96 86 108 100 130ZM100 130C135 140 165 125 178 103C148 96 114 108 100 130Z" />
        </g>
        <ellipse cx="100" cy="137" rx="55" ry="5" className={styles.water} />
        <ellipse cx="100" cy="140" rx="85" ry="8" className={styles.water} />
        <g>
          <circle cx="40" cy="100" r="2" className={styles.spark} />
          <path
            d="M62 92l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
            className={styles.spark}
          />
          <circle cx="82" cy="85" r="1.5" className={styles.spark} />
          <path d="M100 78q7 7 0 15q-7-8 0-15z" className={styles.spark} />
          <circle cx="119" cy="88" r="2.5" className={styles.spark} />
          <path
            d="M140 90l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
            className={styles.spark}
          />
          <circle cx="162" cy="102" r="1.5" className={styles.spark} />
        </g>
      </svg>
    </div>
  );
}

interface AdminSidebarProps {
  collapsed: boolean;
  isMobile?: boolean;
  loggingOut: boolean;
  onClose: () => void;
  onLogout: () => void;
  onToggleCollapse: () => void;
}

export function AdminSidebar({
  collapsed,
  isMobile = false,
  loggingOut,
  onClose,
  onLogout,
  onToggleCollapse,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [pending, setPending] = useState<string | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  const [closed, setClosed] = useState<string[]>([]);
  const rail = collapsed && !isMobile;

  if (lastPath !== pathname) {
    setLastPath(pathname);
    setPending(null);
  }

  const activeHref = pending ?? matchHref(pathname);

  const navigate = (event: React.MouseEvent, href: string) => {
    setSectionCookie(href);
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    setPending(href);
    onClose();
  };

  const toggleGroup = (label: string) =>
    setClosed((list) =>
      list.includes(label)
        ? list.filter((item) => item !== label)
        : [...list, label],
    );

  return (
    <div className={cn(styles.sidebar, rail && styles.rail)}>
      <GendamArt />

      <div className={styles.header}>
        <Link
          href="/dashboard"
          className={styles.brand}
          aria-label="Rehas Gendam admin dashboard"
          onClick={(event) => navigate(event, "/admin/dashboard")}
          onAuxClick={() => setSectionCookie("/admin/dashboard")}
        >
          <BrandMark className={styles.mark} />
          {!rail && (
            <span className={styles.name}>
              Rehas Gendam
              <small>Admin Suite</small>
            </span>
          )}
        </Link>

        <button
          type="button"
          className={styles.toggle}
          onClick={isMobile ? onClose : onToggleCollapse}
          aria-label={
            isMobile
              ? "Close sidebar"
              : collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
          }
        >
          {isMobile ? <X /> : collapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>

      <nav className={styles.nav} aria-label="Admin navigation">
        {NAV_GROUPS.map((group) => {
          const open = rail || !closed.includes(group.label);
          const hasActive = group.items.some(
            (item) => item.href === activeHref,
          );

          return (
            <div key={group.label} className={styles.group}>
              {!rail && (
                <button
                  type="button"
                  className={cn(
                    styles.groupButton,
                    hasActive && styles.current,
                  )}
                  aria-expanded={open}
                  onClick={() => toggleGroup(group.label)}
                >
                  {group.label}
                  <ChevronDown />
                </button>
              )}
              <ul className={styles.list} hidden={!open}>
                {group.items.map(({ label, href, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href="/dashboard"
                      className={styles.link}
                      aria-current={href === activeHref ? "page" : undefined}
                      aria-label={rail ? label : undefined}
                      title={rail ? label : undefined}
                      onClick={(event) => navigate(event, href)}
                      onAuxClick={() => setSectionCookie(href)}
                    >
                      <Icon aria-hidden="true" />
                      {!rail && <span>{label}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.logout}
          onClick={onLogout}
          disabled={loggingOut}
          aria-label={rail ? "Logout" : undefined}
          title={rail ? "Logout" : undefined}
        >
          <LogOut aria-hidden="true" />
          {!rail && <span>{loggingOut ? "Signing out..." : "Logout"}</span>}
        </button>
      </div>
    </div>
  );
}
