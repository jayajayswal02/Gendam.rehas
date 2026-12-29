import { ContactClicksPanel } from "@/components/admin/ContactClicksPanel";

export default function AdminContactClicksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#3B075B] font-sans tracking-tight">
          Contact Click Analytics
        </h1>
        <p className="text-sm text-[#6C5F78] mt-1">
          WhatsApp and email click activity by date, browser, device, IP address, and page.
        </p>
      </div>
      <ContactClicksPanel />
    </div>
  );
}
