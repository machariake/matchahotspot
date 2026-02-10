import { Request } from "express";

export function getUserId(req: Request): string {
  const fromHeader = req.header("x-user-id");
  if (fromHeader && fromHeader.trim().length > 0) {
    return fromHeader;
  }

  return "user-1";
}
