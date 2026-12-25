export type VisaInterestKey =
  | "STUDENT_500"
  | "VISITOR_600"
  | "SKILLED_PR"
  | "WORK_482_186"
  | "PARTNER"
  | "NOT_SURE";

export type MaritalStatusKey = "SINGLE" | "MARRIED_OR_DE_FACTO";

export type EducationLevelKey =
  | "DOCTORATE"
  | "BACHELOR_OR_MASTER"
  | "DIPLOMA_OR_TRADE"
  | "BELOW";

export type EnglishTestTypeKey = "IELTS" | "PTE" | "NONE";

export type EnglishBandKey = "SUPERIOR" | "PROFICIENT" | "COMPETENT" | "NONE";

export type PartnerPointsKey =
  | "SINGLE_OR_AU_PARTNER"
  | "PARTNER_SKILLS_AND_ENGLISH"
  | "PARTNER_ENGLISH_ONLY"
  | "PARTNER_NONE";

export type StateNominationInterestKey = "NONE" | "STATE_190" | "REGIONAL_491" | "BOTH";

export interface SkilledPointsInput {
  age: number;
  englishBand: EnglishBandKey;
  overseasExperienceYears: number;
  australianExperienceYears: number;
  education: EducationLevelKey;
  australianStudyCompleted: boolean;
  maritalStatus: MaritalStatusKey;
  partnerPointsOption: PartnerPointsKey;
  stateNominationInterest?: StateNominationInterestKey;
}

export interface PointsBreakdownRow {
  key: string;
  label: string;
  labelBn: string;
  detail: string;
  points: number;
}

export interface SkilledPointsResult {
  agePoints: number;
  englishPoints: number;
  overseasExperiencePointsRaw: number;
  australianExperiencePointsRaw: number;
  combinedExperiencePoints: number;
  experienceCapApplied: boolean;
  educationPoints: number;
  australianStudyPoints: number;
  partnerPoints: number;
  baseScore: number;
  with190Score: number;
  with491Score: number;
  meetsThreshold: boolean;
  interpretation: string;
  interpretationBn: string;
  improvementTips: string[];
  improvementTipsBn: string[];
  breakdown: PointsBreakdownRow[];
}

export interface RecommendedVisa {
  slug: string;
  subclass: string;
  title: string;
  titleBn: string;
  reason: string;
  reasonBn: string;
}

export function getAgePoints(age: number): number {
  if (age >= 18 && age <= 24) return 25;
  if (age >= 25 && age <= 32) return 30;
  if (age >= 33 && age <= 39) return 25;
  if (age >= 40 && age <= 44) return 15;
  return 0;
}

export function getEnglishPoints(band: EnglishBandKey): number {
  switch (band) {
    case "SUPERIOR":
      return 20;
    case "PROFICIENT":
      return 10;
    case "COMPETENT":
    case "NONE":
    default:
      return 0;
  }
}

export function getOverseasExperiencePoints(years: number): number {
  if (years >= 8) return 15;
  if (years >= 5) return 10;
  if (years >= 3) return 5;
  return 0;
}

export function getAustralianExperiencePoints(years: number): number {
  if (years >= 8) return 20;
  if (years >= 5) return 15;
  if (years >= 3) return 10;
  if (years >= 1) return 5;
  return 0;
}

export function getEducationPoints(education: EducationLevelKey): number {
  switch (education) {
    case "DOCTORATE":
      return 20;
    case "BACHELOR_OR_MASTER":
      return 15;
    case "DIPLOMA_OR_TRADE":
      return 10;
    case "BELOW":
    default:
      return 0;
  }
}

export function getPartnerPoints(
  maritalStatus: MaritalStatusKey,
  option: PartnerPointsKey
): number {
  if (maritalStatus === "SINGLE") return 10;
  switch (option) {
    case "SINGLE_OR_AU_PARTNER":
    case "PARTNER_SKILLS_AND_ENGLISH":
      return 10;
    case "PARTNER_ENGLISH_ONLY":
      return 5;
    case "PARTNER_NONE":
    default:
      return 0;
  }
}

/**
 * Pure skilled migration points calculator (simplified estimate).
 * Combined overseas + Australian skilled experience is capped at 20 points.
 * State nomination bonuses (+5 for 190, +15 for 491) are returned separately.
 */
export function calculateSkilledPoints(
  input: SkilledPointsInput
): SkilledPointsResult {
  const agePoints = getAgePoints(input.age);
  const englishPoints = getEnglishPoints(input.englishBand);
  const overseasExperiencePointsRaw = getOverseasExperiencePoints(
    input.overseasExperienceYears
  );
  const australianExperiencePointsRaw = getAustralianExperiencePoints(
    input.australianExperienceYears
  );
  const rawCombinedExp =
    overseasExperiencePointsRaw + australianExperiencePointsRaw;
  const combinedExperiencePoints = Math.min(20, rawCombinedExp);
  const experienceCapApplied = rawCombinedExp > 20;

  const educationPoints = getEducationPoints(input.education);
  const australianStudyPoints = input.australianStudyCompleted ? 5 : 0;
  const partnerPoints = getPartnerPoints(
    input.maritalStatus,
    input.partnerPointsOption
  );

  const baseScore =
    agePoints +
    englishPoints +
    combinedExperiencePoints +
    educationPoints +
    australianStudyPoints +
    partnerPoints;

  const with190Score = baseScore + 5;
  const with491Score = baseScore + 15;
  const meetsThreshold = baseScore >= 65;

  const improvementTips: string[] = [];
  const improvementTipsBn: string[] = [];

  if (englishPoints < 20) {
    improvementTips.push(
      "Improving English to Proficient (IELTS 7 / PTE 65 = +10) or Superior (IELTS 8 / PTE 79 = +20) is often the fastest way to boost points."
    );
    improvementTipsBn.push(
      "ইংরেজি স্কোর Proficient (+১০) বা Superior (+২০)-এ উন্নীত করা পয়েন্ট বাড়ানোর অন্যতম কার্যকর উপায়।"
    );
  }
  if (combinedExperiencePoints < 20) {
    improvementTips.push(
      "Gaining additional verifiable skilled employment (overseas or in Australia) can add points up to the 20-point combined experience cap."
    );
    improvementTipsBn.push(
      "অতিরিক্ত প্রামাণিক দক্ষ কর্মঅভিজ্ঞতা (সর্বোচ্চ ২০ পয়েন্ট ক্যাপ পর্যন্ত) আপনার স্কোর বাড়াতে পারে।"
    );
  }
  if (baseScore < 65 && with491Score >= 65) {
    improvementTips.push(
      "State Nomination (Subclass 190: +5) or Regional Nomination (Subclass 491: +15) may help reach the 65-point EOI threshold if your occupation is on a state list."
    );
    improvementTipsBn.push(
      "স্টেট নমিনেশন (১৯০: +৫) অথবা রিজিওনাল নমিনেশন (৪৯১: +১৫) ৬৫ পয়েন্টের ন্যূনতম সীমায় পৌঁছাতে সাহায্য করতে পারে।"
    );
  }
  if (input.maritalStatus === "MARRIED_OR_DE_FACTO" && partnerPoints < 10) {
    improvementTips.push(
      "Partner Competent English (+5) or partner English + positive Skills Assessment (+10) can strengthen your household points."
    );
    improvementTipsBn.push(
      "জীবনসঙ্গীর Competent English (+৫) বা স্কিলস অ্যাসেসমেন্টসহ ইংরেজি (+১০) পয়েন্ট বাড়াতে সহায়ক।"
    );
  }

  const interpretation = meetsThreshold
    ? "Your estimated base score meets the minimum 65-point threshold to lodge an EOI (invitation is competitive, not guaranteed)."
    : "Your estimated base score is currently below the 65-point EOI threshold. Review the improvement pathways below or consider state/regional nomination, study, or employer-sponsored options.";

  const interpretationBn = meetsThreshold
    ? "আপনার আনুমানিক বেস স্কোর EOI জমা দেওয়ার ন্যূনতম ৬৫ পয়েন্ট পূরণ করেছে (আমন্ত্রণ প্রতিযোগিতামূলক, নিশ্চিত নয়)।"
    : "আপনার আনুমানিক বেস স্কোর বর্তমানে ন্যূনতম ৬৫ পয়েন্টের নিচে। ইংরেজি স্কোর, অভিজ্ঞতা বা স্টেট/রিজিওনাল নমিনেশনের মাধ্যমে স্কোর বাড়ানোর সুযোগ দেখুন।";

  const breakdown: PointsBreakdownRow[] = [
    {
      key: "age",
      label: "Age",
      labelBn: "বয়স",
      detail: `${input.age} years`,
      points: agePoints,
    },
    {
      key: "english",
      label: "English Proficiency",
      labelBn: "ইংরেজি দক্ষতা",
      detail: input.englishBand,
      points: englishPoints,
    },
    {
      key: "experience",
      label: "Skilled Work Experience (Capped at 20)",
      labelBn: "দক্ষ কর্মঅভিজ্ঞতা (সর্বোচ্চ ২০)",
      detail: experienceCapApplied
        ? `Overseas (${overseasExperiencePointsRaw}) + AU (${australianExperiencePointsRaw}) capped at 20`
        : `Overseas: ${input.overseasExperienceYears}y (${overseasExperiencePointsRaw}), AU: ${input.australianExperienceYears}y (${australianExperiencePointsRaw})`,
      points: combinedExperiencePoints,
    },
    {
      key: "education",
      label: "Highest Qualification",
      labelBn: "সর্বোচ্চ শিক্ষাগত যোগ্যতা",
      detail: input.education.replaceAll("_", " "),
      points: educationPoints,
    },
    {
      key: "au_study",
      label: "Australian Study Requirement",
      labelBn: "অস্ট্রেলিয়ান স্টাডি রিকোয়ারমেন্ট",
      detail: input.australianStudyCompleted ? "Completed" : "Not completed",
      points: australianStudyPoints,
    },
    {
      key: "partner",
      label: "Partner / Single Points",
      labelBn: "পার্টনার / সিঙ্গেল পয়েন্ট",
      detail:
        input.maritalStatus === "SINGLE"
          ? "Single applicant"
          : input.partnerPointsOption.replaceAll("_", " "),
      points: partnerPoints,
    },
  ];

  return {
    agePoints,
    englishPoints,
    overseasExperiencePointsRaw,
    australianExperiencePointsRaw,
    combinedExperiencePoints,
    experienceCapApplied,
    educationPoints,
    australianStudyPoints,
    partnerPoints,
    baseScore,
    with190Score,
    with491Score,
    meetsThreshold,
    interpretation,
    interpretationBn,
    improvementTips,
    improvementTipsBn,
    breakdown,
  };
}

export function getRecommendedVisas(
  interest: VisaInterestKey,
  points: SkilledPointsResult,
  input: {
    age: number;
    australianStudyCompleted: boolean;
    maritalStatus: MaritalStatusKey;
    stateNominationInterest?: StateNominationInterestKey;
  }
): RecommendedVisa[] {
  const recs: RecommendedVisa[] = [];

  if (interest === "STUDENT_500") {
    recs.push({
      slug: "student-visa-500",
      subclass: "Subclass 500",
      title: "Student Visa",
      titleBn: "স্টুডেন্ট ভিসা (৫০০)",
      reason: "Primary pathway for full-time study at a CRICOS-registered Australian institution.",
      reasonBn: "অস্ট্রেলিয়ার CRICOS-নিবন্ধিত প্রতিষ্ঠানে পূর্ণকালীন উচ্চশিক্ষার মূল ভিসা।",
    });
    recs.push({
      slug: "temporary-graduate-485",
      subclass: "Subclass 485",
      title: "Temporary Graduate Visa",
      titleBn: "টেম্পোরারি গ্র্যাজুয়েট ভিসা (৪৮৫)",
      reason: "Potential post-study work pathway after completing an eligible Australian qualification.",
      reasonBn: "যোগ্য অস্ট্রেলিয়ান ডিগ্রি সম্পন্ন করার পর পোস্ট-স্টাডি ওয়ার্ক ভিসার সম্ভাবনা।",
    });
    return recs;
  }

  if (interest === "VISITOR_600") {
    recs.push({
      slug: "visitor-visa-600",
      subclass: "Subclass 600",
      title: "Visitor Visa",
      titleBn: "ভিজিটর ভিসা (৬০০)",
      reason: "Short-term tourism, family visit, or business visitor stay in Australia.",
      reasonBn: "ভ্রমণ, পারিবারিক সাক্ষাৎ বা ব্যবসায়িক সফরের জন্য উপযুক্ত।",
    });
    return recs;
  }

  if (interest === "WORK_482_186") {
    recs.push({
      slug: "skills-in-demand-482",
      subclass: "Subclass 482",
      title: "Skills in Demand Visa",
      titleBn: "স্কিলস ইন ডিমান্ড ভিসা (৪৮২)",
      reason: "Employer-sponsored work visa when you hold a job offer from an approved Australian sponsor.",
      reasonBn: "অনুমোদিত অস্ট্রেলিয়ান নিয়োগকর্তার জব অফার থাকলে প্রধান ওয়ার্ক ভিসা।",
    });
    recs.push({
      slug: "employer-nomination-186",
      subclass: "Subclass 186",
      title: "Employer Nomination Scheme",
      titleBn: "এমপ্লয়ার নমিনেশন স্কিম (১৮৬)",
      reason: "Employer-nominated permanent residence pathway (Direct Entry or TRT).",
      reasonBn: "নিয়োগকর্তার নমিনেশনে স্থায়ী বসবাসের (PR) পথ।",
    });
    return recs;
  }

  if (interest === "PARTNER") {
    recs.push({
      slug: "partner-visa-309-100",
      subclass: "Subclass 309 / 100",
      title: "Partner Visa (Offshore)",
      titleBn: "পার্টনার ভিসা (৩০৯/১০০)",
      reason: "Offshore two-stage pathway for spouses and de facto partners of Australian citizens/PRs.",
      reasonBn: "অস্ট্রেলিয়ান নাগরিক বা পিআর-এর জীবনসঙ্গীর জন্য দুই-ধাপের পার্টনার ভিসা।",
    });
    recs.push({
      slug: "visitor-visa-600",
      subclass: "Subclass 600",
      title: "Visitor Visa",
      titleBn: "ভিজিটর ভিসা (৬০০)",
      reason: "Short-term family visit option while preparing long-term partner documentation.",
      reasonBn: "দীর্ঘমেয়াদী ডকুমেন্ট প্রস্তুতির পাশাপাশি স্বল্পমেয়াদী ভ্রমণের বিকল্প।",
    });
    return recs;
  }

  // SKILLED_PR or NOT_SURE
  if (input.age < 45) {
    if (points.baseScore >= 65) {
      recs.push({
        slug: "skilled-independent-189",
        subclass: "Subclass 189",
        title: "Skilled Independent Visa",
        titleBn: "স্কিলড ইনডিপেন্ডেন্ট ভিসা (১৮৯)",
        reason: "Your estimated base score reaches 65+; competitive cut-offs depend on occupation.",
        reasonBn: "আপনার আনুমানিক বেস স্কোর ৬৫+; পেশা অনুযায়ী আমন্ত্রণ প্রতিযোগিতামূলক।",
      });
    }
    if (points.with190Score >= 65) {
      recs.push({
        slug: "skilled-nominated-190",
        subclass: "Subclass 190",
        title: "Skilled Nominated Visa",
        titleBn: "স্কিলড নমিনেটেড ভিসা (১৯০)",
        reason: `State nomination adds +5 points (estimated total: ${points.with190Score}).`,
        reasonBn: `স্টেট নমিনেশন +৫ পয়েন্ট যোগ করে (আনুমানিক মোট: ${points.with190Score})।`,
      });
    }
    if (points.with491Score >= 65) {
      recs.push({
        slug: "skilled-regional-491",
        subclass: "Subclass 491",
        title: "Skilled Work Regional Visa",
        titleBn: "স্কিলড ওয়ার্ক রিজিওনাল ভিসা (৪৯১)",
        reason: `Regional nomination adds +15 points (estimated total: ${points.with491Score}) with a PR transition pathway.`,
        reasonBn: `রিজিওনাল নমিনেশন +১৫ পয়েন্ট যোগ করে (আনুমানিক মোট: ${points.with491Score})।`,
      });
    }
  }

  if (input.australianStudyCompleted) {
    recs.push({
      slug: "temporary-graduate-485",
      subclass: "Subclass 485",
      title: "Temporary Graduate Visa",
      titleBn: "টেম্পোরারি গ্র্যাজুয়েট ভিসা (৪৮৫)",
      reason: "Recent Australian graduates may qualify for post-study work rights.",
      reasonBn: "অস্ট্রেলিয়া থেকে সদ্য স্নাতকদের জন্য পোস্ট-স্টাডি ওয়ার্ক ভিসা।",
    });
  }

  if (recs.length === 0) {
    recs.push({
      slug: "skills-in-demand-482",
      subclass: "Subclass 482",
      title: "Skills in Demand Visa",
      titleBn: "স্কিলস ইন ডিমান্ড ভিসা (৪৮২)",
      reason: "Employer-sponsored work pathway does not rely on SkillSelect points.",
      reasonBn: "নিয়োগকর্তা স্পন্সরড ওয়ার্ক ভিসায় পয়েন্ট টেস্টের প্রয়োজন হয় না।",
    });
    recs.push({
      slug: "student-visa-500",
      subclass: "Subclass 500",
      title: "Student Visa",
      titleBn: "স্টুডেন্ট ভিসা (৫০০)",
      reason: "Studying in Australia can strengthen future qualifications and Australian study points.",
      reasonBn: "অস্ট্রেলিয়ায় উচ্চশিক্ষা ভবিষ্যতে যোগ্যতা ও পয়েন্ট বাড়াতে সহায়ক হতে পারে।",
    });
  }

  return recs;
}

/**
 * Validates Bangladesh mobile numbers in common local or international format:
 * e.g., 01712345678, 01712-345678, +8801712345678, +880 1712-345678, 8801712345678
 */
export function isValidBangladeshMobile(raw: string): boolean {
  const cleaned = raw.replace(/[\s()-]/g, "");
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleaned);
}
