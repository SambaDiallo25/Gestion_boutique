import { supabase } from "./supabase";
import type {
  DonneesFacture,
  InfosEmetteur,
} from "../app/components/FactureDocument";

async function chargerEmetteur() {
  const { data } = await supabase.from("boutiques").select("*").maybeSingle();
  const infos: InfosEmetteur = data
    ? {
        adresse: data.adresse ?? undefined,
        telephone: data.telephone ?? undefined,
        email: data.email_contact ?? undefined,
        ninea: data.ninea ?? undefined,
        wave: data.wave_numero ?? undefined,
        orangeMoney: data.orange_money_numero ?? undefined,
        tvaTaux: data.tva_taux ?? 0,
        conditions: data.conditions_facture ?? undefined,
        couleur: data.couleur ?? undefined,
      }
    : {};
  return { infos, delaiJours: (data?.delai_paiement_jours ?? 0) as number };
}

// La date arrive sous la forme « 21/11/2026 20:41 » : on en extrait le jour
function ajouterJours(dateTexte: string, jours: number) {
  const [j, m, a] = dateTexte.slice(0, 10).split("/").map(Number);
  if (!j || !m || !a) return undefined;
  const d = new Date(a, m - 1, j);
  d.setDate(d.getDate() + jours);
  return d.toLocaleDateString("fr-FR");
}

export async function telechargerFacture(
  donnees: DonneesFacture,
  ouvrir = false,
) {
  const { infos, delaiJours } = await chargerEmetteur();
  const reste = donnees.reste ?? 0;
  const echeance =
    reste > 0 && delaiJours > 0
      ? ajouterJours(donnees.date, delaiJours)
      : undefined;

  const complet: DonneesFacture = {
    ...donnees,
    emetteur: { ...infos, echeance, ...donnees.emetteur },
  };

  const { pdf } = await import("@react-pdf/renderer");
  const { default: FactureDocument } =
    await import("../app/components/FactureDocument");
  const blob = await pdf(<FactureDocument donnees={complet} />).toBlob();
  const url = URL.createObjectURL(blob);

  if (ouvrir) {
    window.open(url, "_blank");
    return;
  }

  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `facture-${String(donnees.numero).padStart(4, "0")}.pdf`;
  lien.click();
  URL.revokeObjectURL(url);
}
