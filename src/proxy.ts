import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Só um atalho otimista (cookie existe?). A checagem real é exigirAdmin() em cada página e ação.
export function proxy(request: NextRequest) {
  // Ações do servidor seguem: exigirAdmin() nelas responde com redirect que o navegador entende.
  if (!getSessionCookie(request) && !request.headers.has("next-action")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/((?!login).*)"],
};
