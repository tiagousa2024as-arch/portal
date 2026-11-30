import { NextResponse, type NextRequest } from "next/server";
import { cronAutorizado } from "@/lib/briefing/cron";
import { COOKIE, verifyToken } from "@/lib/session";

// Páginas públicas do site (landing, termos, privacidade, SEO) e a lista de espera.
const PUBLICAS = new Set(["/termos", "/privacidade", "/robots.txt", "/sitemap.xml", "/api/waitlist"]);

// Tudo do app exige login. O site público e os arquivos do app ficam abertos.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Landing: quem já tem sessão (ex.: o app instalado no celular) vai direto para o portal.
  if (pathname === "/") {
    const logado = await verifyToken(req.cookies.get(COOKIE)?.value);
    return logado ? NextResponse.redirect(new URL("/app", req.url)) : NextResponse.next();
  }

  const open =
    PUBLICAS.has(pathname) ||
    pathname.startsWith("/opengraph-image") ||
    pathname === "/login" ||
    pathname === "/api/login" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/portal.css" ||
    pathname === "/portal.js" ||
    pathname === "/sw.js" ||
    pathname === "/motion.js" ||
    pathname === "/apple-touch-icon.png" ||
    pathname.startsWith("/icon");
  if (open) return NextResponse.next();

  if (pathname.startsWith("/api/cron")) {
    if (!cronAutorizado(req.headers.get("authorization"))) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  const ok = await verifyToken(req.cookies.get(COOKIE)?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
