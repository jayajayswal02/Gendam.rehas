"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FilePlus2,
  FileText,
  FolderTree,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareText,
  SearchCheck,
  Settings,
  Tags,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { cn } from "@/lib/utils";
import { useToast } from "./ui/ToastProvider";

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
    ],
  },
  {
    label: "Blog",
    items: [
      { label: "All Blogs", href: "/admin/blogs", icon: BookOpenText },
      { label: "Create New Blog", href: "/admin/blogs/new", icon: FilePlus2 },
      { label: "Categories", href: "/admin/blogs/categories", icon: FolderTree },
      { label: "Tags", href: "/admin/blogs/tags", icon: Tags },
      { label: "Comments", href: "/admin/blogs/comments", icon: MessageSquareText },
    ],
  },
  {
    label: "Content & Media",
    items: [
      { label: "Content Management", href: "/admin/content", icon: FileText },
      { label: "English Content", href: "/admin/content/english", icon: Globe },
      { label: "Hindi Content", href: "/admin/content/hindi", icon: Languages },
      { label: "Categories Management", href: "/admin/categories", icon: FolderTree },
      { label: "Media Library", href: "/admin/media", icon: ImageIcon },
    ],
  },
  {
    label: "Management",
    items: [
      { label: "User Management", href: "/admin/users", icon: Users },
      { label: "Contact Messages", href: "/admin/messages", icon: Mail },
      { label: "Lead Magnet", href: "/admin/leads", icon: Users },
      { label: "Contact Settings", href: "/admin/contact-settings", icon: Settings },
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

export function AdminShell({
  user,
  children,
}: {
  user: AdminNavUser;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [activeSection, setActiveSection] = useState(() => {
    if (typeof document === "undefined") return "/admin/dashboard";
    return document.cookie
      .split("; ")
      .find((item) => item.startsWith("gendam-admin-section="))
      ?.split("=")[1]
      ? decodeURIComponent(
          document.cookie
            .split("; ")
            .find((item) => item.startsWith("gendam-admin-section="))!
            .split("=")[1]
        )
      : "/admin/dashboard";
  });

  const isActive = (href: string) => {
    return activeSection === href || activeSection.startsWith(`${href}/`);
  };

  const navigateToSection = (href: string) => {
    document.cookie = `gendam-admin-section=${encodeURIComponent(href)}; path=/; max-age=86400; samesite=lax`;
    setActiveSection(href);
    setMobileOpen(false);
    router.push(href);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      document.cookie = "gendam-admin-section=; path=/; max-age=0";
      toast("Signed out safely.", "info");
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col h-full text-white">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 overflow-hidden"
          onClick={(event) => {
            event.preventDefault();
            navigateToSection("/admin/dashboard");
          }}
        >
          <BrandMark className="w-8 h-8 shrink-0" />
          {(!collapsed || isMobile) && (
            <div className="leading-tight">
              <span className="font-semibold text-sm tracking-[0.08em] text-white block">
                GENDAM
              </span>
              <span className="text-[10px] tracking-[0.18em] uppercase text-[#D9AD55] block">
                Admin Suite
              </span>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-7 h-7 rounded-lg hover:bg-white/10 text-white/75 hover:text-[#D9AD55] flex items-center justify-center cursor-pointer shrink-0"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="px-3 mb-2 text-[10px] uppercase tracking-[0.16em] text-[#D9AD55]/75 font-semibold">
                {group.label}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href="/dashboard"
                      onClick={(event) => {
                        event.preventDefault();
                        navigateToSection(item.href);
                      }}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all",
                        collapsed && !isMobile && "justify-center px-2",
                        active
                          ? "bg-gradient-to-r from-[#64108A] to-[#64108A]/70 text-white shadow-sm ring-1 ring-[#D9AD55]/50"
                          : "text-white/75 hover:text-white hover:bg-white/10"
                      )}
                    >
                      <Icon
                        className={cn(
                          "w-[18px] h-[18px] shrink-0",
                          active ? "text-[#D9AD55]" : "text-white/65"
                        )}
                      />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer Logout */}
      <div className="p-2.5 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title={collapsed && !isMobile ? "Logout" : undefined}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-white/80 hover:text-white hover:bg-red-500/20 transition-colors cursor-pointer",
            collapsed && !isMobile && "justify-center px-2"
          )}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0 text-[#D9AD55]" />
          {(!collapsed || isMobile) && <span>{loggingOut ? "Signing out..." : "Logout"}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F5FC] text-[#21152B] flex">
      {/* Desktop Fixed Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 bg-gradient-to-b from-[#3B075B] via-[#340650] to-[#26043A] border-r border-[#D9AD55]/20 transition-all duration-200 sticky top-0 h-screen",
          collapsed ? "w-[74px]" : "w-[260px]"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#21152B]/60 backdrop-blur-[2px]"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-[270px] max-w-[85vw] h-full bg-gradient-to-b from-[#3B075B] to-[#26043A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="h-16 bg-white/90 backdrop-blur-md border-b border-[#E5DDEE] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation drawer"
              className="lg:hidden w-9 h-9 rounded-lg border border-[#E5DDEE] text-[#3B075B] hover:bg-[#F8F5FC] flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#64108A] uppercase tracking-wider truncate">
                GENDAM Administration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/en"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5DDEE] bg-white text-xs font-medium text-[#3B075B] hover:border-[#D9AD55] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#D9AD55]" />
              View Live Site
            </Link>

            <Link
              href="/dashboard"
              onClick={(event) => {
                event.preventDefault();
                navigateToSection("/admin/profile");
              }}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-full bg-[#F8F5FC] border border-[#E5DDEE] hover:border-[#64108A]/40 transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#3B075B] to-[#64108A] text-[#D9AD55] text-xs font-bold flex items-center justify-center shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div className="hidden sm:block leading-tight text-left">
                <span className="text-xs font-semibold text-[#21152B] block max-w-[130px] truncate">
                  {user.name}
                </span>
                <span className="text-[10px] text-[#64108A] font-medium block">{user.role}</span>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1520px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
