# Abby Design System

Design system et protos d'Abby. Accès réservé aux comptes Google `@abby.fr`.

Stack : Next.js, Tailwind, Auth.js (Google), déployé sur Vercel : https://abby-design-system.vercel.app

Déploiement depuis le poste (le projet Vercel n'est pas relié à GitHub) :

```bash
vercel --prod
```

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
