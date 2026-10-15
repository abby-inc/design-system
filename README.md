# Abby Design System

Design system et protos d'Abby. Accès réservé aux comptes Google `@abby.fr`.

En ligne : https://abby-design-system.vercel.app

## Stack

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4, avec les tokens Abby dans `src/styles/tokens.css`
- Composants : `class-variance-authority`, `clsx`, `tailwind-merge`, `@radix-ui/react-slot`, icônes `lucide-react`
- Polices : Inter, Geist Mono pour le code
- Thème clair / sombre : `next-themes` (touche D)
- Connexion Google (Auth.js), réservée à `@abby.fr`

Conventions du design system : voir `AGENTS.md`.

## Déploiement

Chaque push sur `main` déploie la production via GitHub Actions (`.github/workflows/deploy.yml`). Le projet Vercel n'est pas relié à GitHub.

## Lancer en local

```bash
pnpm install
cp .env.example .env.local   # puis remplir les valeurs
pnpm dev
```

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `AUTH_SECRET` | Chiffre les sessions (`npx auth secret`) |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Client OAuth Google (Google Cloud Console) |

URIs de redirection à déclarer sur le client OAuth Google :
- `http://localhost:3000/api/auth/callback/google`
- `https://<domaine-vercel>/api/auth/callback/google`
