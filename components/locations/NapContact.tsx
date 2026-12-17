import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  REGISTERED_OFFICE_ADDRESS,
} from "@/lib/locations/constants";
import { linkClass } from "./LocationStyles";

/** The registered office is in Kamothe, Panvel (Raigad). Clients do not visit
 *  it, so label it as the registered office. Show it only on Mumbai / Navi
 *  Mumbai pages and on the locations index. */
const CITIES_WITH_OFFICE = new Set(["mumbai", "navi-mumbai"]);

export default function NapContact({ citySlug }: { citySlug?: string }) {
  const showAddress =
    citySlug === undefined || CITIES_WITH_OFFICE.has(citySlug);

  return (
    <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#b0aaa2]">
      Contact:{" "}
      <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
        {CONTACT_EMAIL}
      </a>
      {" · "}
      <a href="tel:+919167636653" className={linkClass}>
        {CONTACT_PHONE_DISPLAY}
      </a>
      {showAddress ? (
        <>
          <br />
          Registered office: {REGISTERED_OFFICE_ADDRESS}
        </>
      ) : null}
    </p>
  );
}
