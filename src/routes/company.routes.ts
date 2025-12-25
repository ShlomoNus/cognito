import { Router } from "express";
import {
  refreshSession,
  updateCustomLastCompanyAttribute,
} from "../cognito";
import { requireRefreshContext, setAuthCookies } from "../helpers/auth";

export const companyRouter = Router();

/**
 * POST /company/select
 * Body: { company }
 */
companyRouter.post("/select", requireRefreshContext, async (req, res) => {
  try {
    const { company } = req.body as { company?: string };

    if (!company) {
      return res.status(400).json({ error: "Missing company" });
    }

    const username = res.locals.username as string;
    const refreshToken = res.locals.refreshToken as string;

    // 1) Restore Cognito session
    const { cognitoUser } = await refreshSession({
      username,
      refreshToken,
    });

    // 2) Update custom:company attribute
    await updateCustomLastCompanyAttribute({
      cognitoUser,
      lastCompany: company,
    });

    // 3) Refresh tokens to reflect latest profile
    const refreshed = await refreshSession({
      username,
      refreshToken,
    });

    setAuthCookies(res, {
      username,
      refreshToken: refreshed.tokens.refreshToken,
    });

    return res.json({
      accessToken: refreshed.tokens.accessToken,
      idToken: refreshed.tokens.idToken,
      expiresIn: refreshed.tokens.expiresIn,
      companySelected: company,
    });
  } catch (err: any) {
    return res.status(401).json({
      error: err?.code ?? "SelectCompanyError",
      message: err?.message ?? "Failed to select company",
    });
  }
});
