import React from "react";
import type { Metadata } from "next";
import AdminDashboard from "@/components/Support/AdminDashboard";

export const metadata: Metadata = {
  title: "Support Admin Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SupportAdminPage() {
  return (
    <main className="w-full">
      <AdminDashboard />
    </main>
  );
}
