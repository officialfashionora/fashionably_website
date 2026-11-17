"use client";

import { useEffect, useRef } from "react";

// A full-screen panel that opens on top of the current page. Reusable on any page.
export default function AskModal({
  open,
  onClose,
  backLabel = "Back",
  children,
}: {
  open: boolean;
  onClose: () => void;
  backLabel?: string;
  children: React.ReactNode;
}) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!open) return;

    // lock page scroll while the panel is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // make the phone's back button/gesture close the panel instead of leaving the page
    window.history.pushState(null, "", window.location.href);
    pushed.current = true;
    const onPop = () => { pushed.current = false; onClose(); };
    window.addEventListener("popstate", onPop);

    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function close() {
    if (pushed.current) window.history.back(); // triggers onPop, which closes the panel
    else onClose();
  }

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Ask Fashionably AI" className="rise fixed inset-0 z-[100] overflow-y-auto bg-white">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-3.5">
        <button onClick={close} className="text-[11px] font-medium uppercase tracking-[0.12em]">
          ← {backLabel}
        </button>
        <button onClick={close} aria-label="Close" className="text-2xl leading-none">×</button>
      </div>
      {children}
    </div>
  );
}