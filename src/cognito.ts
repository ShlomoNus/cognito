import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserSession,
  CognitoRefreshToken,
  CognitoUserAttribute,
} from "amazon-cognito-identity-js";

// Node: ensure WebCrypto exists (required by some builds/flows)
import { webcrypto } from "node:crypto";
if (!globalThis.crypto) {
  // @ts-expect-error - Node global
  globalThis.crypto = webcrypto;
}

function mustEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export const userPool = new CognitoUserPool({
  UserPoolId: mustEnv("COGNITO_USER_POOL_ID"),
  ClientId: mustEnv("COGNITO_CLIENT_ID"),
});

export type CognitoTokens = {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  expiresIn: number; // seconds until access token exp
};

export function signInWithPassword(params: {
  username: string;
  password: string;
}): Promise<{ cognitoUser: CognitoUser; session: CognitoUserSession; tokens: CognitoTokens }> {
  const { username, password } = params;

  const cognitoUser = new CognitoUser({
    Username: username,
    Pool: userPool,
  });

  const authDetails = new AuthenticationDetails({
    Username: username,
    Password: password,
  });

  return new Promise((resolve, reject) => {
    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (session) => {
        resolve({
          cognitoUser,
          session,
          tokens: sessionToTokens(session),
        });
      },
      onFailure: (err) => reject(err),

      // Keep explicit so you see what your pool is asking for
      newPasswordRequired: () => reject(Object.assign(new Error("NEW_PASSWORD_REQUIRED"), { code: "NEW_PASSWORD_REQUIRED" })),
      mfaRequired: () => reject(Object.assign(new Error("MFA_REQUIRED"), { code: "MFA_REQUIRED" })),
      totpRequired: () => reject(Object.assign(new Error("TOTP_REQUIRED"), { code: "TOTP_REQUIRED" })),
      customChallenge: () => reject(Object.assign(new Error("CUSTOM_CHALLENGE"), { code: "CUSTOM_CHALLENGE" })),
      selectMFAType: () => reject(Object.assign(new Error("MFA_SELECTION_REQUIRED"), { code: "MFA_SELECTION_REQUIRED" })),
      mfaSetup: () => reject(Object.assign(new Error("MFA_SETUP_REQUIRED"), { code: "MFA_SETUP_REQUIRED" })),
    });
  });
}

export function refreshSession(params: {
  username: string;
  refreshToken: string;
}): Promise<{ cognitoUser: CognitoUser; session: CognitoUserSession; tokens: CognitoTokens }> {
  const { username, refreshToken } = params;

  const cognitoUser = new CognitoUser({
    Username: username,
    Pool: userPool,
  });

  const rt = new CognitoRefreshToken({ RefreshToken: refreshToken });

  return new Promise((resolve, reject) => {
    cognitoUser.refreshSession(rt, (err, session) => {
      if (err || !session) return reject(err ?? new Error("Failed to refresh session"));
      resolve({ cognitoUser, session, tokens: sessionToTokens(session) });
    });
  });
}

export function updateCustomLastCompanyAttribute(params: {
  cognitoUser: CognitoUser;
  lastCompany: string;
}): Promise<void> {
  const { cognitoUser, lastCompany } = params;

  const attrs = [
    new CognitoUserAttribute({
      Name: "custom:lastCompany",
      Value: lastCompany,
    }),
  ];

  return new Promise((resolve, reject) => {
    cognitoUser.updateAttributes(attrs, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

function sessionToTokens(session: CognitoUserSession): CognitoTokens {
  const accessToken = session.getAccessToken().getJwtToken();
  const idToken = session.getIdToken().getJwtToken();
  const refreshToken = session.getRefreshToken().getToken();

  const now = Math.floor(Date.now() / 1000);
  const exp = session.getAccessToken().getExpiration();
  const expiresIn = Math.max(0, exp - now);

  return { accessToken, idToken, refreshToken, expiresIn };
}
