import { z } from "zod";
import { isValidBangladeshMobile } from "@/lib/points-calculator";

export interface ApplicationFormData {
  // Step 2: Personal info
  fullNameAsPassport: string;
  dateOfBirth: string;
  gender: "MALE" | "FEMALE" | "OTHER" | "";
  maritalStatus: "SINGLE" | "MARRIED" | "DE_FACTO" | "DIVORCED" | "WIDOWED" | "";
  nationality: string;
  nidNumber: string;

  // Step 3: Passport & contact
  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  mobile: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;

  // Step 4: Education
  highestEducation: string;
  institutionName: string;
  passingYear: string;
  resultCgpa: string;

  // Step 5: Work experience
  hasWorkExperience: boolean;
  occupation: string;
  employerName: string;
  experienceYears: string;
  workCountry: string;

  // Step 6: English & refusal history
  englishTestType: "IELTS" | "PTE" | "NONE";
  englishOverallScore: string;
  englishTestDate: string;
  hasVisaRefusal: boolean;
  visaRefusalDetails: string;

  // Step 7: Family & travel
  dependentsCount: string;
  previousTravelCountries: string;
  additionalNote: string;

  // Step 8: Declaration
  declarationAccepted: boolean;
}

export const EMPTY_APPLICATION_FORM: ApplicationFormData = {
  fullNameAsPassport: "",
  dateOfBirth: "",
  gender: "",
  maritalStatus: "",
  nationality: "Bangladeshi",
  nidNumber: "",

  passportNumber: "",
  passportIssueDate: "",
  passportExpiryDate: "",
  mobile: "",
  email: "",
  presentAddress: "",
  permanentAddress: "",

  highestEducation: "",
  institutionName: "",
  passingYear: "",
  resultCgpa: "",

  hasWorkExperience: false,
  occupation: "",
  employerName: "",
  experienceYears: "",
  workCountry: "",

  englishTestType: "NONE",
  englishOverallScore: "",
  englishTestDate: "",
  hasVisaRefusal: false,
  visaRefusalDetails: "",

  dependentsCount: "0",
  previousTravelCountries: "",
  additionalNote: "",

  declarationAccepted: false,
};

// Loose schema for partial draft saves
export const draftFormDataSchema = z.object({
  fullNameAsPassport: z.string().max(160).optional().default(""),
  dateOfBirth: z.string().max(30).optional().default(""),
  gender: z.enum(["MALE", "FEMALE", "OTHER", ""]).optional().default(""),
  maritalStatus: z
    .enum(["SINGLE", "MARRIED", "DE_FACTO", "DIVORCED", "WIDOWED", ""])
    .optional()
    .default(""),
  nationality: z.string().max(80).optional().default("Bangladeshi"),
  nidNumber: z.string().max(50).optional().default(""),

  passportNumber: z.string().max(40).optional().default(""),
  passportIssueDate: z.string().max(30).optional().default(""),
  passportExpiryDate: z.string().max(30).optional().default(""),
  mobile: z.string().max(30).optional().default(""),
  email: z.string().max(160).optional().default(""),
  presentAddress: z.string().max(400).optional().default(""),
  permanentAddress: z.string().max(400).optional().default(""),

  highestEducation: z.string().max(120).optional().default(""),
  institutionName: z.string().max(160).optional().default(""),
  passingYear: z.string().max(10).optional().default(""),
  resultCgpa: z.string().max(40).optional().default(""),

  hasWorkExperience: z.boolean().optional().default(false),
  occupation: z.string().max(120).optional().default(""),
  employerName: z.string().max(160).optional().default(""),
  experienceYears: z.string().max(10).optional().default(""),
  workCountry: z.string().max(80).optional().default(""),

  englishTestType: z.enum(["IELTS", "PTE", "NONE"]).optional().default("NONE"),
  englishOverallScore: z.string().max(20).optional().default(""),
  englishTestDate: z.string().max(30).optional().default(""),
  hasVisaRefusal: z.boolean().optional().default(false),
  visaRefusalDetails: z.string().max(1000).optional().default(""),

  dependentsCount: z.string().max(10).optional().default("0"),
  previousTravelCountries: z.string().max(400).optional().default(""),
  additionalNote: z.string().max(1500).optional().default(""),

  declarationAccepted: z.boolean().optional().default(false),
});

// Strict full-submission validation across all 8 steps
export const fullSubmissionSchema = z
  .object({
    fullNameAsPassport: z
      .string()
      .trim()
      .min(2, "Step 2: Full name as in passport is required."),
    dateOfBirth: z
      .string()
      .trim()
      .min(8, "Step 2: Date of birth is required."),
    gender: z.enum(["MALE", "FEMALE", "OTHER"], {
      error: "Step 2: Gender is required.",
    }),
    maritalStatus: z.enum(
      ["SINGLE", "MARRIED", "DE_FACTO", "DIVORCED", "WIDOWED"],
      { error: "Step 2: Marital status is required." }
    ),
    nationality: z.string().trim().min(2, "Step 2: Nationality is required."),
    nidNumber: z.string().trim().max(50).optional().default(""),

    passportNumber: z
      .string()
      .trim()
      .min(5, "Step 3: Passport number is required."),
    passportIssueDate: z
      .string()
      .trim()
      .min(8, "Step 3: Passport issue date is required."),
    passportExpiryDate: z
      .string()
      .trim()
      .min(8, "Step 3: Passport expiry date is required."),
    mobile: z
      .string()
      .trim()
      .refine(isValidBangladeshMobile, {
        message:
          "Step 3: Please enter a valid Bangladesh mobile number (e.g. 01712345678).",
      }),
    email: z
      .string()
      .trim()
      .email("Step 3: Valid email address is required."),
    presentAddress: z
      .string()
      .trim()
      .min(5, "Step 3: Present address is required."),
    permanentAddress: z
      .string()
      .trim()
      .min(5, "Step 3: Permanent address is required."),

    highestEducation: z
      .string()
      .trim()
      .min(2, "Step 4: Highest education level is required."),
    institutionName: z
      .string()
      .trim()
      .min(2, "Step 4: Institution name is required."),
    passingYear: z
      .string()
      .trim()
      .regex(/^(19|20)\d{2}$/, "Step 4: Enter a valid 4-digit passing year."),
    resultCgpa: z
      .string()
      .trim()
      .min(1, "Step 4: Result / CGPA is required."),

    hasWorkExperience: z.boolean(),
    occupation: z.string().trim().max(120).optional().default(""),
    employerName: z.string().trim().max(160).optional().default(""),
    experienceYears: z.string().trim().max(10).optional().default(""),
    workCountry: z.string().trim().max(80).optional().default(""),

    englishTestType: z.enum(["IELTS", "PTE", "NONE"]),
    englishOverallScore: z.string().trim().max(20).optional().default(""),
    englishTestDate: z.string().trim().max(30).optional().default(""),
    hasVisaRefusal: z.boolean(),
    visaRefusalDetails: z.string().trim().max(1000).optional().default(""),

    dependentsCount: z
      .string()
      .trim()
      .regex(/^\d+$/, "Step 7: Enter a valid number of dependents."),
    previousTravelCountries: z.string().trim().max(400).optional().default(""),
    additionalNote: z.string().trim().max(1500).optional().default(""),

    declarationAccepted: z.literal(true, {
      error: "Step 8: You must accept the truth & accuracy declaration.",
    }),
  })
  .superRefine((val, ctx) => {
    if (val.hasWorkExperience) {
      if (!val.occupation || val.occupation.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["occupation"],
          message: "Step 5: Occupation is required when you have work experience.",
        });
      }
      if (!val.employerName || val.employerName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["employerName"],
          message: "Step 5: Employer name is required.",
        });
      }
      if (!val.experienceYears) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["experienceYears"],
          message: "Step 5: Years of experience is required.",
        });
      }
      if (!val.workCountry) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["workCountry"],
          message: "Step 5: Work country is required.",
        });
      }
    }

    if (val.englishTestType !== "NONE") {
      if (!val.englishOverallScore) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["englishOverallScore"],
          message: "Step 6: Overall English score is required.",
        });
      }
      if (!val.englishTestDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["englishTestDate"],
          message: "Step 6: English test date is required.",
        });
      }
    }

    if (val.hasVisaRefusal && (!val.visaRefusalDetails || val.visaRefusalDetails.length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["visaRefusalDetails"],
        message: "Step 6: Please provide brief details of previous visa refusal(s).",
      });
    }
  });

export function formatApplicationStatus(status: string): {
  labelEn: string;
  labelBn: string;
  variant: "navy" | "gold" | "neutral" | "demo";
} {
  switch (status) {
    case "DRAFT":
      return { labelEn: "Draft", labelBn: "খসড়া (Draft)", variant: "neutral" };
    case "NEW":
      return { labelEn: "New / Submitted", labelBn: "জমা হয়েছে (New)", variant: "gold" };
    case "DOCUMENT_PENDING":
    case "DOCUMENTS_REQUIRED":
      return {
        labelEn: "Document Pending",
        labelBn: "ডকুমেন্ট বাকি",
        variant: "demo",
      };
    case "UNDER_REVIEW":
      return {
        labelEn: "Under Review",
        labelBn: "পর্যালোচনাধীন",
        variant: "gold",
      };
    case "SUBMITTED":
    case "LODGED":
      return { labelEn: "Submitted", labelBn: "দাখিলকৃত", variant: "navy" };
    case "BIOMETRICS_MEDICAL":
      return {
        labelEn: "Biometrics & Medical",
        labelBn: "বায়োমেট্রিক্স ও মেডিকেল",
        variant: "navy",
      };
    case "APPROVED":
      return { labelEn: "Approved", labelBn: "অনুমোদিত", variant: "navy" };
    case "REJECTED":
    case "REFUSED":
      return { labelEn: "Decision: Refused", labelBn: "প্রত্যাখ্যাত", variant: "demo" };
    default:
      return { labelEn: status, labelBn: status, variant: "neutral" };
  }
}
