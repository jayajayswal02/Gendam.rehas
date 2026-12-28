import type { Metadata } from "next";
import { BlogIndexView } from "@/components/BlogIndexView";
import { getPublishedBlogs } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Articles on Gendam & Psychology",
  description:
    "Read balanced educational articles about Gendam (Ilmu Gendam), Javanese spiritual traditions, and the psychology of suggestion.",
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const articles = await getPublishedBlogs();
  return <BlogIndexView articles={articles} />;
}
