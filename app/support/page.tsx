import React, { Suspense } from "react";
import type { Metadata } from "next";
import SupportPortal from "@/components/Support/SupportPortal";

export const metadata: Metadata = {
  title: "Client Support — Raise an Issue or Track Ticket",
  description:
    "Existing Kitchen Pulse clients can raise a commercial kitchen, equipment, or HVAC issue with photos and track live ticket status and replies.",
  alternates: { canonical: "/support" },
  openGraph: {
    title: "Client Support | Kitchen Pulse",
    description:
      "Raise a commercial kitchen support issue or check your Kitchen Pulse ticket status.",
    url: "https://kitchenpulse.in/support",
  },
};

export default function SupportPage() {
  return (
    <main className="w-full">
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#0f0e0d] text-[#b0aaa2] flex items-center justify-center pt-24">
            Loading support portal...
          </div>
        }
      >
        <SupportPortal />
      </Suspense>
    </main>
  );
}
