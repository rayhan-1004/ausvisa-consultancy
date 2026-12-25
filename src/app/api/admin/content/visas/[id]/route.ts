import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRoles } from "@/lib/admin-auth";

const requirementSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2),
  description: z.string().trim().nullable().optional(),
  isMandatory: z.boolean().default(true),
  sortOrder: z.coerce.number().int().optional(),
});

const visaPatchSchema = z.object({
  title: z.string().trim().min(2).optional(),
  titleBn: z.string().trim().nullable().optional(),
  shortDescription: z.string().trim().min(5).optional(),
  shortDescriptionBn: z.string().trim().nullable().optional(),
  overview: z.string().trim().nullable().optional(),
  eligibility: z.array(z.string().trim().min(1)).optional(),
  processSteps: z
    .array(
      z.object({
        step: z.coerce.number().int(),
        title: z.string().trim().min(1),
        description: z.string().trim().min(1),
      })
    )
    .optional(),
  governmentFeeNote: z.string().trim().min(1).optional(),
  serviceChargeLabel: z.string().trim().nullable().optional(),
  isServiceChargeDemo: z.boolean().optional(),
  isActive: z.boolean().optional(),
  documentRequirements: z.array(requirementSchema).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiRoles(["SUPER_ADMIN"]);
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const body = await request.json();
    const parsed = visaPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid visa update." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      const visa = await tx.visaType.update({
        where: { id },
        data: {
          ...(d.title !== undefined ? { title: d.title } : {}),
          ...(d.titleBn !== undefined ? { titleBn: d.titleBn } : {}),
          ...(d.shortDescription !== undefined
            ? { shortDescription: d.shortDescription }
            : {}),
          ...(d.shortDescriptionBn !== undefined
            ? { shortDescriptionBn: d.shortDescriptionBn }
            : {}),
          ...(d.overview !== undefined ? { overview: d.overview } : {}),
          ...(d.eligibility !== undefined ? { eligibility: d.eligibility } : {}),
          ...(d.processSteps !== undefined
            ? { processSteps: d.processSteps }
            : {}),
          ...(d.governmentFeeNote !== undefined
            ? { governmentFeeNote: d.governmentFeeNote }
            : {}),
          ...(d.serviceChargeLabel !== undefined
            ? { serviceChargeLabel: d.serviceChargeLabel }
            : {}),
          ...(d.isServiceChargeDemo !== undefined
            ? { isServiceChargeDemo: d.isServiceChargeDemo }
            : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        },
        select: { id: true, slug: true, title: true, isActive: true },
      });

      if (d.documentRequirements) {
        const keepIds = d.documentRequirements
          .map((r) => r.id)
          .filter((x): x is string => Boolean(x));

        await tx.visaDocumentRequirement.deleteMany({
          where: {
            visaTypeId: id,
            ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
          },
        });

        for (let i = 0; i < d.documentRequirements.length; i++) {
          const reqItem = d.documentRequirements[i];
          if (reqItem.id) {
            await tx.visaDocumentRequirement.update({
              where: { id: reqItem.id },
              data: {
                name: reqItem.name,
                description: reqItem.description ?? null,
                isMandatory: reqItem.isMandatory,
                sortOrder: i + 1,
              },
            });
          } else {
            await tx.visaDocumentRequirement.create({
              data: {
                visaTypeId: id,
                name: reqItem.name,
                description: reqItem.description ?? null,
                isMandatory: reqItem.isMandatory,
                sortOrder: i + 1,
              },
            });
          }
        }
      }

      return visa;
    });

    revalidatePath("/");
    revalidatePath("/visas");
    revalidatePath(`/visas/${updated.slug}`);

    return NextResponse.json({ ok: true, visa: updated });
  } catch (error) {
    console.error("Update visa error:", error);
    return NextResponse.json(
      { error: "Unable to update visa type." },
      { status: 500 }
    );
  }
}
