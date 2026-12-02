"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { telechargerFacture } from "../../lib/facture";

type Formulaire = {
  nom: string;
  adresse: string;
  telephone: string;
  email_contact: string;
  ninea: string;
  wave_numero: string;
  orange_money_numero: string;
  tva_taux: string;
  delai_paiement_jours: string;
  conditions_facture: string;
  couleur: string;
};

const VIDE: Formulaire = {
  nom: "",
  adresse: "",
  telephone: "",
  email_contact: "",
  ninea: "",
  wave_numero: "",
  orange_money_numero: "",
  tva_taux: "0",
  delai_paiement_jours: "15",
  conditions_facture: "",
  couleur: "059669",
};

const PALETTE = [
  { hex: "059669", nom: "Vert" },
  { hex: "2563EB", nom: "Bleu" },
  { hex: "7C3AED", nom: "Violet" },
  { hex: "E11D48", nom: "Rose" },
  { hex: "EA580C", nom: "Orange" },
  { hex: "334155", nom: "Ardoise" },
];

export default function PageParametres() {
  const [id, setId] = useState<number | null>(null);
  const [form, setForm] = useState<Formulaire>(VIDE);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const [apercu, setApercu] = useState(false);

  useEffect(() => {
    async function charger() {
      const { data, error } = await supabase
        .from("boutiques")
        .select("*")
        .maybeSingle();
      if (error) {
        setErreur(error.message);
      } else if (data) {
        setId(data.id);
        setForm({
          nom: data.nom ?? "",
          adresse: data.adresse ?? "",
          telephone: data.telephone ?? "",
          email_contact: data.email_contact ?? "",
          ninea: data.ninea ?? "",
          wave_numero: data.wave_numero ?? "",
          orange_money_numero: data.orange_money_numero ?? "",
          tva_taux: String(data.tva_taux ?? 0),
          delai_paiement_jours: String(data.delai_paiement_jours ?? 15),
          conditions_facture: data.conditions_facture ?? "",
          couleur: data.couleur ?? "059669",
        });
      }
      setChargement(false);
    }
    charger();
  }, []);

  function modifier(champ: keyof Formulaire, valeur: string) {
    setForm({ ...form, [champ]: valeur });
    setMessage("");
  }

  async function enregistrer() {
    setErreur("");
    setMessage("");

    if (form.nom.trim() === "") {
      setErreur("Le nom de la boutique est obligatoire.");
      return;
    }
    const tva = Math.floor(Number(form.tva_taux));
    const delai = Math.floor(Number(form.delai_paiement_jours));
    if (Number.isNaN(tva) || tva < 0 || tva > 100) {
      setErreur("Le taux de TVA doit être compris entre 0 et 100.");
      return;
    }
    if (Number.isNaN(delai) || delai < 0 || delai > 365) {
      setErreur("Le délai de paiement doit être compris entre 0 et 365 jours.");
      return;
    }
    if (id === null) {
      setErreur("Boutique introuvable.");
      return;
    }

    setEnregistrement(true);
    const vide = (v: string) => (v.trim() === "" ? null : v.trim());
    const { error } = await supabase
      .from("boutiques")
      .update({
        nom: form.nom.trim(),
        adresse: vide(form.adresse),
        telephone: vide(form.telephone),
        email_contact: vide(form.email_contact),
        ninea: vide(form.ninea),
        wave_numero: vide(form.wave_numero),
        orange_money_numero: vide(form.orange_money_numero),
        tva_taux: tva,
        delai_paiement_jours: delai,
        conditions_facture: vide(form.conditions_facture),
        couleur: form.couleur,
      })
      .eq("id", id);
    setEnregistrement(false);

    if (error) {
      setErreur(error.message);
      return;
    }
    setMessage(
      "Paramètres enregistrés. Recharge la page pour voir le nouveau nom dans le menu.",
    );
  }

  async function voirApercu() {
    setApercu(true);
    setErreur("");
    try {
      const echeance = new Date();
      echeance.setDate(
        echeance.getDate() +
          (Math.floor(Number(form.delai_paiement_jours)) || 0),
      );

      await telechargerFacture(
        {
          boutique: form.nom.trim() || "Ma boutique",
          numero: 12,
          client: "Awa Diop",
          date: new Date().toLocaleString("fr-FR", {
            dateStyle: "short",
            timeStyle: "short",
          }),
          total: 31500,
          modePaiement: "Wave",
          paye: 20000,
          reste: 11500,
          lignes: [
            { nom: "Riz 5kg", prix: 4500, quantite: 3 },
            { nom: "Huile 1L", prix: 2000, quantite: 4 },
            { nom: "Sucre 1kg", prix: 900, quantite: 10 },
          ],
          emetteur: {
            adresse: form.adresse || undefined,
            telephone: form.telephone || undefined,
            email: form.email_contact || undefined,
            ninea: form.ninea || undefined,
            wave: form.wave_numero || undefined,
            orangeMoney: form.orange_money_numero || undefined,
            tvaTaux: Math.floor(Number(form.tva_taux)) || 0,
            conditions: form.conditions_facture || undefined,
            couleur: form.couleur,
            echeance: echeance.toLocaleDateString("fr-FR"),
          },
        },
        true,
      );
    } catch {
      setErreur("Impossible de générer l'aperçu.");
    } finally {
      setApercu(false);
    }
  }

  const champ = "border rounded-lg px-3 py-2 w-full";

  return (
    <main className="p-4 md:p-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-1">Paramètres</h1>
      <p className="text-gray-500 mb-6">
        Ces informations apparaissent sur tes factures PDF.
      </p>

      {chargement && <p className="text-gray-500 mb-4">Chargement...</p>}
      {erreur && (
        <p className="bg-red-50 text-red-600 rounded-lg p-3 mb-4">{erreur}</p>
      )}
      {message && (
        <p className="bg-emerald-50 text-emerald-800 rounded-lg p-3 mb-4">
          {message}
        </p>
      )}

      <div className="card mb-6">
        <h2 className="font-bold mb-3">Ma boutique</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-sm sm:col-span-2">
            Nom de la boutique
            <input
              className={champ}
              value={form.nom}
              onChange={(e) => modifier("nom", e.target.value)}
            />
          </label>
          <label className="text-sm sm:col-span-2">
            Adresse
            <input
              className={champ}
              placeholder="Ex : Marché Sandaga, Dakar"
              value={form.adresse}
              onChange={(e) => modifier("adresse", e.target.value)}
            />
          </label>
          <label className="text-sm">
            Téléphone
            <input
              className={champ}
              placeholder="77 123 45 67"
              value={form.telephone}
              onChange={(e) => modifier("telephone", e.target.value)}
            />
          </label>
          <label className="text-sm">
            E-mail de contact
            <input
              className={champ}
              type="email"
              value={form.email_contact}
              onChange={(e) => modifier("email_contact", e.target.value)}
            />
          </label>
          <label className="text-sm sm:col-span-2">
            NINEA (facultatif)
            <input
              className={champ}
              value={form.ninea}
              onChange={(e) => modifier("ninea", e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="font-bold mb-3">Paiement</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-sm">
            Numéro Wave
            <input
              className={champ}
              placeholder="77 123 45 67"
              value={form.wave_numero}
              onChange={(e) => modifier("wave_numero", e.target.value)}
            />
          </label>
          <label className="text-sm">
            Numéro Orange Money
            <input
              className={champ}
              placeholder="77 123 45 67"
              value={form.orange_money_numero}
              onChange={(e) => modifier("orange_money_numero", e.target.value)}
            />
          </label>
          <label className="text-sm">
            Taux de TVA (%) : 0 si tu nen factures pas
            <input
              className={champ}
              type="number"
              value={form.tva_taux}
              onChange={(e) => modifier("tva_taux", e.target.value)}
            />
          </label>
          <label className="text-sm">
            Délai de paiement (jours)
            <input
              className={champ}
              type="number"
              value={form.delai_paiement_jours}
              onChange={(e) => modifier("delai_paiement_jours", e.target.value)}
            />
          </label>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Les prix de tes articles sont considérés comme <strong>TTC</strong> :
          lapplication en déduit le montant hors taxes. Pour savoir si tu dois
          facturer la TVA et à quel taux, demande conseil à un comptable.
        </p>
      </div>

      <div className="card mb-6">
        <h2 className="font-bold mb-3">Apparence et mentions</h2>
        <p className="text-sm mb-2">Couleur de la facture</p>
        <div className="flex flex-wrap gap-3 mb-4">
          {PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.nom}
              onClick={() => modifier("couleur", c.hex)}
              className={`w-9 h-9 rounded-full border-2 ${
                form.couleur === c.hex
                  ? "border-slate-900 scale-110"
                  : "border-white"
              }`}
              style={{ backgroundColor: `#${c.hex}` }}
            />
          ))}
        </div>
        <label className="text-sm">
          Mentions en bas de la facture
          <textarea
            className={champ}
            rows={3}
            placeholder="Ex : Les marchandises vendues ne sont ni reprises ni échangées. Merci de votre confiance !"
            value={form.conditions_facture}
            onChange={(e) => modifier("conditions_facture", e.target.value)}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          className="bg-emerald-600 text-white font-medium rounded-lg px-5 py-2 disabled:opacity-60"
          onClick={enregistrer}
          disabled={enregistrement || chargement}
        >
          {enregistrement ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button
          className="border rounded-lg px-5 py-2 disabled:opacity-60"
          onClick={voirApercu}
          disabled={apercu || chargement}
        >
          {apercu ? "Génération..." : "Aperçu de la facture"}
        </button>
      </div>
    </main>
  );
}
