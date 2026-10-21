export { auth as proxy } from "@/auth";

export const config = {
  // Tout est protégé sauf la page de connexion, les routes d'auth et les fichiers statiques
  // (dont /assets : logos, drapeaux, moyens de paiement publics, servis en <img>).
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico|assets/|photos/).*)"],
};
