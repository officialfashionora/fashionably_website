
import { Router } from "express";

import {
  getArticleBySlug,
  getArticles,
  trackArticleView,
  createArticle,
  getAdminArticles,
  getAdminWebStories,
  getAdminWebStoryById,
  updateArticle,
  publishArticle,
  deleteArticle,
} from "../controllers/article.controller.js";

import { requireAdmin } from "../middleware/adminSession.js";

const router = Router();

// Public routes
router.get("/", getArticles);
router.post("/:slug/view", trackArticleView);


// Admin routes
router.post("/", requireAdmin, createArticle);
router.get("/admin", requireAdmin, getAdminArticles);
router.get("/admin/web-stories", requireAdmin, getAdminWebStories);
router.get("/admin/web-stories/:id", requireAdmin, getAdminWebStoryById);
router.put("/:id", requireAdmin, updateArticle);
router.patch("/:id/publish", requireAdmin, publishArticle);
router.delete("/:id", requireAdmin, deleteArticle);

router.get("/:slug", getArticleBySlug);
export default router;
