"use client";

import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { ECRANS, type Slug } from "../_lib/ecrans";
import { DEMO, MOCKS } from "../_lib/mocks";

// Panneau « Démo » : pour chaque écran, comment faire apparaître chaque cas ; puis ce que le proto simule faute de
// règle dans les specs. Rangé comme le choix d'écran de la barre (mêmes noms), sans numéros de specs.

const CAS: { ecran: Slug; voir: string; faire: string }[] = [
  { ecran: "connexion", voir: "Connexion réussie", faire: "Se connecter avec n’importe quels identifiants (pas d’erreur définie)" },
  { ecran: "mot-de-passe-oublie", voir: "Adresse non valide", faire: "Envoyer le lien sans adresse ou avec une adresse incomplète" },
  { ecran: "email-envoye", voir: "Lien renvoyé, attente de 30 s", faire: "Toucher « Renvoyer le lien »" },
  { ecran: "nouveau-mot-de-passe", voir: "Mot de passe trop court", faire: "Enregistrer avec moins de 8 caractères" },
  { ecran: "nouveau-mot-de-passe", voir: "Mots de passe différents", faire: "Saisir deux mots de passe différents, puis Enregistrer" },
  { ecran: "inscription", voir: "Un compte existe déjà", faire: `Saisir l’adresse ${DEMO.emailExistant}` },
  { ecran: "inscription", voir: "Adresse non valide, mot de passe trop court", faire: "Envoyer le formulaire vide" },
  { ecran: "verification", voir: "Code accepté", faire: `Saisir ${DEMO.codeValide}` },
  { ecran: "verification", voir: "Code expiré", faire: `Saisir ${DEMO.codeExpire}` },
  { ecran: "verification", voir: "Code faux", faire: "Saisir n’importe quel autre code à 6 chiffres" },
  { ecran: "profil", voir: "Champs obligatoires", faire: "Continuer sans nom ni prénom" },
  { ecran: "recherche", voir: "Plusieurs résultats", faire: `Chercher « ${DEMO.rechercheExemple} » ou « Dubois », ou 3 chiffres d’un SIRET` },
  { ecran: "recherche", voir: "Entreprise déjà sur Abby", faire: `Choisir « ${DEMO.entrepriseDejaSurAbby} » dans les résultats` },
  { ecran: "recherche", voir: "Aucun résultat", faire: "Chercher un nom absent, par exemple « Zoé »" },
  { ecran: "recherche", voir: "Service indisponible", faire: `Chercher « ${DEMO.recherchePanne} »` },
  { ecran: "formules", voir: "Code promo appliqué (−20 %)", faire: `Au paiement, saisir ${DEMO.codePromo}` },
  { ecran: "profil", voir: "App : numéro incomplet", faire: "En vue App, saisir moins de 10 chiffres (France), puis quitter le champ ou Continuer" },
];

const ecransAvecCas = ECRANS.filter((e) => CAS.some((c) => c.ecran === e.slug));

export function PanneauDemo({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetTitle>Démo</SheetTitle>
        <SheetDescription>Comment faire apparaître chaque cas, écran par écran.</SheetDescription>
        <SheetBody>
          {ecransAvecCas.map((ecran) => (
            <section key={ecran.slug} className="flex flex-col gap-2">
              <h3 className="text-label-lg">{ecran.titre}</h3>
              <ItemGroup asChild>
                <ul>
                  {CAS.filter((c) => c.ecran === ecran.slug).map((c) => (
                    <Item key={c.voir} asChild variant="outline">
                      <li>
                        <ItemContent>
                          <ItemTitle>{c.voir}</ItemTitle>
                          <ItemDescription>{c.faire}</ItemDescription>
                        </ItemContent>
                      </li>
                    </Item>
                  ))}
                </ul>
              </ItemGroup>
            </section>
          ))}

          <section className="flex flex-col gap-2 pt-4">
            <h3 className="text-label-lg">Ce que le proto simule</h3>
            <p className="text-body-sm text-muted-foreground">
              Ces règles ne sont pas encore définies dans les specs. Le proto fait comme ci-dessous, à valider avec le
              produit et la tech.
            </p>
            <ItemGroup asChild>
              <ul>
                {MOCKS.map((m) => (
                  <Item key={m.id} variant="muted" asChild>
                    <li>
                      <ItemContent>
                        <ItemTitle>{m.sujet}</ItemTitle>
                        <ItemDescription>{m.proto}</ItemDescription>
                      </ItemContent>
                    </li>
                  </Item>
                ))}
              </ul>
            </ItemGroup>
          </section>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
