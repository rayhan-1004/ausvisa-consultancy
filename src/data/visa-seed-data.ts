import type { VisaCategory } from "@prisma/client";

export interface VisaProcessStep {
  step: number;
  title: string;
  description: string;
}

export interface VisaDocumentItem {
  name: string;
  description: string;
  isMandatory: boolean;
}

export interface VisaSeedItem {
  slug: string;
  subclass: string;
  title: string;
  titleBn: string;
  category: VisaCategory;
  shortDescription: string;
  shortDescriptionBn: string;
  overview: string;
  eligibility: string[];
  processSteps: VisaProcessStep[];
  documents: VisaDocumentItem[];
  governmentFee: string | null;
  governmentFeeNote: string;
  serviceChargeAmount: number;
  serviceChargeCurrency: string;
  serviceChargeLabel: string;
  isServiceChargeDemo: boolean;
  processingTimeNote: string;
  displayOrder: number;
}

export const VISA_SEED_DATA: VisaSeedItem[] = [
  {
    slug: "student-visa-500",
    subclass: "Subclass 500",
    title: "Student Visa",
    titleBn: "স্টুডেন্ট ভিসা (সাবক্লাস ৫০০)",
    category: "STUDY",
    shortDescription:
      "Full-time study at a CRICOS-registered Australian university, college, or vocational institution with permitted work hours during study.",
    shortDescriptionBn:
      "অস্ট্রেলিয়ার CRICOS-নিবন্ধিত বিশ্ববিদ্যালয় বা কলেজে পূর্ণকালীন উচ্চশিক্ষা ও নির্ধারিত ঘণ্টা কাজের সুযোগ।",
    overview:
      "Designed for international students enrolled in a registered full-time course in Australia, including bachelor, master, doctoral, and eligible VET programs.",
    eligibility: [
      "Confirmation of Enrolment (CoE) from a CRICOS-registered Australian education provider",
      "Satisfy the Genuine Student (GS) requirement with clear academic and career progression",
      "Meet English language proficiency (IELTS, PTE Academic, or equivalent) for the course",
      "Demonstrate sufficient financial capacity for tuition, living costs, and travel",
      "Hold Overseas Student Health Cover (OSHC) for the full visa duration",
      "Meet Australian health and character requirements",
    ],
    processSteps: [
      {
        step: 1,
        title: "Course & Institution Selection",
        description:
          "Assess academic history, English score, and budget to shortlist CRICOS-registered courses.",
      },
      {
        step: 2,
        title: "Offer Letter & CoE",
        description:
          "Submit admission applications, meet offer conditions, arrange OSHC, and obtain CoE.",
      },
      {
        step: 3,
        title: "Genuine Student & Financial File",
        description:
          "Compile financial sponsor evidence, GS statement, academic transcripts, and identity records.",
      },
      {
        step: 4,
        title: "Lodgement & Biometrics",
        description:
          "Lodge the Subclass 500 application via ImmiAccount and complete medical examination and biometrics.",
      },
    ],
    documents: [
      {
        name: "Valid Passport & National ID",
        description: "Bio-data page and previous travel stamps if applicable.",
        isMandatory: true,
      },
      {
        name: "Confirmation of Enrolment (CoE)",
        description: "Issued by the Australian CRICOS-registered provider.",
        isMandatory: true,
      },
      {
        name: "Genuine Student (GS) Statement & Supporting Evidence",
        description: "Statement addressing study rationale, ties, and career plan.",
        isMandatory: true,
      },
      {
        name: "Academic Transcripts & Certificates",
        description: "Verified secondary and tertiary qualification records.",
        isMandatory: true,
      },
      {
        name: "English Proficiency Test Report",
        description: "IELTS Academic, PTE Academic, or accepted equivalent.",
        isMandatory: true,
      },
      {
        name: "Financial Capacity & Sponsor Documents",
        description: "Bank statements, education loan, and income tax evidence.",
        isMandatory: true,
      },
      {
        name: "Overseas Student Health Cover (OSHC) Policy",
        description: "Active policy certificate covering the entire course duration.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 650,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 650 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Varies by sector and official Home Affairs queues",
    displayOrder: 1,
  },
  {
    slug: "visitor-visa-600",
    subclass: "Subclass 600",
    title: "Visitor Visa",
    titleBn: "ভিজিটর ভিসা (সাবক্লাস ৬০০)",
    category: "VISIT",
    shortDescription:
      "Short-term travel to Australia for tourism, visiting family or friends, or attending business meetings and conferences.",
    shortDescriptionBn:
      "ভ্রমণ, পরিবার-পরিজন দর্শন অথবা ব্যবসায়িক সভা ও সম্মেলনে অংশগ্রহণের জন্য স্বল্পমেয়াদী অস্ট্রেলিয়া ভিসা।",
    overview:
      "Covers Tourist, Sponsored Family, and Business Visitor streams for temporary stays in Australia without engaging in paid work.",
    eligibility: [
      "Genuine intention to visit Australia temporarily and depart before visa expiry",
      "Strong personal, employment, business, or family ties to home country",
      "Sufficient funds to cover travel, accommodation, and daily expenses",
      "Invitation letter and sponsor documents if applying under family or business stream",
      "Meet health and character criteria",
    ],
    processSteps: [
      {
        step: 1,
        title: "Stream Assessment",
        description:
          "Identify whether Tourist, Sponsored Family, or Business Visitor stream fits your trip purpose.",
      },
      {
        step: 2,
        title: "Evidence & Ties Preparation",
        description:
          "Prepare employment/business proof, financial statements, itinerary, and invitation documents.",
      },
      {
        step: 3,
        title: "Application Lodgement",
        description:
          "Submit complete documentation online and track biometrics or health requests.",
      },
    ],
    documents: [
      {
        name: "Valid Passport",
        description: "Bio-data page and prior international visa/travel history.",
        isMandatory: true,
      },
      {
        name: "Employment or Business Ownership Proof",
        description: "Leave approval letter, payslips, trade license, or tax returns.",
        isMandatory: true,
      },
      {
        name: "Personal Bank Statements (6 Months)",
        description: "Demonstrating stable financial capacity for the proposed stay.",
        isMandatory: true,
      },
      {
        name: "Travel Itinerary & Accommodation Plan",
        description: "Draft day-by-day travel plan (avoid non-refundable bookings prior to grant).",
        isMandatory: true,
      },
      {
        name: "Invitation Letter & Host ID (if visiting family/business)",
        description: "Host passport/visa status and relationship or conference proof.",
        isMandatory: false,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 350,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 350 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Varies by stream and seasonal demand",
    displayOrder: 2,
  },
  {
    slug: "skilled-independent-189",
    subclass: "Subclass 189",
    title: "Skilled Independent Visa",
    titleBn: "স্কিলড ইনডিপেন্ডেন্ট ভিসা (সাবক্লাস ১৮৯)",
    category: "SKILLED",
    shortDescription:
      "Points-tested permanent residency pathway for invited skilled workers without requiring state nomination or employer sponsorship.",
    shortDescriptionBn:
      "কোনো স্টেট নমিনেশন বা নিয়োগকর্তার স্পন্সরশিপ ছাড়াই পয়েন্ট-ভিত্তিক স্থায়ী বসবাসের (PR) ভিসা।",
    overview:
      "Allows invited skilled professionals to live and work permanently anywhere in Australia based on occupation demand and SkillSelect points.",
    eligibility: [
      "Occupation listed on the relevant eligible skilled occupation list",
      "Positive Skills Assessment from the designated assessing authority",
      "Aged under 45 at the time of receiving an Invitation to Apply (ITA)",
      "Minimum required SkillSelect points score and Competent English (higher scores improve competitiveness)",
      "Receive a formal invitation through SkillSelect Expression of Interest (EOI)",
      "Meet health and character requirements",
    ],
    processSteps: [
      {
        step: 1,
        title: "Points & Occupation Audit",
        description:
          "Verify occupation code (ANZSCO), assessing authority criteria, and realistic points profile.",
      },
      {
        step: 2,
        title: "Skills Assessment & English",
        description:
          "Prepare qualification and employment evidence for the relevant assessing body and English test.",
      },
      {
        step: 3,
        title: "SkillSelect EOI Submission",
        description:
          "Lodge an accurate Expression of Interest and monitor invitation rounds.",
      },
      {
        step: 4,
        title: "Visa Application After ITA",
        description:
          "Submit the full Subclass 189 visa application within 60 days of invitation.",
      },
    ],
    documents: [
      {
        name: "Positive Skills Assessment Outcome",
        description: "Valid assessment from Engineers Australia, ACS, VETASSESS, AHPRA, etc.",
        isMandatory: true,
      },
      {
        name: "English Test Results",
        description: "IELTS, PTE Academic, TOEFL iBT, or OET within validity window.",
        isMandatory: true,
      },
      {
        name: "Employment Reference Letters & Pay Evidence",
        description: "Detailed duty statements, payslips, bank salary credits, and tax records.",
        isMandatory: true,
      },
      {
        name: "Academic Degrees & Transcripts",
        description: "All claimed higher education qualifications.",
        isMandatory: true,
      },
      {
        name: "Police Clearance Certificates & Medicals",
        description: "Character clearances for countries lived in 12+ months in the past 10 years.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 2400,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 2,400 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Subject to SkillSelect invitation rounds and processing queues",
    displayOrder: 3,
  },
  {
    slug: "skilled-nominated-190",
    subclass: "Subclass 190",
    title: "Skilled Nominated Visa",
    titleBn: "স্কিলড নমিনেটেড ভিসা (সাবক্লাস ১৯০)",
    category: "SKILLED",
    shortDescription:
      "Permanent residency pathway for skilled workers nominated by an Australian State or Territory government agency.",
    shortDescriptionBn:
      "অস্ট্রেলিয়ার কোনো স্টেট বা টেরিটরি সরকারের নমিনেশনের মাধ্যমে স্থায়ী বসবাসের (PR) ভিসা।",
    overview:
      "Provides 5 additional SkillSelect points upon state or territory nomination and grants permanent residence with a commitment to live and work in the nominating jurisdiction.",
    eligibility: [
      "Occupation eligible on both federal and target State/Territory nomination lists",
      "Valid positive Skills Assessment and required English proficiency",
      "Aged under 45 at invitation and meet minimum points including 5 state nomination points",
      "Meet specific State/Territory residency, work experience, or Registration of Interest (ROI) rules",
      "Meet health and character requirements",
    ],
    processSteps: [
      {
        step: 1,
        title: "State Eligibility Mapping",
        description:
          "Compare occupation criteria across NSW, VIC, QLD, SA, WA, TAS, ACT, and NT.",
      },
      {
        step: 2,
        title: "Skills Assessment & EOI/ROI",
        description:
          "Complete skills assessment and lodge SkillSelect EOI plus any state ROI.",
      },
      {
        step: 3,
        title: "State Nomination Application",
        description:
          "Respond to state pre-invitation with commitment and supporting evidence.",
      },
      {
        step: 4,
        title: "Permanent Visa Lodgement",
        description:
          "Lodge Subclass 190 within 60 days of official SkillSelect invitation.",
      },
    ],
    documents: [
      {
        name: "Positive Skills Assessment & English Report",
        description: "Meeting both federal and nominating state thresholds.",
        isMandatory: true,
      },
      {
        name: "State Nomination Approval / ROI Evidence",
        description: "Documentation supporting jurisdiction-specific eligibility.",
        isMandatory: true,
      },
      {
        name: "Verified Employment & Tax Records",
        description: "Contract, payslips, tax filings, and detailed reference letters.",
        isMandatory: true,
      },
      {
        name: "Identity, Civil & Character Documents",
        description: "Passport, birth/marriage certificates, and police clearances.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs & state fees)",
    serviceChargeAmount: 2600,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 2,600 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Depends on state nomination quota and Home Affairs processing",
    displayOrder: 4,
  },
  {
    slug: "skilled-regional-491",
    subclass: "Subclass 491",
    title: "Skilled Work Regional Visa",
    titleBn: "স্কিলড ওয়ার্ক রিজিওনাল ভিসা (সাবক্লাস ৪৯১)",
    category: "SKILLED",
    shortDescription:
      "5-year provisional skilled visa for regional Australia with 15 extra points and a pathway to permanent residency (Subclass 191).",
    shortDescriptionBn:
      "অস্ট্রেলিয়ার রিজিওনাল এলাকায় ৫ বছর বসবাস ও কাজের ভিসা, যা পরবর্তীতে স্থায়ী বসবাসের (১৯১) পথ উন্মুক্ত করে।",
    overview:
      "Enables skilled workers nominated by a regional state/territory agency or sponsored by an eligible relative in regional Australia to live, work, and study in designated regional areas.",
    eligibility: [
      "Nomination by an Australian State/Territory government OR sponsorship by an eligible family member in a designated regional area",
      "Occupation on the relevant eligible skilled occupation list",
      "Positive Skills Assessment and at least Competent English",
      "Aged under 45 at invitation and meet the points threshold (includes 15 regional points)",
      "Commitment to reside, work, and study in a designated regional area",
    ],
    processSteps: [
      {
        step: 1,
        title: "Regional Pathway Strategy",
        description:
          "Assess state regional streams or eligible regional family sponsorship options.",
      },
      {
        step: 2,
        title: "Skills Assessment & EOI",
        description:
          "Obtain skills assessment and lodge EOI / regional state ROI.",
      },
      {
        step: 3,
        title: "Nomination or Family Sponsorship",
        description:
          "Complete state nomination or verify eligible relative relationship and regional residency.",
      },
      {
        step: 4,
        title: "Subclass 491 Lodgement",
        description:
          "Submit visa application after invitation and plan for future Subclass 191 PR compliance.",
      },
    ],
    documents: [
      {
        name: "Positive Skills Assessment",
        description: "Valid assessment matching the nominated occupation.",
        isMandatory: true,
      },
      {
        name: "Regional State Nomination or Family Sponsor Proof",
        description: "State approval or relative's citizenship/PR and regional residence proof.",
        isMandatory: true,
      },
      {
        name: "English Proficiency & Education Records",
        description: "Test report and academic qualifications.",
        isMandatory: true,
      },
      {
        name: "Work Experience & Character Documentation",
        description: "Employment evidence and police clearance certificates.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 2500,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 2,500 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Varies by regional stream and official queues",
    displayOrder: 5,
  },
  {
    slug: "skills-in-demand-482",
    subclass: "Subclass 482",
    title: "Skills in Demand Visa",
    titleBn: "স্কিলস ইন ডিমান্ড ভিসা (সাবক্লাস ৪৮২)",
    category: "EMPLOYER_SPONSORED",
    shortDescription:
      "Employer-sponsored temporary work visa enabling Australian businesses to sponsor skilled overseas professionals for up to 4 years.",
    shortDescriptionBn:
      "অস্ট্রেলিয়ান নিয়োগকর্তার স্পন্সরশিপে দক্ষ পেশাজীবীদের জন্য সর্বোচ্চ ৪ বছরের ওয়ার্ক ভিসা।",
    overview:
      "Replaces the former TSS 482 framework with Specialist Skills, Core Skills, and Labour Agreement streams, offering structured pathways toward employer-sponsored permanent residence.",
    eligibility: [
      "Job offer and nomination from an approved Standard Business Sponsor in Australia",
      "Occupation and guaranteed salary meeting the applicable stream threshold (e.g. Core Skills or Specialist Skills)",
      "Relevant work experience and qualifications matching the nominated position",
      "Meet required English language level unless exempt",
      "Maintain adequate health insurance and meet health and character criteria",
    ],
    processSteps: [
      {
        step: 1,
        title: "Employer Sponsorship Review",
        description:
          "Confirm employer Standard Business Sponsorship status and Labour Market Testing (LMT) compliance.",
      },
      {
        step: 2,
        title: "Position Nomination",
        description:
          "Prepare occupation, salary market-rate evidence, and nomination submission.",
      },
      {
        step: 3,
        title: "Applicant Visa File",
        description:
          "Compile work history, qualifications, English test, health insurance, and character checks.",
      },
      {
        step: 4,
        title: "Lodgement & Decision",
        description:
          "Lodge Subclass 482 application and coordinate any Home Affairs requests.",
      },
    ],
    documents: [
      {
        name: "Employment Contract & Position Description",
        description: "Signed Australian employment agreement matching market salary requirements.",
        isMandatory: true,
      },
      {
        name: "CV, Reference Letters & Pay Evidence",
        description: "Proof of relevant skilled work experience.",
        isMandatory: true,
      },
      {
        name: "Qualifications & Licensing / Registration",
        description: "Degrees, trade certificates, or Australian registration where mandatory.",
        isMandatory: true,
      },
      {
        name: "English Test & Overseas Visitor Health Cover",
        description: "Valid English score and compliant health insurance policy.",
        isMandatory: true,
      },
      {
        name: "Passport & Police Clearances",
        description: "Identity documents and character clearances.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs & SAF levy schedule)",
    serviceChargeAmount: 2200,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 2,200 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Varies by stream (Specialist, Core Skills, Labour Agreement)",
    displayOrder: 6,
  },
  {
    slug: "employer-nomination-186",
    subclass: "Subclass 186",
    title: "Employer Nomination Scheme",
    titleBn: "এমপ্লয়ার নমিনেশন স্কিম (সাবক্লাস ১৮৬)",
    category: "EMPLOYER_SPONSORED",
    shortDescription:
      "Permanent residence visa for skilled workers nominated by an eligible Australian employer via Direct Entry or Temporary Residence Transition.",
    shortDescriptionBn:
      "অস্ট্রেলিয়ান নিয়োগকর্তার সরাসরি নমিনেশন বা টিআরটি স্ট্রিমের মাধ্যমে স্থায়ী বসবাসের (PR) ভিসা।",
    overview:
      "Provides permanent residency through the Direct Entry (DE), Temporary Residence Transition (TRT), or Labour Agreement stream for skilled workers filling ongoing roles in Australia.",
    eligibility: [
      "Nomination by an actively operating Australian employer for a genuine full-time role",
      "Typically aged under 45 at application (unless an official exemption applies)",
      "Competent English language proficiency",
      "Direct Entry: positive Skills Assessment and at least 3 years of relevant full-time experience (unless exempt)",
      "TRT: meet qualifying sponsored employment period with eligible visa history",
    ],
    processSteps: [
      {
        step: 1,
        title: "Stream & Compliance Audit",
        description:
          "Determine Direct Entry vs TRT eligibility for both employer and applicant.",
      },
      {
        step: 2,
        title: "Employer Nomination Preparation",
        description:
          "Assemble business financial viability, genuine position evidence, and SAF levy details.",
      },
      {
        step: 3,
        title: "Applicant Evidence & Skills Check",
        description:
          "Verify skills assessment (DE), work history, English score, and character records.",
      },
      {
        step: 4,
        title: "Lodgement & Case Tracking",
        description:
          "Submit nomination and Subclass 186 application and manage follow-up requests.",
      },
    ],
    documents: [
      {
        name: "Employer Nomination Approval / Reference",
        description: "Submitted by the sponsoring Australian business.",
        isMandatory: true,
      },
      {
        name: "Skills Assessment (Direct Entry Stream)",
        description: "Positive skills assessment if applying under Direct Entry.",
        isMandatory: false,
      },
      {
        name: "3+ Years Employment Evidence or TRT History",
        description: "Reference letters, tax summaries, and payslips.",
        isMandatory: true,
      },
      {
        name: "English Test, Identity & Police Clearances",
        description: "Passport, Competent English proof, medicals, and character clearances.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 2900,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 2,900 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Varies by Direct Entry and TRT processing queues",
    displayOrder: 7,
  },
  {
    slug: "partner-visa-309-100",
    subclass: "Subclass 309 / 100",
    title: "Partner Visa (Offshore)",
    titleBn: "পার্টনার ভিসা (সাবক্লাস ৩০৯/১০০)",
    category: "FAMILY",
    shortDescription:
      "Two-stage offshore partner migration pathway for spouses and de facto partners of Australian citizens, permanent residents, or eligible NZ citizens.",
    shortDescriptionBn:
      "অস্ট্রেলিয়ান নাগরিক বা স্থায়ী বাসিন্দাদের জীবনসঙ্গী ও ডি-ফ্যাক্টো পার্টনারদের জন্য দুই-ধাপের পার্টনার ভিসা।",
    overview:
      "Subclass 309 grants provisional entry and stay in Australia, leading to assessment for the permanent Subclass 100 Partner Visa after the qualifying period.",
    eligibility: [
      "Sponsor must be an Australian citizen, Australian permanent resident, or eligible New Zealand citizen",
      "Legally married or in a genuine de facto relationship (generally 12+ months unless exempt)",
      "Evidence of a genuine and continuing relationship across financial, household, social, and commitment pillars",
      "Sponsor must meet sponsorship eligibility and character checks",
      "Applicant must meet health and character requirements",
    ],
    processSteps: [
      {
        step: 1,
        title: "Relationship & Sponsor Assessment",
        description:
          "Review marriage/de facto timeline, sponsorship limitations, and four-pillar evidence.",
      },
      {
        step: 2,
        title: "Four-Pillar Evidence Compilation",
        description:
          "Organize financial, household, social recognition, and mutual commitment statements including Form 888.",
      },
      {
        step: 3,
        title: "Combined 309/100 Lodgement",
        description:
          "Lodge the combined offshore partner visa and sponsorship applications.",
      },
      {
        step: 4,
        title: "Stage 2 (Subclass 100) Follow-Up",
        description:
          "Submit updated relationship evidence when eligible for permanent stage assessment.",
      },
    ],
    documents: [
      {
        name: "Marriage Certificate or De Facto Evidence",
        description: "Official civil certificate or 12-month cohabitation records.",
        isMandatory: true,
      },
      {
        name: "Four-Pillar Relationship Evidence & Statements",
        description: "Joint finances, shared address/bills, photos, travel history, and personal statements.",
        isMandatory: true,
      },
      {
        name: "Form 888 Witness Declarations",
        description: "Supporting declarations from family or friends who know the couple.",
        isMandatory: true,
      },
      {
        name: "Sponsor Citizenship/PR Proof & Police Check",
        description: "Australian passport/visa grant and National Police Certificate.",
        isMandatory: true,
      },
      {
        name: "Applicant Passport, Birth Certificate & Character Checks",
        description: "Identity and police clearances for all required countries.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 2700,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 2,700 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Assessed in stages per Home Affairs Partner Visa queues",
    displayOrder: 8,
  },
  {
    slug: "temporary-graduate-485",
    subclass: "Subclass 485",
    title: "Temporary Graduate Visa",
    titleBn: "টেম্পোরারি গ্র্যাজুয়েট ভিসা (সাবক্লাস ৪৮৫)",
    category: "GRADUATE",
    shortDescription:
      "Post-study work visa allowing recent international graduates of Australian institutions to live, study, and work full-time in Australia.",
    shortDescriptionBn:
      "অস্ট্রেলিয়ান প্রতিষ্ঠান থেকে সদ্য স্নাতক সম্পন্নকারীদের জন্য পূর্ণকালীন কাজের পোস্ট-স্টাডি ওয়ার্ক ভিসা।",
    overview:
      "Helps eligible international graduates gain Australian work experience across Post-Higher Education Work and Post-Vocational Education Work streams.",
    eligibility: [
      "Recently completed an eligible CRICOS-registered qualification meeting the Australian Study Requirement",
      "Meet current age threshold for the applicable 485 stream",
      "Hold an eligible Student Visa (or held one within the past 6 months) and apply onshore within deadline",
      "Meet updated English language proficiency requirements for Subclass 485",
      "Hold adequate health insurance (OVHC) and apply for Australian Federal Police (AFP) check before lodgement",
    ],
    processSteps: [
      {
        step: 1,
        title: "Completion & Stream Check",
        description:
          "Verify completion letter date, CRICOS duration, age rule, and correct 485 stream.",
      },
      {
        step: 2,
        title: "Pre-Lodgement Requirements",
        description:
          "Secure valid English score, AFP check receipt, OVHC, and provisional skills assessment if required.",
      },
      {
        step: 3,
        title: "Onshore Lodgement",
        description:
          "Lodge before Student Visa expiry to maintain lawful status via Bridging Visa.",
      },
    ],
    documents: [
      {
        name: "Course Completion Letter & Final Transcript",
        description: "Confirming Australian Study Requirement completion dates.",
        isMandatory: true,
      },
      {
        name: "English Proficiency Test Report",
        description: "Meeting current Subclass 485 score and validity rules.",
        isMandatory: true,
      },
      {
        name: "Australian Federal Police (AFP) Check Receipt",
        description: "Applied for prior to lodging the 485 application.",
        isMandatory: true,
      },
      {
        name: "Overseas Visitor Health Cover (OVHC)",
        description: "Evidence of adequate health cover policy.",
        isMandatory: true,
      },
      {
        name: "Provisional Skills Assessment (Post-Vocational Stream)",
        description: "Required for vocational stream applicants.",
        isMandatory: false,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 950,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 950 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Varies by graduate stream",
    displayOrder: 9,
  },
  {
    slug: "parent-visa",
    subclass: "Subclass 143 / 103 / 870",
    title: "Parent Visa Pathways",
    titleBn: "প্যারেন্ট ভিসা (সাবক্লাস ১৪৩ / ১০৩ / ৮৭০)",
    category: "FAMILY",
    shortDescription:
      "Family reunion options enabling parents of settled Australian citizens or permanent residents to visit long-term or migrate permanently.",
    shortDescriptionBn:
      "অস্ট্রেলিয়ায় স্থায়ীভাবে বসবাসরত সন্তানদের বাবা-মায়ের জন্য দীর্ঘমেয়াদী বা স্থায়ী পরিবার পুনর্মিলন ভিসা।",
    overview:
      "Encompasses Contributory Parent (143), Non-Contributory Parent (103), and Sponsored Parent Temporary (870) pathways depending on family goals, Balance of Family test, and timelines.",
    eligibility: [
      "Sponsored by a settled Australian citizen, permanent resident, or eligible New Zealand citizen child",
      "Meet the Balance of Family test (for permanent Parent subclasses 143/103; not required for Temporary 870)",
      "Meet Assurance of Support (AoS) requirements where applicable",
      "Sponsor meets household income threshold (for Subclass 870)",
      "Meet health and character requirements",
    ],
    processSteps: [
      {
        step: 1,
        title: "Pathway Comparison",
        description:
          "Compare Subclass 870 (temporary up to 3–5 years), 143 (contributory), and 103 timelines and costs.",
      },
      {
        step: 2,
        title: "Family & Sponsor Verification",
        description:
          "Verify Balance of Family test or sponsor approval requirements before visa filing.",
      },
      {
        step: 3,
        title: "Documentation & Lodgement",
        description:
          "Prepare civil, relationship, health insurance, and sponsorship records for submission.",
      },
    ],
    documents: [
      {
        name: "Parent & Sponsor Passports and Birth Certificates",
        description: "Establishing parent-child relationship and identity.",
        isMandatory: true,
      },
      {
        name: "Balance of Family Evidence (for 143/103)",
        description: "Details and residency status of all children.",
        isMandatory: false,
      },
      {
        name: "Sponsor Citizenship/PR & Income Proof",
        description: "Settled status in Australia and financial capacity records.",
        isMandatory: true,
      },
      {
        name: "Police Clearances & Health Examinations",
        description: "Character and medical checks when requested.",
        isMandatory: true,
      },
    ],
    governmentFee: null,
    governmentFeeNote: "To be confirmed (official Home Affairs fee schedule)",
    serviceChargeAmount: 2100,
    serviceChargeCurrency: "AUD",
    serviceChargeLabel: "AUD 2,100 (DEMO)",
    isServiceChargeDemo: true,
    processingTimeNote: "Varies significantly between temporary (870) and permanent parent queues",
    displayOrder: 10,
  },
];

export interface FaqSeedItem {
  question: string;
  questionBn: string;
  answer: string;
  answerBn: string;
  category: string;
  sortOrder: number;
}

export const FAQ_SEED_DATA: FaqSeedItem[] = [
  {
    question: "Are you affiliated with the Australian Government or Department of Home Affairs?",
    questionBn: "আপনারা কি অস্ট্রেলিয়ান সরকার বা ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স-এর সাথে যুক্ত?",
    answer:
      "No. AusVisa Consultancy is an independent private visa advisory firm. We assist clients with eligibility assessments, document preparation, and application management, while all official visa decisions are made solely by the Australian Department of Home Affairs.",
    answerBn:
      "না। অস-ভিসা কনসালট্যান্সি একটি স্বাধীন বেসরকারি ভিসা পরামর্শ প্রতিষ্ঠান। আমরা যোগ্যতা যাচাই, কাগজপত্র প্রস্তুতি ও আবেদন প্রক্রিয়ায় সহায়তা করি, তবে চূড়ান্ত সিদ্ধান্ত একমাত্র অস্ট্রেলিয়ান ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স গ্রহণ করে।",
    category: "General",
    sortOrder: 1,
  },
  {
    question: "Can you guarantee that my Australian visa will be approved?",
    questionBn: "আপনারা কি আমার অস্ট্রেলিয়ান ভিসা অনুমোদনের গ্যারান্টি দিতে পারবেন?",
    answer:
      "No ethical agency can guarantee a visa outcome. Visa grants depend strictly on meeting Australian migration legislation and the assessment of the Department of Home Affairs. Our role is to minimize avoidable errors and present a clear, well-documented case.",
    answerBn:
      "কোনো নৈতিক প্রতিষ্ঠানই ভিসা অনুমোদনের গ্যারান্টি দিতে পারে না। ভিসা অনুমোদন সম্পূর্ণভাবে অস্ট্রেলিয়ান ইমিগ্রেশন আইন ও ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স-এর মূল্যায়নের ওপর নির্ভরশীল। আমাদের কাজ হলো নির্ভুল ও সুসংগঠিত ফাইল প্রস্তুত করা।",
    category: "General",
    sortOrder: 2,
  },
  {
    question: "How are government visa fees and consultancy charges separated?",
    questionBn: "সরকারি ভিসা ফি এবং কনসালট্যান্সি চার্জ কীভাবে নির্ধারিত হয়?",
    answer:
      "Official Australian Government visa application charges are published directly by the Department of Home Affairs and may change periodically; we confirm the exact official fee before lodgement. Our private advisory service fee is quoted transparently in writing before you engage us.",
    answerBn:
      "সরকারি ভিসা আবেদন ফি সরাসরি ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স নির্ধারণ করে এবং তা সময়ে সময়ে পরিবর্তিত হতে পারে; আবেদনের আগে আমরা তা নিশ্চিত করি। আমাদের নিজস্ব কনসালট্যান্সি ফি শুরুতেই লিখিতভাবে জানানো হয়।",
    category: "Fees",
    sortOrder: 3,
  },
  {
    question: "How do I know which Australian visa subclass fits my profile?",
    questionBn: "আমার প্রোফাইলের জন্য কোন অস্ট্রেলিয়ান ভিসা উপযুক্ত তা কীভাবে জানব?",
    answer:
      "Start with an initial eligibility assessment covering your age, education, English test scores, work experience, and family ties. Based on that review, we recommend realistic visa pathways and outline the required documents and timeline.",
    answerBn:
      "আপনার বয়স, শিক্ষাগত যোগ্যতা, ইংরেজি দক্ষতা, কর্মঅভিজ্ঞতা ও পারিবারিক অবস্থার ভিত্তিতে প্রাথমিক যোগ্যতা যাচাইয়ের মাধ্যমে আমরা আপনার জন্য বাস্তবসম্মত ভিসা পথ, প্রয়োজনীয় কাগজপত্র ও সময়সীমা নির্ধারণ করে দিই।",
    category: "Process",
    sortOrder: 4,
  },
];
