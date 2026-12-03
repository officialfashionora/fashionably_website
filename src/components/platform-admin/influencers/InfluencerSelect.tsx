"use client";

import Image from "next/image";
import {
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

export type InfluencerSelectOption = {
  value: string;
  label: string;
  description?: string;
  image?: string;
  disabled?: boolean;
};

export default function InfluencerSelect({
  label,
  value,
  options,
  placeholder,
  onChange,
  disabled = false,
  className = "",
}: {
  label: string;
  value: string;
  options: InfluencerSelectOption[];
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
  const listboxId = `influencer-select-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  useEffect(() => {
    if (!open) return;
    const focusIndex = selectedIndex >= 0 ? selectedIndex : activeIndex;
    optionRefs.current[focusIndex]?.focus();

    function closeOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [activeIndex, open, selectedIndex]);

  function showMenu() {
    if (disabled) return;
    const index = selectedIndex >= 0 ? selectedIndex : 0;
    setActiveIndex(index);
    setOpen(true);
  }

  function chooseOption(option: InfluencerSelectOption) {
    if (option.disabled) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function moveFocus(index: number) {
    if (options.length === 0) return;
    let next = (index + options.length) % options.length;
    while (options[next]?.disabled) {
      next = (next + 1 + options.length) % options.length;
      if (next === index) return;
    }
    setActiveIndex(next);
    optionRefs.current[next]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        showMenu();
        return;
      }
      moveFocus(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        showMenu();
        return;
      }
      moveFocus(activeIndex - 1);
    } else if (event.key === "Home" && open) {
      event.preventDefault();
      moveFocus(0);
    } else if (event.key === "End" && open) {
      event.preventDefault();
      moveFocus(options.length - 1);
    } else if (
      (event.key === "Enter" || event.key === " ") &&
      event.target === triggerRef.current
    ) {
      event.preventDefault();
      if (open) setOpen(false);
      else showMenu();
    }
  }

  return (
    <div
      ref={rootRef}
      className={`relative min-w-0 ${className}`}
      onKeyDown={handleKeyDown}
    >
      <span className="sr-only" id={`${listboxId}-label`}>
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={`${listboxId}-label`}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : showMenu())}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-[10px] border border-stone-200 bg-white px-3.5 py-2.5 text-left text-sm text-stone-900 transition hover:border-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="min-w-0 truncate">
          {selected?.label || placeholder}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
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
        id={listboxId}
        role="listbox"
        aria-labelledby={`${listboxId}-label`}
        aria-hidden={!open}
        className={`absolute left-0 top-[calc(100%+6px)] z-30 max-h-72 w-full min-w-[220px] overflow-y-auto rounded-[10px] border border-stone-200 bg-white p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition duration-150 ${
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-[0.98] opacity-0"
        }`}
      >
        {options.length ? (
          options.map((option, index) => (
            <button
              key={option.value}
              ref={(element) => {
                optionRefs.current[index] = element;
              }}
              type="button"
              role="option"
              aria-selected={option.value === value}
              disabled={option.disabled}
              tabIndex={open && !option.disabled ? 0 : -1}
              onFocus={() => setActiveIndex(index)}
              onClick={() => chooseOption(option)}
              className="flex w-full items-center gap-3 rounded-[7px] px-2.5 py-2.5 text-left text-sm text-stone-800 transition hover:bg-stone-50 focus-visible:bg-stone-50 focus-visible:outline-none disabled:cursor-not-allowed disabled:text-stone-400"
            >
              {option.image ? (
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md bg-stone-100">
                  <Image
                    src={option.image}
                    alt=""
                    fill
                    sizes="36px"
                    unoptimized
                    className="object-cover"
                  />
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{option.label}</span>
                {option.description ? (
                  <span className="mt-0.5 block truncate text-xs text-stone-500">
                    {option.description}
                  </span>
                ) : null}
              </span>
              {option.value === value ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="h-4 w-4 shrink-0 text-stone-800"
                  fill="none"
                >
                  <path
                    d="m4 10 4 4 8-8"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
            </button>
          ))
        ) : (
          <p className="px-3 py-4 text-sm text-stone-500">No options available.</p>
        )}
      </div>
    </div>
  );
}
