import { Request, Response, NextFunction } from "express";
import {
  EDITOR_SESSION_COOKIE,
  verifyEditorSession,
} from "../auth/editorSession.js";

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!verifyEditorSession(req.cookies?.[EDITOR_SESSION_COOKIE])) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  next();
}