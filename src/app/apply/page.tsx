import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { siteSettings } from "@/config/site-settings";
import { getCurrentSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  EMPTY_APPLICATION_FORM,
  type ApplicationFormData,
} from "@/lib/application-schema";
import { ApplyWizardClient } from "@/components/apply/ApplyWizardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Online Visa Application | ${siteSettings.agencyName}`,
  description:
    "Complete your multi-step Australian visa application online with automatic draft saving.",
};

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ visa?: string; draft?: string }>;
}) {
  const sp = await searchParams;
  const session = await getCurrentSession();
  if (!session) {
    const query = sp.visa
      ? `?visa=${encodeURIComponent(sp.visa)}`
      : sp.draft
        ? `?draft=${encodeURIComponent(sp.draft)}`
        : "";
    redirect(`/login?next=${encodeURIComponent(`/apply${query}`)}`);
  }
  if (isAdminRole(session.role)) {
    redirect("/admin");
  }

  const [visas, userRecord] = await Promise.all([
    prisma.visaType.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      select: {
        id: true,
        slug: true,
        subclass: true,
        title: true,
        titleBn: true,
        shortDescription: true,
        shortDescriptionBn: true,
      },
    }),
    prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        fullName: true,
        email: true,
        phone: true,
        customerProfile: {
          select: {
            dateOfBirth: true,
            passportNumber: true,
            address: true,
            nationality: true,
          },
        },
      },
    }),
  ]);

  let initialDraftId: string | null = null;
  let initialVisaTypeId = "";
  let initialStep = 1;
  let initialSavedAt: string | null = null;
  let initialFormData: ApplicationFormData = {
    ...EMPTY_APPLICATION_FORM,
    fullNameAsPassport: userRecord?.fullName ?? session.fullName,
    email: userRecord?.email ?? session.email,
    mobile: userRecord?.phone ?? "",
    dateOfBirth: userRecord?.customerProfile?.dateOfBirth
      ? userRecord.customerProfile.dateOfBirth.toISOString().slice(0, 10)
      : "",
    passportNumber: userRecord?.customerProfile?.passportNumber ?? "",
    presentAddress: userRecord?.customerProfile?.address ?? "",
    nationality: userRecord?.customerProfile?.nationality ?? "Bangladeshi",
  };

  if (sp.draft) {
    const draft = await prisma.application.findUnique({
      where: { id: sp.draft },
    });

    if (!draft || draft.customerId !== session.sub) {
      notFound();
    }
    if (draft.status !== "DRAFT") {
      redirect(`/dashboard/applications/${draft.id}`);
    }

    initialDraftId = draft.id;
    initialVisaTypeId = draft.visaTypeId;
    initialStep = Math.min(8, Math.max(1, draft.currentStep || 1));
    initialSavedAt = draft.updatedAt.toISOString();
    initialFormData = {
      ...EMPTY_APPLICATION_FORM,
      ...((draft.formData as Partial<ApplicationFormData> | null) ?? {}),
    };
  } else if (sp.visa) {
    const matched = visas.find((v) => v.slug === sp.visa);
    if (matched) {
      initialVisaTypeId = matched.id;
    }
  }

  return (
    <ApplyWizardClient
      visas={visas}
      initialDraftId={initialDraftId}
      initialVisaTypeId={initialVisaTypeId}
      initialStep={initialStep}
      initialFormData={initialFormData}
      initialSavedAt={initialSavedAt}
    />
  );
}
