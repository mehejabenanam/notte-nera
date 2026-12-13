// SAMPLE catalogue: 50 watches (6 collections) + 30 accessories.
// These are placeholders. In the admin they can be saved HIDDEN with stock 0, so nothing goes
// live until you check the details. Every watch lists its case material, dial, strap and
// movement, and the photo prompts (notte-nera-watch-prompts.txt) are built from exactly these.

export const BLURBS = {
  Notte: "Dark dials, kept simple and quiet.",
  "Luna Piena": "Moon-phase designs for evening wear.",
  Tempesta: "Chronograph styling with a bold, sporty look.",
  "Mare Nero": "Dive-style watches with a dark finish.",
  "Oro Antico": "Dress watches with warm, antique-gold tones.",
  Eclissi: "Skeleton and open-dial designs that show the movement."
};

// [collection, base price BDT, water resistance, [name, case material, dial, strap, movement], ...]
const WATCHES = [
  ["Notte", 32000, "50m", [
    ["Notte Mezzanotte", "Black PVD", "Navy", "Navy fabric", "Automatic chronograph"],
    ["Notte Ombra", "Polished steel", "Navy sunburst", "Navy leather", "Automatic"],
    ["Notte Silenzio", "Black PVD", "Charcoal grey", "Black rubber", "Automatic"],
    ["Notte Velluto", "Polished steel", "Black with gold markers", "Black leather", "Automatic"],
    ["Notte Seta", "Rose gold", "Black", "Black leather", "Automatic"],
    ["Notte Crepuscolo", "Polished steel", "Slate grey", "Steel mesh bracelet", "Automatic"],
    ["Notte Assoluta", "Black PVD", "Black with gold markers", "Black leather", "Automatic"],
    ["Notte Stellata", "Polished steel", "Anthracite", "Brown suede", "Automatic"],
    ["Notte Prima", "Yellow gold", "Black", "Black leather", "Automatic"]
  ]],
  ["Luna Piena", 54000, "30m", [
    ["Luna Piena Argento", "Polished steel", "White", "Black leather", "Moon-phase automatic"],
    ["Luna Piena Eclisse", "Polished steel", "Midnight blue", "Navy leather", "Moon-phase automatic"],
    ["Luna Piena Notturna", "Rose gold", "Cream", "Brown leather", "Moon-phase automatic"],
    ["Luna Piena Astrale", "Polished steel", "Black", "Black leather", "Moon-phase automatic"],
    ["Luna Piena Marea", "Rose gold", "Black", "Black leather", "Moon-phase automatic"],
    ["Luna Piena Sospesa", "Polished steel", "Silver", "Blue leather", "Moon-phase automatic"],
    ["Luna Piena Dorata", "Yellow gold", "Ivory", "Brown leather", "Moon-phase automatic"],
    ["Luna Piena Celeste", "Black PVD", "Midnight blue", "Black leather", "Moon-phase automatic"]
  ]],
  ["Tempesta", 68000, "100m", [
    ["Tempesta Fulmine", "Rose gold", "Black", "Black leather", "Automatic chronograph"],
    ["Tempesta Tuono", "Polished steel", "Blue", "Steel bracelet", "Automatic chronograph"],
    ["Tempesta Burrasca", "Polished steel", "Black", "Black leather", "Automatic chronograph"],
    ["Tempesta Vento Nero", "Black PVD", "Black", "Black rubber", "Automatic chronograph"],
    ["Tempesta Maestrale", "Polished steel", "Silver-white", "Brown leather", "Automatic chronograph"],
    ["Tempesta Scirocco", "Rose gold", "Brown", "Brown leather", "Automatic chronograph"],
    ["Tempesta Tramontana", "Polished steel", "Slate grey", "Steel bracelet", "Automatic chronograph"],
    ["Tempesta Libeccio", "Black PVD", "Black with gold accents", "Black leather", "Automatic chronograph"],
    ["Tempesta Vortice", "Polished steel", "Navy", "Navy fabric", "Automatic chronograph"]
  ]],
  ["Mare Nero", 46000, "200m", [
    ["Mare Nero Abisso", "Polished steel", "Black", "Steel bracelet", "Automatic dive"],
    ["Mare Nero Profondo", "Black PVD", "Black", "Black rubber", "Automatic dive"],
    ["Mare Nero Corallo", "Polished steel", "Blue", "Blue rubber", "Automatic dive"],
    ["Mare Nero Onda", "Polished steel", "Black", "Black rubber", "Automatic dive"],
    ["Mare Nero Fossa", "Polished steel", "Dark green", "Black rubber", "Automatic dive"],
    ["Mare Nero Sirena", "Polished steel", "Black", "Black rubber", "Automatic dive"],
    ["Mare Nero Faro", "Polished steel", "Grey", "Steel bracelet", "Automatic dive"],
    ["Mare Nero Tirreno", "Black PVD", "Black with orange accents", "Black rubber", "Automatic dive"]
  ]],
  ["Oro Antico", 89000, "30m", [
    ["Oro Antico Patina", "Rose gold", "Cream", "Brown leather", "Hand-wound"],
    ["Oro Antico Rinascimento", "Yellow gold", "Champagne", "Brown leather", "Hand-wound"],
    ["Oro Antico Firenze", "Rose gold", "Black", "Black leather", "Hand-wound"],
    ["Oro Antico Ducato", "Yellow gold", "White enamel", "Black leather", "Hand-wound"],
    ["Oro Antico Ambrosia", "Rose gold", "Silver", "Brown leather", "Hand-wound"],
    ["Oro Antico Vespro", "Yellow gold", "Black", "Brown leather", "Hand-wound"],
    ["Oro Antico Impero", "Rose gold", "Salmon pink", "Brown leather", "Hand-wound"],
    ["Oro Antico Aureo", "Yellow gold", "Ivory", "Black leather", "Hand-wound"]
  ]],
  ["Eclissi", 115000, "30m", [
    ["Eclissi Totale", "Rose gold", "Dark brown", "Brown leather", "Skeleton automatic"],
    ["Eclissi Corona", "Polished steel", "Skeleton", "Black leather", "Skeleton automatic"],
    ["Eclissi Penombra", "Black PVD", "Skeleton", "Black rubber", "Skeleton automatic"],
    ["Eclissi Solare", "Polished steel", "Black", "Black leather", "Skeleton automatic"],
    ["Eclissi Anulare", "Yellow gold", "Skeleton", "Brown leather", "Skeleton automatic"],
    ["Eclissi Zenit", "Polished steel", "Skeleton with blue accents", "Navy leather", "Skeleton automatic"],
    ["Eclissi Nadir", "Rose gold", "Black", "Brown leather", "Skeleton automatic"],
    ["Eclissi Infinita", "Black PVD", "Skeleton with gold bridges", "Black leather", "Skeleton automatic"]
  ]]
];

const CASES = ["38mm", "40mm", "42mm"];

// [type, base price BDT, dimensions, material, item names]
const ACCESSORIES = [
  ["Watch chains", 2400, "34 cm", "Stainless steel", ["Catena Milano", "Catena Venezia", "Catena Torino", "Catena Roma", "Catena Como"]],
  ["Single watch boxes", 1850, "14 x 14 x 9 cm", "Wood and velvet", ["Scrigno Uno Ebano", "Scrigno Uno Velluto", "Scrigno Uno Nero", "Scrigno Uno Oro", "Scrigno Uno Viaggio"]],
  ["3-slot watch boxes", 4200, "24 x 14 x 9 cm", "Wood and suede", ["Cofanetto Tre Noce", "Cofanetto Tre Ossido", "Cofanetto Tre Notte", "Cofanetto Tre Palazzo", "Cofanetto Tre Brera"]],
  ["6-slot watch boxes", 7800, "34 x 22 x 10 cm", "Lacquered wood", ["Cassaforte Sei Duomo", "Cassaforte Sei Scala", "Cassaforte Sei Navigli", "Cassaforte Sei Collezione", "Cassaforte Sei Galleria"]],
  ["Travel cases", 2900, "Single or double roll", "Leather", ["Custodia Cilindro Nero", "Custodia Doppio Espresso", "Custodia Tascabile Oro", "Custodia Notturna Zip", "Custodia Pilota Roll"]],
  ["Bags", 11500, "48 x 28 x 22 cm", "Leather", ["Borsa Weekender Notte", "Valigetta Nera", "Zaino Urbano Milano", "Borsone Viaggio Como", "Cartella Atelier"]]
];

export function generateSeed({ visible = true, stock = null } = {}) {
  const out = [];
  let w = 1, a = 1;
  WATCHES.forEach(([col, base, water, rows]) => rows.forEach(([name, metal, dial, strap, movement], i) => {
    const n = String(w).padStart(2, "0");
    out.push({
      id: `nn-watch-${n}`, category: "watch", name, collection: col,
      price: base + i * 2500, stock: stock ?? (w % 11 === 0 ? 0 : (w % 6) + 2), featured: i === 0, visible,
      description: `${name} from the ${col} collection. ${BLURBS[col]}`,
      specs: { Case: CASES[w % 3], "Case material": metal, Dial: dial, Movement: movement, Strap: strap, "Water resistance": water },
      images: [`images/watch-${n}.jpg`]
    });
    w++;
  }));
  ACCESSORIES.forEach(([type, base, dims, material, names]) => names.forEach((name, i) => {
    out.push({
      id: `nn-acc-${String(a).padStart(2, "0")}`, category: "accessory", name, collection: type,
      price: base + i * 350, stock: stock ?? (a % 8) + 3, featured: i === 0, visible,
      description: `${name}, from our ${type.toLowerCase()} range.`,
      specs: { Dimensions: dims, Material: material },
      images: [`images/acc-${String(a).padStart(2, "0")}.jpg`]
    });
    a++;
  }));
  return out;
}
