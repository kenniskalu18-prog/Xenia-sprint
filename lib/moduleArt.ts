// Picks a topic emoji and a pattern for a module thumbnail from its title/code. Purely cosmetic.
const RULES: [RegExp, string][] = [
  [/lower limb|leg|thigh|foot/, "🦵"], [/upper limb|arm|hand|shoulder/, "💪"], [/embryo|develop/, "🧬"], [/histolog|cytolog|\bcell/, "🔬"],
  [/thorax|respir|lung/, "🫁"], [/head|neck|face|skull/, "🧠"], [/neuro|nervous|brain/, "🧠"], [/abdom|pelvi|perine/, "🫃"],
  [/heart|cardio|circulat/, "🫀"], [/blood|haem|hem/, "🩸"], [/kidney|renal|urin/, "🫘"], [/digest|gastro|gut|liver/, "🍽️"],
  [/endocrin|hormon/, "⚗️"], [/enzyme/, "⚗️"], [/metabol|bioenerg/, "🔥"], [/protein|amino|peptide/, "🧬"], [/carbohydrate|glucose|sugar/, "🍞"],
  [/lipid|fat/, "🧈"], [/vitamin|nutri/, "🥗"], [/genet|dna|rna|nucleic/, "🧬"], [/water|electrolyte|fluid|acid|buffer|ph\b/, "💧"],
  [/membrane|transport|cell/, "🧫"], [/muscle|muscul/, "💪"], [/bone|osteo|skelet/, "🦴"], [/general|introduct|fundament|basic/, "📘"],
];
export function moduleEmoji(title: string, code: string, fallback: string) {
  const k = `${title} ${code}`.toLowerCase();
  for (const [re, e] of RULES) if (re.test(k)) return e;
  return fallback;
}
export const ART_VARIANTS = 4;
