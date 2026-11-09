// Chemins du proto.
export const R = "/nouvelle-nav";
export const routes = {
  accueil: R,
  boite: `${R}/boite`,
  facturation: `${R}/facturation`,
  facture: (id: string) => `${R}/facturation/factures/${id}`,
  nouvelleFacture: `${R}/facturation/factures/nouvelle`,
  nouveauDocument: (type: "invoice" | "quote", clientId?: string) =>
    `${R}/facturation/factures/nouvelle?type=${type}${clientId ? `&client=${clientId}` : ""}`,
  contacts: `${R}/facturation?onglet=clients`,
  articles: `${R}/facturation?onglet=articles`,
  comptes: `${R}/comptes`,
  compte: (id: string, tab?: string) => `${R}/comptes/${id}${tab ? `?onglet=${tab}` : ""}`,
  transaction: (accountId: string, txId: string) => `${R}/comptes/${accountId}?tx=${txId}`,
  documents: `${R}/documents`,
  declarations: `${R}/declarations`,
  document: (id: string) => `${R}/documents/${id}`,
  analyses: `${R}/analyses`,
  parametres: `${R}/parametres`,
};
