import { photos, type SitePhoto } from "@/config/photos";

export interface VisaPurpose {
  key: string;
  categories: string[];
  photo: SitePhoto;
  /** Short filter label */
  label: { en: string; bn: string };
  /** Completes the sentence "I want to…" in the home page finder */
  goal: { en: string; bn: string };
  heading: { en: string; bn: string };
  note: { en: string; bn: string };
}

/** Visa categories grouped by what the applicant is trying to do. */
export const VISA_PURPOSES: VisaPurpose[] = [
  {
    key: "study",
    categories: ["STUDY", "GRADUATE"],
    photo: photos.studentsLibrary,
    label: { en: "Study", bn: "পড়াশোনা" },
    goal: { en: "Study", bn: "পড়তে যেতে চাই" },
    heading: { en: "Study, then stay on to work", bn: "পড়াশোনা ও পরবর্তী কাজ" },
    note: {
      en: "For degree and vocational students, and graduates of Australian institutions.",
      bn: "ডিগ্রি ও ভোকেশনাল শিক্ষার্থী এবং অস্ট্রেলিয়ান প্রতিষ্ঠানের গ্র্যাজুয়েটদের জন্য।",
    },
  },
  {
    key: "skilled",
    categories: ["SKILLED"],
    photo: photos.melbourneYarra,
    label: { en: "Skilled migration", bn: "দক্ষ অভিবাসন" },
    goal: { en: "Settle with my skills", bn: "দক্ষতা দিয়ে স্থায়ী হতে চাই" },
    heading: { en: "Settle on your own skills", bn: "নিজের দক্ষতায় স্থায়ী বসবাস" },
    note: {
      en: "Points-tested visas for engineers, IT, health and trade professionals.",
      bn: "ইঞ্জিনিয়ার, আইটি, স্বাস্থ্য ও ট্রেড পেশাজীবীদের পয়েন্ট-ভিত্তিক ভিসা।",
    },
  },
  {
    key: "employer",
    categories: ["EMPLOYER_SPONSORED"],
    photo: photos.sydneyStreet,
    label: { en: "Employer sponsored", bn: "নিয়োগকর্তা স্পন্সরড" },
    goal: { en: "Work for a sponsor", bn: "স্পন্সরের অধীনে কাজ করতে চাই" },
    heading: { en: "Work for an Australian employer", bn: "অস্ট্রেলিয়ান নিয়োগকর্তার অধীনে কাজ" },
    note: {
      en: "For people with a job offer from an approved Australian business.",
      bn: "অনুমোদিত অস্ট্রেলিয়ান প্রতিষ্ঠানের চাকরির প্রস্তাব আছে যাঁদের।",
    },
  },
  {
    key: "family",
    categories: ["FAMILY"],
    photo: photos.familyBeach,
    label: { en: "Family", bn: "পরিবার" },
    goal: { en: "Join my family", bn: "পরিবারের কাছে যেতে চাই" },
    heading: { en: "Be with your family", bn: "পরিবারের সাথে থাকা" },
    note: {
      en: "For partners and parents of Australian citizens and residents.",
      bn: "অস্ট্রেলিয়ান নাগরিক ও বাসিন্দাদের স্বামী, স্ত্রী ও বাবা-মায়ের জন্য।",
    },
  },
  {
    key: "visit",
    categories: ["VISIT"],
    photo: photos.uluru,
    label: { en: "Visit", bn: "ভ্রমণ" },
    goal: { en: "Visit", bn: "বেড়াতে যেতে চাই" },
    heading: { en: "Visit for a while", bn: "স্বল্প সময়ের ভ্রমণ" },
    note: {
      en: "Holidays, seeing relatives and short business trips.",
      bn: "ছুটি, আত্মীয়ের সাথে দেখা ও সংক্ষিপ্ত ব্যবসায়িক সফর।",
    },
  },
];

export function purposeForCategory(category: string): VisaPurpose | undefined {
  return VISA_PURPOSES.find((p) => p.categories.includes(category));
}

/** "Subclass 309 / 100" -> ["309", "100"] */
export function visaCodes(subclass: string): string[] {
  return subclass
    .replace(/subclass/i, "")
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Bangla titles are stored as "স্টুডেন্ট ভিসা (সাবক্লাস ৫০০)". Use this where the
 * number is already shown beside the title.
 */
export function visaDisplayTitle(
  visa: { title: string; titleBn: string | null },
  lang: "en" | "bn"
): string {
  if (lang !== "bn" || !visa.titleBn) return visa.title;
  return visa.titleBn.replace(/\s*\(সাবক্লাস[^)]*\)/, "");
}
