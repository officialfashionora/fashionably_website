
"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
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
    type: BlockType | string;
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
    [key: string]: unknown;
};

type Article = {
    _id?: string;
    id?: string;
    title: string;
    slug: string;
    category: string;
    tab?: string;
    description?: string;
    author?: string;
    readTime?: string;
    status?: string;
    isPublished?: boolean;
    featured?: boolean;
    hero?: {
        src?: string;
        image?: string;
        publicId?: string;
        alt?: string;
        caption?: string;
        credit?: string;
        [key: string]: unknown;
    };
    heroImage?: string;
    heroImageAlt?: string;
    blocks?: ArticleBlock[];
    products?: unknown[];
    relatedArticles?: unknown[];
    [key: string]: unknown;
};

type Message = {
    type: "success" | "error";
    text: string;
};

const inputClass =
    "w-full border border-[#e2e2e2] bg-white px-3 py-3 text-sm text-black outline-none transition focus:border-black";

const textareaClass =
    "w-full resize-y border border-[#e2e2e2] bg-white px-3 py-3 text-sm leading-7 text-black outline-none transition focus:border-black";

const blockNames: {
    type: BlockType;
    title: string;
    detail: string;
    icon: string;
}[] = [
    { type: "paragraph", title: "Paragraph", detail: "Regular article text", icon: "¶" },
    { type: "heading", title: "Section heading", detail: "Introduce a new section", icon: "H" },
    { type: "quote", title: "Pull quote", detail: "Highlight an important line", icon: "“" },
    { type: "image", title: "Image", detail: "Add an editorial image", icon: "▧" },
    { type: "imageGallery", title: "Image gallery", detail: "Display multiple images", icon: "▦" },
    { type: "splitSection", title: "Split layout", detail: "Image with supporting text", icon: "◫" },
];

function createBlock(type: BlockType): ArticleBlock {
    return {
        type,
        heading: "",
        text: "",
        image: "",
        publicId: "",
        alt: "",
        caption: "",
        credit: "",
        images:
            type === "imageGallery"
                ? [{ image: "", publicId: "", alt: "", caption: "" }]
                : [],
        layout: "image-left",
        by: "",
        label: "",
    };
}

function normalizeBlock(raw: ArticleBlock): ArticleBlock {
    const block: ArticleBlock = { ...raw };

    block.image = String(raw.image || raw.src || "");
    block.publicId = String(raw.publicId || "");
    block.text = String(raw.text || raw.content || raw.quote || "");
    block.heading = String(raw.heading || "");
    delete block.src;
    delete block.content;
    delete block.quote;

    if (Array.isArray(raw.images)) {
        block.images = raw.images.map((item) => {
            const legacy = item as unknown as { src?: string };

            return {
                image: String(item.image || legacy.src || ""),
                publicId: String(item.publicId || ""),
                alt: String(item.alt || ""),
                caption: String(item.caption || ""),
            };
        });
    }

    return block;
}

function makeSnapshot(v: {
    title: string;
    slug: string;
    category: string;
    tab: string;
    description: string;
    author: string;
    readTime: string;
    heroImage: string;
    heroImagePublicId: string;
    heroAlt: string;
    heroCaption: string;
    featured: boolean;
    blocks: ArticleBlock[];
}) {
    return JSON.stringify(v);
}

function snapshotOfArticle(data: Article) {
    return makeSnapshot({
        title: data.title || "",
        slug: data.slug || "",
        category: data.category || "",
        tab: data.tab || "",
        description: data.description || "",
        author: data.author || "",
        readTime: data.readTime || "",
        heroImage: data.hero?.src || data.hero?.image || data.heroImage || "",
        heroImagePublicId: data.hero?.publicId || "",
        heroAlt: data.hero?.alt || data.heroImageAlt || "",
        heroCaption: data.hero?.caption || "",
        featured: Boolean(data.featured),
        blocks: (data.blocks || []).map(normalizeBlock),
    });
}

function articleIsPublished(article: Article) {
    return article.status
        ? article.status.toLowerCase() === "published"
        : article.isPublished === true;
}

export default function ArticlePreviewClient({
    articleId,
}: {
    articleId: string;
}) {
    const router = useRouter();

    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveTarget, setSaveTarget] = useState<"draft" | "published" | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);
    const [baseline, setBaseline] = useState("");
    const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
    const [deletedNotice, setDeletedNotice] = useState(false);

    // Article form fields
    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [category, setCategory] = useState("");
    const [tab, setTab] = useState("");
    const [description, setDescription] = useState("");
    const [author, setAuthor] = useState("");
    const [readTime, setReadTime] = useState("");

    // Hero image fields
    const [heroImage, setHeroImage] = useState("");
    const [heroImagePublicId, setHeroImagePublicId] = useState("");
    const [heroAlt, setHeroAlt] = useState("");
    const [heroCaption, setHeroCaption] = useState("");

    // Article content
    const [blocks, setBlocks] = useState<ArticleBlock[]>([]);

    // Article settings
    const [featured, setFeatured] = useState(false);

    const isDirty =
        editing &&
        baseline !== "" &&
        makeSnapshot({
            title,
            slug,
            category,
            tab,
            description,
            author,
            readTime,
            heroImage,
            heroImagePublicId,
            heroAlt,
            heroCaption,
            featured,
            blocks,
        }) !== baseline;

    // Warn when closing / refreshing the tab with unsaved changes
    useEffect(() => {
        if (!isDirty) return;

        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };

        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [isDirty]);

    function goBack() {
        if (editing) {
            if (isDirty) {
                setShowDiscardConfirm(true);
                return;
            }

            cancelEditing();
            return;
        }

        router.push("/admin/articles");
    }

    function requestCancelEditing() {
        if (isDirty) {
            setShowDiscardConfirm(true);
            return;
        }

        cancelEditing();
    }

    // Temporary notification
    useEffect(() => {
        if (!message) return;

        const timer = window.setTimeout(() => {
            setMessage(null);
        }, 3000);

        return () => window.clearTimeout(timer);
    }, [message]);

    // Populate form with article data
    const populateForm = useCallback((data: Article) => {
        setBaseline(snapshotOfArticle(data));
        setTitle(data.title || "");
        setSlug(data.slug || "");
        setCategory(data.category || "");
        setTab(data.tab || "");
        setDescription(data.description || "");
        setAuthor(data.author || "");
        setReadTime(data.readTime || "");

        setHeroImage(data.hero?.src || data.hero?.image || data.heroImage || "");
        setHeroImagePublicId(data.hero?.publicId || "");
        setHeroAlt(data.hero?.alt || data.heroImageAlt || "");
        setHeroCaption(data.hero?.caption || "");

        setBlocks((data.blocks || []).map(normalizeBlock));
        setFeatured(Boolean(data.featured));
    }, []);

    // Fetch article
    const fetchArticle = useCallback(async () => {
        try {
            setLoading(true);

            const response = await fetch("/api/admin/articles");
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to load articles.");
            }

            const articles = Array.isArray(result.data)
                ? result.data
                : result.data?.articles || [];

            const found = articles.find(
                (item: Article) => String(item._id || item.id) === articleId
            );

            if (!found) {
                throw new Error("Article not found.");
            }

            setArticle(found);
            populateForm(found);
        } catch (error) {
            setMessage({
                type: "error",
                text: error instanceof Error ? error.message : "Something went wrong.",
            });
        } finally {
            setLoading(false);
        }
    }, [articleId, populateForm]);

    useEffect(() => {
        setEditing(false);
        setShowMenu(false);
        setShowDeleteConfirm(false);
        setShowDiscardConfirm(false);
        fetchArticle();

        return () => {
            setEditing(false);
            setShowMenu(false);
            setShowDeleteConfirm(false);
        };
    }, [fetchArticle]);

    // ---------- block helpers ----------

    function updateBlock(index: number, updates: Partial<ArticleBlock>) {
        setBlocks((previous) =>
            previous.map((block, i) =>
                i === index ? { ...block, ...updates } : block
            )
        );
    }

    function addBlock(type: BlockType) {
        setBlocks((previous) => [...previous, createBlock(type)]);
    }

    function removeBlock(index: number) {
        setBlocks((previous) => previous.filter((_, i) => i !== index));
    }

    function moveBlock(index: number, direction: -1 | 1) {
        setBlocks((previous) => {
            const next = [...previous];
            const target = index + direction;

            if (target < 0 || target >= next.length) return previous;

            [next[index], next[target]] = [next[target], next[index]];
            return next;
        });
    }

    function addGalleryImage(blockIndex: number) {
        setBlocks((previous) =>
            previous.map((block, i) =>
                i === blockIndex
                    ? {
                          ...block,
                          images: [
                              ...(block.images || []),
                              { image: "", publicId: "", alt: "", caption: "" },
                          ],
                      }
                    : block
            )
        );
    }

    function updateGalleryImage(
        blockIndex: number,
        imageIndex: number,
        updates: Partial<GalleryImage>
    ) {
        setBlocks((previous) =>
            previous.map((block, i) => {
                if (i !== blockIndex) return block;

                const images = [...(block.images || [])];
                if (!images[imageIndex]) return block;

                images[imageIndex] = { ...images[imageIndex], ...updates };
                return { ...block, images };
            })
        );
    }

    function removeGalleryImage(blockIndex: number, imageIndex: number) {
        setBlocks((previous) =>
            previous.map((block, i) =>
                i === blockIndex
                    ? {
                          ...block,
                          images: (block.images || []).filter(
                              (_, n) => n !== imageIndex
                          ),
                      }
                    : block
            )
        );
    }

    // Cancel editing
    function cancelEditing() {
        if (article) populateForm(article);
        setEditing(false);
        setShowDiscardConfirm(false);
    }

    // Save article changes
    async function saveChanges(publishAfterSave: boolean) {
        if (!article) return;

        if (!title.trim() || !slug.trim() || !category.trim()) {
            setMessage({
                type: "error",
                text: "Title, slug and category are required.",
            });
            return;
        }

        try {
            setSaving(true);
            setSaveTarget(publishAfterSave ? "published" : "draft");
            setMessage(null);

            const cleanBlocks = blocks.map((block) =>
                block.type === "imageGallery"
                    ? {
                          ...block,
                          images: (block.images || []).filter((item) =>
                              item.image.trim()
                          ),
                      }
                    : block
            );

            const updatedArticle: Article = {
                ...article,
                title: title.trim(),
                slug: slug.trim(),
                category: category.trim(),
                tab: tab.trim(),
                description: description.trim(),
                author: author.trim(),
                readTime: readTime.trim(),
                featured,
                hero: {
                    ...article.hero,
                    src: heroImage.trim(),
                    image: heroImage.trim(),
                    publicId: heroImagePublicId,
                    alt: heroAlt.trim(),
                    caption: heroCaption.trim(),
                },
                blocks: cleanBlocks,
                status: article.status,
                products: article.products || [],
                relatedArticles: article.relatedArticles || [],
            };

            const response = await fetch(
                `/api/admin/articles/${encodeURIComponent(articleId)}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updatedArticle),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to save changes.");
            }

            let savedArticle: Article = result.data || updatedArticle;
            const currentlyPublished = articleIsPublished(savedArticle);

            if (publishAfterSave !== currentlyPublished) {
                const publicationResponse = await fetch(
                    `/api/admin/articles/${encodeURIComponent(articleId)}`,
                    {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ isPublished: publishAfterSave }),
                    }
                );

                const publicationResult = await publicationResponse.json();

                if (!publicationResponse.ok || !publicationResult.success) {
                    throw new Error(
                        publicationResult.message ||
                            `Unable to ${
                                publishAfterSave ? "publish" : "unpublish"
                            } article.`
                    );
                }

                savedArticle = publicationResult.data || {
                    ...savedArticle,
                    isPublished: publishAfterSave,
                    status: publishAfterSave ? "published" : "draft",
                };
            }

            setArticle(savedArticle);
            populateForm(savedArticle);
            setEditing(false);

            setMessage({
                type: "success",
                text: publishAfterSave
                    ? "Article saved and published."
                    : "Article saved as a draft.",
            });
        } catch (error) {
            setMessage({
                type: "error",
                text:
                    error instanceof Error
                        ? error.message
                        : "Unable to save changes.",
            });
        } finally {
            setSaving(false);
            setSaveTarget(null);
        }
    }

    async function togglePublication() {
        if (!article) return;

        const currentlyPublished = articleIsPublished(article);
        const shouldPublish = !currentlyPublished;

        try {
            setPublishing(true);
            setMessage(null);

            const response = await fetch(
                `/api/admin/articles/${encodeURIComponent(articleId)}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ isPublished: shouldPublish }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message ||
                        `Unable to ${
                            shouldPublish ? "publish" : "unpublish"
                        } article.`
                );
            }

            const updatedArticle = result.data || {
                ...article,
                isPublished: shouldPublish,
                status: shouldPublish ? "published" : "draft",
            };

            setArticle(updatedArticle);

            setMessage({
                type: "success",
                text: shouldPublish
                    ? "Article published successfully."
                    : "Article unpublished successfully.",
            });

            router.refresh();
        } catch (error) {
            setMessage({
                type: "error",
                text:
                    error instanceof Error
                        ? error.message
                        : "Unable to update article status.",
            });
        } finally {
            setPublishing(false);
        }
    }

    // Delete article
    async function deleteArticle() {
        try {
            setDeleting(true);

            const response = await fetch(
                `/api/admin/articles/${encodeURIComponent(articleId)}`,
                { method: "DELETE" }
            );

            const raw = await response.text();
            let result: { message?: string } = {};

            try {
                result = raw ? JSON.parse(raw) : {};
            } catch {
                result = { message: raw };
            }

            if (!response.ok) {
                throw new Error(
                    result.message ||
                        `Unable to delete article (HTTP ${response.status}).`
                );
            }

            setShowDeleteConfirm(false);
            setDeletedNotice(true);
        } catch (error) {
            setMessage({
                type: "error",
                text:
                    error instanceof Error
                        ? error.message
                        : "Unable to delete article.",
            });

            setShowDeleteConfirm(false);
        } finally {
            setDeleting(false);
        }
    }

    // ---------- block rendering ----------

    function renderBlock(block: ArticleBlock, index: number) {
        const image = block.image || "";
        const text = block.text || "";

        // ===== Editing mode =====
        if (editing) {
            const typeTitle =
                blockNames.find((item) => item.type === block.type)?.title ||
                String(block.type);

            return (
                <div
                    key={index}
                    className="space-y-4 border border-[#e2e2e2] bg-white p-5 sm:p-6"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center bg-[#f4f4f2] font-display text-sm text-black">
                                {String(index + 1).padStart(2, "0")}
                            </span>

                            <div>
                                <p className="text-sm font-semibold">{typeTitle}</p>
                                <p className="text-[10px] uppercase tracking-[0.13em] text-[#767676]">
                                    Content block
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => moveBlock(index, -1)}
                                disabled={index === 0}
                                aria-label="Move block up"
                                className="px-2.5 py-2 text-xs text-[#767676] transition hover:text-black disabled:opacity-30"
                            >
                                ↑
                            </button>

                            <button
                                type="button"
                                onClick={() => moveBlock(index, 1)}
                                disabled={index === blocks.length - 1}
                                aria-label="Move block down"
                                className="px-2.5 py-2 text-xs text-[#767676] transition hover:text-black disabled:opacity-30"
                            >
                                ↓
                            </button>

                            <button
                                type="button"
                                onClick={() => removeBlock(index)}
                                className="px-3 py-2 text-xs text-[#767676] transition hover:text-black"
                            >
                                Remove
                            </button>
                        </div>
                    </div>

                    {/* Paragraph */}
                    {block.type === "paragraph" && (
                        <textarea
                            value={text}
                            onChange={(e) =>
                                updateBlock(index, { text: e.target.value })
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
                                    updateBlock(index, { heading: e.target.value })
                                }
                                placeholder="Section heading"
                                className="w-full border-b border-[#e2e2e2] bg-transparent py-3 font-display text-2xl outline-none placeholder:text-[#b5b5b5] focus:border-black"
                            />

                            <textarea
                                value={text}
                                onChange={(e) =>
                                    updateBlock(index, { text: e.target.value })
                                }
                                rows={4}
                                placeholder="Write the section content…"
                                className={textareaClass}
                            />
                        </div>
                    )}

                    {/* Quote */}
                    {block.type === "quote" && (
                        <div className="bg-[#f4f4f2] p-5 sm:p-6">
                            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#767676]">
                                Pull quote
                            </p>

                            <textarea
                                value={text}
                                onChange={(e) =>
                                    updateBlock(index, { text: e.target.value })
                                }
                                rows={3}
                                placeholder="Add a memorable quote or statement…"
                                className="w-full resize-y bg-transparent font-display text-2xl leading-snug outline-none placeholder:text-[#b5b5b5]"
                            />

                            <input
                                value={block.by || ""}
                                onChange={(e) =>
                                    updateBlock(index, { by: e.target.value })
                                }
                                placeholder="Attribution (optional)"
                                className="mt-3 w-full border-b border-[#e2e2e2] bg-transparent py-2 text-xs outline-none placeholder:text-[#b5b5b5] focus:border-black"
                            />
                        </div>
                    )}

                    {/* Image */}
                    {block.type === "image" && (
                        <div className="space-y-4">
                            <FormField label="Image URL">
                                <input
                                    value={image}
                                    onChange={(e) =>
                                        updateBlock(index, {
                                            image: e.target.value,
                                            publicId: "",
                                        })
                                    }
                                    placeholder="/images/articles/image.jpg"
                                    className={inputClass}
                                />
                            </FormField>

                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#767676]">
                                    Upload image
                                </p>

                                <ImageUploader
                                    folder="articles"
                                    onUpload={(images) => {
                                        const uploaded = images[0];

                                        if (uploaded) {
                                            updateBlock(index, {
                                                image: uploaded.url,
                                                publicId: uploaded.publicId,
                                            });
                                        }
                                    }}
                                />
                            </div>

                            {image && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={image}
                                    alt={block.alt || ""}
                                    className="max-h-[360px] w-full bg-[#f4f4f2] object-cover"
                                />
                            )}

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField label="Alternative text">
                                    <input
                                        value={block.alt || ""}
                                        onChange={(e) =>
                                            updateBlock(index, {
                                                alt: e.target.value,
                                            })
                                        }
                                        placeholder="Describe the image"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Caption">
                                    <input
                                        value={block.caption || ""}
                                        onChange={(e) =>
                                            updateBlock(index, {
                                                caption: e.target.value,
                                            })
                                        }
                                        placeholder="Image caption"
                                        className={inputClass}
                                    />
                                </FormField>
                            </div>

                            <FormField label="Image credit">
                                <input
                                    value={block.credit || ""}
                                    onChange={(e) =>
                                        updateBlock(index, {
                                            credit: e.target.value,
                                        })
                                    }
                                    placeholder="Photographer / source"
                                    className={inputClass}
                                />
                            </FormField>
                        </div>
                    )}

                    {/* Image gallery */}
                    {block.type === "imageGallery" && (
                        <div className="space-y-4">
                            {(block.images || []).map((item, imageIndex) => (
                                <div
                                    key={imageIndex}
                                    className="space-y-3 border border-[#e2e2e2] bg-[#f4f4f2] p-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-[#767676]">
                                            Gallery image {imageIndex + 1}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeGalleryImage(index, imageIndex)
                                            }
                                            className="text-xs text-[#767676] hover:text-black"
                                        >
                                            Remove
                                        </button>
                                    </div>

                                    <input
                                        value={item.image}
                                        onChange={(e) =>
                                            updateGalleryImage(index, imageIndex, {
                                                image: e.target.value,
                                                publicId: "",
                                            })
                                        }
                                        placeholder="Image URL"
                                        className={inputClass}
                                    />

                                    <div className="space-y-2">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-[#767676]">
                                            Upload gallery image
                                        </p>

                                        <ImageUploader
                                            folder="articles"
                                            onUpload={(images) => {
                                                const uploaded = images[0];

                                                if (uploaded) {
                                                    updateGalleryImage(
                                                        index,
                                                        imageIndex,
                                                        {
                                                            image: uploaded.url,
                                                            publicId: uploaded.publicId,
                                                        }
                                                    );
                                                }
                                            }}
                                        />
                                    </div>

                                    {item.image && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={item.image}
                                            alt={item.alt}
                                            className="max-h-52 w-full object-cover"
                                        />
                                    )}

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <input
                                            value={item.alt}
                                            onChange={(e) =>
                                                updateGalleryImage(index, imageIndex, {
                                                    alt: e.target.value,
                                                })
                                            }
                                            placeholder="Alternative text"
                                            className={inputClass}
                                        />

                                        <input
                                            value={item.caption}
                                            onChange={(e) =>
                                                updateGalleryImage(index, imageIndex, {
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
                                onClick={() => addGalleryImage(index)}
                                className="border border-dashed border-[#bdbdbd] px-4 py-2.5 text-xs font-medium text-black transition hover:bg-[#f4f4f2]"
                            >
                                + Add another image
                            </button>
                        </div>
                    )}

                    {/* Split section */}
                    {block.type === "splitSection" && (
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <p className="text-xs font-semibold text-[#767676]">
                                    Image and text layout
                                </p>

                                <select
                                    value={block.layout || "image-left"}
                                    onChange={(e) =>
                                        updateBlock(index, {
                                            layout: e.target.value as
                                                | "image-left"
                                                | "image-right",
                                        })
                                    }
                                    className="border border-[#e2e2e2] bg-white px-3 py-2 text-xs outline-none focus:border-black"
                                >
                                    <option value="image-left">Image left</option>
                                    <option value="image-right">Image right</option>
                                </select>
                            </div>

                            <input
                                value={block.heading || ""}
                                onChange={(e) =>
                                    updateBlock(index, {
                                        heading: e.target.value,
                                    })
                                }
                                placeholder="Section heading"
                                className="w-full border-b border-[#e2e2e2] bg-transparent py-3 font-display text-2xl outline-none placeholder:text-[#b5b5b5] focus:border-black"
                            />

                            <input
                                value={image}
                                onChange={(e) =>
                                    updateBlock(index, {
                                        image: e.target.value,
                                        publicId: "",
                                    })
                                }
                                placeholder="Image URL"
                                className={inputClass}
                            />

                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#767676]">
                                    Upload split-section image
                                </p>

                                <ImageUploader
                                    folder="articles"
                                    onUpload={(images) => {
                                        const uploaded = images[0];

                                        if (uploaded) {
                                            updateBlock(index, {
                                                image: uploaded.url,
                                                publicId: uploaded.publicId,
                                            });
                                        }
                                    }}
                                />
                            </div>

                            {image && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={image}
                                    alt={block.alt || ""}
                                    className="max-h-64 w-full object-cover"
                                />
                            )}

                            <input
                                value={block.alt || ""}
                                onChange={(e) =>
                                    updateBlock(index, {
                                        alt: e.target.value,
                                    })
                                }
                                placeholder="Image alternative text"
                                className={inputClass}
                            />

                            <textarea
                                value={text}
                                onChange={(e) =>
                                    updateBlock(index, { text: e.target.value })
                                }
                                rows={5}
                                placeholder="Write the text for this section…"
                                className={textareaClass}
                            />
                        </div>
                    )}
                </div>
            );
        }

        // ===== Preview mode =====
        switch (block.type) {
            case "heading":
                return (
                    <div key={index} className="space-y-3">
                        {block.heading && (
                            <h2 className="font-display text-3xl leading-tight">
                                {block.heading}
                            </h2>
                        )}

                        {text && (
                            <p className="whitespace-pre-wrap text-base leading-8 text-[#767676]">
                                {text}
                            </p>
                        )}
                    </div>
                );

            case "quote":
                return (
                    <blockquote
                        key={index}
                        className="border-l-2 border-black bg-[#f4f4f2] px-6 py-5 font-display text-2xl italic leading-relaxed"
                    >
                        {text}

                        {block.by && (
                            <cite className="mt-3 block font-sans text-xs not-italic text-[#767676]">
                                — {block.by}
                            </cite>
                        )}
                    </blockquote>
                );

            case "image":
                return (
                    <figure key={index} className="space-y-2">
                        {image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={image}
                                alt={block.alt || ""}
                                className="h-auto w-full object-cover"
                            />
                        )}

                        {(block.caption || block.credit) && (
                            <figcaption className="text-xs text-[#767676]">
                                {block.caption}
                                {block.caption && block.credit ? " · " : ""}
                                {block.credit}
                            </figcaption>
                        )}
                    </figure>
                );

            case "imageGallery":
                return (
                    <div
                        key={index}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                        {(block.images || []).map((item, imageIndex) => (
                            <figure key={imageIndex} className="space-y-2">
                                {item.image && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={item.image}
                                        alt={item.alt}
                                        className="h-auto w-full object-cover"
                                    />
                                )}

                                {item.caption && (
                                    <figcaption className="text-xs text-[#767676]">
                                        {item.caption}
                                    </figcaption>
                                )}
                            </figure>
                        ))}
                    </div>
                );

            case "splitSection": {
                const picture = image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={image}
                        alt={block.alt || ""}
                        className="h-full w-full object-cover"
                    />
                ) : null;

                const copy = (
                    <div className="flex flex-col justify-center gap-3">
                        {block.heading && (
                            <h3 className="font-display text-2xl leading-tight">
                                {block.heading}
                            </h3>
                        )}

                        <p className="whitespace-pre-wrap text-base leading-8 text-[#767676]">
                            {text}
                        </p>
                    </div>
                );

                return (
                    <div
                        key={index}
                        className="grid grid-cols-1 gap-6 md:grid-cols-2"
                    >
                        {block.layout === "image-right" ? (
                            <>
                                {copy}
                                {picture}
                            </>
                        ) : (
                            <>
                                {picture}
                                {copy}
                            </>
                        )}
                    </div>
                );
            }

            default:
                return (
                    <p
                        key={index}
                        className="whitespace-pre-wrap text-base leading-8 text-[#767676]"
                    >
                        {text}
                    </p>
                );
        }
    }

    // Loading state
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-white">
                <p className="text-sm text-[#767676]">Loading article...</p>
            </div>
        );
    }

    // Article not found
    if (!article) {
        return (
            <div className="mx-auto max-w-3xl bg-white px-6 py-20 text-center">
                <h2 className="font-display text-3xl">Article not found</h2>

                <p className="mt-3 text-sm text-[#767676]">
                    {message?.text || "This article could not be loaded."}
                </p>

                <button
                    onClick={() => router.push("/admin/articles")}
                    className="mt-6 text-sm font-semibold underline underline-offset-4"
                >
                    Back to Articles
                </button>
            </div>
        );
    }

    const published = articleIsPublished(article);
    const status = published ? "Published" : "Draft";

    return (
        <main className="min-h-screen bg-white px-5 py-8 text-black sm:px-8 lg:px-12">
            <div className="mx-auto max-w-6xl">
                {/* Top navigation */}
                <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
                    <button
                        type="button"
                        onClick={goBack}
                        className="text-sm text-[#767676] transition hover:text-black"
                    >
                        {editing
                            ? "← Back to Article Details"
                            : "← Back to Articles"}
                    </button>

                    {!editing && (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setShowMenu((previous) => !previous)
                                }
                                aria-label="Article options"
                                aria-haspopup="menu"
                                aria-expanded={showMenu}
                                className="flex h-9 w-9 items-center justify-center text-xl text-[#767676] transition hover:text-black"
                            >
                                ⋯
                            </button>

                            {showMenu && (
                                <>
                                    <button
                                        aria-label="Close menu"
                                        className="fixed inset-0 z-10 cursor-default"
                                        onClick={() => setShowMenu(false)}
                                    />

                                    <div
                                        role="menu"
                                        className="absolute right-0 top-full z-20 mt-2 w-44 border border-[#e2e2e2] bg-white py-2 shadow-sm"
                                    >
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setShowMenu(false);
                                                setEditing(true);
                                            }}
                                            className="w-full px-4 py-2 text-left text-sm text-black transition hover:bg-[#f4f4f2]"
                                        >
                                            Edit Article
                                        </button>

                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setShowMenu(false);
                                                setShowDeleteConfirm(true);
                                            }}
                                            className="w-full px-4 py-2 text-left text-sm text-black transition hover:bg-[#f4f4f2]"
                                        >
                                            Delete article
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Article heading */}
                <div className="mb-10">
                    <div className="mb-5 flex flex-wrap items-center gap-4">
                        <span className="inline-flex items-center gap-2 border border-[#e2e2e2] bg-[#f4f4f2] px-4 py-2.5 text-sm font-semibold capitalize text-black">
                            <span className="h-2 w-2 rounded-full bg-black" />
                            {status}
                        </span>

                        <span className="text-sm text-[#767676]">
                            {category || "Uncategorized"}
                        </span>
                    </div>

                    {editing ? (
                        <div className="space-y-4">
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Article title"
                                className="w-full border-b border-[#e2e2e2] bg-transparent py-3 font-display text-3xl text-black outline-none focus:border-black sm:text-5xl"
                            />

                            <input
                                value={slug}
                                onChange={(e) => setSlug(e.target.value)}
                                placeholder="Article slug"
                                className="w-full border-b border-[#e2e2e2] bg-transparent py-2 text-sm text-black outline-none focus:border-black"
                            />
                        </div>
                    ) : (
                        <>
                            <h1 className="max-w-4xl font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
                                {title}
                            </h1>

                            <p className="mt-4 text-sm text-[#767676]">{slug}</p>
                        </>
                    )}

                    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#767676]">
                        <span>By {author || "Unknown author"}</span>
                        <span>{readTime || "Reading time not set"}</span>
                        {tab && <span>{tab}</span>}
                    </div>
                </div>

                {/* Article settings */}
                {editing && (
                    <section className="mb-10 space-y-6 bg-[#f4f4f2] p-5 sm:p-7">
                        <h2 className="font-display text-2xl">Article Details</h2>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <FormField label="Category">
                                <input
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className={inputClass}
                                />
                            </FormField>

                            <FormField label="Tab">
                                <input
                                    value={tab}
                                    onChange={(e) => setTab(e.target.value)}
                                    className={inputClass}
                                />
                            </FormField>

                            <FormField label="Author">
                                <input
                                    value={author}
                                    onChange={(e) => setAuthor(e.target.value)}
                                    className={inputClass}
                                />
                            </FormField>

                            <FormField label="Read time">
                                <input
                                    value={readTime}
                                    onChange={(e) => setReadTime(e.target.value)}
                                    className={inputClass}
                                />
                            </FormField>
                        </div>

                        <div className="flex flex-wrap gap-8 pt-2">
                            {[
                                {
                                    label: "Featured",
                                    checked: featured,
                                    onChange: setFeatured,
                                },
                            ].map((option) => (
                                <label
                                    key={option.label}
                                    className="inline-flex cursor-pointer items-center gap-3"
                                >
                                    <input
                                        type="checkbox"
                                        checked={option.checked}
                                        onChange={(e) =>
                                            option.onChange(e.target.checked)
                                        }
                                        className="peer sr-only"
                                    />

                                    <span className="flex h-5 w-5 items-center justify-center rounded-sm border border-[#767676] bg-white transition-all peer-checked:border-[#0a0a0a] peer-checked:bg-[#0a0a0a] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#767676]">
                                        {option.checked && (
                                            <svg
                                                viewBox="0 0 16 16"
                                                fill="none"
                                                className="h-3.5 w-3.5 text-white"
                                            >
                                                <path
                                                    d="m3 8 3.2 3.2L13 4.5"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        )}
                                    </span>

                                    <span className="text-sm font-medium text-black">
                                        {option.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </section>
                )}

                {/* Article introduction */}
                {editing ? (
                    <section className="mb-10">
                        <label className="mb-3 block text-xs font-semibold uppercase tracking-wider text-[#767676]">
                            Introduction
                        </label>

                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            placeholder="Write the article introduction..."
                            className={textareaClass}
                        />
                    </section>
                ) : (
                    description && (
                        <p className="mb-10 max-w-4xl font-display text-xl leading-relaxed text-[#767676] sm:text-2xl">
                            {description}
                        </p>
                    )
                )}

                {/* Hero image */}
                <section className="mb-12">
                    {editing ? (
                        <div className="space-y-4 border border-[#e2e2e2] p-5 sm:p-6">
                            <h2 className="font-display text-2xl">Hero Image</h2>

                            <FormField label="Image URL">
                                <input
                                    value={heroImage}
                                    onChange={(e) => {
                                        setHeroImage(e.target.value);
                                        setHeroImagePublicId("");
                                    }}
                                    className={inputClass}
                                    placeholder="Enter image URL"
                                />
                            </FormField>

                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#767676]">
                                    Upload hero image
                                </p>

                                <ImageUploader
                                    folder="articles"
                                    onUpload={(images) => {
                                        const uploaded = images[0];

                                        if (uploaded) {
                                            setHeroImage(uploaded.url);
                                            setHeroImagePublicId(
                                                uploaded.publicId
                                            );
                                        }
                                    }}
                                />
                            </div>

                            <FormField label="Alt text">
                                <input
                                    value={heroAlt}
                                    onChange={(e) => setHeroAlt(e.target.value)}
                                    className={inputClass}
                                    placeholder="Describe the image"
                                />
                            </FormField>

                            <FormField label="Caption">
                                <input
                                    value={heroCaption}
                                    onChange={(e) =>
                                        setHeroCaption(e.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Image caption"
                                />
                            </FormField>

                            {heroImage && (
                                <div className="pt-2">
                                    <p className="mb-2 text-xs uppercase tracking-wider text-[#767676]">
                                        Image preview
                                    </p>

                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={heroImage}
                                        alt={heroAlt || title}
                                        className="max-h-[400px] w-full object-cover"
                                    />
                                </div>
                            )}
                        </div>
                    ) : (
                        heroImage && (
                            <figure>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={heroImage}
                                    alt={heroAlt || title}
                                    className="max-h-[650px] w-full object-cover"
                                />

                                {heroCaption && (
                                    <figcaption className="mt-3 text-xs text-[#767676]">
                                        {heroCaption}
                                    </figcaption>
                                )}
                            </figure>
                        )
                    )}
                </section>

                {/* Article content */}
                <section className="mx-auto max-w-3xl space-y-8">
                    <h2 className="font-display text-3xl">
                        {editing ? "Build your story" : "Article Content"}
                    </h2>

                    {blocks.length > 0 ? (
                        blocks.map((block, index) =>
                            renderBlock(block, index)
                        )
                    ) : (
                        <p className="text-sm text-[#767676]">
                            No article content added yet.
                        </p>
                    )}

                    {/* Add to your story */}
                    {editing && (
                        <div className="border border-dashed border-[#bdbdbd] bg-[#f4f4f2] p-5 sm:p-7">
                            <div className="mb-5">
                                <p className="font-display text-xl">
                                    Add to your story
                                </p>

                                <p className="mt-1 text-xs text-[#767676]">
                                    Choose the next element in your article.
                                </p>
                            </div>

                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                {blockNames.map((item) => (
                                    <button
                                        key={item.type}
                                        type="button"
                                        onClick={() => addBlock(item.type)}
                                        className="flex items-center gap-3 border border-[#e2e2e2] bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-black hover:shadow-sm"
                                    >
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#f4f4f2] font-display text-lg text-black">
                                            {item.icon}
                                        </span>

                                        <span>
                                            <span className="block text-xs font-semibold">
                                                {item.title}
                                            </span>

                                            <span className="mt-1 block text-[10px] text-[#767676]">
                                                {item.detail}
                                            </span>
                                        </span>

                                        <span className="ml-auto text-sm text-black">
                                            +
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                {/* Save buttons */}
                {editing && (
                    <div className="mt-12 flex flex-col items-center gap-4 border-t border-[#e2e2e2] pt-6 text-center">
                        <p className="text-sm text-[#767676]">
                            Save this article as a draft or publish it immediately.
                        </p>

                        <div className="flex flex-wrap justify-center gap-3">
                            <button
                                type="button"
                                onClick={requestCancelEditing}
                                disabled={saving}
                                className="border border-[#e2e2e2] bg-white px-5 py-3 text-sm font-semibold text-black transition hover:border-black disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => saveChanges(false)}
                                disabled={saving}
                                className="border border-black bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-black hover:text-white disabled:opacity-50"
                            >
                                {saving && saveTarget === "draft"
                                    ? "Saving draft..."
                                    : "Save as Draft"}
                            </button>

                            <button
                                type="button"
                                onClick={() => saveChanges(true)}
                                disabled={saving}
                                className="bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#333] disabled:opacity-50"
                            >
                                {saving && saveTarget === "published"
                                    ? "Saving & publishing..."
                                    : "Save & Publish"}
                            </button>
                        </div>
                    </div>
                )}

                {/* Publication controls */}
                {!editing && (
                    <div className="mt-12 flex flex-col items-center gap-4 border-t border-[#e2e2e2] pt-6 text-center">
                        <p className="text-sm text-[#767676]">
                            {published
                                ? "This article is visible on the public website."
                                : "This article is saved as a draft and is not public."}
                        </p>

                        <button
                            type="button"
                            onClick={togglePublication}
                            disabled={publishing}
                            className="bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#333] disabled:opacity-50"
                        >
                            {publishing
                                ? published
                                    ? "Unpublishing..."
                                    : "Publishing..."
                                : published
                                  ? "Unpublish Article"
                                  : "Publish Article"}
                        </button>
                    </div>
                )}
            </div>

            {/* Temporary notification */}
            {message && (
                <div className="fixed bottom-6 right-6 z-50 max-w-sm border border-[#e2e2e2] bg-white px-5 py-4 shadow-lg">
                    <p
                        className={`text-sm ${
                            message.type === "error"
                                ? "text-[#767676]"
                                : "text-black"
                        }`}
                    >
                        {message.text}
                    </p>
                </div>
            )}

            {/* Delete confirmation dialog */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5">
                    <div className="w-full max-w-md border border-[#e2e2e2] bg-white p-7 shadow-xl">
                        <h2 className="font-display text-2xl">
                            Delete this article?
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-[#767676]">
                            This action cannot be undone. Are you sure you want
                            to delete this article?
                        </p>

                        <div className="mt-8 flex justify-end gap-6">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={deleting}
                                className="text-sm text-[#767676] transition hover:text-black disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={deleteArticle}
                                disabled={deleting}
                                className="text-sm font-semibold text-black underline underline-offset-4 transition hover:text-[#767676] disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Delete article"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Unsaved changes dialog */}
            {showDiscardConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5">
                    <div
                        role="alertdialog"
                        aria-labelledby="discard-title"
                        className="w-full max-w-md border border-[#e2e2e2] bg-white p-7 shadow-xl"
                    >
                        <h2
                            id="discard-title"
                            className="font-display text-2xl"
                        >
                            Discard changes?
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-[#767676]">
                            You have unsaved changes. If you leave now, they
                            will be lost.
                        </p>

                        <div className="mt-8 flex justify-end gap-6">
                            <button
                                onClick={() =>
                                    setShowDiscardConfirm(false)
                                }
                                className="text-sm font-semibold text-black underline underline-offset-4 transition hover:text-[#767676]"
                            >
                                Keep editing
                            </button>

                            <button
                                onClick={() => {
                                    setShowDiscardConfirm(false);
                                    cancelEditing();
                                }}
                                className="bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#333]"
                            >
                                Discard changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Article deleted confirmation */}
            {deletedNotice && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-white/95 px-5 backdrop-blur-sm"
                >
                    <div className="w-full max-w-md border border-black bg-white p-10 text-center shadow-2xl">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-black text-white">
                            <svg
                                viewBox="0 0 16 16"
                                fill="none"
                                className="h-7 w-7"
                            >
                                <path
                                    d="m3 8 3.2 3.2L13 4.5"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>

                        <h2 className="mt-6 font-display text-3xl">
                            Article deleted
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-[#767676]">
                            &ldquo;{title || "The article"}&rdquo; has been
                            permanently removed.
                        </p>

                        <button
                            onClick={() => {
                                router.push("/admin/articles");
                                router.refresh();
                            }}
                            className="mt-7 bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#333]"
                        >
                            Back to articles now
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}

// Reusable form field
function FormField({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#767676]">
                {label}
            </label>

            {children}
        </div>
    );
}
