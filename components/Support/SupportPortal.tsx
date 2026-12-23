"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  ImagePlus,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  MAX_PHOTOS,
  SUPPORT_PHONE_DISPLAY,
  formatIst,
  normalizeIndianMobile,
  normalizeTicketId,
  type PublicTicketView,
} from "@/lib/tickets/types";
import { StatusBadge } from "@/components/Support/StatusBadge";
import {
  looksLikeImage,
  preparePhotosForUpload,
} from "@/lib/tickets/compressPhotos";

type FieldId = "contactNumber" | "brandName" | "outletLocation" | "email" | "issueDescription";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Tab = "raise" | "track";

interface LocalPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface CreatedResponse {
  ticket: PublicTicketView;
  statusUrl: string;
  whatsappUrl: string;
  emailStatus: {
    internalSent: boolean;
    clientSent: boolean;
    clientReason?: string;
  };
}

export default function SupportPortal() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialTicketParam = searchParams.get("ticket")?.trim() || "";

  const [tab, setTab] = useState<Tab>(initialTicketParam ? "track" : "raise");

  // Raise form state
  const [contactNumber, setContactNumber] = useState("");
  const [brandName, setBrandName] = useState("");
  const [outletLocation, setOutletLocation] = useState("");
  const [email, setEmail] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [preparingPhotos, setPreparingPhotos] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<FieldId | null>(null);
  // Bumped on every failed attempt so the error scrolls into view even if the message repeats.
  const [errorNonce, setErrorNonce] = useState(0);
  const [created, setCreated] = useState<CreatedResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const submitErrorRef = useRef<HTMLDivElement>(null);
  const photoErrorRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const submitLockRef = useRef(false);

  // Track status state
  const [lookupId, setLookupId] = useState(initialTicketParam);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [trackedTicket, setTrackedTicket] = useState<PublicTicketView | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Cleanup preview object URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchTicketStatus = useCallback(async (rawId: string, updateUrl = false) => {
    const id = normalizeTicketId(rawId);
    if (!id) {
      setLookupError("Enter your ticket number (e.g. KPT-261222-A7B9).");
      return;
    }
    setLookupId(id);
    setLookupError(null);
    setLookupLoading(true);
    try {
      const res = await fetch(`/api/support/tickets/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as { ticket?: PublicTicketView; error?: string };
      if (!res.ok || !data.ticket) {
        setTrackedTicket(null);
        setLookupError(data.error || "Could not find that ticket number.");
      } else {
        setTrackedTicket(data.ticket);
        if (updateUrl) {
          router.replace(`/support?ticket=${encodeURIComponent(id)}`, { scroll: false });
        }
      }
    } catch {
      setLookupError("Network error while checking status. Please try again.");
    } finally {
      setLookupLoading(false);
    }
  }, [router]);

  // Auto-load ticket when URL has ?ticket=...
  useEffect(() => {
    if (initialTicketParam) {
      setTab("track");
      void fetchTicketStatus(initialTicketParam, false);
    }
  }, [initialTicketParam, fetchTicketStatus]);

  function addFiles(fileList: FileList | File[]) {
    setPhotoError(null);
    const incoming = Array.from(fileList);
    const next: LocalPhoto[] = [...photos];
    const problems: string[] = [];

    for (const file of incoming) {
      if (next.length >= MAX_PHOTOS) {
        problems.push(`You can attach up to ${MAX_PHOTOS} photos. Extra photos were not added.`);
        break;
      }
      if (!looksLikeImage(file)) {
        problems.push(`"${file.name}" is not an image file.`);
        continue;
      }
      // No size rejection here: large photos are compressed in the browser on submit.
      next.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    setPhotos(next);
    if (problems.length) {
      setPhotoError(problems.join(" "));
      requestAnimationFrame(() => {
        photoErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  function showSubmitError(message: string, field: FieldId | null = null) {
    setFormError(message);
    setInvalidField(field);
    setErrorNonce((n) => n + 1);
  }

  // After a failed submit, bring the error next to the Submit button into view.
  useEffect(() => {
    if (!formError || errorNonce === 0) return;
    const t = window.setTimeout(() => {
      submitErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
    return () => window.clearTimeout(t);
  }, [formError, errorNonce]);

  // Bring the success screen (ticket number) into view.
  useEffect(() => {
    if (!created) return;
    const t = window.setTimeout(() => {
      successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => window.clearTimeout(t);
  }, [created]);

  function clearFieldError(field: FieldId) {
    if (invalidField === field) {
      setInvalidField(null);
      setFormError(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitLockRef.current) return;
    setFormError(null);
    setInvalidField(null);

    if (!contactNumber.trim()) {
      showSubmitError("Please enter your contact number.", "contactNumber");
      return;
    }
    if (!normalizeIndianMobile(contactNumber)) {
      showSubmitError(
        "Please enter a valid 10-digit Indian mobile number (e.g. 98765 43210).",
        "contactNumber",
      );
      return;
    }
    if (brandName.trim().length < 2) {
      showSubmitError("Please enter your brand name.", "brandName");
      return;
    }
    if (outletLocation.trim().length < 2) {
      showSubmitError("Please enter the outlet location.", "outletLocation");
      return;
    }
    if (email.trim() && !EMAIL_RE.test(email.trim())) {
      showSubmitError(
        "Please enter a valid email address, or leave the email field blank.",
        "email",
      );
      return;
    }
    if (issueDescription.trim().length < 5) {
      showSubmitError(
        "Please describe the issue in a bit more detail (at least 5 characters).",
        "issueDescription",
      );
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      // Compress photos in the browser so the upload stays under the hosting limit.
      let uploadPhotos: File[] = photos.map((p) => p.file);
      if (photos.length > 0) {
        setPreparingPhotos(true);
        try {
          const prepared = await preparePhotosForUpload(uploadPhotos);
          if (prepared.error) {
            setPhotoError(prepared.error);
            showSubmitError(prepared.error);
            return;
          }
          uploadPhotos = prepared.files;
        } catch {
          const msg =
            "We couldn't prepare your photos for upload. Please remove them and try again, or submit without photos.";
          setPhotoError(msg);
          showSubmitError(msg);
          return;
        } finally {
          setPreparingPhotos(false);
        }
      }

      const fd = new FormData();
      fd.set("contactNumber", contactNumber.trim());
      fd.set("brandName", brandName.trim());
      fd.set("outletLocation", outletLocation.trim());
      fd.set("issueDescription", issueDescription.trim());
      if (email.trim()) fd.set("email", email.trim());
      uploadPhotos.forEach((file, i) => {
        fd.append("photos", file, file.name || `photo-${i + 1}.jpg`);
      });

      let res: Response;
      try {
        res = await fetch("/api/support/tickets", {
          method: "POST",
          body: fd,
        });
      } catch {
        showSubmitError(
          "Could not reach the server. Please check your internet connection and try again, or WhatsApp us.",
        );
        return;
      }

      // Parse safely: errors from the hosting layer (e.g. 413) are plain text, not JSON.
      const raw = await res.text().catch(() => "");
      let data: (Partial<CreatedResponse> & { error?: string }) | null = null;
      try {
        data = raw ? (JSON.parse(raw) as Partial<CreatedResponse> & { error?: string }) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data?.ticket) {
        if (data?.error) {
          showSubmitError(data.error);
        } else if (res.status === 413) {
          showSubmitError(
            "Your photos are too large to upload. Please remove a photo or try smaller photos, then submit again.",
          );
        } else if (res.status === 429) {
          showSubmitError("Too many attempts. Please wait a minute and try again, or WhatsApp us.");
        } else if (res.status >= 500) {
          showSubmitError(
            `The server couldn't save your ticket (error ${res.status}). Please try again in a moment, or WhatsApp us.`,
          );
        } else {
          showSubmitError(
            `Could not submit your ticket (error ${res.status}). Please try again, or WhatsApp us.`,
          );
        }
        return;
      }

      setCreated(data as CreatedResponse);
      setPhotoError(null);
      // Clear form
      setContactNumber("");
      setBrandName("");
      setOutletLocation("");
      setEmail("");
      setIssueDescription("");
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPhotos([]);
    } catch {
      showSubmitError(
        "Something went wrong while submitting. Please try again, or WhatsApp us.",
      );
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
      setPreparingPhotos(false);
    }
  }

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard blocked in some non-HTTPS contexts
    }
  }

  function openTrackedFromConfirmation(ticketId: string) {
    setTab("track");
    void fetchTicketStatus(ticketId, true);
  }

  const fieldClass = (field: FieldId) =>
    `${inputClass} ${
      invalidField === field
        ? "!border-red-500 ring-1 ring-red-500/60"
        : ""
    }`;
  const inputClass =
    "w-full bg-[#171614] border border-white/[0.12] px-4 py-3 text-[14px] text-[#f2efe9] placeholder:text-[#6e6860] focus:border-orange-500/60 focus:bg-[#1c1916] focus:outline-none transition-colors";
  const labelClass =
    "block text-[10px] font-medium uppercase tracking-[0.2em] text-[#b0aaa2] mb-2";

  return (
    <section
      className="relative min-h-screen bg-[#0f0e0d] text-[#f2efe9] pt-[96px] pb-44 sm:pb-24"
      style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
    >
      {/* Subtle warm radial glow */}
      <div
        className="pointer-events-none absolute top-0 right-0 w-[460px] h-[460px] opacity-60"
        style={{
          background:
            "radial-gradient(ellipse, rgba(249,115,22,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-[2] max-w-4xl mx-auto px-5 sm:px-10">
        {/* Header */}
        <div className="pb-10 border-b border-white/[0.10]">
          <span className="inline-flex items-center gap-2.5 text-[11px] font-medium tracking-[0.22em] uppercase text-orange-500 mb-5">
            <span className="w-8 h-px bg-orange-500 inline-block" />
            Client Support Portal
          </span>
          <h1
            className="text-[clamp(34px,5vw,56px)] font-bold leading-[1.08] tracking-[-0.02em] text-[#f2efe9]"
            style={{
              fontFamily:
                "var(--font-playfair), 'Playfair Display', Georgia, serif",
            }}
          >
            Raise an Issue.{" "}
            <em className="text-orange-500" style={{ fontStyle: "italic" }}>
              Track Every Update.
            </em>
          </h1>
          <p className="mt-4 text-[15px] font-light leading-[1.75] text-[#b0aaa2] max-w-2xl">
            Existing Kitchen Pulse clients can report equipment, HVAC, or fit-out
            issues here in under a minute. You&apos;ll get a ticket number right
            away to track progress and replies.
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-8 grid grid-cols-2 border border-white/[0.12] bg-[#171614]">
          <button
            type="button"
            onClick={() => setTab("raise")}
            className={`py-4 px-4 text-[12px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer ${
              tab === "raise"
                ? "bg-[#f97316] text-white"
                : "text-[#b0aaa2] hover:text-[#f2efe9] hover:bg-[#1c1916]"
            }`}
          >
            Raise an Issue
          </button>
          <button
            type="button"
            onClick={() => setTab("track")}
            className={`py-4 px-4 text-[12px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer border-l border-white/[0.12] ${
              tab === "track"
                ? "bg-[#f97316] text-white"
                : "text-[#b0aaa2] hover:text-[#f2efe9] hover:bg-[#1c1916]"
            }`}
          >
            Check Ticket Status
          </button>
        </div>

        {/* TAB 1: RAISE AN ISSUE */}
        {tab === "raise" && (
          <div className="mt-8">
            {created ? (
              <div
                ref={successRef}
                role="status"
                aria-live="polite"
                className="scroll-mt-32 border border-orange-500/30 bg-[#171614] p-6 sm:p-10"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 flex-shrink-0 flex items-center justify-center bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300">
                      Ticket Logged Successfully
                    </p>
                    <h2
                      className="mt-1 text-[26px] sm:text-[32px] font-bold text-[#f2efe9]"
                      style={{
                        fontFamily:
                          "var(--font-playfair), 'Playfair Display', Georgia, serif",
                      }}
                    >
                      We&apos;re on it.
                    </h2>
                    <p className="mt-2 text-[14px] text-[#b0aaa2] leading-relaxed">
                      Save your ticket number below to check live status and team
                      replies anytime.
                    </p>
                  </div>
                </div>

                {/* Ticket ID Box */}
                <div className="mt-7 p-5 bg-[#0f0e0d] border border-white/[0.12] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#8c8680]">
                      Your Ticket Number
                    </p>
                    <p className="mt-1 font-mono text-[24px] sm:text-[28px] font-semibold tracking-wider text-orange-400">
                      {created.ticket.ticketId}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => copyText("id", created.ticket.ticketId)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] border border-white/[0.16] text-[#f2efe9] hover:border-orange-500/50 hover:bg-[#1c1916] cursor-pointer"
                    >
                      {copiedKey === "id" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Ticket No.
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText("url", created.statusUrl)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] border border-white/[0.16] text-[#b0aaa2] hover:text-[#f2efe9] hover:border-white/30 cursor-pointer"
                    >
                      {copiedKey === "url" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          Link Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Status Link
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Primary Actions */}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <a
                    href={created.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 bg-[#25D366] hover:bg-[#1fb857] text-[#0f0e0d] text-[12px] font-semibold uppercase tracking-[0.14em] no-underline transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Ticket on WhatsApp
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openTrackedFromConfirmation(created.ticket.ticketId)}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 bg-[#f97316] hover:bg-[#ea580c] text-white text-[12px] font-medium uppercase tracking-[0.14em] cursor-pointer transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    View Ticket Status
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreated(null)}
                    className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 border border-white/[0.14] text-[#b0aaa2] hover:text-[#f2efe9] hover:border-white/30 text-[12px] font-medium uppercase tracking-[0.14em] cursor-pointer transition-colors"
                  >
                    Raise Another Issue
                  </button>
                </div>

                {created.emailStatus.clientSent && (
                  <p className="mt-5 text-[13px] text-emerald-300/90">
                    A confirmation email with your ticket number and tracking link has
                    also been sent to your email address.
                  </p>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="border border-white/[0.10] bg-[#171614] p-6 sm:p-10 space-y-6"
              >

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="contactNumber" className={labelClass}>
                      Contact Number <span className="text-orange-500">*</span>
                    </label>
                    <input
                      id="contactNumber"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      aria-invalid={invalidField === "contactNumber" || undefined}
                      value={contactNumber}
                      onChange={(e) => {
                        setContactNumber(e.target.value);
                        clearFieldError("contactNumber");
                      }}
                      placeholder="e.g. 98765 43210"
                      className={fieldClass("contactNumber")}
                    />
                    <p className="mt-1.5 text-[11px] text-[#8c8680]">
                      10-digit Indian mobile number (for WhatsApp &amp; call updates)
                    </p>
                  </div>

                  <div>
                    <label htmlFor="brandName" className={labelClass}>
                      Brand Name <span className="text-orange-500">*</span>
                    </label>
                    <input
                      id="brandName"
                      type="text"
                      required
                      maxLength={120}
                      aria-invalid={invalidField === "brandName" || undefined}
                      value={brandName}
                      onChange={(e) => {
                        setBrandName(e.target.value);
                        clearFieldError("brandName");
                      }}
                      placeholder="e.g. Presto, Urban Tadka"
                      className={fieldClass("brandName")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="outletLocation" className={labelClass}>
                      Outlet Location <span className="text-orange-500">*</span>
                    </label>
                    <input
                      id="outletLocation"
                      type="text"
                      required
                      maxLength={200}
                      aria-invalid={invalidField === "outletLocation" || undefined}
                      value={outletLocation}
                      onChange={(e) => {
                        setOutletLocation(e.target.value);
                        clearFieldError("outletLocation");
                      }}
                      placeholder="e.g. Koramangala, Bengaluru"
                      className={fieldClass("outletLocation")}
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email ID <span className="text-[#6e6860] normal-case tracking-normal">(Optional)</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      maxLength={160}
                      aria-invalid={invalidField === "email" || undefined}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError("email");
                      }}
                      placeholder="you@yourbrand.com"
                      className={fieldClass("email")}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="issueDescription" className={labelClass}>
                    Issue Description <span className="text-orange-500">*</span>
                  </label>
                  <textarea
                    id="issueDescription"
                    rows={5}
                    required
                    maxLength={3000}
                    aria-invalid={invalidField === "issueDescription" || undefined}
                    value={issueDescription}
                    onChange={(e) => {
                      setIssueDescription(e.target.value);
                      clearFieldError("issueDescription");
                    }}
                    placeholder="Describe the equipment, HVAC, electrical, or fit-out issue, when it started, and any error codes..."
                    className={`${fieldClass("issueDescription")} resize-y`}
                  />
                </div>

                {/* Photo upload */}
                <div>
                  <label className={labelClass}>
                    Photos of the Issue{" "}
                    <span className="text-[#6e6860] normal-case tracking-normal">
                      (Optional — up to {MAX_PHOTOS} photos; large photos are compressed automatically)
                    </span>
                  </label>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border border-dashed p-6 text-center cursor-pointer transition-colors ${
                      dragActive
                        ? "border-orange-500 bg-orange-500/10"
                        : "border-white/[0.18] bg-[#0f0e0d] hover:border-orange-500/50"
                    }`}
                  >
                    <ImagePlus className="w-7 h-7 mx-auto text-orange-400 mb-2" />
                    <p className="text-[13px] text-[#f2efe9]">
                      Tap to upload photos or drag &amp; drop here
                    </p>
                    <p className="mt-1 text-[11px] text-[#8c8680]">
                      JPG, PNG, WebP, or HEIC • {photos.length}/{MAX_PHOTOS} added
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) addFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </div>

                  {photos.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {photos.map((p) => (
                        <div
                          key={p.id}
                          className="relative group border border-white/[0.12] bg-[#0f0e0d] overflow-hidden"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.previewUrl}
                            alt={p.file.name}
                            className="w-full h-24 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(p.id)}
                            aria-label={`Remove ${p.file.name}`}
                            className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center bg-black/80 text-white hover:bg-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <p className="px-2 py-1 text-[10px] text-[#8c8680] truncate">
                            {p.file.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {photos.length > 0 && (
                    <p className="mt-2 text-[11px] text-[#8c8680]">
                      {photos.length} photo{photos.length === 1 ? "" : "s"} attached (
                      {formatMb(photos.reduce((s, p) => s + p.file.size, 0))} before compression).
                      Large photos are compressed automatically when you submit.
                    </p>
                  )}
                  {photoError && (
                    <div
                      ref={photoErrorRef}
                      role="alert"
                      className="mt-3 flex items-start gap-2.5 p-3 border border-red-500/40 bg-red-500/10 text-red-200 text-[13px]"
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
                      <span>{photoError}</span>
                    </div>
                  )}
                </div>

                {/* Submit error: shown right above the Submit button so it is visible on phones */}
                {formError && (
                  <div
                    ref={submitErrorRef}
                    role="alert"
                    aria-live="assertive"
                    data-testid="support-submit-error"
                    className="flex items-start gap-3 p-4 border border-red-500/50 bg-red-500/10 text-red-200 text-[14px] leading-relaxed"
                  >
                    <AlertCircle className="w-4 h-4 mt-1 flex-shrink-0 text-red-400" />
                    <span>
                      <strong className="font-semibold text-red-100">Ticket not submitted. </strong>
                      {formError}
                      {invalidField && (
                        <button
                          type="button"
                          onClick={() => {
                            const el = document.getElementById(invalidField);
                            el?.scrollIntoView({ behavior: "smooth", block: "center" });
                            (el as HTMLElement | null)?.focus({ preventScroll: true });
                          }}
                          className="ml-2 underline text-red-100 cursor-pointer"
                        >
                          Go to field
                        </button>
                      )}
                    </span>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/[0.08]">
                  <p className="text-[12px] text-[#8c8680]">
                    Urgent breakdown? Call or WhatsApp{" "}
                    <a
                      href="tel:+919082736776"
                      className="text-orange-400 no-underline hover:underline"
                    >
                      {SUPPORT_PHONE_DISPLAY}
                    </a>
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 py-3 bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.16em] cursor-pointer transition-colors"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {preparingPhotos ? "Preparing Photos..." : "Submitting Ticket..."}
                      </>
                    ) : (
                      "Submit Issue Ticket"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 2: CHECK TICKET STATUS */}
        {tab === "track" && (
          <div className="mt-8 space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void fetchTicketStatus(lookupId, true);
              }}
              className="border border-white/[0.10] bg-[#171614] p-6 sm:p-8"
            >
              <label htmlFor="ticketLookup" className={labelClass}>
                Enter Your Ticket Number
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="ticketLookup"
                  type="text"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value.toUpperCase())}
                  placeholder="KPT-261222-XXXX"
                  className={`${inputClass} font-mono tracking-wider`}
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.16em] cursor-pointer whitespace-nowrap"
                >
                  {lookupLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  Check Status
                </button>
              </div>
              {lookupError && (
                <div className="mt-4 flex items-start gap-2.5 p-3.5 border border-red-500/40 bg-red-500/10 text-red-200 text-[13px]">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
                  <span>{lookupError}</span>
                </div>
              )}
            </form>

            {trackedTicket && (
              <div className="border border-white/[0.10] bg-[#171614] p-6 sm:p-10 space-y-8">
                {/* Ticket Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-white/[0.10]">
                  <div>
                    <p className="font-mono text-[13px] tracking-wider text-orange-400">
                      {trackedTicket.ticketId}
                    </p>
                    <h2
                      className="mt-1 text-[26px] sm:text-[30px] font-bold text-[#f2efe9]"
                      style={{
                        fontFamily:
                          "var(--font-playfair), 'Playfair Display', Georgia, serif",
                      }}
                    >
                      {trackedTicket.brandName}
                    </h2>
                    <p className="mt-1 text-[14px] text-[#b0aaa2]">
                      {trackedTicket.outletLocation}
                    </p>
                  </div>
                  <div className="flex flex-col sm:items-end gap-2">
                    <StatusBadge status={trackedTicket.status} />
                    <p className="text-[11px] text-[#8c8680] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Updated {formatIst(trackedTicket.updatedAt)}
                    </p>
                  </div>
                </div>

                {/* Issue Description */}
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-orange-500 mb-2">
                    Reported Issue
                  </p>
                  <p className="text-[14px] leading-[1.8] text-[#f2efe9] whitespace-pre-wrap bg-[#0f0e0d] border border-white/[0.08] p-5">
                    {trackedTicket.issueDescription}
                  </p>
                  <p className="mt-2 text-[11px] text-[#8c8680]">
                    Raised on {formatIst(trackedTicket.createdAt)}
                  </p>
                </div>

                {/* Photos */}
                {trackedTicket.photos.length > 0 && (
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-orange-500 mb-3">
                      Attached Photos ({trackedTicket.photos.length})
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {trackedTicket.photos.map((photo) => (
                        <button
                          key={photo.url}
                          type="button"
                          onClick={() => setLightboxUrl(photo.url)}
                          className="group relative border border-white/[0.12] bg-[#0f0e0d] overflow-hidden cursor-pointer text-left"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.url}
                            alt={photo.filename}
                            className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Replies Timeline */}
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-orange-500 mb-4">
                    Updates from Kitchen Pulse ({trackedTicket.replies.length})
                  </p>
                  {trackedTicket.replies.length === 0 ? (
                    <div className="p-5 bg-[#0f0e0d] border border-white/[0.08] text-[13px] text-[#b0aaa2]">
                      Our team has received your ticket and will post an update here
                      shortly.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {trackedTicket.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="p-5 bg-[#0f0e0d] border-l-2 border-l-orange-500 border border-white/[0.08]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-orange-400">
                              Kitchen Pulse Support
                            </span>
                            <div className="flex items-center gap-2.5">
                              <StatusBadge status={reply.statusAfter} />
                              <span className="text-[11px] text-[#8c8680]">
                                {formatIst(reply.createdAt)}
                              </span>
                            </div>
                          </div>
                          <p className="text-[14px] leading-[1.75] text-[#f2efe9] whitespace-pre-wrap">
                            {reply.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Photo Lightbox */}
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
            alt="Issue attachment"
            className="max-w-full max-h-[88vh] object-contain border border-white/15"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
