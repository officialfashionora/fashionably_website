"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

type BusinessType = "company" | "brand" | "shop" | "boutique";

type Business = {
  _id: string;
  name: string;
  businessType: BusinessType;
  description?: string;
  website?: string;
  logo?: string;
  address: {
    country: string;
    state: string;
    district: string;
    city: string;
    area?: string;
    streetAddress?: string;
    pincode?: string;
  };
};

type BusinessesResponse = {
  success?: boolean;
  businesses?: Business[];
  message?: string;
};

const businessTypes: { value: BusinessType | "all"; label: string }[] = [
  { value: "all", label: "All types" },
  { value: "company", label: "Companies" },
  { value: "brand", label: "Brands" },
  { value: "shop", label: "Shops" },
  { value: "boutique", label: "Boutiques" },
];

export default function FindItNearby() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [city, setCity] = useState("all");
  const [businessType, setBusinessType] = useState<BusinessType | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBusinesses() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/public/businesses", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data: BusinessesResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load associated businesses."
          );
        }

        setBusinesses(data.businesses || []);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load associated businesses."
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadBusinesses();
    return () => controller.abort();
  }, [retryCount]);

  const cities = useMemo(
    () =>
      [...new Set(businesses.map((business) => business.address.city.trim()))]
        .filter(Boolean)
        .sort((left, right) => left.localeCompare(right)),
    [businesses]
  );

  const filteredBusinesses = useMemo(
    () =>
      businesses.filter(
        (business) =>
          (city === "all" || business.address.city === city) &&
          (businessType === "all" || business.businessType === businessType)
      ),
    [businessType, businesses, city]
  );

  return (
    <section id="nearby" className="py-16 md:py-24">
      <Container>
        <Reveal className="mb-14 md:mb-16">
          <SectionHeading
            title="Find it"
            italic="nearby."
            note="Discover fashion brands, boutiques and shopping destinations worth exploring."
          />
        </Reveal>

        <div className="mb-7 flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-muted">
              Fashionora directory
            </p>
            <h3 className="mt-2 font-display text-3xl">Explore businesses</h3>
          </div>

          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:min-w-[460px]">
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-muted sm:col-span-2">
              Filter by
            </p>
            <FilterDropdown
              label="City"
              value={city}
              options={[
                { value: "all", label: "All cities" },
                ...cities.map((cityName) => ({
                  value: cityName,
                  label: cityName,
                })),
              ]}
              onChange={setCity}
            />
            <FilterDropdown
              label="Business type"
              value={businessType}
              options={businessTypes}
              onChange={(value) =>
                setBusinessType(value as BusinessType | "all")
              }
            />
          </div>
        </div>

        {!loading && !error && filteredBusinesses.length > 0 && (
          <p className="mb-5 text-xs text-muted">
            Showing {filteredBusinesses.length}{" "}
            {filteredBusinesses.length === 1 ? "business" : "businesses"}
            {city === "all" ? " across all locations" : ` in ${city}`}
          </p>
        )}

        {loading && (
          <div
            aria-label="Loading businesses"
            aria-busy="true"
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-5 sm:gap-5"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="w-[84%] max-w-[360px] shrink-0 snap-start overflow-hidden border border-line bg-paper sm:w-[46%] sm:max-w-none lg:w-[calc((100%-2.5rem)/3)]"
              >
                <div className="aspect-[4/3] animate-pulse bg-mist" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse bg-mist" />
                  <div className="h-3 w-1/2 animate-pulse bg-mist" />
                  <div className="h-3 w-full animate-pulse bg-mist" />
                  <div className="h-3 w-4/5 animate-pulse bg-mist" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex min-h-48 flex-col items-center justify-center border border-line bg-paper px-6 py-10 text-center"
          >
            <p className="font-display text-2xl">The directory is unavailable</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">{error}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 border-b border-ink pb-1 text-[10px] font-medium uppercase tracking-[0.14em] transition hover:text-muted"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && businesses.length === 0 && (
          <div className="flex min-h-48 flex-col items-center justify-center border border-line bg-paper px-6 py-10 text-center">
            <p className="font-display text-2xl">A considered list, coming soon</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">
              Fashionora-associated brands, boutiques and shopping destinations
              will appear here.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          businesses.length > 0 &&
          filteredBusinesses.length === 0 && (
            <div className="flex min-h-48 flex-col items-center justify-center border border-line bg-paper px-6 py-10 text-center">
              <p className="font-display text-2xl">
                {city !== "all"
                  ? `No businesses listed in ${city} yet`
                  : "No businesses match these filters"}
              </p>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                Try another city or business type to explore the directory.
              </p>
            </div>
          )}

        {!loading && !error && filteredBusinesses.length > 0 && (
          <div
            role="region"
            aria-label="Associated businesses"
            tabIndex={0}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-5 sm:gap-5"
          >
            {filteredBusinesses.map((business) => {
              const location = [
                business.address.area,
                business.address.district,
                business.address.state,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <article
                  key={business._id}
                  className="group flex h-full w-[84%] max-w-[360px] shrink-0 snap-start flex-col overflow-hidden border border-line bg-paper transition duration-300 hover:border-ink sm:w-[46%] sm:max-w-none lg:w-[calc((100%-2.5rem)/3)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                    {business.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={business.logo}
                        alt={`${business.name} logo`}
                        className="h-full w-full object-contain p-8 transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center">
                        <span className="font-display text-6xl text-muted">
                          {business.name.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="mt-2 text-[9px] uppercase tracking-[0.18em] text-muted">
                          Fashionora directory
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="w-fit border border-line px-2 py-1 text-[9px] uppercase tracking-[0.14em] text-muted">
                      {business.businessType}
                    </span>
                    <h5 className="mt-3 font-display text-2xl leading-tight">
                      {business.name}
                    </h5>

                    <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted">
                      <svg
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <span>
                        {business.address.city}
                        {location ? ` · ${location}` : ""}
                      </span>
                    </p>

                    {business.description && (
                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted">
                        {business.description}
                      </p>
                    )}

                    {business.website && (
                      <a
                        href={business.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-block w-fit border-b border-ink pb-1 pt-5 text-[10px] font-medium uppercase tracking-[0.14em] transition hover:text-muted"
                      >
                        Visit website ↗
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const focusOnOpen = useRef(false);
  const menuId = useId();
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );

  useEffect(() => {
    if (!open) return;

    function closeOnOutsidePointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  useEffect(() => {
    if (!open || !focusOnOpen.current) return;
    const frame = window.requestAnimationFrame(() => {
      optionRefs.current[activeIndex]?.focus();
      focusOnOpen.current = false;
    });

    return () => window.cancelAnimationFrame(frame);
  }, [activeIndex, open]);

  function focusOption(index: number) {
    const nextIndex = Math.max(0, Math.min(index, options.length - 1));
    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  }

  function openFromKeyboard(index: number) {
    setActiveIndex(index);
    focusOnOpen.current = true;
    setOpen(true);
  }

  function handleTriggerKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>
  ) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();

    if (!open) {
      openFromKeyboard(selectedIndex);
      return;
    }

    focusOption(
      event.key === "ArrowDown" ? activeIndex + 1 : activeIndex - 1
    );
  }

  function handleOptionKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOption(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOption(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusOption(options.length - 1);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <span className="mb-2 block text-[9px] font-medium uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Filter by ${label.toLowerCase()}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            setActiveIndex(selectedIndex);
            setOpen(true);
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className="flex w-full items-center justify-between gap-3 rounded-md border border-[#dedede] bg-white px-3.5 py-3 text-left text-sm text-black outline-none transition hover:border-[#b8b8b8] focus-visible:ring-2 focus-visible:ring-black/20"
      >
        <span>{options.find((option) => option.value === value)?.label}</span>
        <svg
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="m5 7.5 5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        id={menuId}
        role="menu"
        aria-label={`${label} options`}
        aria-hidden={!open}
        className={`absolute left-0 right-0 top-[calc(100%+0.5rem)] z-30 max-h-60 origin-top overflow-y-auto rounded-md border border-[#e5e5e5] bg-white p-1.5 shadow-lg transition-[opacity,transform] duration-150 ease-out ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-[.98] opacity-0"
        }`}
      >
        {options.map((option, index) => {
          const selected = option.value === value;

          return (
            <button
              key={option.value}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={selected}
              tabIndex={open && index === activeIndex ? 0 : -1}
              onFocus={() => setActiveIndex(index)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="flex w-full items-center justify-between gap-3 rounded px-3 py-2.5 text-left text-sm text-black transition-colors hover:bg-[#f3f3f3] focus-visible:bg-[#f3f3f3] focus-visible:outline-none"
            >
              <span>{option.label}</span>
              {selected && (
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path
                    d="m4.5 10 3.5 3.5 7.5-7.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
