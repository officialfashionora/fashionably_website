
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

export default function AdminDashboardShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const navigation = [
    { icon: "⌂", label: "Overview", href: "/platform-admin" },
    { icon: "▣", label: "Product Management", href: "/platform-admin/products" },
    { icon: "▣", label: "Order Management", href: "/platform-admin/orders" },
    { icon: "♙", label: "Influencer Management", href: "/platform-admin/influencers" },
    { icon: "✉", label: "Partnership Enquiries", href: "/platform-admin/partnership-enquiries" },
    { icon: "▤", label: "Brands & Shops", href: "/platform-admin/brands" },
  ];

  const currentSection =
    [...navigation]
      .sort((a, b) => b.href.length - a.href.length)
      .find((item) => isNavigationItemActive(pathname, item.href))?.label ??
    "Platform Admin";

  const modules = [
    {
      number: "01",
      title: "Product Management",
      description: "Manage external affiliate products and Fashionora's own products.",
      icon: "▣",
      href: "/platform-admin/products",
    },
    {
      number: "02",
      title: "Order Management",
      description: "View customer orders, track payments and manage order fulfilment.",
      icon: "▣",
      href: "/platform-admin/orders",
    },
    {
      number: "03",
      title: "Influencer Management",
      description: "Manage influencer accounts, referral links and partnerships.",
      icon: "♙",
      href: "/platform-admin/influencers",
    },
    {
      number: "04",
      title: "Partnership Enquiries",
      description: "Review and follow up on enquiries submitted through Fashionora.",
      icon: "✉",
      href: "/platform-admin/partnership-enquiries",
    },
    {
      number: "05",
      title: "Brands & Shops",
      description: "Manage associated brands, businesses and retail partners.",
      icon: "▤",
      href: "/platform-admin/brands",
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-mist text-ink lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">

      {/* Desktop sidebar */}
      <aside className="hidden border-r border-line bg-paper lg:flex lg:min-h-screen lg:flex-col">
        <SidebarContent navigation={navigation} />
      </aside>

      {/* Mobile sidebar overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <aside className="relative z-10 flex h-full w-[min(290px,85vw)] flex-col bg-paper shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <span className="font-display text-2xl">FASHIONORA</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="text-2xl text-muted"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <SidebarNavigation
                navigation={navigation}
                onNavigate={() => setMenuOpen(false)}
              />
            </div>

            <div className="border-t border-line px-6 py-5">
              <p className="text-xs font-medium">Fashionora Admin</p>
              <p className="mt-1 text-xs text-muted">Platform Administrator</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <section className="min-w-0">
        {/* Header */}
        <header className="flex min-h-[76px] items-center justify-between gap-3 border-b border-line bg-paper px-4 py-4 sm:px-8 lg:px-10">

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
              className="flex h-10 w-10 items-center justify-center border border-line text-xl lg:hidden"
            >
              ☰
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-muted sm:text-xs">
                Fashionora / {currentSection}
              </p>
              <h2 className="mt-1 text-sm font-semibold sm:text-lg">
                {currentSection}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-night text-sm text-white">
              A
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium">Administrator</p>
              <p className="text-xs text-muted">Platform Admin</p>
            </div>
          </div>
        </header>

        {/* Overview content */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">

          <div className="border-b border-line pb-8 sm:pb-10">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted sm:text-xs">
              Welcome to Fashionora
            </p>

            <h1 className="mt-4 font-display text-3xl leading-tight sm:text-5xl">
              Your platform.
              <br />
              <span className="italic text-muted">
                Your control centre.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-muted">
              Manage products, orders, influencers, partnership enquiries and
              business listings from one central workspace.
            </p>
          </div>

          <div className="mt-8 sm:mt-10">
            <div className="mb-5 sm:mb-6">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted sm:text-xs">
                Management
              </p>
              <h2 className="mt-2 text-lg font-semibold sm:text-xl">
                Platform modules
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
              {modules.map((module) => (
                <Link
                  key={module.number}
                  href={module.href}
                  className="group min-w-0 border border-line bg-paper p-5 transition hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl text-muted">
                      {module.icon}
                    </span>
                    <span className="text-xs text-muted">
                      {module.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-base font-semibold">
                    {module.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted">
                    {module.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.16em] text-muted transition-colors group-hover:text-ink">
                    <span>Open module</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function SidebarContent({
  navigation,
}: {
  navigation: { icon: string; label: string; href: string }[];
}) {
  return (
    <>
      <div className="border-b border-line px-7 py-7">
        <h1 className="font-display text-3xl tracking-wide">
          FASHIONORA
        </h1>

        <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-muted">
          Platform Administration
        </p>
      </div>

      <div className="flex-1 px-4 py-7">
        <SidebarNavigation navigation={navigation} />
      </div>

      <div className="border-t border-line px-7 py-6">
        <p className="text-xs font-medium">Fashionora Admin</p>
        <p className="mt-1 text-xs text-muted">
          Platform Administrator
        </p>
      </div>
    </>
  );
}
function SidebarNavigation({
  navigation,
  onNavigate,
}: {
  navigation: { icon: string; label: string; href: string }[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
        Workspace
      </p>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const active = isNavigationItemActive(pathname, item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex w-full items-center gap-3 px-3 py-3 text-left text-sm transition ${active
                  ? "bg-night font-medium text-white"
                  : "text-muted hover:bg-mist hover:text-ink"
                }`}
            >
              <span className="w-5 text-center text-base">
                {item.icon}
              </span>

              {item.label}

              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

function isNavigationItemActive(pathname: string, href: string) {
  return href === "/platform-admin"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}