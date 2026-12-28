import type { Metadata } from "next";
import { ToastProvider } from "@/components/admin/ui/ToastProvider";

export const metadata: Metadata = {
  title: "Admin Panel | GENDAM",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
