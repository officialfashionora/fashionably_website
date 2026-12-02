"use client";

import { useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import ImageUploader from "@/components/ui/ImageUploader";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";

type StorySlide = {
  id: string;
  image: string;
  publicId?: string;
  alt: string;
  heading: string;
  text: string;
  ctaText: string;
  ctaUrl: string;
  affiliateDisclosure: string;
};

type Story = {
  _id?: string;
  id?: string;
  title?: string;
  slug?: string;
  description?: string;
  author?: string;
  status?: string;
  isPublished?: boolean;
  webStory?: boolean;
  storySlides?: StorySlide[];
  pieces?: number;
  hero?: { image?: string; publicId?: string; alt?: string; caption?: string; credit?: string };
  tab?: string;
  featured?: boolean;
  trending?: boolean;
  blocks?: unknown[];
  products?: unknown[];
  relatedArticles?: unknown[];
  readTime?: string;
};

type Form = {
  title: string;
  slug: string;
  description: string;
  author: string;
  coverImage: string;
  coverPublicId: string;
  coverAlt: string;
  coverCaption: string;
  coverCredit: string;
  slides: StorySlide[];
};

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const createSlide = (): StorySlide => ({
  id: newId(),
  image: "",
  alt: "",
  heading: "",
  text: "",
  ctaText: "",
  ctaUrl: "",
  affiliateDisclosure: "",
});

const emptyForm: Form = {
  title: "",
  slug: "",
  description: "",
  author: "",
  coverImage: "",
  coverPublicId: "",
  coverAlt: "",
  coverCaption: "",
  coverCredit: "",
  slides: [],
};

const toForm = (s: Story): Form => ({
  title: s.title || "",
  slug: s.slug || "",
  description: s.description || "",
  author: s.author || "",
  coverImage: s.hero?.image || "",
  coverPublicId: s.hero?.publicId || "",
  coverAlt: s.hero?.alt || "",
  coverCaption: s.hero?.caption || "",
  coverCredit: s.hero?.credit || "",
  slides: (Array.isArray(s.storySlides) ? s.storySlides : []).map((x, i) => ({
    id: x.id || `${Date.now()}-${i}`,
    image: x.image || "",
    publicId: x.publicId || "",
    alt: x.alt || "",
    heading: x.heading || "",
    text: x.text || "",
    ctaText: x.ctaText || "",
    ctaUrl: x.ctaUrl || "",
    affiliateDisclosure: x.affiliateDisclosure || "",
  })),
});

const inputCls =
  "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black";
const whiteBtn =
  "rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-100";
const actionButton =
  "rounded-lg border border-gray-900 bg-white px-6 py-2.5 text-sm font-medium text-gray-900 transition hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white disabled:cursor-not-allowed disabled:opacity-50";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

// ----------------------------------------------------------
// PHONE PREVIEW (used in both view and edit mode)
// ----------------------------------------------------------

function PhonePreview({
  form,
  index,
  setIndex,
}: {
  form: Form;
  index: number;
  setIndex: (n: number) => void;
}) {
  const { slides } = form;
  const slide = slides[index];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">Story Preview</h2>

      <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-[32px] border-[8px] border-gray-900 bg-black shadow-xl">
        <div className="relative aspect-[9/16] overflow-hidden bg-gray-900">
          {slide?.image || form.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slide?.image || form.coverImage}
              alt={slide?.alt || ""}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-white/50">
              Add an image to preview
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30" />

          <div className="absolute left-3 right-3 top-3 flex gap-1">
            {slides.map((_, i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full ${i <= index ? "bg-white" : "bg-white/40"
                  }`}
              />
            ))}
          </div>

          <div className="absolute inset-x-4 bottom-5 text-white">
            <h3 className="text-2xl font-bold leading-tight">
              {slide?.heading || form.title || "Your story heading"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/90">
              {slide?.text ||
                form.description ||
                "Your story text will appear here."}
            </p>
            {slide?.ctaText && (
              <span className="mt-5 inline-block rounded-full bg-white px-5 py-3 text-sm font-semibold text-black">
                {slide.ctaText}
              </span>
            )}
            {slide?.affiliateDisclosure && (
              <p className="mt-3 text-[10px] text-white/70">
                {slide.affiliateDisclosure}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* one navigation control only */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex(Math.max(0, index - 1))}
          disabled={index <= 0}
          className={`${whiteBtn} disabled:opacity-30`}
          aria-label="Previous slide"
        >
          ←
        </button>
        <span className="text-sm text-gray-500">
          {slides.length ? `${index + 1} / ${slides.length}` : "0 / 0"}
        </span>
        <button
          type="button"
          onClick={() => setIndex(Math.min(slides.length - 1, index + 1))}
          disabled={index >= slides.length - 1}
          className={`${whiteBtn} disabled:opacity-30`}
          aria-label="Next slide"
        >
          →
        </button>
      </div>
    </div>
  );
}

// ----------------------------------------------------------
// PAGE
// ----------------------------------------------------------

export default function WebStoryScreen() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const storyId = String(params.id);
  const editing = pathname.endsWith("/edit");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showStoryMenu, setShowStoryMenu] = useState(false);

  const [original, setOriginal] = useState<Story | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [pendingUploadIds, setPendingUploadIds] = useState<string[]>([]);

  const [previewIndex, setPreviewIndex] = useState(0);
  const [removeIndex, setRemoveIndex] = useState<number | null>(null);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const [cancelAsk, setCancelAsk] = useState(false);
  const [deleteAsk, setDeleteAsk] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const isDirty =
    editing &&
    (JSON.stringify(form) !== savedSnapshot || pendingUploadIds.length > 0);

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const trackUploadedImage = (publicId: string) => {
    setPendingUploadIds((current) =>
      current.includes(publicId) ? current : [...current, publicId]
    );
  };

  const cleanupUploadedImages = async (publicIds: string[]) => {
    const uniqueIds = [...new Set(publicIds)];
    if (uniqueIds.length === 0) return;

    const response = await fetch("/api/platform-admin/images", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicIds: uniqueIds }),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to clean up uploaded images.");
    }
  };

  // ---- load (and reset everything when leaving the page) ----
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(
          `/api/admin/articles/${encodeURIComponent(storyId)}`,
          {
          cache: "no-store",
          }
        );
        const result = await res.json();
        if (!res.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch Web Stories.");
        }
        const found: Story | undefined = result.data;
        if (
          !found ||
          String(found._id || found.id) !== storyId ||
          found.webStory !== true
        ) {
          throw new Error("Web Story not found.");
        }
        if (!alive) return;
        const f = toForm(found);
        setOriginal(found);
        setForm(f);
        setSavedSnapshot(JSON.stringify(f));
      } catch (err) {
        if (alive)
          setError(
            err instanceof Error ? err.message : "Failed to load the story."
          );
      } finally {
        if (alive) setLoading(false);
      }
    })();

    // Next keeps visited pages alive, so always reset UI state on leave.
    return () => {
      alive = false;
      setNotice("");
      setError("");
      setPreviewIndex(0);
      setRemoveIndex(null);
      setLeaveTo(null);
      setCancelAsk(false);
      setDeleteAsk(false);
      setDeleted(false);
    };
  }, [storyId]);

  // toast auto-hides
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(t);
  }, [notice]);

  // ---- slides ----
  const insertSlideAfter = (index: number) => {
    setForm((f) => {
      const next = [...f.slides];
      next.splice(index + 1, 0, createSlide());
      return { ...f, slides: next };
    });
    setPreviewIndex(index + 1);
  };

  const confirmRemove = () => {
    if (removeIndex === null) return;
    const i = removeIndex;
    setForm((f) => ({ ...f, slides: f.slides.filter((_, k) => k !== i) }));
    setPreviewIndex((p) => Math.max(0, Math.min(p, form.slides.length - 2)));
    setRemoveIndex(null);
  };

  const updateSlide = (i: number, field: keyof StorySlide, value: string) =>
    setForm((f) => ({
      ...f,
      slides: f.slides.map((s, k) => (k === i ? { ...s, [field]: value } : s)),
    }));

  const moveSlide = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= form.slides.length) return;
    const next = [...form.slides];
    [next[i], next[j]] = [next[j], next[i]];
    set("slides", next);
    setPreviewIndex(j);
  };

  // ---- edit / cancel / leave ----
  const discard = async () => {
    try {
      await cleanupUploadedImages(pendingUploadIds);
      setPendingUploadIds([]);
      setForm(JSON.parse(savedSnapshot));
      setCancelAsk(false);
      setError("");
      setPreviewIndex(0);
      router.push(`/admin/web-stories/${encodeURIComponent(storyId)}`);
    } catch (err) {
      setCancelAsk(false);
      setError(
        err instanceof Error
          ? `Changes were kept because image cleanup failed: ${err.message}`
          : "Changes were kept because image cleanup failed."
      );
    }
  };

  const onCancel = () => {
    if (isDirty) {
      setCancelAsk(true);
      return;
    }

    router.push(`/admin/web-stories/${encodeURIComponent(storyId)}`);
  };

  const goBack = (href: string) => {
    if (isDirty) setLeaveTo(href);
    else router.push(href);
  };

  // ---- save ----
  const handleSave = async () => {
    const f = form;
    if (!f.title.trim()) return setError("Please enter a story title.");
    if (!f.slug.trim()) return setError("Please enter a story slug.");
    if (!f.coverImage.trim())
      return setError("Please enter a cover image URL.");
    if (f.slides.length === 0)
      return setError("Your Web Story must have at least one slide.");
    if (f.slides.some((s) => !s.image.trim() || !s.heading.trim()))
      return setError("Every slide must have an image and a heading.");

    const clean: Form = {
      ...f,
      title: f.title.trim(),
      slug: f.slug.trim(),
      description: f.description.trim(),
      author: f.author.trim(),
      coverImage: f.coverImage.trim(),
      coverAlt: f.coverAlt.trim(),
      coverCaption: f.coverCaption.trim(),
      coverCredit: f.coverCredit.trim(),
      slides: f.slides.map((s) => ({
        id: s.id,
        image: s.image.trim(),
        publicId: s.publicId || undefined,
        alt: s.alt.trim(),
        heading: s.heading.trim(),
        text: s.text.trim(),
        ctaText: s.ctaText.trim(),
        ctaUrl: s.ctaUrl.trim(),
        affiliateDisclosure: s.affiliateDisclosure.trim(),
      })),
    };

    const payload = {
      title: clean.title,
      slug: clean.slug,
      tab: original?.tab || "",
      description: clean.description,
      author: clean.author,
      readTime: `${clean.slides.length} slides`,
      featured: original?.featured ?? false,
      trending: original?.trending ?? false,
      webStory: true,
      storySlides: clean.slides,
      pieces: clean.slides.length,
      hero: {
        image: clean.coverImage,
        publicId: clean.coverPublicId || undefined,
        alt: clean.coverAlt,
        caption: clean.coverCaption,
        credit: clean.coverCredit,
      },
      blocks: original?.blocks || [],
      products: original?.products || [],
      relatedArticles: original?.relatedArticles || [],
    };
    const savedImageIds = new Set(
      [clean.coverPublicId, ...clean.slides.map((slide) => slide.publicId)]
        .filter((publicId): publicId is string => Boolean(publicId))
    );
    const unusedUploadedIds = pendingUploadIds.filter(
      (publicId) => !savedImageIds.has(publicId)
    );

    try {
      setSaving(true);
      setError("");
      const res = await fetch(
        `/api/admin/articles/${encodeURIComponent(storyId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to update Web Story.");
      }

      // stay on the page, back in view mode, with a toast that disappears
      setForm(clean);
      setSavedSnapshot(JSON.stringify(clean));
      setOriginal((o) => ({ ...(o || {}), ...payload }) as Story);
      setPreviewIndex(0);

      const failedSavedImageCleanup = Array.isArray(
        result.imageCleanup?.failedPublicIds
      )
        ? result.imageCleanup.failedPublicIds.filter(
            (publicId: unknown): publicId is string =>
              typeof publicId === "string"
          )
        : [];
      const imageIdsToClean = [
        ...new Set([...unusedUploadedIds, ...failedSavedImageCleanup]),
      ];

      if (imageIdsToClean.length > 0) {
        try {
          await cleanupUploadedImages(imageIdsToClean);
        } catch (cleanupError) {
          setPendingUploadIds(imageIdsToClean);
          setError(
            cleanupError instanceof Error
              ? `Story saved, but some unused images could not be deleted: ${cleanupError.message}`
              : "Story saved, but some unused images could not be deleted."
          );
          return;
        }
      }

      setPendingUploadIds([]);
      router.push(`/admin/web-stories/${encodeURIComponent(storyId)}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update Web Story."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePublishToggle = async () => {
    const currentlyPublished = original?.status
      ? original.status.toLowerCase() === "published"
      : original?.isPublished === true;

    try {
      setPublishing(true);
      setError("");
      const response = await fetch(
        `/api/admin/articles/${encodeURIComponent(storyId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublished: !currentlyPublished }),
        }
      );
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
          `Failed to ${currentlyPublished ? "unpublish" : "publish"} Web Story.`
        );
      }

      setOriginal(
        result.data || {
          ...original,
          isPublished: !currentlyPublished,
          status: currentlyPublished ? "draft" : "published",
        }
      );
      setNotice(
        currentlyPublished
          ? "Web Story unpublished."
          : "Web Story published."
      );
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update Web Story status."
      );
    } finally {
      setPublishing(false);
    }
  };

  // ---- delete whole story ----
  const handleDelete = async () => {
    try {
      setDeleting(true);
      const res = await fetch(
        `/api/admin/articles/${encodeURIComponent(storyId)}`,
        { method: "DELETE" }
      );
      const result = await res.json().catch(() => ({}));
      if (!res.ok || result.success === false) {
        throw new Error(result.message || "Failed to delete the story.");
      }
      setDeleteAsk(false);
      setDeleted(true);
    } catch (err) {
      setDeleteAsk(false);
      setError(err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setDeleting(false);
    }
  };

  // ---- screens ----
  if (deleted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md border border-gray-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-2xl font-semibold">Web story deleted</h1>
          <p className="mt-3 text-sm text-gray-600">
            &ldquo;{form.title}&rdquo; has been permanently removed.
          </p>
          <Link
            href="/admin/web-stories"
            className="mt-8 inline-block bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
          >
            Back to Web Stories
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <p className="mx-auto max-w-5xl text-gray-500">Loading Web Story...</p>
      </div>
    );
  }

  if (!original) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-4xl rounded-xl border bg-white p-8">
          <h1 className="text-2xl font-semibold">Unable to load Web Story</h1>
          <p className="mt-3 text-red-600">{error}</p>
          <Link href="/admin/web-stories" className={`${whiteBtn} mt-6 inline-block`}>
            Back to Web Stories
          </Link>
        </div>
      </div>
    );
  }

  const published = original.status
    ? original.status.toLowerCase() === "published"
    : original.isPublished === true;

  return (
    <div className="min-h-screen bg-gray-50">
      <div
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <button
              type="button"
              onClick={() =>
                goBack(
                  editing
                    ? `/admin/web-stories/${encodeURIComponent(storyId)}`
                    : "/admin/web-stories"
                )
              }
              className="mb-3 inline-block text-sm text-gray-500 hover:text-black"
            >
              {editing ? "← Back to Story Details" : "← Back to Web Stories"}
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                {editing ? "Edit Web Story" : form.title || "Web Story"}
              </h1>
              {!editing && (
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${published
                    ? "border-green-200 bg-green-50 text-green-700"
                    : "border-gray-300 bg-white text-gray-600"
                    }`}
                >
                  {published ? "Published" : "Draft"}
                </span>
              )}
            </div>

            <p className="mt-2 text-sm text-gray-500">
              {editing
                ? "Update your story details and slides. Save or cancel below."
                : "Review your story. Use the story menu to edit or delete it."}
            </p>
          </div>

          {!editing && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowStoryMenu((open) => !open)}
                aria-label="Story actions"
                aria-haspopup="menu"
                aria-expanded={showStoryMenu}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white text-xl text-gray-900 hover:bg-gray-100"
              >
                <span aria-hidden="true">⋮</span>
              </button>
              {showStoryMenu && (
                <div
                  role="menu"
                  className="absolute right-0 top-12 z-20 min-w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-lg"
                >
                  <Link
                    role="menuitem"
                    href={`/admin/web-stories/${encodeURIComponent(storyId)}/edit`}
                    onClick={() => setShowStoryMenu(false)}
                    className="block rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Edit Story
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowStoryMenu(false);
                      setDeleteAsk(true);
                    }}
                    className="block w-full rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Delete Story
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* LEFT */}
          <div className="space-y-8">
            {!editing ? (
              /* ---------------- VIEW MODE ---------------- */
              <>
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h2 className="mb-5 text-xl font-semibold">Story Details</h2>
                  <dl className="grid gap-5 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-gray-500">
                        Author
                      </dt>
                      <dd className="mt-1">{form.author || "—"}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs uppercase tracking-wider text-gray-500">
                        Slug
                      </dt>
                      <dd className="mt-1">/web-stories/{form.slug}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs uppercase tracking-wider text-gray-500">
                        Description
                      </dt>
                      <dd className="mt-1 leading-relaxed text-gray-700">
                        {form.description || "—"}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h2 className="mb-5 text-xl font-semibold">
                    Slides ({form.slides.length})
                  </h2>
                  <div className="space-y-3">
                    {form.slides.map((s, i) => (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => setPreviewIndex(i)}
                        className={`flex w-full gap-4 rounded-xl border p-3 text-left ${previewIndex === i
                          ? "border-black"
                          : "border-gray-200 hover:border-gray-400"
                          }`}
                      >
                        <div className="h-24 w-[54px] flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
                          {s.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={s.image}
                              alt={s.alt || ""}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500">Slide {i + 1}</p>
                          <p className="font-semibold">{s.heading}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                            {s.text}
                          </p>
                          {s.ctaText && (
                            <p className="mt-2 text-xs text-gray-500">
                              Button: {s.ctaText}
                            </p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              /* ---------------- EDIT MODE ---------------- */
              <>
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h2 className="mb-6 text-xl font-semibold">Story Details</h2>
                  <div className="space-y-5">
                    <Field label="Story Title *">
                      <input
                        className={inputCls}
                        value={form.title}
                        onChange={(e) => set("title", e.target.value)}
                        placeholder="Enter story title"
                      />
                    </Field>
                    <Field
                      label="Slug *"
                      hint="Used in the story URL. Keep it unique."
                    >
                      <input
                        className={inputCls}
                        value={form.slug}
                        onChange={(e) => set("slug", e.target.value)}
                        placeholder="story-slug"
                      />
                    </Field>
                    <Field label="Description">
                      <textarea
                        rows={4}
                        className={inputCls}
                        value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                        placeholder="Short story description"
                      />
                    </Field>
                    <Field label="Author">
                      <input
                        className={inputCls}
                        value={form.author}
                        onChange={(e) => set("author", e.target.value)}
                        placeholder="Author name"
                      />
                    </Field>
                  </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <h2 className="mb-6 text-xl font-semibold">Cover Image</h2>
                  <div className="space-y-5">
                    <Field label="Upload or replace cover image">
                      <ImageUploader
                        folder="web-stories"
                        multiple={false}
                        onUpload={(images) => {
                          if (!images.length) return;

                          trackUploadedImage(images[0].publicId);
                          set("coverImage", images[0].url);
                          set("coverPublicId", images[0].publicId);
                        }}
                      />
                    </Field>

                    <Field label="Cover Image URL *">
                      <input
                        type="url"
                        className={inputCls}
                        value={form.coverImage}
                        onChange={(e) => {
                          set("coverImage", e.target.value);
                          set("coverPublicId", "");
                        }}
                        placeholder="https://example.com/image.jpg"
                      />
                    </Field>
                    {form.coverImage && (
                      <div className="overflow-hidden rounded-lg border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={form.coverImage}
                          alt={form.coverAlt || "Story cover"}
                          className="max-h-[400px] w-full object-cover"
                        />
                      </div>
                    )}
                    <Field label="Image Alt Text">
                      <input
                        className={inputCls}
                        value={form.coverAlt}
                        onChange={(e) => set("coverAlt", e.target.value)}
                        placeholder="Describe the cover image"
                      />
                    </Field>
                    <Field label="Image Caption">
                      <input
                        className={inputCls}
                        value={form.coverCaption}
                        onChange={(e) => set("coverCaption", e.target.value)}
                        placeholder="Optional caption"
                      />
                    </Field>
                    <Field label="Image Credit">
                      <input
                        className={inputCls}
                        value={form.coverCredit}
                        onChange={(e) => set("coverCredit", e.target.value)}
                        placeholder="Optional image credit"
                      />
                    </Field>
                  </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold">Story Slides</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {form.slides.length} slides
                    </p>
                  </div>

                  {form.slides.length === 0 && (
                    <button
                      type="button"
                      onClick={() => insertSlideAfter(-1)}
                      className="w-full rounded-lg border border-dashed border-gray-400 py-6 text-sm font-medium hover:bg-gray-50"
                    >
                      + Add your first slide
                    </button>
                  )}

                  <div>
                    {form.slides.map((slide, index) => (
                      <div key={slide.id}>
                        <div
                          onFocusCapture={() => setPreviewIndex(index)}
                          className={`rounded-xl border p-5 ${previewIndex === index
                            ? "border-gray-900"
                            : "border-gray-200"
                            }`}
                        >
                          {/* header: remove sits on top of every slide form */}
                          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <h3 className="font-semibold">Slide {index + 1}</h3>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => moveSlide(index, -1)}
                                disabled={index === 0}
                                className={`${whiteBtn} !px-3 !py-2 disabled:opacity-30`}
                                title="Move up"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                onClick={() => moveSlide(index, 1)}
                                disabled={index === form.slides.length - 1}
                                className={`${whiteBtn} !px-3 !py-2 disabled:opacity-30`}
                                title="Move down"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() => setRemoveIndex(index)}
                                disabled={form.slides.length <= 1}
                                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100 disabled:opacity-30"
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          <div className="space-y-5">
                            <Field label="Upload or replace slide image">
                              <ImageUploader
                                folder="web-stories"
                                multiple={false}
                                onUpload={(images) => {
                                  if (!images.length) return;

                                  trackUploadedImage(images[0].publicId);
                                  updateSlide(index, "image", images[0].url);
                                  updateSlide(index, "publicId", images[0].publicId);
                                }}
                              />
                            </Field>
                            <Field label="Slide Image URL *">
                              <input
                                type="url"
                                className={inputCls}
                                value={slide.image}
                                onChange={(e) => {
                                  updateSlide(index, "image", e.target.value);
                                  updateSlide(index, "publicId", "");
                                }}
                                placeholder="https://example.com/slide-image.jpg"
                              />
                            </Field>
                            {slide.image && (
                              <div className="overflow-hidden rounded-lg border">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={slide.image}
                                  alt={slide.alt || `Slide ${index + 1}`}
                                  className="max-h-[350px] w-full object-cover"
                                />
                              </div>
                            )}
                            <Field label="Image Alt Text">
                              <input
                                className={inputCls}
                                value={slide.alt}
                                onChange={(e) =>
                                  updateSlide(index, "alt", e.target.value)
                                }
                                placeholder="Describe the slide image"
                              />
                            </Field>
                            <Field label="Heading *">
                              <input
                                className={inputCls}
                                value={slide.heading}
                                onChange={(e) =>
                                  updateSlide(index, "heading", e.target.value)
                                }
                                placeholder="Slide heading"
                              />
                            </Field>
                            <Field label="Text">
                              <textarea
                                rows={4}
                                className={inputCls}
                                value={slide.text}
                                onChange={(e) =>
                                  updateSlide(index, "text", e.target.value)
                                }
                                placeholder="Slide description or content"
                              />
                            </Field>
                            <div className="grid gap-5 sm:grid-cols-2">
                              <Field label="CTA Button Text">
                                <input
                                  className={inputCls}
                                  value={slide.ctaText}
                                  onChange={(e) =>
                                    updateSlide(index, "ctaText", e.target.value)
                                  }
                                  placeholder="Get the look"
                                />
                              </Field>
                              <Field label="CTA URL">
                                <input
                                  type="url"
                                  className={inputCls}
                                  value={slide.ctaUrl}
                                  onChange={(e) =>
                                    updateSlide(index, "ctaUrl", e.target.value)
                                  }
                                  placeholder="https://example.com"
                                />
                              </Field>
                            </div>
                            <Field label="Affiliate Disclosure">
                              <textarea
                                rows={2}
                                className={inputCls}
                                value={slide.affiliateDisclosure}
                                onChange={(e) =>
                                  updateSlide(
                                    index,
                                    "affiliateDisclosure",
                                    e.target.value
                                  )
                                }
                                placeholder="Affiliate disclosure (optional)"
                              />
                            </Field>
                          </div>
                        </div>

                        {/* add a slide after EVERY slide */}
                        <button
                          type="button"
                          onClick={() => insertSlideAfter(index)}
                          className="my-4 w-full rounded-lg border border-dashed border-gray-400 bg-white py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          + Add slide after {index + 1}
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Save / Cancel sit right after the last "Add slide" */}
                  <div className="mt-2 flex justify-center gap-3 border-t border-gray-200 pt-6">
                    <button type="button" onClick={onCancel} className={actionButton}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className={actionButton}
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </section>
              </>
            )}
          </div>

          {/* RIGHT: preview (single navigation) */}
          <div className="xl:sticky xl:top-6 xl:self-start">
            <PhonePreview
              form={form}
              index={previewIndex}
              setIndex={setPreviewIndex}
            />
          </div>
        </div>

        {!editing && (
          <div className="mt-8 flex flex-col items-center gap-4 border-t border-gray-200 pt-6 text-center">
            <p className="text-sm text-gray-500">
              {published
                ? "This story is visible on the public website."
                : "This story is saved as a draft and is not public."}
            </p>
            <button
              type="button"
              onClick={handlePublishToggle}
              disabled={publishing}
              className={actionButton}
            >
              {publishing
                ? published
                  ? "Unpublishing..."
                  : "Publishing..."
                : published
                  ? "Unpublish Story"
                  : "Publish Story"}
            </button>
          </div>
        )}
      </div>

      {/* TOAST */}
      {notice && (
        <div
          role="status"
          className="fixed right-6 top-6 z-50 rounded-lg bg-black px-5 py-3 text-sm text-white shadow-lg"
        >
          {notice}
        </div>
      )}

      {/* REMOVE SLIDE DIALOG */}
      {removeIndex !== null && (
        <ConfirmationDialog
          title={`Remove slide ${removeIndex + 1}?`}
          body="This slide will be removed from the story. You can still cancel your edits before saving."
          confirmLabel="Remove"
          onConfirm={confirmRemove}
          onClose={() => setRemoveIndex(null)}
        />
      )}

      {/* DELETE WHOLE STORY */}
      {deleteAsk && (
        <ConfirmationDialog
          title="Delete this web story?"
          body="This permanently removes the story and all its slides. This cannot be undone."
          confirmLabel={deleting ? "Deleting..." : "Delete"}
          cancelLabel="Cancel"
          onConfirm={handleDelete}
          onClose={() => !deleting && setDeleteAsk(false)}
        />
      )}

      {/* DISCARD (cancel button) */}
      {cancelAsk && (
        <ConfirmationDialog
          title="Discard changes?"
          body="Your edits to this story have not been saved."
          confirmLabel="Discard"
          onConfirm={discard}
          onClose={() => setCancelAsk(false)}
        />
      )}

      {/* DISCARD (leaving the page) */}
      {leaveTo && (
        <ConfirmationDialog
          title="Discard changes?"
          body="You have unsaved changes. If you leave now they will be lost."
          confirmLabel="Leave"
          onConfirm={async () => {
            const to = leaveTo;
            try {
              await cleanupUploadedImages(pendingUploadIds);
              setPendingUploadIds([]);
              setLeaveTo(null);
              router.push(to);
            } catch (err) {
              setLeaveTo(null);
              setError(
                err instanceof Error
                  ? `Changes were kept because image cleanup failed: ${err.message}`
                  : "Changes were kept because image cleanup failed."
              );
            }
          }}
          onClose={() => setLeaveTo(null)}
        />
      )}
    </div>
  );
}