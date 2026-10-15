export { auth as proxy } from "@/auth";

export const config = {
  // Tout est protégé sauf la page de connexion, les routes d'auth et les fichiers statiques.
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico).*)"],
};
