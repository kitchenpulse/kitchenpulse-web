export default function ShopSearch({
  size = "header",
  defaultValue = "",
}: {
  size?: "header" | "hero";
  defaultValue?: string;
}) {
  const hero = size === "hero";
  return (
    <form action="/shop" method="get" className={`flex w-full ${hero ? "max-w-2xl flex-col sm:flex-row" : "max-w-xl"}`} role="search">
      <label className="sr-only" htmlFor={hero ? "shop-hero-q" : "shop-header-q"}>
        Search The Pulse Pantry
      </label>
      <input
        id={hero ? "shop-hero-q" : "shop-header-q"}
        name="q"
        defaultValue={defaultValue}
        placeholder="Search equipment, smallwares, brands…"
        className={`min-w-0 flex-1 border border-[#e0d8cc] bg-white text-[#171614] placeholder:text-[#8c8680] focus:border-orange-500 focus:outline-none ${
          hero ? "rounded-sm sm:rounded-l-sm sm:rounded-r-none px-4 py-3.5 text-base" : "rounded-l-sm px-3 py-2 text-sm"
        }`}
      />
      <button
        type="submit"
        className={`shrink-0 bg-[#171614] font-medium uppercase tracking-[0.12em] text-white hover:bg-[#2a2724] ${
          hero ? "mt-2 min-h-[44px] rounded-sm sm:mt-0 sm:rounded-l-none sm:rounded-r-sm px-6 text-[12px]" : "rounded-r-sm px-4 text-[11px]"
        }`}
      >
        Search
      </button>
    </form>
  );
}
