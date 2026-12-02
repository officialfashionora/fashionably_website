import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Fashionora homepage API is working",
    data: {
      featuredTitle: "Discover the Latest in Fashion",
      featuredDescription: "Fashion, beauty, lifestyle and more.",
    },
  });
});

export default router;