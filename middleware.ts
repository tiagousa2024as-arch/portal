import { NextResponse, type NextRequest } from "next/server";
import { cronAutorizado } from "@/lib/briefing/cron";
import { COOKIE, lerSessao } from "@/lib/session";
import { CABECALHO_DONO, perfilDe, rotaPermitida } from "@/lib/perfil";

// Páginas públicas do site (landing, termos, privacidade, SEO, cadastro) e a lista de espera.
const PUBLICAS = new Set([
  "/termos", "/privacidade", "/robots.txt", "/sitemap.xml", "/api/waitlist",
  "/cadastro", "/api/conta/cadastro",
]);

// Repassa a requisição sem o cabeçalho de dono vindo de fora (ninguém finge ser outro usuário).
function seguir(req: NextRequest, dono?: string) {
  const h = new Headers(req.headers);
  h.delete(CABECALHO_DONO);
  if (dono) h.set(CABECALHO_DONO, dono);
  return NextResponse.next({ request: { headers: h } });
}

// Tudo do app exige login. O site público e os arquivos do app ficam abertos.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Landing: quem já tem sessão (ex.: o app instalado no celular) vai direto para o portal.
  if (pathname === "/") {
    const dono = await lerSessao(req.cookies.get(COOKIE)?.value);
    return dono ? NextResponse.redirect(new URL("/app", req.url)) : seguir(req);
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
  if (open) return seguir(req);

  if (pathname.startsWith("/api/cron")) {
    if (!cronAutorizado(req.headers.get("authorization"))) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    return seguir(req);
  }

  const dono = await lerSessao(req.cookies.get(COOKIE)?.value);
  if (dono) {
    if (!rotaPermitida(pathname, perfilDe(dono))) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Disponível no plano Pro." }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/app", req.url));
    }
    return seguir(req, dono);
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
