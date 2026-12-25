"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  Download,
  ExternalLink,
  Lock,
  Save,
  X,
} from "lucide-react";
import {
  formatApplicationStatus,
  type ApplicationFormData,
} from "@/lib/application-schema";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

interface AdminAppDetailProps {
  isSuperAdmin: boolean;
  consultants: { id: string; fullName: string }[];
  application: {
    id: string;
    code: string;
    status: string;
    assignedConsultantId: string | null;
    totalPayable: number;
    paymentNote: string | null;
    submittedAt: string | null;
    createdAt: string;
    formData: Partial<ApplicationFormData>;
    customer: {
      fullName: string;
      email: string;
      phone: string | null;
    };
    visaType: {
      title: string;
      subclass: string;
      documentRequirements: {
        id: string;
        name: string;
        description: string | null;
        isMandatory: boolean;
      }[];
    };
    documents: {
      id: string;
      requirementId: string | null;
      originalName: string | null;
      sizeBytes: number | null;
      status: string;
      rejectionReason: string | null;
      uploadedAt: string | null;
    }[];
    statusHistory: {
      id: string;
      toStatus: string;
      note: string | null;
      createdAt: string;
      changedByName: string | null;
    }[];
    notes: {
      id: string;
      content: string;
      createdAt: string;
      authorName: string | null;
    }[];
  };
}

const ADMIN_STATUS_OPTIONS = [
  "NEW",
  "DOCUMENT_PENDING",
  "UNDER_REVIEW",
  "SUBMITTED",
  "BIOMETRICS_MEDICAL",
  "APPROVED",
  "REJECTED",
] as const;

export function AdminApplicationDetailClient({
  isSuperAdmin,
  consultants,
  application,
}: AdminAppDetailProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState(
    ADMIN_STATUS_OPTIONS.includes(
      application.status as (typeof ADMIN_STATUS_OPTIONS)[number]
    )
      ? application.status
      : "NEW"
  );
  const [statusNote, setStatusNote] = React.useState("");
  const [assignedId, setAssignedId] = React.useState(
    application.assignedConsultantId ?? ""
  );
  const [totalPayableInput, setTotalPayableInput] = React.useState(
    String(application.totalPayable)
  );
  const [paymentNoteInput, setPaymentNoteInput] = React.useState(
    application.paymentNote ?? ""
  );
  const [internalNote, setInternalNote] = React.useState("");
  const [rejectingDocId, setRejectingDocId] = React.useState<string | null>(
    null
  );
  const [rejectReason, setRejectReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const docsByReq = React.useMemo(() => {
    const m = new Map<string, (typeof application.documents)[number]>();
    for (const d of application.documents) {
      if (d.requirementId) m.set(d.requirementId, d);
    }
    return m;
  }, [application]);

  const requiredReqs = application.visaType.documentRequirements.filter(
    (r) => r.isMandatory
  );
  const uploadedReqCount = requiredReqs.filter((r) =>
    docsByReq.has(r.id)
  ).length;

  async function runPatch(payload: Record<string, unknown>, successMsg: string) {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/applications/${application.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed.");
        setBusy(false);
        return false;
      }
      setFeedback(successMsg);
      router.refresh();
      return true;
    } catch {
      setError("Network error while updating.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusSave() {
    const ok = await runPatch(
      { status, statusNote: statusNote.trim() || undefined },
      `Status updated to ${status}.`
    );
    if (ok) setStatusNote("");
  }

  async function handleAssignSave() {
    await runPatch(
      { assignedConsultantId: assignedId || null },
      "Consultant assignment saved."
    );
  }

  async function handlePayableSave() {
    const val = Number(totalPayableInput);
    if (Number.isNaN(val) || val < 0) {
      setError("Enter a valid BDT payable amount (0 or more).");
      return;
    }
    await runPatch(
      {
        totalPayable: val,
        paymentNote: paymentNoteInput.trim() || null,
      },
      `Total payable updated to ৳${Math.round(val).toLocaleString("en-US")}.`
    );
  }

  async function handleAddNote() {
    if (!internalNote.trim()) return;
    const ok = await runPatch(
      { internalNote: internalNote.trim() },
      "Internal note added."
    );
    if (ok) setInternalNote("");
  }

  async function handleDocReview(
    docId: string,
    action: "APPROVE" | "REJECT",
    reason?: string
  ) {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/applications/${application.id}/documents/${docId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            ...(action === "REJECT" ? { rejectionReason: reason } : {}),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Document review failed.");
        setBusy(false);
        return;
      }
      setRejectingDocId(null);
      setRejectReason("");
      setFeedback(
        action === "APPROVE" ? "Document approved." : "Document rejected."
      );
      router.refresh();
    } catch {
      setError("Network error while reviewing document.");
    } finally {
      setBusy(false);
    }
  }

  const st = formatApplicationStatus(application.status);
  const f = application.formData;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/applications"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-gold-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Applications
      </Link>

      {feedback ? (
        <div
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {feedback}
        </div>
      ) : null}
      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      ) : null}

      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-gold-600">
              {application.code}
            </span>
            <Badge variant={st.variant}>{st.labelEn}</Badge>
          </div>
          <CardTitle className="mt-2 text-2xl">
            {application.customer.fullName} — {application.visaType.title} (
            {application.visaType.subclass})
          </CardTitle>
          <CardDescription>
            {application.customer.email} • {application.customer.phone || "No phone"} •
            Docs: {uploadedReqCount}/{requiredReqs.length} required uploaded
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Admin Actions Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status Change */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Update Application Status</CardTitle>
            <CardDescription>
              Updates customer timeline immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <select
              aria-label="Application status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 w-full rounded-md border border-border-subtle bg-white px-3 text-sm"
            >
              {ADMIN_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Optional note visible in customer status timeline..."
              className="h-10 w-full rounded-md border border-border-subtle bg-white px-3 text-sm"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={handleStatusSave}
            >
              <Save className="h-3.5 w-3.5" /> Update Status
            </Button>
          </CardContent>
        </Card>

        {/* Consultant Assignment (SUPER_ADMIN only) */}
        {isSuperAdmin ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assign Consultant</CardTitle>
              <CardDescription>
                Assigned consultants can view and review only their own cases.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <select
                aria-label="Assigned consultant"
                value={assignedId}
                onChange={(e) => setAssignedId(e.target.value)}
                className="h-10 w-full rounded-md border border-border-subtle bg-white px-3 text-sm"
              >
                <option value="">Unassigned</option>
                {consultants.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
              <Button
                variant="gold"
                size="sm"
                disabled={busy}
                onClick={handleAssignSave}
              >
                Save Assignment
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {/* Set / Override Service Charge Payable (SUPER_ADMIN only) */}
        {isSuperAdmin ? (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">
                Service Charge Payable Override (BDT ৳)
              </CardTitle>
              <CardDescription>
                Override the agency service charge for this application (e.g.
                discount or installment plan). Reflected immediately in the
                customer&apos;s due balance.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              <input
                type="number"
                min={0}
                value={totalPayableInput}
                onChange={(e) => setTotalPayableInput(e.target.value)}
                placeholder="Total payable (BDT)"
                className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
              />
              <input
                type="text"
                value={paymentNoteInput}
                onChange={(e) => setPaymentNoteInput(e.target.value)}
                placeholder="Optional note (e.g. 2 installments)..."
                className="h-10 rounded-md border border-border-subtle bg-white px-3 text-sm"
              />
              <Button
                variant="primary"
                size="sm"
                disabled={busy}
                onClick={handlePayableSave}
              >
                <Save className="h-3.5 w-3.5" /> Save Payable Total
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Document Checklist & Review */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">
              Document Verification ({uploadedReqCount}/{requiredReqs.length}{" "}
              required uploaded)
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {application.visaType.documentRequirements.map((req) => {
            const doc = docsByReq.get(req.id);
            const isRejectOpen = rejectingDocId === doc?.id;

            return (
              <div
                key={req.id}
                className="rounded-lg border border-border-subtle bg-ivory-50 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {req.name}
                    </p>
                    {doc ? (
                      <p className="text-xs text-ink-600 break-all">
                        {doc.originalName} •{" "}
                        {doc.sizeBytes
                          ? `${(doc.sizeBytes / 1024).toFixed(1)} KB`
                          : "—"}
                      </p>
                    ) : (
                      <p className="text-xs text-ink-600">Not uploaded yet</p>
                    )}
                  </div>
                  <Badge
                    variant={
                      !doc
                        ? "neutral"
                        : doc.status === "APPROVED"
                          ? "navy"
                          : doc.status === "REJECTED"
                            ? "demo"
                            : "gold"
                    }
                  >
                    {doc ? doc.status : "MISSING"}
                  </Badge>
                </div>

                {doc?.status === "REJECTED" && doc.rejectionReason ? (
                  <p className="rounded bg-red-50 px-3 py-1.5 text-xs text-red-800">
                    Rejection reason: {doc.rejectionReason}
                  </p>
                ) : null}

                {doc ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={`/api/documents/${doc.id}/download`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses({ variant: "secondary", size: "sm" })}
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View
                    </a>
                    <a
                      href={`/api/documents/${doc.id}/download?download=1`}
                      className={buttonClasses({ variant: "secondary", size: "sm" })}
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </a>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy || doc.status === "APPROVED"}
                      onClick={() => handleDocReview(doc.id, "APPROVE")}
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => {
                        setRejectingDocId(isRejectOpen ? null : doc.id);
                        setRejectReason(doc.rejectionReason ?? "");
                      }}
                      className="text-red-700 hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  </div>
                ) : null}

                {doc && isRejectOpen ? (
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Enter reason shown to customer (required)..."
                      className="h-9 flex-1 rounded-md border border-red-300 bg-white px-3 text-xs"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy || rejectReason.trim().length < 3}
                      onClick={() =>
                        handleDocReview(doc.id, "REJECT", rejectReason.trim())
                      }
                      className="border-red-300 text-red-700 hover:bg-red-50"
                    >
                      Confirm Reject
                    </Button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Internal Admin Notes (NEVER visible to customer) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lock className="h-4 w-4 text-gold-600" />
            Internal Notes (Admin / Consultant Only)
          </CardTitle>
          <CardDescription>
            Private staff notes — never visible on the customer portal.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="Write an internal note..."
              className="h-10 flex-1 rounded-md border border-border-subtle bg-white px-3 text-sm"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={busy || !internalNote.trim()}
              onClick={handleAddNote}
            >
              Add Internal Note
            </Button>
          </div>
          {application.notes.length === 0 ? (
            <p className="text-xs text-ink-600">No internal notes yet.</p>
          ) : (
            <ul className="space-y-2">
              {application.notes.map((n) => (
                <li
                  key={n.id}
                  className="rounded-md border border-border-subtle bg-ivory-50 p-3 text-xs"
                >
                  <p className="text-sm text-navy-900 break-words">{n.content}</p>
                  <p className="mt-1 text-ink-600">
                    {n.authorName || "Staff"} •{" "}
                    {new Date(n.createdAt).toLocaleString("en-AU")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Submitted Answers & Timeline */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Applicant Submitted Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-ink-700">
            <p>
              <strong>Passport Name:</strong> {f.fullNameAsPassport || "—"}
            </p>
            <p>
              <strong>DOB / Gender / Marital:</strong> {f.dateOfBirth || "—"} /{" "}
              {f.gender || "—"} / {f.maritalStatus || "—"}
            </p>
            <p>
              <strong>Passport:</strong> {f.passportNumber || "—"} (
              {f.passportIssueDate || "—"} to {f.passportExpiryDate || "—"})
            </p>
            <p>
              <strong>Mobile / Email:</strong> {f.mobile || "—"} /{" "}
              {f.email || "—"}
            </p>
            <p>
              <strong>Present Address:</strong> {f.presentAddress || "—"}
            </p>
            <p>
              <strong>Education:</strong> {f.highestEducation || "—"} —{" "}
              {f.institutionName || "—"} ({f.passingYear || "—"},{" "}
              {f.resultCgpa || "—"})
            </p>
            <p>
              <strong>Work Experience:</strong>{" "}
              {f.hasWorkExperience
                ? `${f.occupation} at ${f.employerName} (${f.experienceYears}y, ${f.workCountry})`
                : "None"}
            </p>
            <p>
              <strong>English:</strong>{" "}
              {f.englishTestType && f.englishTestType !== "NONE"
                ? `${f.englishTestType} ${f.englishOverallScore} (${f.englishTestDate})`
                : "None"}
            </p>
            <p>
              <strong>Visa Refusal History:</strong>{" "}
              {f.hasVisaRefusal ? `Yes — ${f.visaRefusalDetails}` : "No"}
            </p>
            <p>
              <strong>Dependents / Travel:</strong> {f.dependentsCount || "0"} /{" "}
              {f.previousTravelCountries || "None"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4 text-gold-600" /> Status Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3 border-l-2 border-gold-500/40 pl-4 text-xs">
              {application.statusHistory.map((h) => (
                <li key={h.id}>
                  <p className="font-semibold text-navy-900">
                    {h.toStatus}{" "}
                    <span className="font-normal text-ink-600">
                      • {new Date(h.createdAt).toLocaleString("en-AU")}
                    </span>
                  </p>
                  {h.note ? <p className="mt-0.5 text-ink-700">{h.note}</p> : null}
                  {h.changedByName ? (
                    <p className="text-[11px] text-ink-600">By: {h.changedByName}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
