import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { VISA_SEED_DATA } from "../src/data/visa-seed-data";
import {
  BLOG_SEED_DATA,
  EXTENDED_FAQ_SEED_DATA,
  SUCCESS_STORY_SEED_DATA,
  TESTIMONIAL_SEED_DATA,
} from "../src/data/content-seed-data";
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
      bkashNumber: "01700-000001 (DEMO Merchant)",
      nagadNumber: "01700-000002 (DEMO Merchant)",
      bankDetails:
        "DEMO Bank PLC | A/C Name: AusVisa Consultancy | A/C No: 0000-0000-0000 | Branch: Gulshan, Dhaka",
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
      bkashNumber: "01700-000001 (DEMO Merchant)",
      nagadNumber: "01700-000002 (DEMO Merchant)",
      bankDetails:
        "DEMO Bank PLC | A/C Name: AusVisa Consultancy | A/C No: 0000-0000-0000 | Branch: Gulshan, Dhaka",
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

  let consultantUserId: string | null = null;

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

    if (account.role === Role.CONSULTANT) {
      consultantUserId = user.id;
    }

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
  const visaSlugToId = new Map<string, string>();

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

    visaSlugToId.set(visa.slug, upsertedVisa.id);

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

  // 4. FAQs (idempotent by question text — ensures >= 12 FAQs without duplicates)
  for (const faq of EXTENDED_FAQ_SEED_DATA) {
    const existing = await prisma.faq.findFirst({
      where: { question: faq.question },
    });

    if (existing) {
      await prisma.faq.update({
        where: { id: existing.id },
        data: {
          questionBn: faq.questionBn,
          answer: faq.answer,
          answerBn: faq.answerBn,
          category: faq.category,
          sortOrder: faq.sortOrder,
          isPublished: true,
        },
      });
    } else {
      await prisma.faq.create({
        data: {
          question: faq.question,
          questionBn: faq.questionBn,
          answer: faq.answer,
          answerBn: faq.answerBn,
          category: faq.category,
          sortOrder: faq.sortOrder,
          isPublished: true,
        },
      });
    }
  }

  // 5. 6 Blog Posts (idempotent by slug)
  for (const post of BLOG_SEED_DATA) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        titleBn: post.titleBn,
        excerpt: post.excerpt,
        excerptBn: post.excerptBn,
        content: post.content,
        category: post.category,
        readTimeMins: post.readTimeMins,
        authorId: consultantUserId,
        isPublished: true,
        publishedAt: new Date(post.publishedAt),
      },
      create: {
        slug: post.slug,
        title: post.title,
        titleBn: post.titleBn,
        excerpt: post.excerpt,
        excerptBn: post.excerptBn,
        content: post.content,
        category: post.category,
        readTimeMins: post.readTimeMins,
        authorId: consultantUserId,
        isPublished: true,
        publishedAt: new Date(post.publishedAt),
      },
    });
  }

  // 6. 6 Demo Testimonials (idempotent by clientName)
  for (const item of TESTIMONIAL_SEED_DATA) {
    const existing = await prisma.testimonial.findFirst({
      where: { clientName: item.clientName },
    });

    if (existing) {
      await prisma.testimonial.update({
        where: { id: existing.id },
        data: {
          clientRole: item.clientRole,
          visaLabel: item.visaLabel,
          quote: item.quote,
          rating: item.rating,
          sortOrder: item.sortOrder,
          isPublished: true,
        },
      });
    } else {
      await prisma.testimonial.create({
        data: {
          clientName: item.clientName,
          clientRole: item.clientRole,
          visaLabel: item.visaLabel,
          quote: item.quote,
          rating: item.rating,
          sortOrder: item.sortOrder,
          isPublished: true,
        },
      });
    }
  }

  // 7. 4 Demo Success Stories (idempotent by slug)
  for (const story of SUCCESS_STORY_SEED_DATA) {
    const visaTypeId = visaSlugToId.get(story.visaSlug) ?? null;
    await prisma.successStory.upsert({
      where: { slug: story.slug },
      update: {
        title: story.title,
        clientLabel: story.clientLabel,
        visaTypeId,
        summary: story.summary,
        outcomeNote: story.outcomeNote,
        timeline: story.timeline,
        isPublished: true,
      },
      create: {
        slug: story.slug,
        title: story.title,
        clientLabel: story.clientLabel,
        visaTypeId,
        summary: story.summary,
        outcomeNote: story.outcomeNote,
        timeline: story.timeline,
        isPublished: true,
      },
    });
  }

  console.log(
    "Seed complete: 10 visa types, 12 FAQs, 6 blog posts, 6 demo testimonials, 4 demo success stories, 3 demo users, and site settings."
  );
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
