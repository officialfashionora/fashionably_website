
import { Request, Response, NextFunction } from "express";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSession,
} from "../auth/platformAdminSession.js";

export function requirePlatformAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.cookies?.[ADMIN_SESSION_COOKIE];

  if (!verifyAdminSession(token)) {
    return res.status(401).json({
      message: "Unauthorized. Admin access required.",
    });
  }

  next();
}
