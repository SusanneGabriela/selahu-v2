export type IdentityIconSet = {
  icon: string; // MaterialCommunityIcons name
  tint: string; // icon color
  cardTint: "cream" | "sage"; // which card background variant to use
};

/**
 * Keyword -> icon mapping. This is a best-effort guess based on
 * common identity names (matches the mockup's Doctor/Songwriter/
 * Athlete/Loving Partner examples). Falls back to a generic leaf.
 *
 * Order matters: first matching keyword wins.
 */
const KEYWORD_ICONS: { keywords: string[]; icon: string; tint: string }[] = [
  { keywords: ["doctor", "physician", "nurse", "medic"], icon: "stethoscope", tint: "#173F2A" },
  { keywords: ["songwriter", "musician", "singer", "composer"], icon: "music-note", tint: "#5B4B8A" },
  { keywords: ["athlete", "runner", "gym", "fitness", "lifter"], icon: "dumbbell", tint: "#173F2A" },
  { keywords: ["partner", "wife", "husband", "spouse", "lover"], icon: "heart-outline", tint: "#B5654A" },
  { keywords: ["writer", "author", "novelist", "journalist"], icon: "fountain-pen-tip", tint: "#173F2A" },
  { keywords: ["reader", "student", "learner", "scholar"], icon: "book-open-page-variant-outline", tint: "#173F2A" },
  { keywords: ["engineer", "developer", "coder", "programmer"], icon: "laptop", tint: "#173F2A" },
  { keywords: ["artist", "painter", "designer", "creative"], icon: "palette-outline", tint: "#B5654A" },
  { keywords: ["parent", "mother", "father", "mom", "dad"], icon: "human-male-female-child", tint: "#173F2A" },
  { keywords: ["leader", "founder", "entrepreneur", "manager"], icon: "compass-outline", tint: "#173F2A" },
  { keywords: ["friend"], icon: "account-group-outline", tint: "#B5654A" },
  { keywords: ["chef", "cook", "baker"], icon: "chef-hat", tint: "#173F2A" },
  { keywords: ["meditator", "monk", "mindful", "yogi", "yoga"], icon: "flower-outline", tint: "#173F2A" },
];

/**
 * `index` is the identity's position in whatever list is being
 * rendered, purely to alternate card backgrounds (cream/sage) the
 * way the mockup does. Pass the .map() index.
 */
export function getIdentityIcon(name: string, index = 0): IdentityIconSet {
  const normalized = name.trim().toLowerCase();

  const match = KEYWORD_ICONS.find((entry) =>
    entry.keywords.some((keyword) => normalized.includes(keyword))
  );

  return {
    icon: match?.icon ?? "leaf",
    tint: match?.tint ?? "#173F2A",
    cardTint: index % 2 === 0 ? "cream" : "sage",
  };
}
