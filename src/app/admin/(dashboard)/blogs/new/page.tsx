import React from "react";
import { BlogDocumentEditor } from "@/components/admin/BlogDocumentEditor";

export const dynamic = "force-dynamic";

export default async function AdminNewBlogPage() {
  return <BlogDocumentEditor defaultAuthor="Rehas Gendam" />;
}
