export interface BlogSeedItem {
  slug: string;
  title: string;
  titleBn: string;
  excerpt: string;
  excerptBn: string;
  category: string;
  readTimeMins: number;
  publishedAt: string;
  content: string;
}

export interface TestimonialSeedItem {
  clientName: string;
  clientRole: string;
  visaLabel: string;
  quote: string;
  rating: number;
  sortOrder: number;
}

export interface SuccessStorySeedItem {
  slug: string;
  title: string;
  clientLabel: string;
  visaSlug: string;
  summary: string;
  outcomeNote: string;
  timeline: string;
}

export interface ExtendedFaqSeedItem {
  question: string;
  questionBn: string;
  answer: string;
  answerBn: string;
  category: string;
  sortOrder: number;
}

export const BLOG_SEED_DATA: BlogSeedItem[] = [
  {
    slug: "genuine-student-requirement-australian-student-visa-500",
    title: "How to Prepare a Strong Genuine Student (GS) Statement for Subclass 500",
    titleBn: "সাবক্লাস ৫০০ স্টুডেন্ট ভিসার জন্য শক্তিশালী জেনুইন স্টুডেন্ট (GS) স্টেটমেন্ট প্রস্তুতির গাইড",
    excerpt:
      "Understand what Australian case officers look for in the Genuine Student requirement and how to connect your prior study, course choice, and career outcomes.",
    excerptBn:
      "জেনুইন স্টুডেন্ট (GS) শর্তে অস্ট্রেলিয়ান কেস অফিসাররা কী যাচাই করেন এবং কীভাবে আপনার পড়াশোনা ও ক্যারিয়ার পরিকল্পনা যুক্তিসঙ্গতভাবে তুলে ধরবেন।",
    category: "Student Visa",
    readTimeMins: 6,
    publishedAt: "2026-10-12T09:00:00Z",
    content: `The Genuine Student (GS) requirement replaced the former Genuine Temporary Entrant (GTE) narrative with targeted questions inside the Subclass 500 Student Visa application. Rather than writing a generic essay, applicants must provide concise, evidence-backed answers that demonstrate why their chosen Australian qualification makes genuine academic and career sense.

### 1. Explain Your Current Circumstances Clearly
Case officers review your personal, family, community, and employment ties in your home country. If you have study gaps or career changes, address them directly with supporting documents such as employment letters, payslips, or business registrations rather than leaving unexplained timelines.

### 2. Show Logical Course Progression
A strong GS response explains why you selected a specific course and Australian institution instead of studying locally. Reference concrete curriculum units, practical labs, accreditation outcomes, and how the degree builds on your previous qualifications.

### 3. Outline Realistic Post-Study Career Outcomes
Describe the roles, industries, and expected remuneration range you are targeting after graduation. Avoid vague statements; link the degree to verifiable demand in your home market or internationally.

### 4. Back Every Claim With Documents
Statements without evidence carry limited weight. Ensure your academic transcripts, English test results, financial sponsor records, and employment references align with every date and figure mentioned in your GS responses.

*Disclaimer: This article is general educational guidance from a private consultancy and is not official Australian Government advice. Always verify current Subclass 500 requirements on the Department of Home Affairs website.*`,
  },
  {
    slug: "comparing-subclass-189-190-491-skilled-migration",
    title: "Subclass 189 vs 190 vs 491: Choosing the Right Australian Skilled Pathway",
    titleBn: "সাবক্লাস ১৮৯, ১৯০ নাকি ৪৯১: আপনার জন্য কোন অস্ট্রেলিয়ান স্কিলড ভিসা উপযুক্ত?",
    excerpt:
      "A structured comparison of Australia's three main points-tested skilled visas, state nomination commitments, and regional PR transition rules.",
    excerptBn:
      "অস্ট্রেলিয়ার তিনটি প্রধান পয়েন্ট-ভিত্তিক স্কিলড ভিসা, স্টেট নমিনেশন শর্ত এবং রিজিওনাল থেকে স্থায়ী বসবাসের (PR) তুলনামূলক আলোচনা।",
    category: "Skilled Migration",
    readTimeMins: 7,
    publishedAt: "2026-10-25T09:00:00Z",
    content: `Skilled professionals aiming to migrate to Australia typically compare three points-tested subclasses: Subclass 189 (Skilled Independent), Subclass 190 (Skilled Nominated), and Subclass 491 (Skilled Work Regional). Understanding the practical differences helps you focus your preparation where your occupation has realistic prospects.

### Subclass 189 — Skilled Independent (Permanent)
Subclass 189 requires no state nomination or employer sponsorship and grants immediate permanent residence anywhere in Australia. However, invitation rounds are competitive and depend heavily on federal priority occupations and high SkillSelect points.

### Subclass 190 — Skilled Nominated (Permanent)
Subclass 190 adds 5 points through nomination by an Australian State or Territory government. Each jurisdiction publishes its own occupation list, Registration of Interest (ROI) criteria, and residency or work experience preferences. Nominated applicants commit to living and working in the nominating state initially.

### Subclass 491 — Skilled Work Regional (5-Year Provisional)
Subclass 491 adds 15 points through regional state nomination or eligible regional family sponsorship. Visa holders live, work, and study in designated regional areas (which include major growth cities like Adelaide, Perth, Gold Coast, and Canberra) and may transition to permanent residence via Subclass 191 once residency and compliance criteria are met.

### Practical First Step
Before lodging an Expression of Interest (EOI), confirm your ANZSCO occupation code, skills assessing authority rules, and English test score so every claimed point is fully verifiable on the date of invitation.`,
  },
  {
    slug: "visitor-visa-600-financial-and-ties-checklist",
    title: "Visitor Visa (Subclass 600): Avoiding Common Documentation Gaps",
    titleBn: "ভিজিটর ভিসা (সাবক্লাস ৬০০): সাধারণ ডকুমেন্ট ভুল এড়ানোর উপায়",
    excerpt:
      "Learn how to present clear home-country ties, realistic travel plans, and transparent financial records for Tourist, Family, and Business Visitor streams.",
    excerptBn:
      "ট্যুরিস্ট, ফ্যামিলি ও বিজনেস ভিজিটর স্ট্রিমে নিজ দেশের সাথে দৃঢ় সম্পর্ক, ভ্রমণ পরিকল্পনা ও ব্যাংক স্টেটমেন্ট সঠিকভাবে উপস্থাপনের নির্দেশিকা।",
    category: "Visitor Visa",
    readTimeMins: 5,
    publishedAt: "2026-11-04T09:00:00Z",
    content: `Most Visitor Visa (Subclass 600) refusals stem from unverified financial deposits, unclear travel itineraries, or insufficient evidence of strong incentives to return home after a short visit.

### 1. Explain Financial Activity Transparently
Large, sudden cash deposits right before applying often raise questions. Provide 6 months of consistent personal bank statements supported by salary slips, tax returns, or business revenue records that clearly explain the source of funds.

### 2. Document Incentives to Return Home
Strong home-country ties can include ongoing full-time employment with approved leave dates, active business ownership, dependent family members, property ownership, or ongoing academic enrolment.

### 3. Keep Travel Plans Practical
Prepare a realistic day-by-day itinerary that matches your leave duration and budget. Never purchase non-refundable flights before a visa decision is made.

### 4. Align Host & Applicant Information
If visiting family or attending a business event, ensure invitation letters, host citizenship/PR proof, and accommodation details are consistent across every form.`,
  },
  {
    slug: "ielts-vs-pte-academic-for-australian-visas",
    title: "IELTS Academic vs PTE Academic: Planning Your English Score for Australia",
    titleBn: "অস্ট্রেলিয়ান ভিসার জন্য IELTS নাকি PTE Academic: সঠিক পরীক্ষা নির্বাচন ও প্রস্তুতি",
    excerpt:
      "Compare scoring bands, test formats, and validity windows for Australian Student, Graduate, and Skilled migration pathways.",
    excerptBn:
      "স্টুডেন্ট, গ্র্যাজুয়েট ও স্কিলড ভিসার জন্য IELTS এবং PTE Academic-এর স্কোরিং, ফরম্যাট ও মেয়াদকালের তুলনা।",
    category: "IELTS/PTE Tips",
    readTimeMins: 5,
    publishedAt: "2026-11-18T09:00:00Z",
    content: `English language proficiency plays a decisive role in both university admissions and SkillSelect points for Australian migration. Both IELTS and PTE Academic are widely accepted, but choosing the format that fits your strengths can save months of retakes.

### Key Differences in Test Format
- **IELTS**: Offers a human-conducted speaking interview and structured academic writing tasks, familiar to candidates who prefer face-to-face speaking.
- **PTE Academic**: Fully computer-delivered with integrated tasks (such as Read Aloud and Repeat Sentence) and fast result turnaround, often preferred by comfortable typists.

### Why Higher Scores Matter in Skilled Migration
Meeting Competent English satisfies baseline eligibility, while Proficient and Superior English add substantial SkillSelect points that can significantly improve competitiveness in invitation rounds.

### Check Validity Before Lodgement
Different visa subclasses apply specific validity rules to English test reports (for example, Subclass 485 has stricter recent-test windows than general skilled visas). Always verify current Department of Home Affairs test acceptance rules before booking your exam.`,
  },
  {
    slug: "skills-in-demand-482-employer-sponsorship-overview",
    title: "Skills in Demand (Subclass 482): What Applicants and Employers Should Know",
    titleBn: "স্কিলস ইন ডিমান্ড (সাবক্লাস ৪৮২): নিয়োগকর্তা স্পন্সরড ওয়ার্ক ভিসার মূল বিষয়সমূহ",
    excerpt:
      "An overview of the three stages of employer sponsorship — business approval, position nomination, and visa application — plus common compliance checks.",
    excerptBn:
      "অস্ট্রেলিয়ান নিয়োগকর্তার স্পন্সরশিপ অনুমোদন, পদ নমিনেশন এবং কর্মীর ভিসা আবেদনের তিনটি ধাপ ও প্রয়োজনীয় শর্তাবলি।",
    category: "Employer Sponsored",
    readTimeMins: 6,
    publishedAt: "2026-12-01T09:00:00Z",
    content: `The Skills in Demand (Subclass 482) visa allows approved Australian businesses to sponsor overseas skilled workers when genuinely qualified local workers cannot be sourced.

### The Three-Stage Process
1. **Standard Business Sponsorship (SBS)**: The Australian employer demonstrates lawful operation and compliance capacity.
2. **Position Nomination**: The employer nominates an eligible role, demonstrates market salary compliance, and satisfies Labour Market Testing (LMT) where required.
3. **Visa Application**: The applicant provides evidence of relevant work experience, qualifications, English proficiency, health insurance, and character clearances.

### Planning Ahead for Permanent Residence
Many Subclass 482 holders later explore Employer Nomination Scheme (Subclass 186) pathways once they satisfy qualifying employment and eligibility rules. Structuring your initial employment contract, payslips, and tax documentation cleanly from day one makes future transitions much smoother.`,
  },
  {
    slug: "partner-visa-309-100-four-pillars-evidence-guide",
    title: "Partner Visa (309/100): Organizing Your Four Pillars of Relationship Evidence",
    titleBn: "পার্টনার ভিসা (৩০৯/১০০): সম্পর্কের চারটি মূল প্রমাণ কীভাবে সাজাবেন",
    excerpt:
      "How couples can systematically document financial, household, social, and mutual commitment evidence for offshore Australian Partner Visa applications.",
    excerptBn:
      "আর্থিক, পারিবারিক, সামাজিক এবং পারস্পরিক অঙ্গীকারের চারটি স্তম্ভে পার্টনার ভিসার প্রমাণপত্র সুসংগঠিত করার গাইড।",
    category: "Family Visa",
    readTimeMins: 6,
    publishedAt: "2026-12-12T09:00:00Z",
    content: `When assessing an offshore Partner Visa (Subclass 309/100), case officers look for consistent, chronological evidence across four regulatory pillars rather than just a marriage certificate or a collection of wedding photos.

### 1. Financial Aspects
Shared bank accounts, joint leases or property ownership, regular financial transfers supporting household expenses, or shared insurance policies.

### 2. Nature of the Household
Shared residential address records, utility bills, joint mail, and clear statements describing how daily household responsibilities are shared.

### 3. Social Aspects
Form 888 statutory declarations from friends and family, joint invitations, shared travel itineraries, and photographs across different periods and family gatherings.

### 4. Nature of Commitment
Consistent relationship statements from both partners detailing how you met, how the relationship developed, ongoing communication records during periods apart, and shared future plans in Australia.

*Note: Organizing documents chronologically with clear filenames and concise cover summaries significantly improves readability during assessment.*`,
  },
];

export const TESTIMONIAL_SEED_DATA: TestimonialSeedItem[] = [
  {
    clientName: "Rafiqul Islam (DEMO)",
    clientRole: "Master of IT Applicant — Dhaka",
    visaLabel: "Student Visa (Subclass 500)",
    quote:
      "DEMO TESTIMONIAL: The document checklist and Genuine Student review helped me fix two gaps in my financial sponsor file before lodging. Every consultancy fee was explained in writing upfront.",
    rating: 5,
    sortOrder: 1,
  },
  {
    clientName: "Farzana Akter (DEMO)",
    clientRole: "Civil Engineer — Chattogram",
    visaLabel: "Skilled Nominated (Subclass 190)",
    quote:
      "DEMO TESTIMONIAL: Instead of making unrealistic promises, the consultant mapped out my Engineers Australia skills assessment and realistic state options step by step.",
    rating: 5,
    sortOrder: 2,
  },
  {
    clientName: "Tanvir Ahmed (DEMO)",
    clientRole: "Software Developer — Sylhet",
    visaLabel: "Skilled Work Regional (Subclass 491)",
    quote:
      "DEMO TESTIMONIAL: Having Bangla and English explanations for every employment reference requirement saved weeks of back-and-forth with my previous employers.",
    rating: 5,
    sortOrder: 3,
  },
  {
    clientName: "Sadia Chowdhury (DEMO)",
    clientRole: "Family Visitor — Dhaka",
    visaLabel: "Visitor Visa (Subclass 600)",
    quote:
      "DEMO TESTIMONIAL: My parents' visitor application was organized cleanly with clear leave letters, bank history explanations, and realistic itinerary notes.",
    rating: 5,
    sortOrder: 4,
  },
  {
    clientName: "Kamrul Hasan (DEMO)",
    clientRole: "Chef & Hospitality Specialist — Dhaka",
    visaLabel: "Skills in Demand (Subclass 482)",
    quote:
      "DEMO TESTIMONIAL: They coordinated clearly on my qualifications, employment evidence, and health cover requirements while keeping official government charges completely transparent.",
    rating: 5,
    sortOrder: 5,
  },
  {
    clientName: "Nusrat Jahan (DEMO)",
    clientRole: "Spouse Applicant — Khulna",
    visaLabel: "Partner Visa (Subclass 309/100)",
    quote:
      "DEMO TESTIMONIAL: Organizing four-pillar relationship evidence felt overwhelming until the team broke it into a structured timeline with Form 888 guidance.",
    rating: 5,
    sortOrder: 6,
  },
];

export const SUCCESS_STORY_SEED_DATA: SuccessStorySeedItem[] = [
  {
    slug: "demo-student-500-masters-melbourne",
    title: "Structured Genuine Student File for Master of Data Science (DEMO)",
    clientLabel: "DEMO CASE — Engineering Graduate, Dhaka",
    visaSlug: "student-visa-500",
    summary:
      "DEMO CASE STUDY: Applicant had a 14-month gap between graduation and postgraduate admission. We documented their full-time junior analyst role with tax filings, payslips, and a focused GS statement linking coursework to career progression.",
    outcomeNote:
      "Illustrative demo case showing structured documentation workflow. Past or demo cases do not guarantee future visa outcomes.",
    timeline: "Preparation: 5 weeks (DEMO)",
  },
  {
    slug: "demo-skilled-190-state-nomination-audit",
    title: "Employment Evidence Audit for Skilled Nominated Pathway (DEMO)",
    clientLabel: "DEMO CASE — Mechanical Engineer, Chattogram",
    visaSlug: "skilled-nominated-190",
    summary:
      "DEMO CASE STUDY: Reconciled 6 years of employment across three employers into verifiable reference letters, bank salary statements, and tax summaries prior to skills assessment and state ROI submission.",
    outcomeNote:
      "Illustrative demo case. All skilled invitations and grants remain solely at the discretion of Australian authorities.",
    timeline: "Assessment & ROI Prep: 10 weeks (DEMO)",
  },
  {
    slug: "demo-partner-309-four-pillar-compilation",
    title: "Four-Pillar Evidence Compilation for Offshore Partner File (DEMO)",
    clientLabel: "DEMO CASE — Married Couple, Dhaka & Sydney",
    visaSlug: "partner-visa-309-100",
    summary:
      "DEMO CASE STUDY: Assembled chronological financial transfers, shared travel records, Form 888 declarations, and aligned relationship statements for a clean combined 309/100 submission.",
    outcomeNote:
      "Illustrative demo case demonstrating evidence organization standards.",
    timeline: "File Compilation: 6 weeks (DEMO)",
  },
  {
    slug: "demo-graduate-485-onshore-transition",
    title: "Timely Post-Study Transition to Temporary Graduate Visa (DEMO)",
    clientLabel: "DEMO CASE — Accounting Graduate, Brisbane",
    visaSlug: "temporary-graduate-485",
    summary:
      "DEMO CASE STUDY: Verified completion letter dates, scheduled English re-testing, arranged AFP clearance and OVHC ahead of student visa expiry to ensure uninterrupted lawful status.",
    outcomeNote:
      "Illustrative demo case for educational preview only.",
    timeline: "Pre-lodgement Prep: 3 weeks (DEMO)",
  },
];

export const EXTENDED_FAQ_SEED_DATA: ExtendedFaqSeedItem[] = [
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
  {
    question: "Why are service charges marked DEMO on the website?",
    questionBn: "ওয়েবসাইটে সার্ভিস চার্জের পাশে DEMO লেখা কেন?",
    answer:
      "Displayed consultancy charges are illustrative demo figures that can vary by case complexity, accompanying family members, or additional skills assessment stages. A written, itemized fee agreement is always provided before any engagement begins.",
    answerBn:
      "ওয়েবসাইটে দেখানো কনসালট্যান্সি চার্জগুলো নমুনা (DEMO) হিসেবে দেওয়া হয়েছে। মামলার জটিলতা ও পরিবারের সদস্যসংখ্যার ওপর ভিত্তি করে কাজ শুরুর আগে লিখিত ফি জানানো হয়।",
    category: "Fees",
    sortOrder: 5,
  },
  {
    question: "What is the Genuine Student (GS) requirement for Subclass 500?",
    questionBn: "স্টুডেন্ট ভিসা (সাবক্লাস ৫০০)-এর জন্য জেনুইন স্টুডেন্ট (GS) শর্তটি কী?",
    answer:
      "The Genuine Student requirement assesses whether an applicant genuinely intends to study in Australia. Applicants answer targeted questions about their background, course rationale, ties to home, and expected career value, backed by documentary evidence.",
    answerBn:
      "জেনুইন স্টুডেন্ট শর্তে যাচাই করা হয় আবেদনকারীর অস্ট্রেলিয়ায় পড়াশোনার প্রকৃত উদ্দেশ্য আছে কিনা। এতে পূর্বের শিক্ষা, কোর্স নির্বাচনের যুক্তি, নিজ দেশের সাথে সম্পর্ক এবং ভবিষ্যৎ ক্যারিয়ার পরিকল্পনা প্রমাণসহ তুলে ধরতে হয়।",
    category: "Student Visa",
    sortOrder: 6,
  },
  {
    question: "Do I need a Confirmation of Enrolment (CoE) before applying for a Student Visa?",
    questionBn: "স্টুডেন্ট ভিসা আবেদনের আগে কি CoE (Confirmation of Enrolment) থাকা বাধ্যতামূলক?",
    answer:
      "Yes. In almost all cases, you must hold a valid CoE from a CRICOS-registered Australian education provider and Overseas Student Health Cover (OSHC) before lodging your Subclass 500 visa application.",
    answerBn:
      "হ্যাঁ। প্রায় সব ক্ষেত্রেই সাবক্লাস ৫০০ ভিসা আবেদনের আগে CRICOS-নিবন্ধিত প্রতিষ্ঠানের CoE এবং OSHC হেলথ কভার থাকা আবশ্যক।",
    category: "Student Visa",
    sortOrder: 7,
  },
  {
    question: "What is a Skills Assessment for Skilled Migration (189/190/491)?",
    questionBn: "স্কিলড মাইগ্রেশনের (১৮৯/১৯০/৪৯১) জন্য স্কিলস অ্যাসেসমেন্ট কী?",
    answer:
      "A Skills Assessment is an official evaluation by an Australian assessing authority (such as Engineers Australia, ACS, or VETASSESS) confirming that your qualifications and work experience meet Australian standards for your nominated ANZSCO occupation.",
    answerBn:
      "স্কিলস অ্যাসেসমেন্ট হলো অস্ট্রেলিয়ান নির্ধারিত কর্তৃপক্ষের (যেমন Engineers Australia, ACS, VETASSESS) মাধ্যমে আপনার শিক্ষাগত যোগ্যতা ও কর্মঅভিজ্ঞতা অস্ট্রেলিয়ান মানদণ্ডে যাচাই করার প্রক্রিয়া।",
    category: "Skilled Migration",
    sortOrder: 8,
  },
  {
    question: "Does reaching 65 SkillSelect points guarantee an invitation?",
    questionBn: "স্কিলসিলেক্টে ৬৫ পয়েন্ট হলেই কি আমন্ত্রণ (Invitation) নিশ্চিত?",
    answer:
      "No. 65 points is the minimum legislative threshold to submit an Expression of Interest (EOI), not a guarantee of invitation. Actual competitive cut-offs depend on your occupation, federal/state quotas, and invitation round demand.",
    answerBn:
      "না। ৬৫ পয়েন্ট হলো EOI জমা দেওয়ার ন্যূনতম যোগ্যতা, আমন্ত্রণের গ্যারান্টি নয়। প্রকৃত কাট-অফ পেশা, স্টেট কোটা এবং চাহিদার ওপর নির্ভর করে।",
    category: "Skilled Migration",
    sortOrder: 9,
  },
  {
    question: "Should I buy flight tickets before my Visitor Visa (Subclass 600) is granted?",
    questionBn: "ভিজিটর ভিসা (সাবক্লাস ৬০০) পাওয়ার আগেই কি বিমানের টিকিট কাটা উচিত?",
    answer:
      "No. We strongly advise against purchasing non-refundable flights or hotel bookings before receiving a written visa grant from the Department of Home Affairs.",
    answerBn:
      "না। ভিসা অনুমোদনের লিখিত সিদ্ধান্ত পাওয়ার আগে নন-রিফান্ডেবল বিমানের টিকিট বা হোটেল বুকিং না করার পরামর্শ দেওয়া হয়।",
    category: "Visitor & Family",
    sortOrder: 10,
  },
  {
    question: "Can my spouse and children be included in my Australian visa application?",
    questionBn: "আমার অস্ট্রেলিয়ান ভিসা আবেদনে কি স্বামী/স্ত্রী এবং সন্তানদের অন্তর্ভুক্ত করা যাবে?",
    answer:
      "Many Australian visas — including Student (500), Skilled (189/190/491), Skills in Demand (482), and Graduate (485) — allow eligible partners and dependent children to be included, subject to relationship, financial, health, and character evidence.",
    answerBn:
      "স্টুডেন্ট (৫০০), স্কিলড (১৮৯/১৯০/৪৯১), স্কিলস ইন ডিমান্ড (৪৮২) ও গ্র্যাজুয়েট (৪৮৫)-সহ অনেক ভিসায় প্রয়োজনীয় প্রমাণ সাপেক্ষে জীবনসঙ্গী ও নির্ভরশীল সন্তানদের অন্তর্ভুক্ত করা যায়।",
    category: "Visitor & Family",
    sortOrder: 11,
  },
  {
    question: "How long does Australian visa processing take?",
    questionBn: "অস্ট্রেলিয়ান ভিসা প্রসেসিং হতে কত সময় লাগে?",
    answer:
      "Processing times are set and updated regularly by the Department of Home Affairs and vary by subclass, stream, and individual background checks. We provide realistic preparation timelines and refer to official processing guides rather than promising fixed grant dates.",
    answerBn:
      "ভিসা প্রসেসিং সময়সীমা ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স নির্ধারণ করে এবং তা সাবক্লাস ও আবেদনকারীর যাচাইয়ের ওপর নির্ভর করে পরিবর্তিত হয়। আমরা নির্দিষ্ট অনুমোদনের তারিখ প্রতিশ্রুতি দিই না, বরং ফাইল প্রস্তুতির বাস্তব সময়সীমা জানিয়ে দিই।",
    category: "Process",
    sortOrder: 12,
  },
];
