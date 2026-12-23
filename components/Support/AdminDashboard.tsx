"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Send,
  X,
} from "lucide-react";
import {
  TICKET_STATUSES,
  buildAdminConfirmWhatsAppUrl,
  formatIst,
  type TicketRecord,
  type TicketStatus,
} from "@/lib/tickets/types";
import { StatusBadge } from "@/components/Support/StatusBadge";

interface LastReplyFeedback {
  ticketId: string;
  emailSent: boolean;
  emailSkipReason?: string;
  whatsappReplyUrl: string | null;
}

export default function AdminDashboard() {
  const [authState, setAuthState] = useState<"checking" | "unauthenticated" | "authenticated">("checking");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [sheetUrl, setSheetUrl] = useState("");
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [sheetSyncConfigured, setSheetSyncConfigured] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | TicketStatus>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Reply form state
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState<TicketStatus>("In Progress");
  const [savingReply, setSavingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<LastReplyFeedback | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    setLoadingTickets(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/support/admin/tickets", { cache: "no-store" });
      if (res.status === 401) {
        setAuthState("unauthenticated");
        return;
      }
      const data = (await res.json()) as {
        tickets?: TicketRecord[];
        sheetUrl?: string;
        emailConfigured?: boolean;
        sheetSyncConfigured?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setLoadError(data.error || "Could not load tickets.");
        return;
      }
      setAuthState("authenticated");
      const list = data.tickets ?? [];
      setTickets(list);
      setSheetUrl(data.sheetUrl || "");
      setEmailConfigured(Boolean(data.emailConfigured));
      setSheetSyncConfigured(Boolean(data.sheetSyncConfigured));
      setSelectedId((prev) => {
        if (prev && list.some((t) => t.ticketId === prev)) return prev;
        return list[0]?.ticketId ?? null;
      });
    } catch {
      setLoadError("Network error while loading tickets.");
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    void fetchTickets();
  }, [fetchTickets]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/support/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Login failed.");
        return;
      }
      setPassword("");
      await fetchTickets();
    } catch {
      setLoginError("Network error. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/support/admin/logout", { method: "POST" });
    setAuthState("unauthenticated");
    setTickets([]);
    setSelectedId(null);
  }

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.ticketId.toLowerCase().includes(q) ||
        t.brandName.toLowerCase().includes(q) ||
        t.outletLocation.toLowerCase().includes(q) ||
        t.contactNumber.includes(q) ||
        t.contactDisplay.toLowerCase().includes(q) ||
        (t.email?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [tickets, search, statusFilter]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.ticketId === selectedId) ?? null,
    [tickets, selectedId],
  );

  // Sync reply status dropdown whenever user picks a different ticket
  useEffect(() => {
    if (selectedTicket) {
      setReplyStatus(selectedTicket.status);
      setReplyError(null);
      if (lastFeedback && lastFeedback.ticketId !== selectedTicket.ticketId) {
        setLastFeedback(null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTicket?.ticketId]);

  const counts = useMemo(() => {
    const c: Record<"All" | TicketStatus, number> = {
      All: tickets.length,
      Open: 0,
      "In Progress": 0,
      Resolved: 0,
      Closed: 0,
    };
    for (const t of tickets) c[t.status] += 1;
    return c;
  }, [tickets]);

  async function handleReplySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket) return;
    setReplyError(null);

    const trimmed = replyText.trim();
    if (!trimmed && replyStatus === selectedTicket.status) {
      setReplyError("Write a reply message or change the ticket status.");
      return;
    }

    setSavingReply(true);
    try {
      const res = await fetch(
        `/api/support/admin/tickets/${encodeURIComponent(selectedTicket.ticketId)}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed || undefined,
            status: replyStatus,
          }),
        },
      );
      if (res.status === 401) {
        setAuthState("unauthenticated");
        return;
      }
      const data = (await res.json()) as {
        ticket?: TicketRecord;
        emailSent?: boolean;
        emailSkipReason?: string;
        whatsappReplyUrl?: string | null;
        error?: string;
      };
      if (!res.ok || !data.ticket) {
        setReplyError(data.error || "Could not save reply.");
        return;
      }

      const updated = data.ticket;
      setTickets((prev) =>
        prev.map((t) => (t.ticketId === updated.ticketId ? updated : t)),
      );
      setReplyText("");
      setLastFeedback({
        ticketId: updated.ticketId,
        emailSent: Boolean(data.emailSent),
        emailSkipReason: data.emailSkipReason,
        whatsappReplyUrl: data.whatsappReplyUrl ?? null,
      });
    } catch {
      setReplyError("Network error while saving update.");
    } finally {
      setSavingReply(false);
    }
  }

  function emailSkipLabel(reason?: string): string {
    switch (reason) {
      case "no_client_email":
        return "Email skipped (client did not provide an email address).";
      case "unverified_from_domain":
        return "Email skipped (verify kitchenpulse.in in Resend and set SUPPORT_FROM_EMAIL to email clients automatically).";
      case "missing_api_key":
        return "Email skipped (RESEND_API_KEY not configured).";
      default:
        return "Email could not be delivered (saved in ticket history).";
    }
  }

  if (authState === "checking") {
    return (
      <section className="min-h-screen bg-[#0f0e0d] text-[#b0aaa2] flex items-center justify-center pt-24">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-orange-500" />
        Checking session...
      </section>
    );
  }

  if (authState === "unauthenticated") {
    return (
      <section
        className="min-h-screen bg-[#0f0e0d] text-[#f2efe9] flex items-center justify-center px-5 pt-24 pb-20"
        style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
      >
        <div className="w-full max-w-md border border-white/[0.12] bg-[#171614] p-8 sm:p-10">
          <div className="w-11 h-11 flex items-center justify-center bg-orange-500/15 border border-orange-500/30 text-orange-400 mb-6">
            <Lock className="w-5 h-5" />
          </div>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-orange-500">
            Kitchen Pulse Team
          </p>
          <h1
            className="mt-1 text-[30px] font-bold text-[#f2efe9]"
            style={{
              fontFamily:
                "var(--font-playfair), 'Playfair Display', Georgia, serif",
            }}
          >
            Support Dashboard
          </h1>
          <p className="mt-2 text-[13px] text-[#b0aaa2]">
            Sign in with the support admin password to view and reply to client
            tickets.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-5">
            {loginError && (
              <div className="flex items-start gap-2.5 p-3.5 border border-red-500/40 bg-red-500/10 text-red-200 text-[13px]">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
                <span>{loginError}</span>
              </div>
            )}
            <div>
              <label
                htmlFor="adminPassword"
                className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#b0aaa2] mb-2"
              >
                Admin Password
              </label>
              <input
                id="adminPassword"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-[#0f0e0d] border border-white/[0.14] px-4 py-3 text-[14px] text-[#f2efe9] focus:border-orange-500/60 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.16em] cursor-pointer"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section
      className="min-h-screen bg-[#0f0e0d] text-[#f2efe9] pt-[92px] pb-20"
      style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top bar */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-6 border-b border-white/[0.10]">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-orange-500">
              Kitchen Pulse Support Desk
            </p>
            <h1
              className="mt-1 text-[32px] sm:text-[38px] font-bold text-[#f2efe9]"
              style={{
                fontFamily:
                  "var(--font-playfair), 'Playfair Display', Georgia, serif",
              }}
            >
              Client Issue Tickets
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {sheetUrl && (
              <a
                href={sheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 text-[11px] font-medium uppercase tracking-[0.14em] no-underline"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Open Google Sheet
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => void fetchTickets()}
              disabled={loadingTickets}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/[0.14] bg-[#171614] text-[#f2efe9] hover:border-orange-500/40 text-[11px] font-medium uppercase tracking-[0.14em] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingTickets ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/[0.14] text-[#b0aaa2] hover:text-white hover:border-white/30 text-[11px] font-medium uppercase tracking-[0.14em] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Integration status strip */}
        <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-[#b0aaa2]">
          <span
            className={`px-2.5 py-1 border ${
              emailConfigured
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/30 bg-amber-500/10 text-amber-300"
            }`}
          >
            Client Emails: {emailConfigured ? "Active" : "Pending Resend domain verification (SUPPORT_FROM_EMAIL)"}
          </span>
          <span
            className={`px-2.5 py-1 border ${
              sheetSyncConfigured
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/30 bg-amber-500/10 text-amber-300"
            }`}
          >
            Google Sheet Auto-Sync: {sheetSyncConfigured ? "Active" : "Pending Apps Script webhook (TICKETS_SHEET_WEBHOOK_URL)"}
          </span>
        </div>

        {/* Filters + Search */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(["All", ...TICKET_STATUSES] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] border cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-[#f97316] border-[#f97316] text-white"
                    : "bg-[#171614] border-white/[0.12] text-[#b0aaa2] hover:text-white"
                }`}
              >
                {st} ({counts[st]})
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#8c8680] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket ID, brand, outlet, phone..."
              className="w-full bg-[#171614] border border-white/[0.12] pl-10 pr-4 py-2.5 text-[13px] text-[#f2efe9] placeholder:text-[#6e6860] focus:border-orange-500/60 focus:outline-none"
            />
          </div>
        </div>

        {loadError && (
          <div className="mt-4 p-4 border border-red-500/40 bg-red-500/10 text-red-200 text-[13px]">
            {loadError}
          </div>
        )}

        {/* Master-Detail Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
          {/* Left: Ticket List */}
          <div className="border border-white/[0.10] bg-[#171614] divide-y divide-white/[0.08] max-h-[75vh] overflow-y-auto">
            {filteredTickets.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#8c8680]">
                {tickets.length === 0
                  ? "No client tickets yet."
                  : "No tickets match your filter."}
              </div>
            ) : (
              filteredTickets.map((t) => {
                const active = t.ticketId === selectedId;
                return (
                  <button
                    key={t.ticketId}
                    type="button"
                    onClick={() => setSelectedId(t.ticketId)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      active
                        ? "bg-[#24211e] border-l-2 border-l-orange-500"
                        : "hover:bg-[#1c1916]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] text-orange-400">
                        {t.ticketId}
                      </span>
                      <StatusBadge status={t.status} />
                    </div>
                    <p className="mt-1.5 text-[15px] font-medium text-[#f2efe9] truncate">
                      {t.brandName}
                    </p>
                    <p className="text-[12px] text-[#b0aaa2] truncate">
                      {t.outletLocation}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#8c8680]">
                      <span>{formatIst(t.createdAt)}</span>
                      <span>
                        {t.replies.length} {t.replies.length === 1 ? "reply" : "replies"}
                        {t.photos.length > 0 ? ` · ${t.photos.length} photo${t.photos.length > 1 ? "s" : ""}` : ""}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Ticket Detail */}
          <div className="border border-white/[0.10] bg-[#171614] p-6 sm:p-8">
            {!selectedTicket ? (
              <div className="py-16 text-center text-[14px] text-[#8c8680]">
                Select a ticket from the list to inspect details and reply.
              </div>
            ) : (
              <div className="space-y-7">
                {/* Detail Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-white/[0.10]">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[14px] text-orange-400">
                        {selectedTicket.ticketId}
                      </span>
                      <StatusBadge status={selectedTicket.status} />
                    </div>
                    <h2
                      className="mt-2 text-[26px] font-bold text-[#f2efe9]"
                      style={{
                        fontFamily:
                          "var(--font-playfair), 'Playfair Display', Georgia, serif",
                      }}
                    >
                      {selectedTicket.brandName}
                    </h2>
                    <p className="text-[14px] text-[#b0aaa2]">
                      {selectedTicket.outletLocation}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildAdminConfirmWhatsAppUrl(selectedTicket)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#25D366] hover:bg-[#1fb857] text-[#0f0e0d] text-[11px] font-semibold uppercase tracking-[0.12em] no-underline"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp Ticket No.
                    </a>
                    <a
                      href={`/support?ticket=${encodeURIComponent(selectedTicket.ticketId)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-white/[0.14] text-[#b0aaa2] hover:text-white text-[11px] uppercase tracking-[0.12em] no-underline"
                    >
                      Public Link
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Contact Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#0f0e0d] border border-white/[0.08] p-4 text-[13px]">
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-orange-400 flex-shrink-0" />
                    <a
                      href={`tel:+91${selectedTicket.contactNumber}`}
                      className="text-[#f2efe9] no-underline hover:text-orange-400"
                    >
                      {selectedTicket.contactDisplay}
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-orange-400 flex-shrink-0" />
                    {selectedTicket.email ? (
                      <a
                        href={`mailto:${selectedTicket.email}`}
                        className="text-[#f2efe9] no-underline hover:text-orange-400 truncate"
                      >
                        {selectedTicket.email}
                      </a>
                    ) : (
                      <span className="text-[#6e6860]">No email provided</span>
                    )}
                  </div>
                  <div className="text-[12px] text-[#8c8680]">
                    Created: {formatIst(selectedTicket.createdAt)}
                  </div>
                  <div className="text-[12px] text-[#8c8680]">
                    Updated: {formatIst(selectedTicket.updatedAt)}
                  </div>
                </div>

                {/* Issue Description */}
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-orange-500 mb-2">
                    Issue Description
                  </p>
                  <p className="p-4 bg-[#0f0e0d] border border-white/[0.08] text-[14px] leading-[1.75] text-[#f2efe9] whitespace-pre-wrap">
                    {selectedTicket.issueDescription}
                  </p>
                </div>

                {/* Photos */}
                {selectedTicket.photos.length > 0 && (
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-orange-500 mb-3">
                      Photos ({selectedTicket.photos.length})
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {selectedTicket.photos.map((photo) => (
                        <button
                          key={photo.url}
                          type="button"
                          onClick={() => setLightboxUrl(photo.url)}
                          className="border border-white/[0.12] bg-[#0f0e0d] overflow-hidden cursor-pointer group"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.url}
                            alt={photo.filename}
                            className="w-full h-28 object-cover group-hover:scale-105 transition-transform"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reply History */}
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-orange-500 mb-3">
                    Reply History ({selectedTicket.replies.length})
                  </p>
                  {selectedTicket.replies.length === 0 ? (
                    <p className="text-[13px] text-[#8c8680]">No replies sent yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedTicket.replies.map((r) => (
                        <div
                          key={r.id}
                          className="p-4 bg-[#0f0e0d] border-l-2 border-l-orange-500 border border-white/[0.08]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px]">
                            <div className="flex items-center gap-2">
                              <StatusBadge status={r.statusAfter} />
                              <span
                                className={
                                  r.emailSent ? "text-emerald-300" : "text-[#8c8680]"
                                }
                              >
                                {r.emailSent ? "Email sent" : "Email not sent"}
                              </span>
                            </div>
                            <span className="text-[#8c8680]">
                              {formatIst(r.createdAt)}
                            </span>
                          </div>
                          <p className="text-[14px] leading-[1.7] text-[#f2efe9] whitespace-pre-wrap">
                            {r.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Post-reply WhatsApp + Email feedback banner */}
                {lastFeedback && lastFeedback.ticketId === selectedTicket.ticketId && (
                  <div className="p-5 border border-emerald-500/40 bg-emerald-500/10 space-y-3">
                    <div className="flex items-start gap-2.5 text-[13px] text-emerald-200">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-400" />
                      <div>
                        <p className="font-medium">Update saved to ticket.</p>
                        <p className="text-[12px] text-[#b0aaa2] mt-0.5">
                          {lastFeedback.emailSent
                            ? `Email automatically sent to ${selectedTicket.email}.`
                            : emailSkipLabel(lastFeedback.emailSkipReason)}
                        </p>
                      </div>
                    </div>
                    {lastFeedback.whatsappReplyUrl && (
                      <a
                        href={lastFeedback.whatsappReplyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 bg-[#25D366] hover:bg-[#1fb857] text-[#0f0e0d] text-[12px] font-semibold uppercase tracking-[0.14em] no-underline"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Send Reply on WhatsApp
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}

                {/* Reply Form */}
                <form
                  onSubmit={handleReplySubmit}
                  className="pt-6 border-t border-white/[0.10] space-y-4"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-orange-500">
                    Reply / Update Status
                  </p>
                  {replyError && (
                    <div className="p-3.5 border border-red-500/40 bg-red-500/10 text-red-200 text-[13px]">
                      {replyError}
                    </div>
                  )}
                  <textarea
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your update for the client (e.g. technician visit time, part dispatch, resolution details)..."
                    className="w-full bg-[#0f0e0d] border border-white/[0.14] p-4 text-[14px] text-[#f2efe9] placeholder:text-[#6e6860] focus:border-orange-500/60 focus:outline-none resize-y"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <label
                        htmlFor="replyStatus"
                        className="text-[11px] uppercase tracking-[0.16em] text-[#b0aaa2]"
                      >
                        Set Status:
                      </label>
                      <select
                        id="replyStatus"
                        value={replyStatus}
                        onChange={(e) => setReplyStatus(e.target.value as TicketStatus)}
                        className="bg-[#0f0e0d] border border-white/[0.16] px-3.5 py-2 text-[13px] text-[#f2efe9] focus:border-orange-500/60 focus:outline-none"
                      >
                        {TICKET_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={savingReply}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.14em] cursor-pointer"
                    >
                      {savingReply ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          {replyText.trim()
                            ? selectedTicket.email && emailConfigured
                              ? "Save Reply & Email Client"
                              : "Save Reply"
                            : "Update Status"}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="Close image preview"
            className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="Ticket attachment"
            className="max-w-full max-h-[88vh] object-contain border border-white/15"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
