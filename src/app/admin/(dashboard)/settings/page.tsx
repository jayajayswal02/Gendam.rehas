"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  Skeleton,
  Textarea,
} from "@/components/admin/ui/primitives";
import { useToast } from "@/components/admin/ui/ToastProvider";

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || {}))
      .finally(() => setLoading(false));
  }, []);

  const setVal = (key: string, value: string) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Only Admins can update global settings.", "error");
        return;
      }
      setSettings(data.settings || settings);
      toast("Site settings saved successfully.", "success");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 rounded-2xl" />;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[#6C5F78] mt-1">
          Configure global branding, default language, contact email, and operational toggles.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>General Site Identity</CardTitle>
            <CardDescription>Displayed across headers, footers, and metadata defaults</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="s-name">Website Name</Label>
              <Input id="s-name" value={settings.siteName || ""} onChange={(e) => setVal("siteName", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="s-tag-en">English Tagline</Label>
              <Input id="s-tag-en" value={settings.siteTaglineEn || ""} onChange={(e) => setVal("siteTaglineEn", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="s-tag-hi">Hindi Tagline (Devanagari)</Label>
              <Input id="s-tag-hi" value={settings.siteTaglineHi || ""} onChange={(e) => setVal("siteTaglineHi", e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="s-email">Public Contact Email</Label>
                <Input id="s-email" type="email" value={settings.contactEmail || ""} onChange={(e) => setVal("contactEmail", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="s-lang">Default Language</Label>
                <Select id="s-lang" value={settings.defaultLanguage || "en"} onChange={(e) => setVal("defaultLanguage", e.target.value)}>
                  <option value="en">English (EN)</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="s-disc">Educational Disclaimer Banner</Label>
              <Textarea id="s-disc" rows={2} value={settings.disclaimerBanner || ""} onChange={(e) => setVal("disclaimerBanner", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feature Toggles</CardTitle>
            <CardDescription>Control live site integrations and maintenance state</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {[
              { key: "enableContactForm", label: "Enable Public Contact Form Submissions" },
              { key: "enableAnalyticsTracking", label: "Enable Anonymous Page View Tracking" },
              { key: "maintenanceMode", label: "Maintenance Mode Flag" },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F5FC] border border-[#E5DDEE] cursor-pointer"
              >
                <span className="font-medium text-[#21152B]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={settings[item.key] === "true"}
                  onChange={(e) => setVal(item.key, e.target.checked ? "true" : "false")}
                  className="w-4 h-4 accent-[#3B075B]"
                />
              </label>
            ))}
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={saving}>
          <Save className="w-4 h-4 text-[#D9AD55]" />
          {saving ? "Saving Settings..." : "Save Settings"}
        </Button>
      </form>
    </div>
  );
}
