type SessionCookiePolicyInput = {
  crossOrigin: boolean;
  isSecureRequest?: boolean;
};

type SessionCookieSameSite = "lax" | "none";

export type SessionCookiePolicy = {
  sameSite: SessionCookieSameSite;
  sessionSecure: true | "auto";
  responseSecure: boolean;
};

export function getSessionCookiePolicy({
  crossOrigin,
  isSecureRequest = false,
}: SessionCookiePolicyInput): SessionCookiePolicy {
  if (crossOrigin) {
    return {
      sameSite: "none",
      sessionSecure: true,
      responseSecure: true,
    };
  }

  return {
    sameSite: "lax",
    sessionSecure: "auto",
    responseSecure: isSecureRequest,
  };
}
