import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { FAQ_SEED_DATA, VISA_SEED_DATA } from "../src/data/visa-seed-data";
import { siteSettings } from "../src/config/site-settings";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding AusVisa Consultancy database...");

  // 1. Site Settings
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {
      agencyName: siteSettings.agencyName,
      tagline: siteSettings.tagline,
      phone: siteSettings.phone,
      whatsappNumber: siteSettings.whatsappNumber,
      email: siteSettings.email,
      address: siteSettings.address,
      officeHours: siteSettings.officeHours,
      disclaimerEn: siteSettings.disclaimerEn,
      disclaimerBn: siteSettings.disclaimerBn,
    },
    create: {
      id: "default",
      agencyName: siteSettings.agencyName,
      tagline: siteSettings.tagline,
      phone: siteSettings.phone,
      whatsappNumber: siteSettings.whatsappNumber,
      email: siteSettings.email,
      address: siteSettings.address,
      officeHours: siteSettings.officeHours,
      disclaimerEn: siteSettings.disclaimerEn,
      disclaimerBn: siteSettings.disclaimerBn,
    },
  });

  // 2. Demo Accounts (Super Admin, Consultant, Customer)
  const demoUsers = [
    {
      email: "admin@ausvisaconsultancy.example",
      password: "Admin@123456",
      fullName: "Tariqul Islam (Super Admin)",
      phone: "+880 1700-100001",
      role: Role.SUPER_ADMIN,
    },
    {
      email: "consultant@ausvisaconsultancy.example",
      password: "Consultant@123456",
      fullName: "Nadia Rahman (Senior Consultant)",
      phone: "+880 1700-100002",
      role: Role.CONSULTANT,
    },
    {
      email: "client@ausvisaconsultancy.example",
      password: "Client@123456",
      fullName: "Mahmudul Hasan (Demo Client)",
      phone: "+880 1700-100003",
      role: Role.CUSTOMER,
    },
  ];

  for (const account of demoUsers) {
    const passwordHash = await bcrypt.hash(account.password, 12);
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        fullName: account.fullName,
        phone: account.phone,
        role: account.role,
        passwordHash,
      },
      create: {
        email: account.email,
        fullName: account.fullName,
        phone: account.phone,
        role: account.role,
        passwordHash,
      },
    });

    if (account.role === Role.CUSTOMER) {
      await prisma.customerProfile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          nationality: "Bangladeshi",
          currentCountry: "Bangladesh",
          highestEducation: "BSc in Computer Science",
          englishTestType: "IELTS Academic",
          englishTestScore: "7.5",
          occupation: "Software Engineer",
          yearsOfExperience: 4,
          preferredLanguage: "en",
        },
      });
    }
  }

  // 3. 10 Visa Types + Document Checklists
  for (const visa of VISA_SEED_DATA) {
    const upsertedVisa = await prisma.visaType.upsert({
      where: { slug: visa.slug },
      update: {
        subclass: visa.subclass,
        title: visa.title,
        titleBn: visa.titleBn,
        category: visa.category,
        shortDescription: visa.shortDescription,
        shortDescriptionBn: visa.shortDescriptionBn,
        overview: visa.overview,
        eligibility: visa.eligibility,
        processSteps: visa.processSteps as unknown as object,
        governmentFee: visa.governmentFee,
        governmentFeeNote: visa.governmentFeeNote,
        serviceChargeAmount: visa.serviceChargeAmount,
        serviceChargeCurrency: visa.serviceChargeCurrency,
        serviceChargeLabel: visa.serviceChargeLabel,
        isServiceChargeDemo: visa.isServiceChargeDemo,
        processingTimeNote: visa.processingTimeNote,
        displayOrder: visa.displayOrder,
      },
      create: {
        slug: visa.slug,
        subclass: visa.subclass,
        title: visa.title,
        titleBn: visa.titleBn,
        category: visa.category,
        shortDescription: visa.shortDescription,
        shortDescriptionBn: visa.shortDescriptionBn,
        overview: visa.overview,
        eligibility: visa.eligibility,
        processSteps: visa.processSteps as unknown as object,
        governmentFee: visa.governmentFee,
        governmentFeeNote: visa.governmentFeeNote,
        serviceChargeAmount: visa.serviceChargeAmount,
        serviceChargeCurrency: visa.serviceChargeCurrency,
        serviceChargeLabel: visa.serviceChargeLabel,
        isServiceChargeDemo: visa.isServiceChargeDemo,
        processingTimeNote: visa.processingTimeNote,
        displayOrder: visa.displayOrder,
      },
    });

    // Replace document requirements idempotently
    await prisma.visaDocumentRequirement.deleteMany({
      where: { visaTypeId: upsertedVisa.id },
    });

    await prisma.visaDocumentRequirement.createMany({
      data: visa.documents.map((doc, idx) => ({
        visaTypeId: upsertedVisa.id,
        name: doc.name,
        description: doc.description,
        isMandatory: doc.isMandatory,
        sortOrder: idx + 1,
      })),
    });
  }

  // 4. FAQs
  const existingFaqCount = await prisma.faq.count();
  if (existingFaqCount === 0) {
    await prisma.faq.createMany({
      data: FAQ_SEED_DATA.map((faq) => ({
        question: faq.question,
        questionBn: faq.questionBn,
        answer: faq.answer,
        answerBn: faq.answerBn,
        category: faq.category,
        sortOrder: faq.sortOrder,
        isPublished: true,
      })),
    });
  }

  console.log("Seed complete: 10 visa types, 3 demo users, site settings, and FAQs.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
