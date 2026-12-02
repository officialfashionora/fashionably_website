
import { Router, Request, Response } from "express";
import crypto from "node:crypto";

import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DURATION_MS,
  createAdminSession,
  verifyAdminSession,
} from "../auth/platformAdminSession.js";

const router = Router();

function credentialMatches(provided: string, expected: string) {
  const providedHash = crypto
    .createHash("sha256")
    .update(provided)
    .digest();

  const expectedHash = crypto
    .createHash("sha256")
    .update(expected)
    .digest();

  return crypto.timingSafeEqual(providedHash, expectedHash);
}

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
};

// Admin login
router.post("/login", (req: Request, res: Response) => {
  const { username, password } = req.body ?? {};

  const savedUsername = process.env.ADMIN_USERNAME;
  const savedPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;

  if (!savedUsername || !savedPassword || !sessionSecret) {
    return res.status(500).json({
      message: "Admin authentication is not configured.",
    });
  }

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !credentialMatches(username, savedUsername) ||
    !credentialMatches(password, savedPassword)
  ) {
    return res.status(401).json({
      message: "Invalid username or password.",
    });
  }

  const expiresAt = Date.now() + ADMIN_SESSION_DURATION_MS;
  const sessionToken = createAdminSession(username, expiresAt);

  res.cookie(ADMIN_SESSION_COOKIE, sessionToken, {
    ...cookieOptions,
    maxAge: ADMIN_SESSION_DURATION_MS,
  });

  return res.status(200).json({
    message: "Admin login successful.",
  });
});

// Verify Admin session
router.get("/verify", (req: Request, res: Response) => {
  const token = req.cookies?.[ADMIN_SESSION_COOKIE];

  if (!verifyAdminSession(token)) {
    return res.status(401).json({
      authenticated: false,
      message: "Unauthorized.",
    });
  }

  return res.status(200).json({
    authenticated: true,
  });
});

// Admin logout
router.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie(ADMIN_SESSION_COOKIE, cookieOptions);

  return res.status(200).json({
    message: "Admin logged out successfully.",
  });
});

export default router;
