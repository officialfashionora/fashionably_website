"use client";

import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { menu } from "@/data/navigation";

const suggestions = menu.map((item) => item.label);

export default function SearchBox({ query }: { query: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(query);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const options = useMemo(() => {
    const normalized = value.trim().toLocaleLowerCase();
    const matches = suggestions.filter((suggestion) =>
      suggestion.toLocaleLowerCase().includes(normalized)
    );
    if (!normalized) return matches.slice(0, 6);
    return [`Search for “${value.trim()}”`, ...matches.slice(0, 5)];
  }, [value]);

  function search(term = value) {
    const normalized = term.trim();
    if (!normalized) {
      setOpen(true);
      inputRef.current?.focus();
      return;
    }

    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(normalized.slice(0, 100))}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    search();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open || options.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + options.length) % options.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) {
        search(
          option.startsWith("Search for “")
            ? value
            : option
        );
      }
    }
  }

  return (
    <div className="relative mx-auto mt-8 w-full max-w-3xl">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="relative z-20 flex items-center rounded-full border border-stone-300 bg-white p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.05)] transition focus-within:border-stone-500 focus-within:shadow-[0_10px_32px_rgba(0,0,0,0.08)]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="ml-3 h-5 w-5 shrink-0 text-stone-500 sm:ml-4"
          fill="none"
        >
          <circle
            cx="10.8"
            cy="10.8"
            r="6.8"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="m16 16 4.2 4.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
        <label className="sr-only" htmlFor="site-search">
          Search Fashionora
        </label>
        <input
          ref={inputRef}
          id="site-search"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="fashionora-search-options"
          autoComplete="off"
          value={value}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setValue(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search stories, products and more"
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-stone-400 sm:px-4 sm:text-base"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setOpen(true);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-800"
          >
            ×
          </button>
        ) : null}
        <button
          type="submit"
          onClick={(event) => {
            if (!value.trim()) {
              event.preventDefault();
              setOpen(true);
              inputRef.current?.focus();
            }
          }}
          className="rounded-full bg-ink px-5 py-3 text-xs font-medium text-white transition hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 sm:px-7"
        >
          Search
        </button>
      </form>

      {open && options.length ? (
        <>
          <button
            type="button"
            aria-label="Close search suggestions"
            tabIndex={-1}
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            id="fashionora-search-options"
            role="listbox"
            aria-label="Search suggestions"
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border border-stone-200 bg-white p-2 text-left shadow-[0_16px_40px_rgba(0,0,0,0.12)]"
          >
            <p className="px-3 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-stone-400">
              {value.trim() ? "Suggestions" : "Popular searches"}
            </p>
            {options.map((option, index) => {
              const isSearchAction = option.startsWith("Search for “");
              const label = isSearchAction
                ? `Search for “${value.trim()}”`
                : option;
              return (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => search(isSearchAction ? value : option)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    index === activeIndex
                      ? "bg-stone-100 text-stone-950"
                      : "text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="h-4 w-4 shrink-0 text-stone-400"
                    fill="none"
                  >
                    {isSearchAction ? (
                      <>
                        <circle
                          cx="8.5"
                          cy="8.5"
                          r="5.5"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                        <path
                          d="m12.5 12.5 4 4"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <path
                        d="M3.5 5.5h13M3.5 10h13M3.5 14.5h8"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    )}
                  </svg>
                  <span className="flex-1">{label}</span>
                  <span aria-hidden="true" className="text-stone-400">
                    ↗
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
