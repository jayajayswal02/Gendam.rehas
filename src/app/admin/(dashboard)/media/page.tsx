"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Trash2, UploadCloud } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Input,
  Skeleton,
} from "@/components/admin/ui/primitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { formatBytes, formatShortDate } from "@/lib/utils";

interface MediaRow {
  id: number;
  filename: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  created_at: string;
}

interface StorageQuota {
  limit: number;
  usage: number;
  usageInDrive: number;
  usageInTrash: number;
}

export default function AdminMediaPage() {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaRow | null>(null);
  const [storageQuota, setStorageQuota] = useState<StorageQuota | null>(null);
  const [storageError, setStorageError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      setItems(data.media || []);
      setStorageQuota(data.storageQuota || null);
      setStorageError(data.storageError || "");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("altText", altText);
      const res = await fetch("/api/admin/media", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Upload failed.", "error");
        return;
      }
      toast("Image uploaded to Media Library.", "success");
      setAltText("");
      if (fileRef.current) fileRef.current.value = "";
      load();
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    toast("Image URL copied to clipboard.", "info");
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/media/${deleteTarget.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast("Failed to remove media.", "error");
      return;
    }
    toast("Media file permanently deleted.", "success");
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
          Media Library
        </h1>
        <p className="text-sm text-[#6C5F78] mt-1">
          Upload and manage featured images, hero artwork, and illustrations (max 5 MB). Images are compressed and stored in Google Drive.
        </p>
      </div>

      <Card>
        <CardContent className="p-5 grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-5 items-center">
          <div
            className="w-36 h-36 rounded-full mx-auto grid place-items-center"
            style={{
              background: storageQuota?.limit
                ? `conic-gradient(#64108A ${(storageQuota.usage / storageQuota.limit) * 100}%, #EFEAF5 0)`
                : "#EFEAF5",
            }}
          >
            <div className="w-[78%] h-[78%] rounded-full bg-white grid place-items-center text-center">
              <div>
                <strong className="block text-xl text-[#3B075B]">
                  {storageQuota?.limit ? `${Math.round((storageQuota.usage / storageQuota.limit) * 100)}%` : "—"}
                </strong>
                <span className="text-[10px] uppercase tracking-wide text-[#6C5F78]">Used</span>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#3B075B]">Google Drive Storage</h2>
            <p className="text-sm text-[#6C5F78] mt-1">
              All uploaded images are compressed before upload and permanently deleted from Drive when removed.
            </p>
            {storageError ? (
              <p role="alert" className="text-sm text-red-600 mt-3">{storageError}</p>
            ) : storageQuota ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                <div className="rounded-xl bg-[#F8F5FC] p-3"><small className="block text-[#6C5F78]">Used</small><strong>{formatBytes(storageQuota.usage)}</strong></div>
                <div className="rounded-xl bg-[#F8F5FC] p-3"><small className="block text-[#6C5F78]">Available</small><strong>{formatBytes(Math.max(storageQuota.limit - storageQuota.usage, 0))}</strong></div>
                <div className="rounded-xl bg-[#F8F5FC] p-3"><small className="block text-[#6C5F78]">Drive files</small><strong>{formatBytes(storageQuota.usageInDrive)}</strong></div>
                <div className="rounded-xl bg-[#F8F5FC] p-3"><small className="block text-[#6C5F78]">Trash</small><strong>{formatBytes(storageQuota.usageInTrash)}</strong></div>
              </div>
            ) : (
              <p className="text-sm text-[#6C5F78] mt-3">Storage quota unavailable.</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upload Box */}
      <Card>
        <CardContent className="p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Input
            placeholder="Optional alt text description..."
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="flex-1"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            onChange={handleUpload}
            className="hidden"
          />
          <Button onClick={() => fileRef.current?.click()} disabled={uploading}>
            <UploadCloud className="w-4 h-4 text-[#D9AD55]" />
            {uploading ? "Uploading..." : "Upload Image"}
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden flex flex-col group">
              <div className="aspect-[16/10] bg-[#3B075B]/5 overflow-hidden relative">
                <img src={item.url} alt={item.alt_text} className="w-full h-full object-cover" />
                <Badge variant="outline" className="absolute top-2.5 right-2.5 bg-white/90">
                  {formatBytes(item.size_bytes)}
                </Badge>
              </div>
              <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#21152B] truncate" title={item.filename}>
                    {item.filename}
                  </p>
                  <p className="text-[11px] text-[#6C5F78] mt-0.5">
                    {formatShortDate(item.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#EFEAF5]">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => handleCopy(item.url)}>
                    <Copy className="w-3.5 h-3.5" />
                    Copy URL
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(item)} title="Delete">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Permanently Delete Media"
        description={`Permanently delete "${deleteTarget?.filename}" from Google Drive and the Media Library? This cannot be undone.`}
      />
    </div>
  );
}
