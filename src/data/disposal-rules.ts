import type { SelectableCategory } from "./categories";

export type Tri = "yes" | "no" | "depends";

export interface DisposalRule {
  biodegradable: Tri;
  recyclable: Tri;
  reusable: Tri;
  compostable: Tri;
  /** One line explaining the "depends" answers. */
  nuance: string;
  prepare: string[];
  dispose: string[];
  safety: string[];
  /** Exactly three small actions shown under "What can I do?". */
  actions: [string, string, string];
  /** Extra warning shown prominently (e-waste, hazardous). */
  warning?: string;
  /** Optional composting block, used for organic waste. */
  composting?: CompostingGuide;
}

export interface CompostingGuide {
  options: string[];
  how: string[];
  keepOut: string;
  learnMoreUrl: string;
}

const LOCAL_NOTE =
  "Collection and recycling services differ between municipalities and wards, so check what is accepted where you live.";

/**
 * Predefined disposal guidance. The AI only names the category; every piece of
 * advice shown to people comes from this file.
 */
export const DISPOSAL_RULES: Record<SelectableCategory, DisposalRule> = {
  organic: {
    biodegradable: "yes",
    recyclable: "no",
    reusable: "depends",
    compostable: "depends",
    nuance:
      "Fruit and vegetable scraps, tea leaves and garden waste compost well. Cooked food, meat, dairy and oily leftovers are harder to compost at home and can attract pests.",
    prepare: [
      "Keep food and garden waste separate from dry waste such as paper, plastic and glass.",
      "Remove plastic bags, wrappers, stickers and rubber bands.",
      "Drain excess liquid so the waste does not smell or leak.",
    ],
    dispose: [
      "Compost suitable scraps at home if you have space, for example in a bin or pit.",
      "Otherwise hand it over as wet waste where your local collection separates wet and dry waste.",
      LOCAL_NOTE,
    ],
    safety: [
      "Wash your hands after handling food waste.",
      "Keep the container covered to avoid flies, rodents and stray animals.",
    ],
    actions: [
      "Keep a small covered container in the kitchen just for food scraps.",
      "Plan meals and store leftovers so less food is thrown away.",
      "Try composting vegetable peels and tea leaves at home.",
    ],
    composting: {
      options: [
        "Compost pit: dig a pit in a garden corner, add scraps and cover each layer with soil.",
        "Compost bin: use any sturdy bin or bucket with a lid and small holes for air.",
        "Compost pot without a garden: no garden needed — keep a covered pot or bucket on a balcony or veranda, or use a household composting kit.",
      ],
      how: [
        "Mix wet scraps with dry leaves or torn cardboard.",
        "Keep the mix moist, like a wrung-out sponge, and turn it regularly.",
        "Use only fully decomposed compost as manure for plants.",
      ],
      keepOut: "Keep out meat, fish, dairy, oily food, pet waste, plastic and chemicals.",
      learnMoreUrl: "https://www.epa.gov/recycle/composting-home",
    },
  },
  paper_cardboard: {
    biodegradable: "yes",
    recyclable: "depends",
    reusable: "depends",
    compostable: "depends",
    nuance:
      "Clean, dry paper and cardboard are widely collected. Greasy, wet, laminated or plastic-coated paper usually is not, and glossy or coated paper should not go in compost.",
    prepare: [
      "Keep it clean and dry; wet or food-soiled paper is hard to recycle.",
      "Flatten boxes and remove plastic tape, liners and bubble wrap where you can.",
      "Bundle or bag paper separately from other waste.",
    ],
    dispose: [
      "Give clean paper and cardboard to a scrap collector or a recycling collection point if one serves your area.",
      "Plain, uncoated paper in small amounts can go in home compost.",
      LOCAL_NOTE,
    ],
    safety: [
      "Remove or tear up anything showing personal details before giving paper away.",
      "Do not burn paper waste; smoke from open burning is harmful to breathe.",
    ],
    actions: [
      "Use both sides of a sheet before discarding it.",
      "Reuse boxes and paper bags for storage or carrying.",
      "Keep a dry corner or bag at home for collecting paper.",
    ],
  },
  plastic: {
    biodegradable: "no",
    recyclable: "depends",
    reusable: "depends",
    compostable: "no",
    nuance:
      "Bottles and rigid containers are more likely to be collected than thin bags, wrappers and multi-layer packets. Whether a plastic is recycled depends on its type and on who collects in your area.",
    prepare: [
      "Empty and rinse bottles and containers, then let them dry.",
      "Keep plastic separate from food waste.",
      "Squash bottles to save space if your collector accepts them that way.",
    ],
    dispose: [
      "Give clean bottles and rigid plastic to a scrap collector or recycling collection point where available.",
      "Wrappers and soiled plastic that no one collects for recycling go with general waste.",
      LOCAL_NOTE,
    ],
    safety: [
      "Do not burn plastic; the smoke is toxic.",
      "Do not reuse containers that held chemicals, pesticides or fuel for food or water.",
    ],
    actions: [
      "Carry a reusable bag and bottle.",
      "Choose refills or larger packs over many small packets.",
      "Refuse plastic bags and straws you do not need.",
    ],
  },
  glass: {
    biodegradable: "no",
    recyclable: "depends",
    reusable: "yes",
    compostable: "no",
    nuance:
      "Bottles and jars can be recycled or refilled where a collector takes them. Window glass, mirrors, bulbs and ceramics are different materials and are often not accepted with bottles.",
    prepare: [
      "Empty and rinse bottles and jars.",
      "Remove caps and lids and sort them with metal or plastic.",
      "Keep glass whole if possible and separate from other waste.",
    ],
    dispose: [
      "Return refillable bottles to the shop or supplier if they take them back.",
      "Give other bottles and jars to a scrap collector or recycling collection point where available.",
      LOCAL_NOTE,
    ],
    safety: [
      "Wrap broken glass in thick paper or cloth and mark it clearly so collectors are not cut.",
      "Do not pick up broken glass with bare hands.",
    ],
    actions: [
      "Reuse jars for storing food, spices or small items.",
      "Choose refillable or returnable bottles when you can.",
      "Keep a sturdy box for glass so it does not break in the bin.",
    ],
  },
  metal: {
    biodegradable: "no",
    recyclable: "yes",
    reusable: "depends",
    compostable: "no",
    nuance:
      "Cans, tins, foil and scrap metal are commonly taken by scrap collectors. Pressurised cans and containers that held chemicals need extra care and may not be accepted.",
    prepare: [
      "Empty and rinse cans and tins.",
      "Push sharp lids inside the can or wrap sharp edges.",
      "Keep metal separate from wet waste.",
    ],
    dispose: [
      "Give cans, tins and scrap metal to a scrap collector or recycling collection point where available.",
      LOCAL_NOTE,
    ],
    safety: [
      "Watch for sharp edges and rust when handling metal.",
      "Never pierce, crush or burn aerosol or gas containers.",
    ],
    actions: [
      "Rinse cans straight after use so they are easy to store.",
      "Collect metal in one bag and hand it over together.",
      "Reuse tins as containers where it is safe to do so.",
    ],
  },
  e_waste: {
    biodegradable: "no",
    recyclable: "depends",
    reusable: "depends",
    compostable: "no",
    nuance:
      "Working devices can often be repaired, passed on or donated. Broken electronics need a specialist e-waste collector; they are not handled by ordinary recycling.",
    warning:
      "Do not open, dismantle, crush or burn electronic items or batteries. They can contain hazardous substances, and damaged batteries can catch fire. Leave handling to a specialist collector.",
    prepare: [
      "Keep the item whole. Do not take it apart.",
      "Delete personal data and remove SIM and memory cards from phones and computers if you can do so safely.",
      "Store it somewhere dry, away from heat, until it can be handed over.",
    ],
    dispose: [
      "Hand it to an organisation that accepts e-waste. Confirm what they accept before you go.",
      "Ask the seller or brand whether they take back old devices.",
      "Do not put electronics or batteries in ordinary household waste.",
    ],
    safety: [
      "If a battery is swollen, leaking or hot, do not touch it with bare hands or charge it; keep it away from anything flammable.",
      "Keep batteries and small parts away from children.",
      "Do not burn cables to recover metal.",
    ],
    actions: [
      "Keep a box at home for old batteries, chargers and small electronics.",
      "Repair or pass on working devices before replacing them.",
      "Contact an e-waste collector to confirm what they accept.",
    ],
  },
  textile: {
    biodegradable: "depends",
    recyclable: "depends",
    reusable: "yes",
    compostable: "depends",
    nuance:
      "Natural fibres such as cotton and wool break down; synthetic fibres such as polyester do not. Textile recycling is limited, so reuse comes first.",
    prepare: [
      "Wash and dry clothes and fabric before passing them on.",
      "Separate wearable items from worn-out ones.",
      "Pair shoes and bag items so they stay clean.",
    ],
    dispose: [
      "Give wearable clothes to someone who can use them or to a donation drive.",
      "Turn worn-out fabric into cleaning cloths or other household uses.",
      "Fabric that cannot be reused and that no one collects goes with general waste.",
    ],
    safety: [
      "Do not burn old clothes; synthetic fabric gives off harmful smoke.",
      "Do not donate fabric soiled with oil, chemicals or mould.",
    ],
    actions: [
      "Mend a small tear or missing button instead of discarding the item.",
      "Pass on clothes you no longer wear.",
      "Cut worn-out cotton into cleaning rags.",
    ],
  },
  hazardous: {
    biodegradable: "no",
    recyclable: "depends",
    reusable: "no",
    compostable: "no",
    nuance:
      "Hazardous waste includes items such as chemicals, paint, pesticides, medicines, bulbs and tubes, and sharp medical items. Safe handling needs a specialist service, which may not be available everywhere.",
    warning:
      "Do not open, mix, pour out, burn or dismantle hazardous items, and do not handle leaking or unknown substances yourself. Keep the item sealed and ask your municipality or ward office how hazardous waste is handled locally.",
    prepare: [
      "Keep the item in its original container with the label on.",
      "Close it tightly and place it in a second bag or box if it might leak.",
      "Store it apart from food, water and other waste, out of reach of children and animals.",
    ],
    dispose: [
      "Ask your municipality, ward office or waste collector whether there is a hazardous-waste collection or drop-off.",
      "Ask a pharmacy or health facility whether they take back unused medicines or sharps.",
      "Do not pour it down a drain, onto soil or into water, and do not put it in ordinary household waste if a safer option exists.",
    ],
    safety: [
      "Avoid touching or breathing in the contents; wash your hands after handling the container.",
      "Never mix different chemicals together.",
      "If someone is exposed or feels unwell, seek medical help.",
    ],
    actions: [
      "Buy only the amount of paint, cleaner or pesticide you will use.",
      "Keep hazardous items in one labelled, closed box until they can be handed over.",
      "Ask your ward office how hazardous waste is handled in your area.",
    ],
  },
  mixed: {
    biodegradable: "depends",
    recyclable: "depends",
    reusable: "depends",
    compostable: "depends",
    nuance:
      "Items made of several materials, or bags of unsorted waste, are hard to recycle as they are. What can be done depends on whether the parts can be separated safely.",
    prepare: [
      "Separate the parts by material only if they come apart easily and safely.",
      "Take out anything wet, and anything hazardous such as batteries.",
      "Keep what cannot be separated dry and bagged.",
    ],
    dispose: [
      "Sort each separated part with its own category.",
      "What cannot be separated or reused goes with general waste through your regular collection.",
      LOCAL_NOTE,
    ],
    safety: [
      "Do not force apart items that contain batteries, glass or sharp parts.",
      "Do not burn mixed waste.",
    ],
    actions: [
      "Sort waste into wet and dry at the moment you throw it away.",
      "Choose products made from one material when you have the choice.",
      "Check each part against its own category for guidance.",
    ],
  },
};
