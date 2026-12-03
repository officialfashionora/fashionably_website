"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type SocialMediaProfile = {
  platform: string;
  url: string;
};

type InfluencerProfile = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  socialMedia: SocialMediaProfile[];
  status: "active" | "inactive";
  approvalStatus: "pending" | "approved";
};

type AssignedProduct = {
  _id: string;
  active: boolean;
  referralCode: string | null;
  productAvailable: boolean;
  product: {
    _id: string;
    name: string;
    slug: string;
    brand?: string;
    category: string;
    images: string[];
    price: number;
    originalPrice?: number;
    currency: string;
    sourceType: "fashionora_owned" | "partner_brand";
    partnerBusiness: { name: string } | null;
    commission: {
      commissionType: "percentage" | "fixed";
      commissionValue: number;
    } | null;
  };
};

type ApiResult<T> = {
  success?: boolean;
  message?: string;
} & T;

type Section = "overview" | "products" | "profile";

const inputClass =
  "mt-2 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ink";
const buttonClass =
  "border border-ink px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50";

async function requestJson<T>(
  url: string,
  init?: RequestInit
): Promise<ApiResult<T>> {
  const response = await fetch(url, {
    credentials: "include",
    cache: "no-store",
    ...init,
  });
  const result = (await response.json()) as ApiResult<T>;
  if (!response.ok || !result.success) {
    throw Object.assign(
      new Error(result.message || "Unable to complete the request."),
      { status: response.status }
    );
  }
  return result;
}

function formatPrice(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency || "INR"} ${amount.toFixed(2)}`;
  }
}

function makeReferralLink(product: AssignedProduct) {
  if (!product.referralCode || typeof window === "undefined") {
    return "";
  }
  const url = new URL(
    `/products/${encodeURIComponent(product.product.slug)}`,
    window.location.origin
  );
  url.searchParams.set("ref", product.referralCode);
  return url.toString();
}

function commissionLabel(product: AssignedProduct["product"]) {
  const commission = product.commission;
  if (!commission) return "Not configured";
  return commission.commissionType === "percentage"
    ? `${commission.commissionValue}%`
    : formatPrice(commission.commissionValue, product.currency);
}

export default function InfluencerDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [products, setProducts] = useState<AssignedProduct[]>([]);
  const [section, setSection] = useState<Section>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingSocial, setIsEditingSocial] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [copiedAssignment, setCopiedAssignment] = useState("");
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    socialMedia: [] as SocialMediaProfile[],
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      const [profileResult, productsResult] = await Promise.all([
        requestJson<{ influencer: InfluencerProfile }>(
          "/api/influencer/auth/me"
        ),
        requestJson<{ products: AssignedProduct[] }>(
          "/api/influencer/products"
        ),
      ]);
      const influencer = profileResult.influencer;
      setProfile(influencer);
      setProfileForm({
        name: influencer.name,
        phone: influencer.phone,
        socialMedia: influencer.socialMedia ?? [],
      });
      setProducts(productsResult.products ?? []);
    } catch (requestError) {
      const status = (requestError as { status?: number }).status;
      if (status === 401) {
        router.replace("/influencer/login");
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void Promise.resolve().then(loadDashboard);
  }, [loadDashboard]);

  const assignedProductCount = products.length;

  async function logout() {
    setError("");
    try {
      await requestJson("/api/influencer/auth/logout", { method: "POST" });
      router.replace("/influencer/login");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign out."
      );
    }
  }

  async function copyReferralLink(product: AssignedProduct) {
    const link = makeReferralLink(product);
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedAssignment(product._id);
      window.setTimeout(() => setCopiedAssignment(""), 1800);
    } catch {
      setError("Unable to copy the referral link. Please copy it manually.");
    }
  }

  async function shareReferralLink(product: AssignedProduct) {
    const link = makeReferralLink(product);
    if (!link) return;
    if (!navigator.share) {
      await copyReferralLink(product);
      setNotice("Sharing is unavailable here, so the referral link was copied.");
      return;
    }
    try {
      await navigator.share({
        title: product.product.name,
        url: link,
      });
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === "AbortError") {
        return;
      }
      setError("Unable to share this referral link.");
    }
  }

  async function saveProfile(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    if (!profile) return;

    setError("");
    setNotice("");
    setSavingProfile(true);

    try {
      const result = await requestJson<{ influencer: InfluencerProfile }>(
        "/api/influencer/profile",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profileForm),
        }
      );

      setProfile(result.influencer);

      setProfileForm({
        name: result.influencer.name,
        phone: result.influencer.phone,
        socialMedia: result.influencer.socialMedia ?? [],
      });

      setIsEditingProfile(false);
      setIsEditingSocial(false);
      setNotice("Your profile was updated.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      const result = await requestJson<{ message?: string }>(
        "/api/influencer/password",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
          }),
        }
      );
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setNotice(result.message || "Password updated successfully.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to change your password."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  function updateSocialProfile(
    index: number,
    key: keyof SocialMediaProfile,
    value: string
  ) {
    setProfileForm((current) => ({
      ...current,
      socialMedia: current.socialMedia.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, [key]: value } : entry
      ),
    }));
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] px-5 py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            Fashionora
          </p>
          <p className="mt-8 text-sm text-muted">
            Preparing your influencer workspace...
          </p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] px-5 py-16">
        <div className="mx-auto max-w-xl border border-line bg-white p-8">
          <p role="alert" className="text-sm">{error || "Unable to load your influencer account."}</p>
          <button className={`${buttonClass} mt-5`} onClick={() => void loadDashboard()}>
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-ink">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10 lg:py-9">

        {/* HEADER */}
        <header className="border-b border-line">
          <div className="flex items-center justify-between py-5">
            <p className="font-display text-xl font-semibold tracking-[0.12em]">
              FASHIONORA
            </p>

            <button
              className={buttonClass}
              onClick={() => void logout()}
            >
              Sign out
            </button>
          </div>

          <div className="border-t border-line py-9 sm:py-12">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">
              Fashionora · Creator partnerships
            </p>

            <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl">
              Influencer Studio
            </h1>

            <p className="mt-3 text-sm text-muted sm:text-base">
              Your products, profile and partnerships.
            </p>
          </div>
        </header>

        {/* NAVIGATION */}
        <nav
          className="mt-7 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Dashboard sections"
        >
          {(["overview", "products", "profile"] as Section[]).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => {
                setSection(item);
                setError("");
                setNotice("");
              }}
              className={`border px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] transition ${
                section === item
                  ? "border-black bg-black text-white"
                  : "border-line bg-white text-muted hover:border-black hover:text-ink"
              }`}
            >
              {item === "products"
                ? "My Products"
                : item === "profile"
                  ? "Manage Account"
                  : "Overview"}
            </button>
          ))}
        </nav>

        {/* NOTIFICATIONS */}
        {(error || notice) && (
          <div
            role={error ? "alert" : "status"}
            className={`mt-6 border px-5 py-4 text-sm ${
              error
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {error || notice}
          </div>
        )}

        {/* OVERVIEW */}
{section === "overview" && (
  <section className="mt-8 space-y-8">

    {/* Welcome */}
    <div className="border-b border-line pb-6">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        Fashionora influencer studio
      </p>
      <h2 className="mt-3 font-display text-4xl sm:text-5xl">
        Welcome back, {profile.name}
      </h2>
      <p className="mt-3 text-sm text-muted">
        Your personal space to manage product partnerships.
      </p>
    </div>

    {/* Profile information cards */}
    <div className="grid gap-4 md:grid-cols-3">

      <article className="min-h-[155px] rounded-2xl bg-ink p-6 text-white">
        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
          Influencer
        </p>
        <div className="mt-7 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 font-display text-xl">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <h3 className="font-display text-xl">{profile.name}</h3>
        </div>
      </article>

      <article className="min-h-[155px] rounded-2xl bg-ink p-6 text-white">
        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
          Registered email
        </p>
        <p className="mt-8 break-all text-base">
          {profile.email}
        </p>
      </article>

      <article className="min-h-[155px] rounded-2xl bg-ink p-6 text-white">
        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
          Account status
        </p>
        <div className="mt-7 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <h3 className="font-display text-2xl capitalize">
            {profile.status}
          </h3>
        </div>
        <p className="mt-1 text-xs text-white/60">
          Application {profile.approvalStatus}
        </p>
      </article>

    </div>

    {/* Assigned work - compact list */}
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Your partnerships
          </p>
          <h3 className="mt-2 font-display text-3xl">
            Assigned work
          </h3>
          <p className="mt-2 text-sm text-muted">
            {products.length} product{products.length !== 1 ? "s" : ""} assigned by Fashionora
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSection("products")}
          className="border-b border-ink pb-1 text-xs font-semibold uppercase tracking-wider"
        >
          View all products ↗
        </button>
      </div>

      {products.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-line bg-paper p-8 text-center">
          <h4 className="font-display text-xl">
            No products assigned yet
          </h4>
          <p className="mt-2 text-sm text-muted">
            Your assigned work will appear here when the Fashionora team assigns products.
          </p>
        </div>
      ) : (
        <div className="mt-5 divide-y divide-line border-y border-line">
          {products.slice(0, 3).map((assignment) => {
            const product = assignment.product;

            return (
              <div
                key={assignment._id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
              >
                {/* Small product image */}
                <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-stone sm:w-28">
                  {product.images?.[0] && (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="112px"
                      className="object-cover"
                    />
                  )}
                </div>

                {/* Product details */}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-muted">
                    {product.brand || "Fashionora"}
                  </p>
                  <h4 className="mt-1 font-display text-xl">
                    {product.name}
                  </h4>
                  <p className="mt-2 text-sm">
                    {formatPrice(product.price, product.currency)}
                    <span className="mx-2 text-muted">·</span>
                    <span className="text-muted">
                      Commission {commissionLabel(product)}
                    </span>
                  </p>
                </div>

                {/* Assignment status */}
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className={`text-[10px] font-medium uppercase tracking-wider ${
                    assignment.active && assignment.productAvailable
                      ? "text-emerald-700"
                      : "text-muted"
                  }`}>
                    {assignment.active && assignment.productAvailable
                      ? "Active"
                      : "Unavailable"}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSection("products")}
                    className="text-xs font-semibold underline underline-offset-4"
                  >
                    View details ↗
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {products.length > 3 && (
        <button
          type="button"
          onClick={() => setSection("products")}
          className="mt-5 text-xs font-semibold uppercase tracking-wider underline underline-offset-4"
        >
          + {products.length - 3} more products
        </button>
      )}
    </div>

    {/* Account settings footer */}
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-stone p-6">
      <div>
        <p className="text-xs uppercase tracking-wider text-muted">
          Account settings
        </p>
        <h3 className="mt-2 font-display text-2xl">
          Manage your profile
        </h3>
      </div>

      <button
        type="button"
        onClick={() => {
          setSection("profile");
          setError("");
          setNotice("");
        }}
        className={buttonClass}
      >
        Manage account ↗
      </button>
    </div>

  </section>
)}

        {/* MY PRODUCTS */}
        {section === "products" && (
          <section className="mt-9">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  Your partnerships
                </p>
                <h2 className="mt-2 font-display text-4xl">
                  My products
                </h2>
                <p className="mt-3 text-sm text-muted">
                  Products assigned to you by the Fashionora team.
                </p>
              </div>
              <span className="border border-line bg-white px-4 py-2 text-xs text-muted">
                {assignedProductCount} products
              </span>
            </div>

            {products.length === 0 ? (
              <div className="mt-6 border border-line bg-white px-6 py-16 text-center">
                <h3 className="font-display text-3xl">
                  No products assigned yet
                </h3>
                <p className="mt-3 text-sm text-muted">
                  Your assigned products and referral links will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {products.map((assignment) => {
                  const product = assignment.product;
                  const referralLink = makeReferralLink(assignment);

                  return (
                    <article
                      key={assignment._id}
                      className="group overflow-hidden border border-line bg-white transition duration-300 hover:border-[#999]"
                    >
                      <div className="relative aspect-[4/4.3] overflow-hidden bg-stone">
                        {product.images?.[0] && (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition duration-700 group-hover:scale-[1.04]"
                          />
                        )}
                        <span
                          className={`absolute left-4 top-4 border px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] ${
                            assignment.active
                              ? "border-white bg-white text-black"
                              : "border-line bg-white/90 text-muted"
                          }`}
                        >
                          {assignment.active ? "Assigned" : "Inactive"}
                        </span>
                      </div>

                      <div className="p-5 sm:p-6">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                          {product.partnerBusiness?.name ||
                            product.brand ||
                            (product.sourceType === "partner_brand"
                              ? "Partner Brand"
                              : "Fashionora")}
                        </p>

                        <h3 className="mt-2 font-display text-2xl leading-snug">
                          {product.name}
                        </h3>

                        <div className="mt-5 grid grid-cols-2 gap-4 border-y border-line py-4">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-muted">
                              Selling price
                            </p>
                            <p className="mt-1 text-base font-medium">
                              {formatPrice(product.price, product.currency)}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-muted">
                              Original price
                            </p>
                            <p className="mt-1 text-sm text-muted">
                              {product.originalPrice != null
                                ? formatPrice(product.originalPrice, product.currency)
                                : "Not available"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-muted">
                              Category
                            </p>
                            <p className="mt-1 text-sm">{product.category}</p>
                          </div>

                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-muted">
                              Commission
                            </p>
                            <p className="mt-1 text-sm font-medium">
                              {commissionLabel(product)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4">
                          <p className="text-[10px] uppercase tracking-wider text-muted">
                            Referral code
                          </p>
                          <p className="mt-1 font-mono text-sm">
                            {assignment.referralCode || "Not available"}
                          </p>
                        </div>

                        {!assignment.productAvailable && (
                          <p className="mt-4 text-xs text-amber-800">
                            This product is currently unavailable for promotion.
                          </p>
                        )}

                        {referralLink ? (
                          <div className="mt-5">
                            <label
                              htmlFor={`referral-${assignment._id}`}
                              className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
                            >
                              Your referral link
                            </label>
                            <input
                              id={`referral-${assignment._id}`}
                              readOnly
                              value={referralLink}
                              className="mt-2 w-full border border-line bg-[#f8f8f6] px-3 py-3 text-xs outline-none"
                            />
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <button
                                className={`${buttonClass} w-full`}
                                onClick={() => void copyReferralLink(assignment)}
                              >
                                {copiedAssignment === assignment._id
                                  ? "Copied ✓"
                                  : "Copy link"}
                              </button>
                              <button
                                className={`${buttonClass} w-full`}
                                onClick={() => void shareReferralLink(assignment)}
                              >
                                Share ↗
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-5 text-xs leading-5 text-muted">
                            A referral link is unavailable while this
                            assignment or product is inactive.
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PROFILE */}
        {section === "profile" && (
          <section className="mt-8 space-y-7">

            {/* Heading */}
            <div className="border-b border-line pb-6">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">
                Account settings
              </p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl">
                Manage Account
              </h2>
              <p className="mt-3 text-sm text-muted">
                Your personal details, social presence and account security.
              </p>
            </div>

            {/* Account overview */}
            <div className="grid gap-5 md:grid-cols-[280px_1fr]">

              <div className="rounded-2xl bg-ink p-7 text-white">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                  Fashionora influencer
                </p>

                <div className="mt-7 flex h-16 w-16 items-center justify-center rounded-full border border-white/40 font-display text-3xl">
                  {profile.name.charAt(0).toUpperCase()}
                </div>

                <h3 className="mt-5 font-display text-3xl">
                  {profile.name}
                </h3>

                <p className="mt-2 break-all text-sm text-white/60">
                  {profile.email}
                </p>

                <div className="mt-8 border-t border-white/20 pt-5">
                  <p className="text-[10px] uppercase tracking-wider text-white/50">
                    Account status
                  </p>
                  <p className="mt-3 text-sm font-medium text-emerald-300">
                    ● {profile.status}
                  </p>
                  <p className="mt-2 text-xs text-white/50">
                    Application {profile.approvalStatus}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <div className="rounded-2xl border border-line bg-white p-6">
                  <p className="text-xs uppercase tracking-wider text-muted">
                    Account type
                  </p>
                  <h3 className="mt-5 font-display text-2xl">
                    Influencer
                  </h3>
                  <p className="mt-2 text-xs text-muted">
                    Fashionora creator partnership
                  </p>
                </div>

                <div className="rounded-2xl border border-line bg-white p-6">
                  <p className="text-xs uppercase tracking-wider text-muted">
                    Assigned products
                  </p>
                  <h3 className="mt-5 font-display text-4xl">
                    {assignedProductCount}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSection("products")}
                    className="mt-3 text-xs font-semibold underline underline-offset-4"
                  >
                    View my products ↗
                  </button>
                </div>

                <div className="rounded-2xl border border-line bg-white p-6 sm:col-span-2">
                  <p className="text-xs uppercase tracking-wider text-muted">
                    Registered email
                  </p>
                  <p className="mt-3 break-all text-sm font-medium">
                    {profile.email}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    Your registered email address cannot be changed here.
                  </p>
                </div>

              </div>
            </div>

            {/* Personal information */}
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">
                    Your details
                  </p>
                  <h3 className="mt-2 font-display text-2xl">
                    Personal Information
                  </h3>
                </div>

                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(true)}
                    className={buttonClass}
                  >
                    Edit profile
                  </button>
                )}
              </div>

              {!isEditingProfile ? (
                <div className="mt-3 divide-y divide-line">
                  <div className="grid gap-2 py-5 sm:grid-cols-[180px_1fr]">
                    <p className="text-xs text-muted">Full name</p>
                    <p className="text-sm font-medium">{profile.name}</p>
                  </div>

                  <div className="grid gap-2 py-5 sm:grid-cols-[180px_1fr]">
                    <p className="text-xs text-muted">Email address</p>
                    <p className="break-all text-sm font-medium">{profile.email}</p>
                  </div>

                  <div className="grid gap-2 py-5 sm:grid-cols-[180px_1fr]">
                    <p className="text-xs text-muted">Phone number</p>
                    <p className="text-sm font-medium">
                      {profile.phone || "Not provided"}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={saveProfile} className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="profile-name" className="text-xs font-medium">
                      Full name
                    </label>
                    <input
                      id="profile-name"
                      required
                      maxLength={120}
                      value={profileForm.name}
                      onChange={(event) =>
                        setProfileForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-phone" className="text-xs font-medium">
                      Phone number
                    </label>
                    <input
                      id="profile-phone"
                      maxLength={32}
                      value={profileForm.phone}
                      onChange={(event) =>
                        setProfileForm((current) => ({
                          ...current,
                          phone: event.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="profile-email" className="text-xs font-medium">
                      Email address
                    </label>
                    <input
                      id="profile-email"
                      readOnly
                      value={profile.email}
                      className={inputClass + " cursor-not-allowed bg-stone text-muted"}
                    />
                  </div>

                  <div className="flex justify-end gap-3 border-t border-line pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileForm((current) => ({
                          ...current,
                          name: profile.name,
                          phone: profile.phone,
                        }));
                        setIsEditingProfile(false);
                        setError("");
                      }}
                      className="border border-line px-5 py-2.5 text-xs uppercase tracking-wider"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className={buttonClass}
                    >
                      {savingProfile ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Social media */}
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">
                    Your online presence
                  </p>
                  <h3 className="mt-2 font-display text-2xl">
                    Social Media Profiles
                  </h3>
                </div>

                {!isEditingSocial && (
                  <button
                    type="button"
                    onClick={() => setIsEditingSocial(true)}
                    className={buttonClass}
                  >
                    Edit profiles
                  </button>
                )}
              </div>

              {!isEditingSocial ? (
                <div className="mt-5 space-y-3">
                  {profile.socialMedia?.length ? (
                    profile.socialMedia.map((social, index) => (
                      <div
                        key={index}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone p-4"
                      >
                        <div>
                          <p className="text-sm font-medium">{social.platform}</p>
                          <p className="mt-1 break-all text-xs text-muted">
                            {social.url}
                          </p>
                        </div>

                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold underline underline-offset-4"
                        >
                          View profile ↗
                        </a>
                      </div>
                    ))
                  ) : (
                    <p className="rounded-xl bg-stone p-5 text-sm text-muted">
                      No social media profiles added yet.
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-6 space-y-4">

                  {profileForm.socialMedia.map((social, index) => (
                    <div key={index} className="rounded-xl border border-line p-4">
                      <div className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
                        <input
                          aria-label="Social media platform"
                          maxLength={40}
                          placeholder="Platform"
                          value={social.platform}
                          onChange={(event) =>
                            updateSocialProfile(index, "platform", event.target.value)
                          }
                          className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
                        />

                        <input
                          aria-label="Social media URL"
                          type="url"
                          maxLength={2048}
                          placeholder="https://your-profile-url"
                          value={social.url}
                          onChange={(event) =>
                            updateSocialProfile(index, "url", event.target.value)
                          }
                          className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setProfileForm((current) => ({
                              ...current,
                              socialMedia: current.socialMedia.filter(
                                (_, entryIndex) => entryIndex !== index
                              ),
                            }))
                          }
                          className="text-xs text-muted hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    disabled={profileForm.socialMedia.length >= 10}
                    onClick={() =>
                      setProfileForm((current) => ({
                        ...current,
                        socialMedia: [
                          ...current.socialMedia,
                          { platform: "", url: "" },
                        ],
                      }))
                    }
                    className="text-xs font-semibold underline underline-offset-4 disabled:opacity-40"
                  >
                    + Add social profile
                  </button>

                  <div className="flex justify-end gap-3 border-t border-line pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileForm((current) => ({
                          ...current,
                          socialMedia: profile.socialMedia ?? [],
                        }));
                        setIsEditingSocial(false);
                        setError("");
                      }}
                      className="border border-line px-5 py-2.5 text-xs uppercase tracking-wider"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      disabled={savingProfile}
                      onClick={() => void saveProfile()}
                      className={buttonClass}
                    >
                      {savingProfile ? "Saving..." : "Save profiles"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Password and security */}
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted">
                    Account security
                  </p>
                  <h3 className="mt-2 font-display text-2xl">
                    Password & Security
                  </h3>
                  <p className="mt-2 text-sm text-muted">
                    Keep your account secure with a strong password.
                  </p>
                </div>

                {!isChangingPassword && (
                  <button
                    type="button"
                    onClick={() => setIsChangingPassword(true)}
                    className={buttonClass}
                  >
                    Change password
                  </button>
                )}
              </div>

              {isChangingPassword && (
                <form onSubmit={changePassword} className="mt-6 border-t border-line pt-6">

                  <div className="grid gap-5 md:grid-cols-3">
                    <div>
                      <label htmlFor="current-password" className="text-xs font-medium">
                        Current password
                      </label>
                      <input
                        id="current-password"
                        type="password"
                        autoComplete="current-password"
                        required
                        maxLength={128}
                        value={passwordForm.currentPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({
                            ...current,
                            currentPassword: event.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="new-password" className="text-xs font-medium">
                        New password
                      </label>
                      <input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={12}
                        maxLength={128}
                        value={passwordForm.newPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({
                            ...current,
                            newPassword: event.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="confirm-new-password" className="text-xs font-medium">
                        Confirm new password
                      </label>
                      <input
                        id="confirm-new-password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={12}
                        maxLength={128}
                        value={passwordForm.confirmPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({
                            ...current,
                            confirmPassword: event.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsChangingPassword(false);
                        setPasswordForm({
                          currentPassword: "",
                          newPassword: "",
                          confirmPassword: "",
                        });
                        setError("");
                      }}
                      className="border border-line px-5 py-2.5 text-xs uppercase tracking-wider"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={changingPassword}
                      className={buttonClass}
                    >
                      {changingPassword ? "Updating..." : "Update password"}
                    </button>
                  </div>
                </form>
              )}
            </div>

          </section>
        )}

        {/* FOOTER */}
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line py-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
            Fashionora · Influencer Studio
          </p>
          <p className="text-xs text-muted">
            A space for your partnerships and products.
          </p>
        </footer>
      </div>
    </main>
  );
}