export const EVENT_TYPES = [
  "water",           // Nile, canals, Red Sea & beach cleanups
  "streets",         // Street cleaning, painting & neighborhood beautification
  "trees",           // Tree planting, farming & green spaces
  "food",            // Ramadan boxes, food banks & meal distribution
  "clothes",         // Clothing & blanket drives
  "education",       // Literacy, tutoring & youth workshops
  "medical",         // Medical convoys (قوافل طبية) & blood drives
  "elderly_orphans", // Visiting orphanages & elderly care homes
  "animals",         // Stray animal feeding, rescue & shelter help
  "refugees",        // Refugee & community family support
  "religious",       // e.g. Ramandan Seasonal Iftar tables (موائد الرحمن) & charity packing
  "other",           // Anything else not listed above!
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_TYPE_META: Record<
  EventType,
  { label: string; labelAr: string; emoji: string }
> = {
  water: { label: "Water & Beaches", labelAr: "تنظيف المياه والشواطئ", emoji: "🌊" },
  streets: { label: "Streets & Neighborhoods", labelAr: "تنظيف وتجميل الشوارع", emoji: "🧹" },
  trees: { label: "Trees & Farming", labelAr: "تشجير وزراعة", emoji: "🌱" },
  food: { label: "Food & Boxes", labelAr: "توزيع طعام وكراتين", emoji: "📦" },
  clothes: { label: "Clothes & Blankets", labelAr: "ملابس وأغطية", emoji: "👕" },
  education: { label: "Education & Tutoring", labelAr: "تعليم ومحو أمية", emoji: "📚" },
  medical: { label: "Medical & Blood Drives", labelAr: "قوافل طبية وتبرع بالدم", emoji: "🩺" },
  elderly_orphans: { label: "Orphans & Elderly Care", labelAr: "رعاية أيتام ومسنين", emoji: "🤝" },
  animals: { label: "Animal Care", labelAr: "رعاية الحيوانات", emoji: "🐾" },
  refugees: { label: "Community & Refugees", labelAr: "دعم الأسر واللاجئين", emoji: "🏠" },
  religious: { label: "Religious Activities", labelAr: "انشطة دينية", emoji: "❤️" },
  other: { label: "Other", labelAr: "أخرى", emoji: "✨" },
}