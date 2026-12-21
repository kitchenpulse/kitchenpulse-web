import { FileText, Phone, Truck, Wrench } from "lucide-react";

const BADGES = [
  { icon: Truck, title: "Pan-India delivery", body: "We ship commercial kitchen equipment across India." },
  { icon: FileText, title: "GST invoice", body: "Every order is billed with a GST invoice." },
  { icon: Phone, title: "Order confirmed on a call", body: "Our team calls to confirm the order and logistics." },
  { icon: Wrench, title: "Installation available", body: "Ask us to arrange installation where the equipment needs it." },
];

export default function TrustBadges() {
  return (
    <section className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {BADGES.map(({ icon: Icon, title, body }) => (
        <div key={title} className="rounded-sm border border-[#e8e0d4] bg-white p-4">
          <Icon size={18} className="text-[#0f766e]" aria-hidden />
          <p className="mt-3 text-sm font-medium text-[#171614]">{title}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#6e6860]">{body}</p>
        </div>
      ))}
    </section>
  );
}
