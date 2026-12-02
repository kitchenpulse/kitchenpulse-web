import type { ReactNode } from "react";
import { dmSans, shopMainClass, shopSectionClass } from "./styles";

export default function ShopShell({
  children,
  narrow,
}: {
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <main className={shopMainClass} style={dmSans}>
      <section className={narrow ? shopSectionClass.replace("max-w-7xl", "max-w-6xl") + " md:pb-16" : shopSectionClass}>
        {children}
      </section>
    </main>
  );
}
