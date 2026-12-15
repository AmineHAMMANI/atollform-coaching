import { NextResponse, type NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth/jwt";

// Garde d'accès : /coach réservé aux coachs, /espace aux membres connectés.
// Le rôle est revérifié en base dans chaque layout (requireCoach / requireMember).
export async function middleware(req: NextRequest) {
  const token = req.cookies.get("atoll_session")?.value;
  const secret = process.env.JWT_SECRET;
  const claims = token && secret ? await verifyToken(token, secret, "web") : null;
  const { pathname } = req.nextUrl;
  if (!claims) return NextResponse.redirect(new URL("/connexion", req.url));
  if (pathname.startsWith("/coach") && claims.role !== "coach") return NextResponse.redirect(new URL("/espace", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/coach/:path*", "/coach", "/espace/:path*", "/espace"] };
