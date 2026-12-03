
import { Request, Response } from "express";
import mongoose from "mongoose";
import Article from "../models/article.model.js";
import ArticleView from "../models/articleView.model.js";
import { collectArticleImageIds, deleteUnusedArticleImages } from "../utils/articleImageCleanup.js";

const TRENDING_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const TRENDING_LIMIT = 4;

const getTrendingArticles = async () => {
  const since = new Date(Date.now() - TRENDING_WINDOW_MS);
  const rankings = await ArticleView.aggregate<{
    _id: mongoose.Types.ObjectId;
    uniqueViews: number;
  }>([
    { $match: { viewedAt: { $gte: since } } },
    { $group: { _id: "$articleId", uniqueViews: { $sum: 1 } } },
    { $sort: { uniqueViews: -1, _id: 1 } },
  ]);

  if (rankings.length === 0) return [];

  const rankById = new Map(
    rankings.map((ranking, index) => [String(ranking._id), index])
  );
  const articles = await Article.find({
    _id: { $in: rankings.map((ranking) => ranking._id) },
    status: "published",
    webStory: { $ne: true },
  }).lean();

  return articles
    .sort(
      (left, right) =>
        (rankById.get(String(left._id)) ?? Number.MAX_SAFE_INTEGER) -
        (rankById.get(String(right._id)) ?? Number.MAX_SAFE_INTEGER)
    )
    .slice(0, TRENDING_LIMIT);
};

// Get published articles with optional filters
export const getArticles = async (req: Request, res: Response) => {
  try {
    const {
      category,
      tab,
      q,
      limit,
      featured,
      trending,
      webStory,
      latestPerCategory,
    } = req.query;

    if (trending === "true") {
      const articles = await getTrendingArticles();
      return res.status(200).json({
        success: true,
        count: articles.length,
        data: articles,
      });
    }

    if (latestPerCategory === "true") {
      const articles = await Article.aggregate([
        {
          $match: {
            status: "published",
            webStory: { $ne: true },
            category: { $type: "string", $ne: "" },
            "hero.image": { $type: "string", $ne: "" },
          },
        },
        { $sort: { publishedAt: -1, _id: -1 } },
        {
          $group: {
            _id: { $toLower: { $trim: { input: "$category" } } },
            article: { $first: "$$ROOT" },
          },
        },
        { $replaceRoot: { newRoot: "$article" } },
        { $sort: { publishedAt: -1, _id: -1 } },
      ]);

      return res.status(200).json({
        success: true,
        count: articles.length,
        data: articles,
      });
    }

    const filter: Record<string, unknown> = {
      status: "published",
    };

    if (category) filter.category = category;
    if (tab) filter.tab = tab;
    if (featured) filter.featured = true;
    if (webStory === "true") {
      filter.webStory = true;
    } else {
      filter.webStory = { $ne: true };
    }
    if (typeof q === "string" && q.trim()) {
      const safeQuery = q
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: safeQuery, $options: "i" } },
        { description: { $regex: safeQuery, $options: "i" } },
        { category: { $regex: safeQuery, $options: "i" } },
        { tab: { $regex: safeQuery, $options: "i" } },
      ];
    }

    const articleQuery = Article.find(filter).sort({
      publishedAt: -1,
      _id: -1,
    });

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      articleQuery.limit(
        Number.isFinite(parsedLimit) && parsedLimit > 0
          ? Math.min(parsedLimit, 100)
          : 100
      );
    }

    const articles = await articleQuery;

    res.status(200).json({
      success: true,
      count: articles.length,
      data: articles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch articles",
    });
  }
};

export const trackArticleView = async (req: Request, res: Response) => {
  try {
    const visitorId = req.header("x-anonymous-visitor-id");
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!visitorId || !uuidPattern.test(visitorId)) {
      return res.status(400).json({
        success: false,
        message: "A valid anonymous visitor ID is required.",
      });
    }

    const article = await Article.findOne({
      slug: req.params.slug,
      status: "published",
      webStory: { $ne: true },
    }).select("_id");

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Published article not found.",
      });
    }

    const viewKey = { articleId: article._id, visitorId };
    const viewedAt = new Date();

    try {
      await ArticleView.updateOne(
        viewKey,
        { $set: { viewedAt } },
        { upsert: true }
      );
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
      ) {
        await ArticleView.updateOne(viewKey, { $set: { viewedAt } });
      } else {
        throw error;
      }
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Track article view error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to record article view.",
    });
  }
};


export const getArticleBySlug = async (
  req: Request,
  res: Response
) => {
  try {
    const article = await Article.findOne({
      slug: req.params.slug,
      status: "published",
    }).populate("relatedArticles");

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    res.status(200).json({
      success: true,
      data: article,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch article",
    });
  }
};


// Create a new article (saved as Draft by default)
export const createArticle = async (req: Request, res: Response) => {
  try {
    const {
      title,
      slug,
      category,
      tab,
      description,
      author,
      readTime,
      featured,
      webStory,
      storySlides,
      pieces,
      hero,
      blocks,
      products,
      relatedArticles,
    } = req.body ?? {};

    if (!title || !slug || !category || !description || !author || !hero?.image) {
      return res.status(400).json({
        success: false,
        message:
          "Title, slug, category, description, author and hero image are required.",
      });
    }

    const normalizedSlug = String(slug).trim().toLowerCase();

    const existingArticle = await Article.findOne({
      slug: normalizedSlug,
    });

    if (existingArticle) {
      return res.status(409).json({
        success: false,
        message: "An article with this slug already exists.",
      });
    }

    const article = await Article.create({
      title,
      slug: normalizedSlug,
      category,
      tab,
      description,
      author,
      readTime,
      featured: featured ?? false,
      webStory: webStory ?? false,
      isPublished: false,
      storySlides: storySlides ?? [],
      pieces,
      hero,
      blocks: blocks ?? [],
      products: products ?? [],
      relatedArticles: relatedArticles ?? [],
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Article created successfully as Draft.",
      data: article,
    });
  } catch (error: any) {
    console.error("Create article error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create article.",
    });
  }
};

// Get all articles for Admin (Draft + Published)
export const getAdminArticles = async (
  req: Request,
  res: Response
) => {
  try {
    const articles = await Article.find({
  webStory: { $ne: true },
}).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: articles.length,
      data: articles,
    });
  } catch (error) {
    console.error("Get admin articles error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin articles.",
    });
  }
};

export const getAdminWebStories = async (
  req: Request,
  res: Response
) => {
  try {
    const stories = await Article.find({
      webStory: true,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: stories.length,
      data: stories,
    });
  } catch (error) {
    console.error("Get admin Web Stories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch Web Stories.",
    });
  }
};

export const getAdminWebStoryById = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Web Story ID.",
      });
    }

    const story = await Article.findOne({
      _id: id,
      webStory: true,
    });

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Web Story not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: story,
    });
  } catch (error) {
    console.error("Get admin Web Story error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch Web Story.",
    });
  }
};

// Update an existing article

export const updateArticle = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid article ID.",
      });
    }

    const allowedFields = [
      "title",
      "slug",
      "category",
      "tab",
      "description",
      "author",
      "readTime",
      "featured",
      "webStory",
      "storySlides",
      "pieces",
      "hero",
      "blocks",
      "products",
      "relatedArticles",
    ];

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    if (updates.slug) {
      updates.slug = String(updates.slug).trim().toLowerCase();

      const existingArticle = await Article.findOne({
        slug: updates.slug,
        _id: { $ne: id },
      });

      if (existingArticle) {
        return res.status(409).json({
          success: false,
          message: "Another article already uses this slug.",
        });
      }
    }

    // Capture old image IDs before updating.
    const existingArticle = await Article.findById(id).lean();

    if (!existingArticle) {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    const oldImageIds = collectArticleImageIds(existingArticle);

    // Save the updated article.
    const article = await Article.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    // Find image IDs that were removed or replaced.
    const newImageIds = collectArticleImageIds(article);

    const removedImageIds = [...oldImageIds].filter(
      (publicId) => !newImageIds.has(publicId)
    );

    // Delete only images no longer referenced in MongoDB.
    const imageCleanup = await deleteUnusedArticleImages(removedImageIds);

    return res.status(200).json({
      success: true,
      message: "Article updated successfully.",
      data: article,
      imageCleanup,
    });
  } catch (error: any) {
    console.error("Update article error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An article with this slug already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update article.",
    });
  }
};


// Publish an article
export const publishArticle = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid article ID.",
      });
    }

    const isPublished = req.body?.isPublished !== false;
    const article = await Article.findByIdAndUpdate(
      id,
      {
        $set: {
          status: isPublished ? "published" : "draft",
          isPublished,
          ...(isPublished ? { publishedAt: new Date() } : {}),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isPublished
        ? "Article published successfully."
        : "Article unpublished successfully.",
      data: article,
    });
  } catch (error) {
    console.error("Publish article error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to publish article.",
    });
  }
};

// Delete an article

export const deleteArticle = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid article ID.",
      });
    }

    // Capture the article and its image IDs before deletion.
    const existingArticle = await Article.findById(id);

    if (!existingArticle) {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    const imageIds = collectArticleImageIds(existingArticle);

    // Delete the article from MongoDB.
    const article = await Article.findByIdAndDelete(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found.",
      });
    }

    // Delete only images no longer referenced by other articles.
    const imageCleanup = await deleteUnusedArticleImages(imageIds);

    return res.status(200).json({
      success: true,
      message: "Article deleted successfully.",
      data: {
        id: article._id,
        title: article.title,
      },
      imageCleanup,
    });
  } catch (error) {
    console.error("Delete article error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete article.",
    });
  }
};



