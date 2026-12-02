"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ImageUploader from "@/components/ui/ImageUploader";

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

const inputClass =
  "w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-ink";

const textareaClass =
  "w-full resize-y border border-line bg-mist p-4 text-sm leading-6 text-ink outline-none placeholder:text-muted/60 focus:border-ink";
const actionButtonClass =
  "border border-ink bg-white px-5 py-3 text-sm font-medium text-ink transition hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white disabled:opacity-50";

function createSlide(id: string): StorySlide {
  return {
    id,
    image: "",
    alt: "",
    heading: "",
    text: "",
    ctaText: "",
    ctaUrl: "",
    affiliateDisclosure: "",
  };
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function NewWebStoryPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [author, setAuthor] = useState("Fashionora Editorial Team");
  const [coverImage, setCoverImage] = useState("");
  const [coverPublicId, setCoverPublicId] = useState("");
  const [coverAlt, setCoverAlt] = useState("");

  const [slides, setSlides] = useState<StorySlide[]>([
    createSlide("initial-slide"),
  ]);

  const [previewIndex, setPreviewIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savedStoryId, setSavedStoryId] = useState<string | null>(null);

  const isDirty =
    Boolean(
      title.trim() ||
      slug.trim() ||
      description.trim() ||
      coverImage.trim() ||
      coverAlt.trim()
    ) ||
    author !== "Fashionora Editorial Team" ||
    slides.length !== 1 ||
    slides.some((slide) =>
      [
        slide.image,
        slide.publicId || "",
        slide.alt,
        slide.heading,
        slide.text,
        slide.ctaText,
        slide.ctaUrl,
        slide.affiliateDisclosure,
      ].some((value) => value.trim())
    );

  function updateSlide(
    id: string,
    updates: Partial<StorySlide>
  ) {
    setSlides((current) =>
      current.map((slide) =>
        slide.id === id ? { ...slide, ...updates } : slide
      )
    );
  }

  function handleCoverUpload(images: {
    url: string;
    publicId: string;
  }[]) {
    if (!images.length) return;

    setCoverImage(images[0].url);
    setCoverPublicId(images[0].publicId);
  }

  function handleSlideUpload(
    id: string,
    images: {
      url: string;
      publicId: string;
    }[]
  ) {
    if (!images.length) return;

    updateSlide(id, {
      image: images[0].url,
      publicId: images[0].publicId,
    });
  }

  function addSlide() {
    const newSlide = createSlide(crypto.randomUUID());
    setSlides((current) => [
      ...current,
      newSlide,
    ]);

    setPreviewIndex(slides.length);
  }

  function removeSlide(id: string) {
    if (slides.length === 1) {
      setError("A Web Story must have at least one slide.");
      return;
    }

    setSlides((current) =>
      current.filter((slide) => slide.id !== id)
    );

    setPreviewIndex((current) =>
      Math.max(0, Math.min(current, slides.length - 2))
    );
  }

  function moveSlide(index: number, direction: -1 | 1) {
    const target = index + direction;

    if (target < 0 || target >= slides.length) return;

    setSlides((current) => {
      const next = [...current];

      [next[index], next[target]] = [
        next[target],
        next[index],
      ];

      return next;
    });

    setPreviewIndex(target);
  }

  function handleCancel() {
    if (
      isDirty &&
      !window.confirm("Discard your changes and return to the dashboard?")
    ) {
      return;
    }

    router.push("/admin/web-stories");
  }

  async function handleSave(isPublished: boolean) {
    setError("");
    setSuccess("");

    if (
      !title.trim() ||
      !slug.trim() ||
      !description.trim() ||
      !coverImage.trim()
    ) {
      setError(
        "Please complete the title, slug, introduction and cover image."
      );
      return;
    }

    if (slides.length === 0) {
      setError("Add at least one slide.");
      return;
    }

    const missingImage = slides.some(
      (slide) => !slide.image.trim()
    );

    if (missingImage) {
      setError("Every slide needs an image.");
      return;
    }

    if (saving) return;
    setSaving(true);

    try {
      let storyId = savedStoryId;

      if (!storyId) {
        const cleanSlides = slides.map(
          ({ id, ...slide }) => ({
            image: slide.image.trim(),
            publicId: slide.publicId || undefined,
            alt: slide.alt.trim(),
            heading: slide.heading.trim(),
            text: slide.text.trim(),
            ctaText: slide.ctaText.trim(),
            ctaUrl: slide.ctaUrl.trim(),
            affiliateDisclosure:
              slide.affiliateDisclosure.trim(),
          })
        );

        const response = await fetch("/api/admin/articles", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            slug: slug.trim(),
            category: "Web Stories",
            tab: "",
            description: description.trim(),
            author: author.trim(),
            readTime: `${slides.length} slides`,
            featured: false,
            trending: false,
            webStory: true,
            storySlides: cleanSlides,
            pieces: slides.length,
            hero: {
              image: coverImage.trim(),
              publicId: coverPublicId || undefined,
              alt: coverAlt.trim(),
              caption: "",
              credit: "",
            },
            blocks: [],
            products: [],
            relatedArticles: [],
          }),
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to save Web Story."
          );
        }

        storyId = result.data?._id || result.data?.id;
        if (!storyId) {
          throw new Error("The story was saved, but its ID was not returned.");
        }
        setSavedStoryId(storyId);
      }

      if (isPublished) {
        const response = await fetch(
          `/api/admin/articles/${encodeURIComponent(storyId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isPublished: true }),
          }
        );
        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.success) {
          throw new Error(
            `The story was saved as a draft, but could not be published: ${result.message || "Please try again from Story Details."
            }`
          );
        }
      }

      setSuccess(isPublished ? "Web Story published!" : "Web Story saved as draft!");
      router.push(`/admin/web-stories/${encodeURIComponent(storyId)}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  const currentSlide = slides[previewIndex];

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-4 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Return to Web Stories dashboard"
              className="flex h-10 w-10 items-center justify-center border border-line transition hover:bg-mist"
            >
              ←
            </button>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                Fashionora
              </p>

              <p className="text-sm font-medium">
                Web Story Studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="border border-line px-3 py-2.5 text-xs transition hover:bg-mist"
            >
              {showPreview ? "Hide preview" : "Show preview"}
            </button>

          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-8 lg:px-10 lg:py-12">
        <div
          className={`grid items-start gap-10 ${showPreview
            ? "xl:grid-cols-[minmax(0,1fr)_360px]"
            : "grid-cols-1"
            }`}
        >
          {/* Editor */}
          <div className="min-w-0">
            <div className="mb-10 border-b border-line pb-6">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em]">
                The editor&apos;s desk
              </p>

              <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
                Create a Web Story.
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                Create a visual, slide-by-slide story for
                your readers.
              </p>

              <div className="mt-5 flex gap-5">
                <div>
                  <p className="font-display text-xl">
                    {slides.length}
                  </p>
                  <p className="text-[10px] uppercase tracking-widest text-muted">
                    Slides
                  </p>
                </div>
              </div>
            </div>

            {/* Story information */}
            <section className="mb-10">
              <SectionTitle number="01" title="Story details" />

              <div className="mt-6 space-y-5">
                <Field label="Story headline *">
                  <textarea
                    rows={2}
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setSlug(makeSlug(e.target.value));
                    }}
                    placeholder="Give your Web Story a headline..."
                    className="w-full resize-none border-0 border-b border-line bg-transparent px-0 py-3 font-display text-3xl outline-none placeholder:text-muted/60 focus:border-ink sm:text-4xl"
                  />
                </Field>

                <Field label="URL slug *">
                  <input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="your-web-story"
                    className={inputClass}
                  />
                </Field>

                <Field label="Story introduction *">
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) =>
                      setDescription(e.target.value)
                    }
                    placeholder="Briefly introduce this Web Story..."
                    className={textareaClass}
                  />
                </Field>

                <Field label="Author">
                  <input
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            <Divider />

            {/* Cover */}
            <section className="my-10">
              <SectionTitle number="02" title="Story cover" />

              <p className="mt-2 text-sm text-muted">
                The cover image appears on your homepage
                Web Stories card.
              </p>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div className="overflow-hidden border border-line bg-mist">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt={coverAlt}
                      className="aspect-[3/4] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[3/4] items-center justify-center text-sm text-muted">
                      Cover preview
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <Field label="Upload cover image">
                    <ImageUploader
                      folder="web-stories"
                      multiple={false}
                      onUpload={handleCoverUpload}
                    />
                  </Field>

                  <Field label="Or enter cover image URL *">
                    <input
                      value={coverImage}
                      onChange={(e) => {
                        setCoverImage(e.target.value);
                        setCoverPublicId("");
                      }}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Alternative text">
                    <input
                      value={coverAlt}
                      onChange={(e) => setCoverAlt(e.target.value)}
                      placeholder="Describe the cover"
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>
            </section>

            <Divider />

            {/* Slides */}
            <section className="my-10">
              <SectionTitle number="03" title="Build your slides" />

              <p className="mt-2 text-sm leading-6 text-muted">
                Each slide has its own image and text.
                Add a CTA or affiliate disclosure when needed.
              </p>

              <div className="mt-7 space-y-6">
                {slides.map((slide, index) => (
                  <article
                    key={slide.id}
                    className="border border-line bg-white p-5 sm:p-7"
                  >
                    {/* Slide header */}
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center bg-mist font-display">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <p className="text-sm font-semibold">
                            Slide {index + 1}
                          </p>

                          <p className="text-[10px] uppercase tracking-widest text-muted">
                            Story panel
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSlide(index, -1)}
                          disabled={index === 0}
                          className="px-3 py-2 text-sm hover:bg-mist disabled:opacity-30"
                          aria-label="Move slide up"
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          onClick={() => moveSlide(index, 1)}
                          disabled={index === slides.length - 1}
                          className="px-3 py-2 text-sm hover:bg-mist disabled:opacity-30"
                          aria-label="Move slide down"
                        >
                          ↓
                        </button>

                        <button
                          type="button"
                          onClick={() => removeSlide(slide.id)}
                          className="px-3 py-2 text-xs text-muted hover:bg-mist"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Image */}
                    <div className="grid gap-5 md:grid-cols-2">
                      <div className="overflow-hidden bg-mist">
                        {slide.image ? (
                          <img
                            src={slide.image}
                            alt={slide.alt}
                            className="aspect-[9/16] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[9/16] items-center justify-center text-xs text-muted">
                            Slide image preview
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <Field label="Upload slide image">
                          <ImageUploader
                            folder="web-stories"
                            multiple={false}
                            onUpload={(images) =>
                              handleSlideUpload(slide.id, images)
                            }
                          />
                        </Field>

                        <Field label="Or enter image URL *">
                          <input
                            value={slide.image}
                            onChange={(e) =>
                              updateSlide(slide.id, {
                                image: e.target.value,
                                publicId: "",
                              })
                            }
                            placeholder="https://..."
                            className={inputClass}
                          />
                        </Field>

                        <Field label="Image alternative text">
                          <input
                            value={slide.alt}
                            onChange={(e) =>
                              updateSlide(slide.id, {
                                alt: e.target.value,
                              })
                            }
                            placeholder="Describe the image"
                            className={inputClass}
                          />
                        </Field>

                        <Field label="Heading">
                          <input
                            value={slide.heading}
                            onChange={(e) =>
                              updateSlide(slide.id, {
                                heading: e.target.value,
                              })
                            }
                            placeholder="Slide headline"
                            className={inputClass}
                          />
                        </Field>

                        <Field label="Slide text">
                          <textarea
                            value={slide.text}
                            onChange={(e) =>
                              updateSlide(slide.id, {
                                text: e.target.value,
                              })
                            }
                            rows={4}
                            placeholder="Write a short slide caption..."
                            className={textareaClass}
                          />
                        </Field>
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="mt-6 border-t border-line pt-5">
                      <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                        Call to action (optional)
                      </p>

                      <div className="grid gap-4 md:grid-cols-2">
                        <Field label="Button text">
                          <input
                            value={slide.ctaText}
                            onChange={(e) =>
                              updateSlide(slide.id, {
                                ctaText: e.target.value,
                              })
                            }
                            placeholder="Shop the look"
                            className={inputClass}
                          />
                        </Field>

                        <Field label="Button URL">
                          <input
                            value={slide.ctaUrl}
                            onChange={(e) =>
                              updateSlide(slide.id, {
                                ctaUrl: e.target.value,
                              })
                            }
                            placeholder="https://..."
                            className={inputClass}
                          />
                        </Field>
                      </div>

                      <div className="mt-4">
                        <Field label="Affiliate disclosure">
                          <textarea
                            value={slide.affiliateDisclosure}
                            onChange={(e) =>
                              updateSlide(slide.id, {
                                affiliateDisclosure:
                                  e.target.value,
                              })
                            }
                            rows={2}
                            placeholder="Disclosure text, if applicable..."
                            className={textareaClass}
                          />
                        </Field>
                      </div>
                    </div>

                    {/* Preview shortcut */}
                    <button
                      type="button"
                      onClick={() => setPreviewIndex(index)}
                      className="mt-5 border border-line px-4 py-2 text-xs transition hover:bg-mist"
                    >
                      Preview this slide →
                    </button>
                  </article>
                ))}
              </div>

              {/* Add slide */}
              <button
                type="button"
                onClick={addSlide}
                className="mt-6 w-full border border-dashed border-muted/50 bg-mist/70 px-5 py-6 text-sm transition hover:border-ink hover:bg-mist"
              >
                <span className="font-display text-xl">+</span>
                <span className="ml-2 font-medium">
                  Add another slide
                </span>
              </button>
            </section>
          </div>

          {/* Preview */}
          {showPreview && (
            <aside className="xl:sticky xl:top-24">
              <div className="border border-line bg-white p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest">
                      Live preview
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Mobile story player
                    </p>
                  </div>

                  <span className="text-xs text-muted">
                    {previewIndex + 1}/{slides.length}
                  </span>
                </div>

                {/* Mobile story preview */}
                <div className="mx-auto max-w-[300px] overflow-hidden rounded-[24px] border-[5px] border-ink bg-black">
                  <div className="relative aspect-[9/16] overflow-hidden bg-neutral-900">
                    {currentSlide?.image ? (
                      <img
                        src={currentSlide.image}
                        alt={currentSlide.alt}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-white/50">
                        Add a slide image
                      </div>
                    )}

                    {/* Image overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

                    {/* Progress */}
                    <div className="absolute left-3 right-3 top-3 flex gap-1">
                      {slides.map((item, index) => (
                        <div
                          key={item.id}
                          className="h-[3px] flex-1 bg-white/40"
                        >
                          <div
                            className={`h-full ${index === previewIndex
                              ? "w-full bg-white"
                              : index < previewIndex
                                ? "w-full bg-white"
                                : "w-0"
                              }`}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Text overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                      <h3 className="font-display text-2xl leading-tight">
                        {currentSlide?.heading ||
                          "Your slide headline"}
                      </h3>

                      {currentSlide?.text && (
                        <p className="mt-2 text-xs leading-5 text-white/90">
                          {currentSlide.text}
                        </p>
                      )}

                      {currentSlide?.ctaText && (
                        <div className="mt-4 inline-flex border border-white px-4 py-2 text-[10px] font-semibold uppercase tracking-widest">
                          {currentSlide.ctaText}
                        </div>
                      )}

                      {currentSlide?.affiliateDisclosure && (
                        <p className="mt-2 text-[8px] leading-3 text-white/70">
                          {currentSlide.affiliateDisclosure}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Preview navigation */}
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={previewIndex === 0}
                    onClick={() =>
                      setPreviewIndex((i) => Math.max(0, i - 1))
                    }
                    className="flex-1 border border-line py-2 text-xs disabled:opacity-30"
                  >
                    ← Previous
                  </button>

                  <button
                    type="button"
                    disabled={previewIndex === slides.length - 1}
                    onClick={() =>
                      setPreviewIndex((i) =>
                        Math.min(slides.length - 1, i + 1)
                      )
                    }
                    className="flex-1 border border-line py-2 text-xs disabled:opacity-30"
                  >
                    Next →
                  </button>
                </div>

                {/* Slide thumbnails */}
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {slides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setPreviewIndex(index)}
                      className={`relative overflow-hidden border ${index === previewIndex
                        ? "border-ink"
                        : "border-line"
                        }`}
                    >
                      {slide.image ? (
                        <img
                          src={slide.image}
                          alt=""
                          className="aspect-[9/16] w-full object-cover"
                        />
                      ) : (
                        <div className="aspect-[9/16] bg-mist" />
                      )}

                      <span className="absolute bottom-1 left-1 bg-black/70 px-1 text-[9px] text-white">
                        {index + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Checklist */}
              <div className="mt-5 border border-line bg-mist p-5">
                <h3 className="font-display text-lg">
                  Before saving
                </h3>

                <ul className="mt-3 space-y-2 text-xs leading-5 text-muted">
                  <li>✓ Story headline and slug</li>
                  <li>✓ Cover image added</li>
                  <li>✓ Every slide has an image</li>
                  <li>✓ Slide order reviewed</li>
                  <li>✓ CTA links checked</li>
                </ul>

                <div className="mt-4 border-t border-line pt-4">
                  <div className="flex justify-between text-xs text-muted">
                    <span>Total slides</span>
                    <span>{slides.length}</span>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 border-t border-line pt-6">
          {savedStoryId && (
            <Link
              href={`/admin/web-stories/${encodeURIComponent(savedStoryId)}`}
              className="basis-full text-center text-sm font-medium underline underline-offset-4"
            >
              Open saved story details
            </Link>
          )}
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className={actionButtonClass}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={saving || Boolean(savedStoryId)}
            className={actionButtonClass}
          >
            {saving ? "Saving…" : "Save as Draft"}
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={saving}
            className={actionButtonClass}
          >
            {saving ? "Saving…" : "Save & Publish"}
          </button>
        </div>
      </main>

      {/* Status message */}
      {(error || success) && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-ink px-5 py-4 text-sm text-white shadow-lg"
        >
          {error || success}
        </div>
      )}
    </div>
  );
}

function SectionTitle({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-display text-sm">{number}</span>
      <span className="h-px w-8 bg-ink" />
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
        {title}
      </h2>
    </div>
  );
}

function Divider() {
  return <div className="h-px w-full bg-line" />;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}