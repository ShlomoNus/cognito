import { Request, Response, NextFunction } from "express";

export function requireRefreshContext(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const refreshToken = req.cookies?.rt as string | undefined;
  const username = req.cookies?.un as string | undefined;

  if (!refreshToken || !username) {
    return res.status(401).json({
      error: "Missing auth cookies (rt/un)",
    });
  }

  res.locals.refreshToken = refreshToken;
  res.locals.username = username;

  next();
}
