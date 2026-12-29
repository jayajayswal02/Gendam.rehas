"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

const STORAGE_KEY = "gendam-blog-liker";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let memoryKey = "";

function createLikerKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getLikerKey(): string {
  if (memoryKey) return memoryKey;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && UUID_PATTERN.test(stored)) {
      memoryKey = stored;
      return stored;
    }
  } catch {
    // Storage can be blocked; use a session-memory key.
  }
  memoryKey = createLikerKey();
  try {
    localStorage.setItem(STORAGE_KEY, memoryKey);
  } catch {
    // Storage can be blocked; session-memory key remains usable.
  }
  return memoryKey;
}

export function BlogLikeButton({
  slug,
  lang,
  initialLikes,
  compact = false,
}: {
  slug: string;
  lang: "en" | "hi";
  initialLikes: number;
  compact?: boolean;
}) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialLikes);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [likerKey, setLikerKey] = useState("");
  const hi = lang === "hi";

  useEffect(() => {
    setCount(initialLikes);
  }, [initialLikes]);

  useEffect(() => {
    const key = getLikerKey();
    setLikerKey(key);
    const controller = new AbortController();
    fetch(
      `/api/blogs/${encodeURIComponent(slug)}/like?lang=${lang}&likerKey=${encodeURIComponent(key)}`,
      { cache: "no-store", signal: controller.signal }
    )
      .then((response) => {
        if (!response.ok) throw new Error("Like status could not be loaded.");
        return response.json();
      })
      .then((data: { liked: boolean; count: number }) => {
        setLiked(data.liked);
        setCount(data.count);
      })
      .catch((caught) => {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError(hi ? "लाइक स्थिति लोड नहीं हो सकी।" : "Like status could not be loaded.");
      });
    return () => controller.abort();
  }, [slug, lang, hi]);

  const toggle = async () => {
    if (!likerKey || pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/blogs/${encodeURIComponent(slug)}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, likerKey }),
      });
      if (!response.ok) throw new Error("Like could not be updated.");
      const data: { liked: boolean; count: number } = await response.json();
      setLiked(data.liked);
      setCount(data.count);
    } catch {
      setError(hi ? "लाइक अपडेट नहीं हो सका। पुनः प्रयास करें।" : "Like could not be updated. Please try again.");
    } finally {
      setPending(false);
    }
  };

  const label = liked
    ? hi ? "लाइक हटाएँ" : "Unlike"
    : hi ? "लाइक करें" : "Like";

  return (
    <button
      type="button"
      className={compact ? "blog-like-button blog-like-button-compact" : "blog-like-button"}
      onClick={toggle}
      disabled={pending}
      aria-pressed={liked}
      aria-label={`${label}: ${count}`}
      title={error || label}
    >
      <Heart fill={liked ? "currentColor" : "none"} aria-hidden="true" />
      <span>{compact ? count : `${label} · ${count}`}</span>
      <span className="sr-only" role="status" aria-live="polite">
        {error}
      </span>
    </button>
  );
}
