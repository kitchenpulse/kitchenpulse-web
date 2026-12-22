import React from "react";
import type { TicketStatus } from "@/lib/tickets/types";

const STYLES: Record<TicketStatus, string> = {
  Open: "border-orange-500/40 bg-orange-500/15 text-orange-300",
  "In Progress": "border-sky-400/40 bg-sky-400/15 text-sky-300",
  Resolved: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300",
  Closed: "border-white/20 bg-white/10 text-[#b0aaa2]",
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] border ${STYLES[status]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
