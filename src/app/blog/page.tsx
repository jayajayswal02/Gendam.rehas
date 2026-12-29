import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { BlogIndexView } from "@/components/BlogIndexView";
import { PageBreadcrumb } from "@/components/PageBreadcrumb";
import { getPublishedBlogs } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Articles on Gendam & Psychology",
  description:
    "Read balanced educational articles about Gendam (Ilmu Gendam), Javanese spiritual traditions, and the psychology of suggestion.",
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const headerStore = await headers();
  const cookieStore = await cookies();
  const language = headerStore.get("x-gendam-lang") ?? cookieStore.get("gendam-lang")?.value;
  const articles = await getPublishedBlogs(language === "hi" ? "hi" : "en");
  return (
    <main>
      <PageBreadcrumb
        items={[{ label: "Articles", labelHi: "लेख" }]}
      />
      <BlogIndexView articles={articles} />
    </main>
  );
}
