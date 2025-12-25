import { Router } from "express";
import { signInWithPassword } from "../cognito";
import { setAuthCookies, clearAuthCookies } from "../helpers/auth";

export const authRouter = Router();

/**
 * POST /auth/login
 */
authRouter.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body as {
      username?: string;
      password?: string;
    };

    if (!username || !password) {
      return res.status(400).json({ error: "Missing username or password" });
    }

    const { tokens } = await signInWithPassword({ username, password });

    setAuthCookies(res, {
      username,
      refreshToken: tokens.refreshToken,
    });

    return res.json({
      accessToken: tokens.accessToken,
      idToken: tokens.idToken,
      expiresIn: tokens.expiresIn,
    });
  } catch (err: any) {
    return res.status(401).json({
      error: err?.code ?? "AuthError",
      message: err?.message ?? "Authentication failed",
    });
  }
});

/**
 * POST /auth/logout
 */
authRouter.post("/logout", (_req, res) => {
  clearAuthCookies(res);
  res.json({ ok: true });
});
