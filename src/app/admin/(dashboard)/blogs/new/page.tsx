import React from "react";
import { getAdminSession } from "@/lib/admin/auth";
import { BlogDocumentEditor } from "@/components/admin/BlogDocumentEditor";

export const dynamic = "force-dynamic";

export default async function AdminNewBlogPage() {
  const user = await getAdminSession();
  return <BlogDocumentEditor defaultAuthor={user?.name || ""} />;
}
