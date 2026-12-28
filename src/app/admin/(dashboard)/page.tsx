"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Eye,
  FileText,
  Layers,
  Mail,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@/components/admin/ui/primitives";
import { formatRelativeTime } from "@/lib/utils";

interface OverviewResponse {
  stats: {
    totalUsers: number;
    activeUsers: number;
    totalVisitors: number;
    publishedContent: number;
    draftContent: number;
    activeServices: number;
    unreadMessages: number;
    enPublished: number;
    hiPublished: number;
  };
  recentRegistrations: {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
    preferred_lang: string;
    created_at: string;
  }[];
  recentActivities: {
    id: number;
    actor_name: string;
    action: string;
    entity_type: string;
    entity_label: string;
    created_at: string;
  }[];
  trafficChart: { day: string; visitors: number; en: number; hi: number }[];
  trafficSources: { name: string; value: number }[];
}

const PIE_COLORS = ["#3B075B", "#64108A", "#D9AD55", "#9B5DE5"];

export function AdminDashboardPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to load dashboard overview.");
        return r.json();
      })
      .then((json) => setData(json))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Skeleton className="h-80 xl:col-span-2 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-red-600 font-medium">{error || "Unable to load data."}</p>
      </Card>
    );
  }

  const statCards = [
    {
      label: "Total Registered Users",
      value: data.stats.totalUsers.toLocaleString(),
      sub: `${data.stats.activeUsers} active accounts`,
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "Total Website Visitors",
      value: data.stats.totalVisitors.toLocaleString(),
      sub: "Tracked public page views",
      icon: Eye,
      href: "/admin/analytics",
    },
    {
      label: "Total Published Content",
      value: data.stats.publishedContent.toLocaleString(),
      sub: `${data.stats.enPublished} EN · ${data.stats.hiPublished} HI · ${data.stats.draftContent} draft`,
      icon: FileText,
      href: "/admin/content",
    },
    {
      label: "Total Active Services",
      value: data.stats.activeServices.toLocaleString(),
      sub: `${data.stats.unreadMessages} unread contact messages`,
      icon: Layers,
      href: "/admin/content",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[#6C5F78] mt-1">
            Monitor bilingual content, registered users, visitor traffic, and admin activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/messages">
            <Button variant="outline" size="sm">
              <Mail className="w-3.5 h-3.5 text-[#64108A]" />
              Messages ({data.stats.unreadMessages})
            </Button>
          </Link>
          <Link href="/admin/content">
            <Button variant="gold" size="sm">
              <FileText className="w-3.5 h-3.5" />
              Manage Content
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="group">
              <Card className="h-full transition-all duration-200 hover:border-[#D9AD55] hover:shadow-md">
                <CardContent className="p-5 flex flex-col justify-between h-full">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#3B075B] to-[#64108A] text-[#D9AD55] flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#9A8FA6] group-hover:text-[#3B075B] transition-colors" />
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-medium text-[#6C5F78]">{card.label}</p>
                    <p className="text-3xl font-bold text-[#21152B] mt-1">{card.value}</p>
                    <p className="text-[11.5px] text-[#64108A] mt-1 font-medium">{card.sub}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Website Traffic (Last 14 Days)</CardTitle>
              <CardDescription>Daily English and Hindi page view trends</CardDescription>
            </div>
            <Link href="/admin/analytics">
              <Button variant="ghost" size="sm">
                Full Analytics
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trafficChart} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gmVisitorsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64108A" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#3B075B" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gmGoldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D9AD55" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#D9AD55" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF5" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#6C5F78" }} />
                <YAxis tick={{ fontSize: 11, fill: "#6C5F78" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: "#E5DDEE",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visitors"
                  name="Total Visitors"
                  stroke="#3B075B"
                  strokeWidth={2.2}
                  fill="url(#gmVisitorsGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="hi"
                  name="Hindi Views"
                  stroke="#D9AD55"
                  strokeWidth={2}
                  fill="url(#gmGoldGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Traffic Sources</CardTitle>
            <CardDescription>Breakdown of visitor acquisition</CardDescription>
          </CardHeader>
          <CardContent className="h-[290px] flex flex-col justify-between">
            <div className="h-[190px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.trafficSources}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {data.trafficSources.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#E5DDEE", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EFEAF5]">
              {data.trafficSources.map((src, idx) => (
                <div key={src.name} className="flex items-center justify-between text-xs px-1">
                  <span className="flex items-center gap-1.5 text-[#21152B] truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="truncate">{src.name}</span>
                  </span>
                  <span className="font-semibold text-[#3B075B]">{src.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Registrations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Recent Registrations</CardTitle>
              <CardDescription>Newest accounts added to the platform</CardDescription>
            </div>
            <Link href="/admin/users">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-[#EFEAF5] p-0">
            {data.recentRegistrations.map((u) => (
              <div key={u.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#F8F5FC] border border-[#E5DDEE] text-[#3B075B] font-semibold text-sm flex items-center justify-center shrink-0">
                    {u.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#21152B] truncate">{u.name}</p>
                    <p className="text-xs text-[#6C5F78] truncate">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={u.status === "ACTIVE" ? "success" : "danger"}>{u.status}</Badge>
                  <Badge variant="outline">{u.preferred_lang.toUpperCase()}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Admin Activities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#D9AD55]" />
                Recent Admin Activities
              </CardTitle>
              <CardDescription>Audit log of latest editorial and system actions</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-[#EFEAF5] p-0">
            {data.recentActivities.map((act) => (
              <div key={act.id} className="px-5 py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs sm:text-[13px] text-[#21152B] leading-snug">
                    <span className="font-semibold text-[#3B075B]">{act.actor_name}</span>{" "}
                    <span className="text-[#64108A] font-medium">
                      {act.action.toLowerCase().replaceAll("_", " ")}
                    </span>{" "}
                    <span className="text-[#6C5F78]">{act.entity_type}:</span>{" "}
                    <span className="font-medium">{act.entity_label}</span>
                  </p>
                </div>
                <span className="text-[11px] text-[#9A8FA6] whitespace-nowrap shrink-0">
                  {formatRelativeTime(act.created_at)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
