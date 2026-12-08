
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Container from "@/components/ui/Container";
import { menu } from "@/data/navigation";

const small = "text-xs md:text-[13px] font-medium uppercase tracking-[0.08em]";

type Customer = {
  name: string;
  email: string;
};

export default function Header() {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // Check customer login status
  useEffect(() => {
    let active = true;

    async function checkCustomer() {
      try {
        const response = await fetch("/api/customer/auth/me", {
          cache: "no-store",
          credentials: "include",
        });

        const data = await response.json();

        if (active && response.ok && data.success && data.customer) {
          setCustomer(data.customer);
        } else if (active) {
          setCustomer(null);
        }
      } catch {
        if (active) setCustomer(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    void checkCustomer();

    return () => {
      active = false;
    };
  }, []);

  // Logout customer
  const handleLogout = async () => {
    if (logoutLoading) return;

    setLogoutLoading(true);

    try {
      const response = await fetch("/api/customer/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to logout. Please try again.");
      }

      setCustomer(null);
      setMenuOpen(false);
      setExpanded(null);

      router.replace("/");
      router.refresh();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to logout. Please try again."
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    setExpanded(null);
  };

  return (
    <header className="relative border-b border-line bg-white">
      <Container className={`grid h-16 grid-cols-[1fr_auto_1fr] items-center ${small}`}>
        <div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center md:hidden"
          >
            <span className="flex flex-col gap-[5px]">
              <span className="h-[1.5px] w-6 bg-ink" />
              <span className="h-[1.5px] w-6 bg-ink" />
              <span className="h-[1.5px] w-6 bg-ink" />
            </span>
          </button>

          <Link href="/search" className="hidden md:inline-block">
            Search
          </Link>
        </div>

        <Link
          href="/"
          className="whitespace-nowrap font-display text-3xl normal-case tracking-tight md:text-[44px]"
        >
          Fashionora
        </Link>

        <div className="flex justify-end">
          <Link href="/search" className="md:hidden">
            Search
          </Link>

          <div className="hidden gap-8 md:flex">
            {!authLoading && (
              customer ? (
                <>
                  <Link href="/profile">My Profile</Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                  >
                    {logoutLoading ? "Logging out..." : "Logout"}
                  </button>
                </>
              ) : (
                <Link href="/login">Login / Signup</Link>
              )
            )}
          </div>
        </div>
      </Container>

      <nav aria-label="Main navigation" className="hidden border-t border-line md:block">
        <Container>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 py-3">
            {menu.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.08em] transition-colors hover:text-muted md:text-xs"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMenu}
            className="absolute inset-0 h-full w-full bg-black/65"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="absolute inset-y-0 left-0 flex h-dvh w-[82%] max-w-[380px] flex-col overflow-hidden bg-white shadow-2xl"
          >
            <div className="flex h-[65px] shrink-0 items-center justify-between border-b border-line px-6">
              <Link
                href="/"
                onClick={closeMenu}
                className="font-display text-2xl tracking-tight"
              >
                Fashionora
              </Link>

              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center text-2xl"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6">
              <p className="border-b-2 border-ink py-5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                Explore Fashionora
              </p>

              <nav>
                {menu.map((item) => {
                  const open = expanded === item.label;

                  return (
                    <div key={item.label} className="border-b border-line">
                      <div className="flex items-center justify-between">
                        <Link
                          href={item.href}
                          onClick={closeMenu}
                          className="flex-1 py-4 text-xs font-medium uppercase tracking-[0.12em]"
                        >
                          {item.label}
                        </Link>

                        {item.children && (
                          <button
                            type="button"
                            aria-expanded={open}
                            aria-label={`${open ? "Collapse" : "Expand"} ${item.label}`}
                            onClick={() =>
                              setExpanded(open ? null : item.label)
                            }
                            className="flex h-10 w-10 items-center justify-center text-lg font-light text-muted"
                          >
                            {open ? "−" : "+"}
                          </button>
                        )}
                      </div>

                      {item.children && open && (
                        <ul className="pb-3 pl-3">
                          {item.children.map((c) => (
                            <li key={c.href}>
                              <Link
                                href={c.href}
                                onClick={closeMenu}
                                className="block py-2.5 text-[13px] text-ink/80"
                              >
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </nav>

              <div className="mt-5 border-t-2 border-ink">
                {!authLoading && (
                  customer ? (
                    <>
                      <Link
                        href="/profile"
                        onClick={closeMenu}
                        className="block border-b border-line py-5 text-xs font-medium uppercase tracking-[0.12em]"
                      >
                        My Profile
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={logoutLoading}
                        className="block w-full border-b border-line py-5 text-left text-xs font-medium uppercase tracking-[0.12em]"
                      >
                        {logoutLoading ? "Logging out..." : "Logout"}
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="block border-b border-line py-5 text-xs font-medium uppercase tracking-[0.12em]"
                    >
                      Login / Sign Up
                    </Link>
                  )
                )}
              </div>
            </div>

            <div className="shrink-0 bg-night px-6 py-6 text-white">
              <p className="font-display text-xl">
                Be part of the story.
              </p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.12em] text-white/60">
                Fashion · Beauty · Culture
              </p>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
