// Minimal HS256 JWT on WebCrypto: works in route handlers (Node) and in the middleware (Edge).

export type Role = "member" | "coach";

export interface Claims {
  sub: string;
  role: Role;
  aud: "web";
  iat: number;
  exp: number;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string) {
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (text.length % 4)) % 4);
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

const keys = new Map<string, Promise<CryptoKey>>();
function hmacKey(secret: string): Promise<CryptoKey> {
  let key = keys.get(secret);
  if (!key) {
    key = crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
      "sign",
      "verify",
    ]);
    keys.set(secret, key);
  }
  return key;
}

const HEADER = toBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));

export async function signToken(
  payload: Pick<Claims, "sub" | "role" | "aud">,
  secret: string,
  ttlSeconds: number,
  nowSeconds = Math.floor(Date.now() / 1000)
): Promise<string> {
  const claims: Claims = { ...payload, iat: nowSeconds, exp: nowSeconds + ttlSeconds };
  const body = toBase64Url(encoder.encode(JSON.stringify(claims)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(`${HEADER}.${body}`));
  return `${HEADER}.${body}.${toBase64Url(new Uint8Array(signature))}`;
}

const ROLES: readonly Role[] = ["member", "coach"];

export async function verifyToken(
  token: string,
  secret: string,
  audience: Claims["aud"],
  nowSeconds = Math.floor(Date.now() / 1000)
): Promise<Claims | null> {
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== HEADER) return null;
  let valid = false;
  try {
    valid = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret),
      fromBase64Url(parts[2]),
      encoder.encode(`${parts[0]}.${parts[1]}`)
    );
  } catch {
    return null;
  }
  if (!valid) return null;
  try {
    const claims = JSON.parse(decoder.decode(fromBase64Url(parts[1]))) as Partial<Claims>;
    if (typeof claims.sub !== "string" || typeof claims.exp !== "number") return null;
    if (claims.aud !== audience || !ROLES.includes(claims.role as Role)) return null;
    if (claims.exp <= nowSeconds) return null;
    return claims as Claims;
  } catch {
    return null;
  }
}

export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be set (32+ characters)");
  return secret;
}
