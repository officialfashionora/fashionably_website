
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dns from "node:dns";
import crypto from "node:crypto";
import connectDB from "./config/database.js";
import homeRoutes from "./routes/homeRoutes.js";
import articleRoutes from "./routes/articleRoutes.js";
import cookieParser from "cookie-parser";
import {
  createEditorSession,
  EDITOR_SESSION_COOKIE,
  EDITOR_SESSION_DURATION_MS,
  verifyEditorSession,
} from "./auth/editorSession.js";
import platformAdminAuthRoutes from "./routes/platformAdminAuthRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import externalAffiliateRoutes from "./routes/externalAffiliateRoutes.js";
import productClickRoutes from "./routes/productClickRoutes.js";
import publicProductRoutes from "./routes/publicProductRoutes.js";
import cloudinary from "./config/cloudinary.js";
import imageUploadRoutes from "./routes/imageUploadRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import publicBusinessRoutes from "./routes/publicBusinessRoutes.js";
import platformAdminInfluencerRoutes from "./routes/platformAdminInfluencerRoutes.js";
import influencerPortalRoutes from "./routes/influencerPortalRoutes.js";
import publicFashionoraProductRoutes from "./routes/publicFashionoraProductRoutes.js";
import customerAuthRoutes from "./routes/customerAuthRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import publicOrderRoutes from "./routes/publicOrderRoutes.js";
import commissionRoutes from "./routes/commissionRoutes.js";
import partnershipEnquiryRoutes from "./routes/partnershipEnquiryRoutes.js";


dotenv.config();

function credentialMatches(provided: unknown, expected: string) {
  if (typeof provided !== "string" || provided.length > 1024) {
    return false;
  }

  const providedDigest = crypto
    .createHash("sha256")
    .update(provided)
    .digest();
  const expectedDigest = crypto.createHash("sha256").update(expected).digest();

  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

// Fix MongoDB Atlas DNS resolution on Windows
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.get("/api/admin/auth/verify", (req, res) => {
  if (!verifyEditorSession(req.cookies?.[EDITOR_SESSION_COOKIE])) {
    return res.status(401).json({
      authenticated: false,
      message: "Unauthorized",
    });
  }

  return res.json({ authenticated: true });
});

app.use("/api/home", homeRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/platform-admin/auth", platformAdminAuthRoutes);
app.use("/api/platform-admin/products", productRoutes);
app.use("/api/product-clicks", productClickRoutes);
app.use("/api/public/products", publicProductRoutes);
app.use("/api/public/fashionora-products", publicFashionoraProductRoutes);
app.use("/api/customer/auth", customerAuthRoutes);
app.use("/api/public/businesses", publicBusinessRoutes);
app.use("/api/platform-admin/images", imageUploadRoutes);
app.use("/api/platform-admin/businesses", businessRoutes);
app.use("/api/platform-admin/influencers", platformAdminInfluencerRoutes);
app.use("/api/influencer", influencerPortalRoutes);
app.use(
  "/api/platform-admin/external-affiliate-products",
  externalAffiliateRoutes
);
app.use("/api/platform-admin/orders", orderRoutes);
app.use("/api/public/orders", publicOrderRoutes);
app.use("/api/platform-admin/commissions", commissionRoutes);
app.use("/api/public/partnership-enquiries", partnershipEnquiryRoutes);

app.post("/api/admin/auth/logout", (_req, res) => {
  res.clearCookie(EDITOR_SESSION_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
  return res.json({ success: true });
});

app.post("/api/admin/auth/login", (req, res) => {
  const savedUsername = process.env.EDITOR_USERNAME;
  const savedPassword = process.env.EDITOR_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!savedUsername || !savedPassword || !sessionSecret) {
    return res.status(500).json({
      message: "Authentication is not configured",
    });
  }

  const { username, password } = req.body || {};
  if (
    typeof username !== "string" ||
    username.length > 254 ||
    !credentialMatches(username, savedUsername) ||
    !credentialMatches(password, savedPassword)
  ) {
    return res.status(401).json({
      message: "Invalid username or password",
    });
  }

  const expiresAt = Date.now() + EDITOR_SESSION_DURATION_MS;
  const sessionToken = createEditorSession(savedUsername, expiresAt);

  res.cookie(EDITOR_SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: EDITOR_SESSION_DURATION_MS,
    path: "/",
  });

  return res.json({
    success: true,
    message: "Login successful",
  });
});

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Welcome to Fashionora API",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  try {
    await cloudinary.api.ping();
    console.log("Cloudinary connected successfully");
  } catch (error) {
    console.error("Cloudinary connection failed:", error);
    throw error;
  }

  app.listen(PORT, () => {
    console.log(`Fashionora server running on port ${PORT}`);
  });
};

startServer();