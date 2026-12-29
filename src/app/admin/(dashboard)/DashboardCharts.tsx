"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/admin/ui/primitives";

const PIE_COLORS = ["#3B075B", "#64108A", "#D9AD55", "#9B5DE5"];

export default function DashboardCharts({
  trafficChart,
  trafficSources,
}: {
  trafficChart: { day: string; visitors: number; en: number; hi: number }[];
  trafficSources: { name: string; value: number }[];
}) {
  return (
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
            <AreaChart data={trafficChart} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
              <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#E5DDEE", fontSize: 12 }} />
              <Area type="monotone" dataKey="visitors" name="Total Visitors" stroke="#3B075B" strokeWidth={2.2} fill="url(#gmVisitorsGrad)" />
              <Area type="monotone" dataKey="hi" name="Hindi Views" stroke="#D9AD55" strokeWidth={2} fill="url(#gmGoldGrad)" />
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
                <Pie data={trafficSources} dataKey="value" nameKey="name" innerRadius={48} outerRadius={76} paddingAngle={3}>
                  {trafficSources.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#E5DDEE", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EFEAF5]">
            {trafficSources.map((src, idx) => (
              <div key={src.name} className="flex items-center justify-between text-xs px-1">
                <span className="flex items-center gap-1.5 text-[#21152B] truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                  <span className="truncate">{src.name}</span>
                </span>
                <span className="font-semibold text-[#3B075B]">{src.value}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
