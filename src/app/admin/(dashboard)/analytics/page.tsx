"use client";

import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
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
  TableWrapper,
} from "@/components/admin/ui/primitives";

interface AnalyticsData {
  range: string;
  summary: {
    totalViews: number;
    enViews: number;
    hiViews: number;
    enShare: number;
    hiShare: number;
    avgViewsPerArticle: number;
  };
  series: { label: string; visitors: number; en: number; hi: number }[];
  topPages: { route: string; views: number; en_views: number; hi_views: number }[];
  popularContent: {
    id: number;
    title: string;
    slug: string;
    lang: string;
    content_type: string;
    views: number;
  }[];
  trafficSources: { name: string; value: number }[];
}

const COLORS = ["#3B075B", "#64108A", "#D9AD55", "#9B5DE5"];

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<"daily" | "weekly" | "monthly">("daily");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/analytics?range=${range}`)
      .then((r) => r.json())
      .then((json) => setData(json))
      .finally(() => setLoading(false));
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
            Website Analytics
          </h1>
          <p className="text-sm text-[#6C5F78] mt-1">
            Daily, weekly, and monthly visitor metrics, language engagement, and popular content.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-white border border-[#E5DDEE] shadow-xs">
          {(["daily", "weekly", "monthly"] as const).map((r) => (
            <Button
              key={r}
              variant={range === r ? "default" : "ghost"}
              size="sm"
              onClick={() => setRange(r)}
              className="capitalize"
            >
              {r}
            </Button>
          ))}
        </div>
      </div>

      {loading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Page Views", value: data.summary.totalViews.toLocaleString() },
              { label: "English Share", value: `${data.summary.enShare}%`, sub: `${data.summary.enViews} views` },
              { label: "Hindi Share", value: `${data.summary.hiShare}%`, sub: `${data.summary.hiViews} views` },
              { label: "Avg. Views / Published", value: data.summary.avgViewsPerArticle.toLocaleString() },
            ].map((kpi) => (
              <Card key={kpi.label}>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-[#6C5F78]">{kpi.label}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-[#3B075B] mt-1">{kpi.value}</p>
                  {kpi.sub && <p className="text-[11px] text-[#64108A] mt-0.5">{kpi.sub}</p>}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="capitalize">{range} Visitors &amp; Language Engagement</CardTitle>
              <CardDescription>Comparison of total visitors, English views, and Hindi views</CardDescription>
            </CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.series} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF5" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6C5F78" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#6C5F78" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#E5DDEE", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="visitors" name="Total Visitors" stroke="#3B075B" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="en" name="English" stroke="#64108A" strokeWidth={2} />
                  <Line type="monotone" dataKey="hi" name="Hindi" stroke="#D9AD55" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>Most Viewed Pages</CardTitle>
                <CardDescription>Top routes ranked by recorded visitor impressions</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.topPages.slice(0, 7)}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF5" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "#6C5F78" }} />
                    <YAxis
                      type="category"
                      dataKey="route"
                      width={160}
                      tick={{ fontSize: 11, fill: "#21152B" }}
                    />
                    <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#E5DDEE", fontSize: 12 }} />
                    <Bar dataKey="views" name="Views" fill="#64108A" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
                <CardDescription>Organic, direct, social &amp; referral mix</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex flex-col justify-between">
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.trafficSources}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {data.trafficSources.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 text-xs">
                  {data.trafficSources.map((s, i) => (
                    <div key={s.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        {s.name}
                      </span>
                      <span className="font-semibold text-[#3B075B]">{s.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Popular Published Content</CardTitle>
              <CardDescription>Top-performing English and Hindi articles &amp; services</CardDescription>
            </CardHeader>
            <TableWrapper>
              <thead>
                <tr className="bg-[#F8F5FC] text-[11px] uppercase tracking-wider text-[#6C5F78]">
                  <th className="py-3 px-5 font-semibold">Title</th>
                  <th className="py-3 px-5 font-semibold">Language</th>
                  <th className="py-3 px-5 font-semibold">Type</th>
                  <th className="py-3 px-5 font-semibold text-right">Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAF5] text-sm">
                {data.popularContent.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8F5FC]/60">
                    <td className="py-3.5 px-5 font-medium text-[#21152B]">{item.title}</td>
                    <td className="py-3.5 px-5">
                      <Badge variant={item.lang === "hi" ? "gold" : "default"}>
                        {item.lang === "hi" ? "HI" : "EN"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-[#6C5F78]">{item.content_type}</td>
                    <td className="py-3.5 px-5 text-right font-semibold text-[#3B075B]">
                      {item.views.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableWrapper>
          </Card>
        </>
      )}
    </div>
  );
}
