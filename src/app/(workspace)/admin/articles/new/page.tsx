"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { menu, type NavItem } from "@/data/navigation";
import ImageUploader from "@/components/ui/ImageUploader";

type BlockType =
  | "paragraph"
  | "heading"
  | "quote"
  | "image"
  | "imageGallery"
  | "splitSection";

type GalleryImage = {
  image: string;
  publicId?: string;
  alt: string;
  caption: string;
};

type ArticleBlock = {
  id: string;
  type: BlockType;
  heading?: string;
  text?: string;
  image?: string;
  publicId?: string;
  alt?: string;
  caption?: string;
  credit?: string;
  images?: GalleryImage[];
  layout?: "image-left" | "image-right";
  by?: string;
  label?: string;
};

const inputClass =
  "w-full border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-ink";

const textareaClass =
  "w-full resize-y border border-line bg-mist p-4 text-sm leading-7 text-ink outline-none placeholder:text-muted/60 focus:border-ink";

const createBlock = (type: BlockType, id: string): ArticleBlock => ({
  id,
  type,
  heading: "",
  text: "",
  image: "",
  alt: "",
  caption: "",
  credit: "",
  images: [],
  layout: "image-left",
  by: "",
  label: "",
});

const blockNames: {
  type: BlockType;
  title: string;
  detail: string;
  icon: string;
}[] = [
    {
      type: "paragraph",
      title: "Paragraph",
      detail: "Regular article text",
      icon: "¶",
    },
    {
      type: "heading",
      title: "Section heading",
      detail: "Introduce a new section",
      icon: "H",
    },
    {
      type: "quote",
      title: "Pull quote",
      detail: "Highlight an important line",
      icon: "“",
    },
    {
      type: "image",
      title: "Image",
      detail: "Add an editorial image",
      icon: "▧",
    },
    {
      type: "imageGallery",
      title: "Image gallery",
      detail: "Display multiple images",
      icon: "▦",
    },
    {
      type: "splitSection",
      title: "Split layout",
      detail: "Image with supporting text",
      icon: "◫",
    },
  ];

export default function NewArticlePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [tab, setTab] = useState("");
  const [description, setDescription] = useState("");
  const [author, setAuthor] = useState("Fashionora Editorial Team");
  const [readTime, setReadTime] = useState("4 min read");
  const availableTabs =
    menu
      .find((item) => item.label === category)
      ?.children?.filter(
        (item) =>
          !(category === "Celebs" &&
            item.href === "/fashion/celeb-style")
      ) ?? [];

  const [heroImage, setHeroImage] = useState("");
  const [heroImagePublicId, setHeroImagePublicId] = useState("");
  const [heroAlt, setHeroAlt] = useState("");
  const [heroCaption, setHeroCaption] = useState("");
  const [heroCredit, setHeroCredit] = useState("");

  const [blocks, setBlocks] = useState<ArticleBlock[]>([
    createBlock("paragraph", "initial-block"),
  ]);

  const [featured, setFeatured] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const wordCount = useMemo(() => {
    const body = blocks
      .map((block) => `${block.heading || ""} ${block.text || ""}`)
      .join(" ");

    return body.trim() ? body.trim().split(/\s+/).length : 0;
  }, [blocks]);

  function updateTitle(value: string) {
    setTitle(value);

    setSlug(
      value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    );
  }

  function updateBlock(id: string, updates: Partial<ArticleBlock>) {
    setBlocks((current) =>
      current.map((block) =>
        block.id === id ? { ...block, ...updates } : block
      )
    );
  }

  function addBlock(type: BlockType) {
    setBlocks((current) => [
      ...current,
      createBlock(type, crypto.randomUUID()),
    ]);
  }

  function removeBlock(id: string) {
    setBlocks((current) => current.filter((block) => block.id !== id));
  }

  function moveBlock(index: number, direction: -1 | 1) {
    setBlocks((current) => {
      const next = [...current];
      const target = index + direction;

      if (target < 0 || target >= next.length) {
        return current;
      }

      [next[index], next[target]] = [next[target], next[index]];

      return next;
    });
  }

  function addGalleryImage(blockId: string) {
    setBlocks((current) =>
      current.map((block) => {
        if (block.id !== blockId) return block;

        return {
          ...block,
          images: [
            ...(block.images || []),
            { image: "", alt: "", caption: "" },
          ],
        };
      })
    );
  }

  function updateGalleryImage(
    blockId: string,
    imageIndex: number,
    updates: Partial<GalleryImage>
  ) {
    setBlocks((current) =>
      current.map((block) => {
        if (block.id !== blockId) return block;

        const images = [...(block.images || [])];

        if (!images[imageIndex]) return block;

        images[imageIndex] = {
          ...images[imageIndex],
          ...updates,
        };

        return { ...block, images };
      })
    );
  }

  function removeGalleryImage(blockId: string, imageIndex: number) {
    setBlocks((current) =>
      current.map((block) => {
        if (block.id !== blockId) return block;

        return {
          ...block,
          images: (block.images || []).filter(
            (_, index) => index !== imageIndex
          ),
        };
      })
    );
  }

  async function handleSaveDraft() {
    setError("");
    setSuccess("");

    if (
      !title.trim() ||
      !slug.trim() ||
      !category.trim() ||
      !description.trim() ||
      !author.trim() ||
      !heroImage.trim()
    ) {
      setError(
        "Please complete the title, slug, category, description, author and cover image."
      );
      return;
    }

    const hasContent = blocks.some((block) => {
      if (block.type === "image") {
        return !!block.image?.trim();
      }

      if (block.type === "imageGallery") {
        return (block.images || []).some((image) => image.image.trim());
      }

      if (block.type === "splitSection") {
        return !!(
          block.heading?.trim() ||
          block.text?.trim() ||
          block.image?.trim()
        );
      }

      return !!(block.text?.trim() || block.heading?.trim());
    });

    if (!hasContent) {
      setError("Add at least one content block before saving.");
      return;
    }

    setSaving(true);

    try {
      const cleanBlocks = blocks.map(({ id, ...block }) => {
        if (block.type === "imageGallery") {
          return {
            ...block,
            images: (block.images || []).filter((image) =>
              image.image.trim()
            ),
          };
        }

        return block;
      });

      const response = await fetch("/api/admin/articles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim(),
          category: category.trim(),
          tab: tab.trim(),
          description: description.trim(),
          author: author.trim(),
          readTime: readTime.trim(),
          featured,
          webStory: false,
          hero: {
            image: heroImage.trim(),
            publicId: heroImagePublicId,
            alt: heroAlt.trim(),
            caption: heroCaption.trim(),
            credit: heroCredit.trim(),
          },
          blocks: cleanBlocks,
          products: [],
          relatedArticles: [],
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Unable to save article.");
      }

      setSuccess("Your article has been saved as a draft.");

      window.setTimeout(() => {
        router.push("/admin/articles");
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top workspace bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-4 lg:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              href="/admin/articles"
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-line text-lg transition hover:bg-mist"
              aria-label="Back to articles"
            >
              ←
            </Link>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink">
                Fashionora
              </p>
              <p className="truncate text-sm font-medium">
                Editorial Studio{" "}
                <span className="text-muted">/</span> New story
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-xs text-muted sm:inline">
              Draft · Not published
            </span>

            <button
              type="button"
              onClick={() => setShowPreview((value) => !value)}
              className="border border-line px-4 py-2.5 text-xs font-medium transition hover:bg-mist"
            >
              {showPreview ? "Hide preview" : "Show preview"}
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving}
              className="bg-ink px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save draft"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-8 lg:px-10 lg:py-12">
        <div
          className={`grid items-start gap-10 ${showPreview
            ? "xl:grid-cols-[minmax(0,1fr)_350px]"
            : "grid-cols-1"
            }`}
        >
          {/* Main editorial canvas */}
          <div className="min-w-0">
            {/* Page heading */}
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
              <div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-ink">
                  The editor&apos;s desk
                </p>

                <h1 className="font-display text-4xl tracking-tight sm:text-5xl lg:text-6xl">
                  Create a story
                  <span className="text-ink">.</span>
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                  Shape your next story. Add the details, build your narrative
                  and see how it comes together.
                </p>
              </div>

              <div className="flex gap-5 text-right">
                <div>
                  <p className="font-display text-xl">{blocks.length}</p>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-muted">
                    Blocks
                  </p>
                </div>

                <div>
                  <p className="font-display text-xl">{wordCount}</p>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-muted">
                    Words
                  </p>
                </div>
              </div>
            </div>

            {/* 01 - Story details */}
            <section className="mb-10">
              <SectionEyebrow number="01" title="Story details" />

              <div className="mt-6 space-y-6">
                <div>
                  <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                    Headline *
                  </label>

                  <textarea
                    value={title}
                    onChange={(e) => updateTitle(e.target.value)}
                    rows={2}
                    placeholder="Give your story a compelling headline…"
                    className="w-full resize-none border-0 border-b border-line bg-transparent px-0 py-3 font-display text-3xl leading-tight tracking-tight text-ink outline-none placeholder:text-muted/60 focus:border-ink sm:text-4xl lg:text-5xl"
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="URL slug *">
                    <input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="your-story-url"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Category *">
                    <Select
                      value={category}
                      onChange={(value) => {
                        setCategory(value);
                        setTab("");
                      }}
                      placeholder="Select Category"
                      options={menu.map((item) => ({
                        value: item.label,
                        label: item.label,
                      }))}
                    />
                  </Field>

                  <Field label="Section / Tab">
                    <Select
                      value={tab}
                      onChange={setTab}
                      disabled={!category || availableTabs.length === 0}
                      placeholder={
                        !category
                          ? "Select Category First"
                          : availableTabs.length === 0
                            ? "No Tabs Available"
                            : "Select Tab"
                      }
                      options={availableTabs.map((item) => ({
                        value: item.label,
                        label: item.label,
                      }))}
                    />
                  </Field>

                  <Field label="Reading time">
                    <input
                      value={readTime}
                      onChange={(e) => setReadTime(e.target.value)}
                      placeholder="4 min read"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <Field label="Story introduction *">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    placeholder="A short introduction that gives readers a reason to keep reading…"
                    className={`${inputClass} resize-y leading-6`}
                  />
                </Field>

                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="Byline / Author *">
                    <input
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className={inputClass}
                    />
                  </Field>

                  <div className="flex items-end gap-5 pb-3">
                    <Toggle
                      label="Featured"
                      checked={featured}
                      onChange={setFeatured}
                    />
                  </div>
                </div>
              </div>
            </section>

            <Divider />

            {/* 02 - Cover image */}
            <section className="my-10">
              <SectionEyebrow number="02" title="The cover image" />

              <p className="mt-2 text-sm text-muted">
                Choose the main visual that introduces your story.
              </p>

              <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
                <div className="overflow-hidden border border-line bg-mist">
                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt={heroAlt || "Cover preview"}
                      className="aspect-[16/10] w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex aspect-[16/10] flex-col items-center justify-center px-6 text-center">
                      <span className="mb-3 text-4xl text-muted">
                        ▧
                      </span>

                      <p className="font-display text-xl text-muted">
                        Your cover image
                      </p>

                      <p className="mt-2 text-xs text-muted">
                        Add an image URL to see a preview
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <ImageUploader
                    folder="articles"
                    multiple={false}
                    onUpload={(images) => {
                      const uploaded = images[0];

                      if (uploaded) {
                        setHeroImage(uploaded.url);
                        setHeroImagePublicId(uploaded.publicId);
                      }
                    }}
                  />
                  <Field label="Image URL *">
                    <input
                      value={heroImage}
                      onChange={(e) => {
                        setHeroImage(e.target.value);
                        setHeroImagePublicId("");
                      }}
                      placeholder="/images/articles/cover.jpg"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Alternative text">
                    <input
                      value={heroAlt}
                      onChange={(e) => setHeroAlt(e.target.value)}
                      placeholder="Describe the image"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Caption">
                    <input
                      value={heroCaption}
                      onChange={(e) => setHeroCaption(e.target.value)}
                      placeholder="Image caption"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Image credit">
                    <input
                      value={heroCredit}
                      onChange={(e) => setHeroCredit(e.target.value)}
                      placeholder="Photographer / source"
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>
            </section>

            <Divider />

            {/* 03 - Article body */}
            <section className="my-10">
              <SectionEyebrow number="03" title="Build your story" />

              <p className="mt-2 text-sm text-muted">
                Mix text, images, quotes and layouts to create an editorial
                reading experience.
              </p>

              {/* Existing content blocks */}
              <div className="mt-7 space-y-5">
                {blocks.map((block, index) => (
                  <article
                    key={block.id}
                    className="group relative border border-line bg-white p-5 transition hover:border-ink sm:p-7"
                  >
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center bg-mist font-display text-sm text-ink">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <p className="text-sm font-semibold">
                            {
                              blockNames.find(
                                (item) => item.type === block.type
                              )?.title
                            }
                          </p>

                          <p className="text-[10px] uppercase tracking-[0.13em] text-muted">
                            Content block
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          disabled={index === 0}
                          className="px-2.5 py-2 text-xs text-muted hover:bg-mist disabled:opacity-30"
                          aria-label="Move block up"
                        >
                          ↑
                        </button>

                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === blocks.length - 1}
                          className="px-2.5 py-2 text-xs text-muted hover:bg-mist disabled:opacity-30"
                          aria-label="Move block down"
                        >
                          ↓
                        </button>

                        <button
                          type="button"
                          onClick={() => removeBlock(block.id)}
                          className="px-3 py-2 text-xs text-muted hover:bg-mist"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Paragraph */}
                    {block.type === "paragraph" && (
                      <textarea
                        value={block.text || ""}
                        onChange={(e) =>
                          updateBlock(block.id, { text: e.target.value })
                        }
                        rows={5}
                        placeholder="Start writing this part of your story…"
                        className={textareaClass}
                      />
                    )}

                    {/* Heading */}
                    {block.type === "heading" && (
                      <div className="space-y-3">
                        <input
                          value={block.heading || ""}
                          onChange={(e) =>
                            updateBlock(block.id, {
                              heading: e.target.value,
                            })
                          }
                          placeholder="Section heading"
                          className="w-full border-b border-line bg-transparent py-3 font-display text-2xl outline-none placeholder:text-muted/60 focus:border-ink"
                        />

                        <textarea
                          value={block.text || ""}
                          onChange={(e) =>
                            updateBlock(block.id, { text: e.target.value })
                          }
                          rows={4}
                          placeholder="Write the section content…"
                          className={textareaClass}
                        />
                      </div>
                    )}

                    {/* Quote */}
                    {block.type === "quote" && (
                      <div className="bg-mist p-5 sm:p-7">
                        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink">
                          Pull quote
                        </p>

                        <textarea
                          value={block.text || ""}
                          onChange={(e) =>
                            updateBlock(block.id, { text: e.target.value })
                          }
                          rows={3}
                          placeholder="Add a memorable quote or statement…"
                          className="w-full resize-y bg-transparent font-display text-2xl leading-snug text-ink outline-none placeholder:text-muted/60"
                        />

                        <input
                          value={block.by || ""}
                          onChange={(e) =>
                            updateBlock(block.id, { by: e.target.value })
                          }
                          placeholder="Attribution (optional)"
                          className="mt-3 w-full border-b border-line bg-transparent py-2 text-xs outline-none placeholder:text-muted/60"
                        />
                      </div>
                    )}

                    {/* Image */}
                    {block.type === "image" && (
                      <div className="space-y-4">
                        <ImageUploader
                          folder="articles"
                          multiple={false}
                          onUpload={(images) => {
                            const uploaded = images[0];

                            if (uploaded) {
                              updateBlock(block.id, {
                                image: uploaded.url,
                                publicId: uploaded.publicId,
                              });
                            }
                          }}
                        />

                        <Field label="Image URL">
                          <input
                            value={block.image || ""}
                            onChange={(e) =>
                              updateBlock(block.id, {
                                image: e.target.value,
                                publicId: "",
                              })
                            }
                            placeholder="/images/articles/image.jpg"
                            className={inputClass}
                          />
                        </Field>

                        {block.image && (
                          <img
                            src={block.image}
                            alt={block.alt || ""}
                            className="max-h-[360px] w-full bg-mist object-cover"
                          />
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Alternative text">
                            <input
                              value={block.alt || ""}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  alt: e.target.value,
                                })
                              }
                              placeholder="Describe the image"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Caption">
                            <input
                              value={block.caption || ""}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  caption: e.target.value,
                                })
                              }
                              placeholder="Image caption"
                              className={inputClass}
                            />
                          </Field>
                        </div>

                        <Field label="Image credit">
                          <input
                            value={block.credit || ""}
                            onChange={(e) =>
                              updateBlock(block.id, {
                                credit: e.target.value,
                              })
                            }
                            placeholder="Photographer / source"
                            className={inputClass}
                          />
                        </Field>
                      </div>
                    )}

                    {/* Image gallery */}
                    {block.type === "imageGallery" && (
                      <div className="space-y-4">
                        {(block.images || []).map((image, imageIndex) => (
                          <div
                            key={`${block.id}-image-${imageIndex}`}
                            className="border border-line bg-mist p-4"
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <p className="text-xs font-semibold text-muted">
                                Gallery image {imageIndex + 1}
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  removeGalleryImage(block.id, imageIndex)
                                }
                                className="text-xs text-muted hover:underline"
                              >
                                Remove
                              </button>
                            </div>

                            <div className="space-y-3">
                              <ImageUploader
                                folder="articles"
                                multiple={false}
                                onUpload={(images) => {
                                  const uploaded = images[0];

                                  if (uploaded) {
                                    updateGalleryImage(block.id, imageIndex, {
                                      image: uploaded.url,
                                      publicId: uploaded.publicId,
                                    });
                                  }
                                }}
                              />

                              <input
                                value={image.image}
                                onChange={(e) =>
                                  updateGalleryImage(block.id, imageIndex, {
                                    image: e.target.value,
                                    publicId: "",
                                  })
                                }
                                placeholder="Image URL"
                                className={inputClass}
                              />
                            </div>

                            {image.image && (
                              <img
                                src={image.image}
                                alt={image.alt}
                                className="mt-3 max-h-52 w-full object-cover"
                              />
                            )}

                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                              <input
                                value={image.alt}
                                onChange={(e) =>
                                  updateGalleryImage(block.id, imageIndex, {
                                    alt: e.target.value,
                                  })
                                }
                                placeholder="Alternative text"
                                className={inputClass}
                              />

                              <input
                                value={image.caption}
                                onChange={(e) =>
                                  updateGalleryImage(block.id, imageIndex, {
                                    caption: e.target.value,
                                  })
                                }
                                placeholder="Caption"
                                className={inputClass}
                              />
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => addGalleryImage(block.id)}
                          className="border border-dashed border-muted/50 px-4 py-2.5 text-xs font-medium text-ink transition hover:bg-mist"
                        >
                          + Add another image
                        </button>
                      </div>
                    )}

                    {/* Split section */}
                    {block.type === "splitSection" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs font-semibold text-muted">
                            Image and text layout
                          </p>

                          <div className="w-40">
                            <Select
                              size="sm"
                              value={block.layout || "image-left"}
                              onChange={(value) =>
                                updateBlock(block.id, {
                                  layout: value as "image-left" | "image-right",
                                })
                              }
                              options={[
                                { value: "image-left", label: "Image left" },
                                { value: "image-right", label: "Image right" },
                              ]}
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <ImageUploader
                            folder="articles"
                            multiple={false}
                            onUpload={(images) => {
                              const uploaded = images[0];

                              if (uploaded) {
                                updateBlock(block.id, {
                                  image: uploaded.url,
                                  publicId: uploaded.publicId,
                                });
                              }
                            }}
                          />
                        </div>
                        <input
                          value={block.image || ""}
                          onChange={(e) =>
                            updateBlock(block.id, {
                              image: e.target.value,
                              publicId: "",
                            })
                          }
                          placeholder="Image URL"
                          className={inputClass}
                        />

                        {block.image && (
                          <img
                            src={block.image}
                            alt={block.alt || ""}
                            className="max-h-64 w-full object-cover"
                          />
                        )}

                        <textarea
                          value={block.text || ""}
                          onChange={(e) =>
                            updateBlock(block.id, { text: e.target.value })
                          }
                          rows={5}
                          placeholder="Write the text for this section…"
                          className={textareaClass}
                        />
                      </div>
                    )}
                  </article>
                ))}
              </div>

              {/* Add content block */}
              <div className="mt-7 border border-dashed border-muted/50 bg-mist/70 p-5 sm:p-7">
                <div className="mb-5">
                  <p className="font-display text-xl">Add to your story</p>

                  <p className="mt-1 text-xs text-muted">
                    Choose the next element in your article.
                  </p>
                </div>

                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {blockNames.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addBlock(item.type)}
                      className="flex items-center gap-3 border border-line bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-ink hover:shadow-sm"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-mist font-display text-lg text-ink">
                        {item.icon}
                      </span>

                      <span>
                        <span className="block text-xs font-semibold">
                          {item.title}
                        </span>

                        <span className="mt-1 block text-[10px] text-muted">
                          {item.detail}
                        </span>
                      </span>

                      <span className="ml-auto text-sm text-ink">
                        +
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Live preview and publishing notes */}
          {showPreview && (
            <aside className="space-y-6 xl:sticky xl:top-24">
              <div className="overflow-hidden border border-line bg-white">
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink">
                      Live preview
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Article appearance
                    </p>
                  </div>

                  <span className="bg-mist px-3 py-1 text-[10px] text-ink">
                    Preview
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-ink">
                    {category || "CATEGORY"}
                  </p>

                  <h2 className="mt-3 font-display text-2xl leading-tight text-ink">
                    {title || "Your story headline will appear here"}
                  </h2>

                  <p className="mt-3 text-xs leading-5 text-muted">
                    {description ||
                      "Your introduction will appear here as a short summary of the article."}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-y border-line py-3 text-[10px] text-muted">
                    <span>{author || "Author"}</span>
                    <span>{readTime || "Reading time"}</span>
                  </div>

                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt={heroAlt || ""}
                      className="mt-4 aspect-[4/3] w-full object-cover"
                    />
                  ) : (
                    <div className="mt-4 flex aspect-[4/3] items-center justify-center bg-mist text-xs text-muted">
                      Cover image preview
                    </div>
                  )}

                  {heroCaption && (
                    <p className="mt-2 text-[10px] italic text-muted">
                      {heroCaption}
                    </p>
                  )}

                  <div className="mt-6 space-y-5">
                    {blocks.map((block) => (
                      <PreviewBlock key={block.id} block={block} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Before you save */}
              <div className="border border-line bg-mist p-5">
                <p className="font-display text-lg">Before you save</p>

                <ul className="mt-4 space-y-3 text-xs leading-5 text-muted">
                  <li className="flex gap-2">
                    <span className="text-ink">01</span>
                    Check your headline and URL slug.
                  </li>

                  <li className="flex gap-2">
                    <span className="text-ink">02</span>
                    Make sure your cover image URL is correct.
                  </li>

                  <li className="flex gap-2">
                    <span className="text-ink">03</span>
                    Review the article blocks and image captions.
                  </li>
                </ul>

                <div className="mt-5 border-t border-line pt-4">
                  <div className="flex justify-between text-xs text-muted">
                    <span>Content blocks</span>
                    <span>{blocks.length}</span>
                  </div>

                  <div className="mt-2 flex justify-between text-xs text-muted">
                    <span>Approx. word count</span>
                    <span>{wordCount}</span>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>

      {/* Save messages */}
      {(error || success) && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-5 py-4 text-sm shadow-lg ${error
            ? "bg-ink text-white"
            : "bg-ink text-white"
            }`}
        >
          {error || success}
        </div>
      )}
    </div>
  );
}

function SectionEyebrow({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-display text-sm text-ink">{number}</span>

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
  children: ReactNode;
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

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-muted">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-black"
      />

      {label}
    </label>
  );
}

function PreviewBlock({ block }: { block: ArticleBlock }) {
  if (block.type === "paragraph") {
    return block.text ? (
      <p className="whitespace-pre-wrap text-xs leading-6 text-muted">
        {block.text}
      </p>
    ) : null;
  }

  if (block.type === "heading") {
    return (
      <div>
        {block.heading && (
          <h3 className="font-display text-xl leading-tight">
            {block.heading}
          </h3>
        )}

        {block.text && (
          <p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-muted">
            {block.text}
          </p>
        )}
      </div>
    );
  }

  if (block.type === "quote") {
    return block.text ? (
      <blockquote className="border-l-2 border-ink bg-mist px-4 py-3 font-display text-lg leading-snug text-muted">
        “{block.text}”

        {block.by && (
          <cite className="mt-2 block font-sans text-[10px] not-italic text-muted">
            — {block.by}
          </cite>
        )}
      </blockquote>
    ) : null;
  }

  if (block.type === "image") {
    return block.image ? (
      <figure>
        <img
          src={block.image}
          alt={block.alt || ""}
          className="w-full object-cover"
        />

        {block.caption && (
          <figcaption className="mt-2 text-[10px] italic text-muted">
            {block.caption}
          </figcaption>
        )}
      </figure>
    ) : null;
  }

  if (block.type === "imageGallery") {
    const images = (block.images || []).filter((item) => item.image);

    return images.length ? (
      <div className="grid grid-cols-2 gap-2">
        {images.map((item, index) => (
          <figure key={`${block.id}-preview-${index}`}>
            <img
              src={item.image}
              alt={item.alt}
              className="aspect-square w-full object-cover"
            />

            {item.caption && (
              <figcaption className="mt-1 text-[9px] text-muted">
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    ) : null;
  }

  if (block.type === "splitSection") {
    const image = block.image ? (
      <img
        src={block.image}
        alt={block.alt || ""}
        className="aspect-[16/10] w-full object-cover"
      />
    ) : null;

    const textContent = (
      <div>
        {block.heading && (
          <h3 className="font-display text-xl leading-tight">
            {block.heading}
          </h3>
        )}

        {block.text && (
          <p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-muted">
            {block.text}
          </p>
        )}
      </div>
    );

    return (
      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
        {block.layout === "image-right" ? (
          <>
            {textContent}
            {image}
          </>
        ) : (
          <>
            {image}
            {textContent}
          </>
        )}
      </div>
    );
  }

  return null;
}

// Theme-matched dropdown (replaces the browser's native <select>)
type SelectOption = { value: string; label: string };

type SelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  size?: "md" | "sm";
};

// Theme-matched replacement for the browser's native <select>.
function Select({
  value,
  onChange,
  options,
  placeholder = "Select",
  disabled = false,
  size = "md",
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selected = options.find((o) => o.value === value);

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;

    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };

    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  // Keep the highlighted option visible
  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function openList() {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (disabled) return;

    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return openList();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) return openList();
      choose(active);
    }
  }

  const pad = size === "sm" ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center justify-between gap-3 border bg-white text-left outline-none transition disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted ${pad} ${open ? "border-ink" : "border-line focus:border-ink"
          }`}
      >
        <span className={selected ? "truncate text-ink" : "truncate text-muted/70"}>
          {selected?.label ?? placeholder}
        </span>

        <svg
          viewBox="0 0 12 12"
          fill="none"
          className={`h-3 w-3 shrink-0 text-ink transition-transform ${open ? "rotate-180" : ""
            }`}
          aria-hidden="true"
        >
          <path
            d="m2 4.5 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1 max-h-64 overflow-auto border border-ink bg-white py-1 shadow-lg"
        >
          {options.length === 0 && (
            <li className="px-4 py-2.5 text-xs text-muted">No options</li>
          )}

          {options.map((option, index) => {
            const isSelected = option.value === value;

            return (
              <li
                key={option.value}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(index)}
                className={`flex cursor-pointer items-center justify-between gap-3 ${pad} ${index === active ? "bg-mist" : ""
                  } ${isSelected ? "font-semibold text-ink" : "text-ink/80"}`}
              >
                <span className="truncate">{option.label}</span>

                {isSelected && (
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0">
                    <path
                      d="m3 8 3.2 3.2L13 4.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}