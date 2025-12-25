import { Response } from "express";
import { COOKIE_DOMAIN, COOKIE_SECURE } from "./cookie.config";

export function setAuthCookies(
  res: Response,
  data: { username: string; refreshToken: string }
) {
  res.cookie("rt", data.refreshToken, {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: "lax",
    domain: COOKIE_DOMAIN,
    path: "/",
  });

  res.cookie("un", data.username, {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: "lax",
    domain: COOKIE_DOMAIN,
    path: "/",
  });
}
