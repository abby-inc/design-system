import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Seuls les comptes Google Workspace d'Abby peuvent se connecter.
const ALLOWED_DOMAIN = "abby.fr";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      // Pré-filtre l'écran Google sur le domaine Abby (indicatif, revérifié plus bas).
      authorization: { params: { hd: ALLOWED_DOMAIN, prompt: "select_account" } },
    }),
  ],
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider !== "google") return false;
      return (
        profile?.email_verified === true &&
        profile?.hd === ALLOWED_DOMAIN &&
        typeof profile.email === "string" &&
        profile.email.endsWith(`@${ALLOWED_DOMAIN}`)
      );
    },
    // Utilisé par le proxy : toute page exige une session.
    authorized({ auth }) {
      return !!auth?.user;
    },
  },
});
