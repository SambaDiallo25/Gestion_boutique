import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

export type LigneFacture = { nom: string; prix: number; quantite: number };

export type InfosEmetteur = {
  adresse?: string;
  telephone?: string;
  email?: string;
  ninea?: string;
  wave?: string;
  orangeMoney?: string;
  tvaTaux?: number;
  conditions?: string;
  couleur?: string;
  echeance?: string;
};

export type DonneesFacture = {
  boutique: string;
  numero: number;
  client: string;
  date: string;
  total: number;
  modePaiement?: string;
  paye?: number;
  reste?: number;
  lignes: LigneFacture[];
  emetteur?: InfosEmetteur;
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 44,
    paddingHorizontal: 44,
    paddingBottom: 90,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#111827",
  },
  entete: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  marque: { flexDirection: "row", alignItems: "center", maxWidth: "50%" },
  monogramme: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  lettre: { color: "#ffffff", fontSize: 20, fontFamily: "Helvetica-Bold" },
  nomBoutique: { fontSize: 13, fontFamily: "Helvetica-Bold", letterSpacing: 1 },
  titre: { fontSize: 38, fontFamily: "Helvetica-Bold", letterSpacing: 2 },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 8,
    borderBottomWidth: 1.5,
    marginBottom: 18,
  },
  metaTexte: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  parties: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  colonne: { width: "46%" },
  etiquette: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1,
    marginBottom: 6,
  },
  gras: { fontFamily: "Helvetica-Bold" },
  texte: { marginBottom: 2, color: "#374151" },
  tableauEntete: {
    flexDirection: "row",
    paddingVertical: 7,
    borderBottomWidth: 1.5,
  },
  tableauLigne: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#d1d5db",
  },
  colDesc: { width: "46%" },
  colPrix: { width: "20%", textAlign: "right" },
  colQte: { width: "12%", textAlign: "right" },
  colTotal: { width: "22%", textAlign: "right" },
  bas: { flexDirection: "row", justifyContent: "space-between", marginTop: 24 },
  reglement: { width: "46%" },
  totaux: { width: "46%" },
  ligneTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  pied: {
    position: "absolute",
    left: 44,
    right: 44,
    bottom: 34,
    fontSize: 8,
    color: "#6b7280",
    lineHeight: 1.4,
  },
});

function format(n: number) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
}

// Mélange une couleur avec du blanc (ratio entre 0 et 1) pour obtenir une teinte claire
function eclaircir(hex: string, ratio: number) {
  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const m = (c: number) =>
    Math.round(c + (255 - c) * ratio)
      .toString(16)
      .padStart(2, "0");
  return `#${m(r)}${m(g)}${m(b)}`;
}

export default function FactureDocument({
  donnees,
}: {
  donnees: DonneesFacture;
}) {
  const em = donnees.emetteur ?? {};
  const couleurHex = /^[0-9a-fA-F]{6}$/.test(em.couleur ?? "")
    ? (em.couleur as string)
    : "059669";
  const accent = `#${couleurHex}`;
  const teinte = eclaircir(couleurHex, 0.86);

  const numero = `F-${String(donnees.numero).padStart(4, "0")}`;
  const jour = donnees.date.slice(0, 10);
  const initiale = (donnees.boutique.trim()[0] ?? "B").toUpperCase();

  const tva = em.tvaTaux ?? 0;
  const ht =
    tva > 0 ? Math.round(donnees.total / (1 + tva / 100)) : donnees.total;
  const montantTva = donnees.total - ht;

  const paye = donnees.paye;
  const reste = donnees.reste;
  const lignesVides = Math.max(0, 6 - donnees.lignes.length);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Décor : deux blocs colorés dans les coins */}
        <View
          fixed
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 56,
            height: 90,
            backgroundColor: teinte,
          }}
        />
        <View
          fixed
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: 110,
            height: 56,
            backgroundColor: teinte,
          }}
        />

        {/* En-tête */}
        <View style={styles.entete}>
          <View style={styles.marque}>
            <View style={[styles.monogramme, { backgroundColor: accent }]}>
              <Text style={styles.lettre}>{initiale}</Text>
            </View>
            <Text style={styles.nomBoutique}>
              {donnees.boutique.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.titre}>FACTURE</Text>
        </View>

        {/* Date, échéance, numéro */}
        <View style={[styles.meta, { borderBottomColor: accent }]}>
          <View>
            <Text style={styles.metaTexte}>DATE : {jour}</Text>
            {em.echeance ? (
              <Text style={[styles.metaTexte, { marginTop: 2 }]}>
                ÉCHÉANCE : {em.echeance}
              </Text>
            ) : null}
          </View>
          <Text style={styles.metaTexte}>FACTURE N° : {numero}</Text>
        </View>

        {/* Émetteur et destinataire */}
        <View style={styles.parties}>
          <View style={styles.colonne}>
            <Text style={styles.etiquette}>ÉMETTEUR :</Text>
            <Text style={[styles.gras, { marginBottom: 3 }]}>
              {donnees.boutique}
            </Text>
            {em.adresse ? <Text style={styles.texte}>{em.adresse}</Text> : null}
            {em.telephone ? (
              <Text style={styles.texte}>Tél : {em.telephone}</Text>
            ) : null}
            {em.email ? <Text style={styles.texte}>{em.email}</Text> : null}
            {em.ninea ? (
              <Text style={styles.texte}>NINEA : {em.ninea}</Text>
            ) : null}
          </View>
          <View style={[styles.colonne, { alignItems: "flex-end" }]}>
            <Text style={styles.etiquette}>DESTINATAIRE :</Text>
            <Text style={[styles.gras, { marginBottom: 3 }]}>
              {donnees.client}
            </Text>
            <Text style={styles.texte}>Client</Text>
          </View>
        </View>

        {/* Tableau */}
        <View style={[styles.tableauEntete, { borderBottomColor: accent }]}>
          <Text style={[styles.colDesc, styles.gras]}>Description :</Text>
          <Text style={[styles.colPrix, styles.gras]}>Prix unitaire :</Text>
          <Text style={[styles.colQte, styles.gras]}>Quantité :</Text>
          <Text style={[styles.colTotal, styles.gras]}>Total :</Text>
        </View>

        {donnees.lignes.map((l, i) => (
          <View key={i} style={styles.tableauLigne}>
            <Text style={styles.colDesc}>{l.nom}</Text>
            <Text style={styles.colPrix}>{format(l.prix)}</Text>
            <Text style={styles.colQte}>{l.quantite}</Text>
            <Text style={styles.colTotal}>{format(l.prix * l.quantite)}</Text>
          </View>
        ))}

        {Array.from({ length: lignesVides }).map((_, i) => (
          <View key={`vide-${i}`} style={styles.tableauLigne}>
            <Text style={styles.colDesc}>-</Text>
            <Text style={styles.colPrix}>-</Text>
            <Text style={styles.colQte}>-</Text>
            <Text style={styles.colTotal}>-</Text>
          </View>
        ))}

        {/* Règlement et totaux */}
        <View style={styles.bas} wrap={false}>
          <View style={styles.reglement}>
            <Text style={styles.etiquette}>RÈGLEMENT :</Text>
            {donnees.modePaiement ? (
              <Text style={styles.texte}>
                Reçu par : {donnees.modePaiement}
              </Text>
            ) : null}
            {reste !== undefined && reste > 0 ? (
              <>
                <Text style={[styles.texte, styles.gras]}>
                  Reste à payer : {format(reste)}
                </Text>
                {em.echeance ? (
                  <Text style={styles.texte}>Avant le {em.echeance}</Text>
                ) : null}
                {em.wave ? (
                  <Text style={styles.texte}>Wave : {em.wave}</Text>
                ) : null}
                {em.orangeMoney ? (
                  <Text style={styles.texte}>
                    Orange Money : {em.orangeMoney}
                  </Text>
                ) : null}
              </>
            ) : (
              <Text style={styles.texte}>
                Facture réglée. Merci pour votre confiance !
              </Text>
            )}
          </View>

          <View style={styles.totaux}>
            {tva > 0 ? (
              <>
                <View style={styles.ligneTotal}>
                  <Text style={styles.gras}>TOTAL HT :</Text>
                  <Text>{format(ht)}</Text>
                </View>
                <View style={styles.ligneTotal}>
                  <Text style={styles.gras}>TVA ({tva} %) :</Text>
                  <Text>{format(montantTva)}</Text>
                </View>
              </>
            ) : null}
            <View
              style={[
                styles.ligneTotal,
                {
                  borderTopWidth: 1.5,
                  borderTopColor: accent,
                  marginTop: 4,
                  paddingTop: 8,
                },
              ]}
            >
              <Text style={[styles.gras, { fontSize: 12 }]}>
                {tva > 0 ? "TOTAL TTC :" : "TOTAL :"}
              </Text>
              <Text style={[styles.gras, { fontSize: 12 }]}>
                {format(donnees.total)}
              </Text>
            </View>

            {paye !== undefined && reste !== undefined ? (
              <>
                <View style={styles.ligneTotal}>
                  <Text style={styles.gras}>DÉJÀ PAYÉ :</Text>
                  <Text>{format(paye)}</Text>
                </View>
                {reste > 0 ? (
                  <View style={styles.ligneTotal}>
                    <Text style={[styles.gras, { color: "#c2410c" }]}>
                      RESTE À PAYER :
                    </Text>
                    <Text style={[styles.gras, { color: "#c2410c" }]}>
                      {format(reste)}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.ligneTotal}>
                    <Text style={[styles.gras, { color: "#15803d" }]}>
                      PAYÉ
                    </Text>
                    <Text style={[styles.gras, { color: "#15803d" }]}>
                      Merci !
                    </Text>
                  </View>
                )}
              </>
            ) : null}
          </View>
        </View>

        {/* Mentions en bas de page */}
        <View fixed style={styles.pied}>
          <Text>
            {em.conditions ? em.conditions : "Merci pour votre confiance."}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
