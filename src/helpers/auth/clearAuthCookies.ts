import { Response } from "express";
import { COOKIE_DOMAIN } from "./cookie.config";

export function clearAuthCookies(res: Response) {
  res.clearCookie("rt", { path: "/", domain: COOKIE_DOMAIN });
  res.clearCookie("un", { path: "/", domain: COOKIE_DOMAIN });
}
