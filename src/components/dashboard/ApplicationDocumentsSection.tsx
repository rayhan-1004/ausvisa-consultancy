"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export interface RequirementItem {
  id: string;
  name: string;
  description: string | null;
  isMandatory: boolean;
}

export interface UploadedDocumentItem {
  id: string;
  requirementId: string | null;
  documentName: string;
  originalName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  status: string;
  rejectionReason: string | null;
  uploadedAt: string | null;
}

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ApplicationDocumentsSection({
  applicationId,
  applicationStatus,
  requirements,
  initialDocuments,
}: {
  applicationId: string;
  applicationStatus: string;
  requirements: RequirementItem[];
  initialDocuments: UploadedDocumentItem[];
}) {
  const { lang } = useLanguage();
  const [docs, setDocs] =
    React.useState<UploadedDocumentItem[]>(initialDocuments);
  const [uploadingReqId, setUploadingReqId] = React.useState<string | null>(
    null
  );
  const [uploadProgress, setUploadProgress] = React.useState<number>(0);
  const [itemErrors, setItemErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );
  const [deletingDocId, setDeletingDocId] = React.useState<string | null>(null);
  const fileInputRefs = React.useRef<Record<string, HTMLInputElement | null>>(
    {}
  );

  const isDraft = applicationStatus === "DRAFT";

  const docsByReqId = React.useMemo(() => {
    const map = new Map<string, UploadedDocumentItem>();
    for (const d of docs) {
      if (d.requirementId) map.set(d.requirementId, d);
    }
    return map;
  }, [docs]);

  const requiredReqs = requirements.filter((r) => r.isMandatory);
  const uploadedRequiredCount = requiredReqs.filter((r) =>
    docsByReqId.has(r.id)
  ).length;
  const totalRequiredCount = requiredReqs.length;
  const allRequiredUploaded =
    totalRequiredCount > 0 && uploadedRequiredCount >= totalRequiredCount;
  const progressPercent =
    totalRequiredCount > 0
      ? Math.round((uploadedRequiredCount / totalRequiredCount) * 100)
      : 0;

  function setItemError(reqId: string, msg: string | null) {
    setItemErrors((prev) => {
      const next = { ...prev };
      if (!msg) delete next[reqId];
      else next[reqId] = msg;
      return next;
    });
  }

  function handleFileSelected(
    reqId: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    // Reset input value so selecting the same filename again still triggers onChange
    event.target.value = "";
    if (!file) return;

    setItemError(reqId, null);

    // Client-side pre-check (server still enforces MIME + magic bytes + 10 MB)
    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setItemError(
        reqId,
        lang === "bn"
          ? "শুধুমাত্র PDF, JPG অথবা PNG ফাইল আপলোড করা যাবে।"
          : "Only PDF, JPG/JPEG, and PNG files are allowed."
      );
      return;
    }

    if (file.size > MAX_BYTES) {
      setItemError(
        reqId,
        lang === "bn"
          ? "ফাইলের আকার সর্বোচ্চ ১০ মেগাবাইট হতে পারবে।"
          : "File size must be 10 MB or less."
      );
      return;
    }

    uploadFile(reqId, file);
  }

  function uploadFile(reqId: string, file: File) {
    setUploadingReqId(reqId);
    setUploadProgress(5);
    setItemError(reqId, null);

    const formData = new FormData();
    formData.append("requirementId", reqId);
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/applications/${applicationId}/documents`);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 100));
        setUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      setUploadingReqId(null);
      setUploadProgress(0);
      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && data.document) {
          const uploaded: UploadedDocumentItem = {
            id: data.document.id,
            requirementId: data.document.requirementId,
            documentName: data.document.documentName,
            originalName: data.document.originalName,
            mimeType: data.document.mimeType,
            sizeBytes: data.document.sizeBytes,
            status: data.document.status,
            rejectionReason: data.document.rejectionReason,
            uploadedAt: data.document.uploadedAt,
          };
          setDocs((prev) => {
            const filtered = prev.filter(
              (d) => d.requirementId !== uploaded.requirementId
            );
            return [...filtered, uploaded];
          });
        } else {
          setItemError(
            reqId,
            data.error || "Unable to upload document. Please try again."
          );
        }
      } catch {
        setItemError(reqId, "Unexpected server response during upload.");
      }
    };

    xhr.onerror = () => {
      setUploadingReqId(null);
      setUploadProgress(0);
      setItemError(reqId, "Network error while uploading file.");
    };

    xhr.send(formData);
  }

  async function handleDelete(doc: UploadedDocumentItem) {
    const reqId = doc.requirementId || doc.id;
    setDeletingDocId(doc.id);
    setItemError(reqId, null);

    try {
      const res = await fetch(
        `/api/applications/${applicationId}/documents/${doc.id}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setItemError(reqId, data.error || "Unable to delete document.");
        setDeletingDocId(null);
        return;
      }

      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      setConfirmDeleteId(null);
    } catch {
      setItemError(reqId, "Network error while deleting document.");
    } finally {
      setDeletingDocId(null);
    }
  }

  function renderStatusBadge(doc: UploadedDocumentItem | undefined) {
    if (!doc) {
      return (
        <Badge variant="neutral">
          {lang === "bn" ? "আপলোড হয়নি" : "Not uploaded"}
        </Badge>
      );
    }
    if (doc.status === "APPROVED" || doc.status === "VERIFIED") {
      return (
        <Badge variant="navy">
          {lang === "bn" ? "অনুমোদিত" : "Approved"}
        </Badge>
      );
    }
    if (doc.status === "REJECTED") {
      return (
        <Badge variant="demo">
          {lang === "bn" ? "প্রত্যাখ্যাত — পুনরায় দিন" : "Rejected"}
        </Badge>
      );
    }
    return (
      <Badge variant="gold">
        {lang === "bn"
          ? "আপলোড হয়েছে — পর্যালোচনাধীন"
          : "Uploaded — Pending review"}
      </Badge>
    );
  }

  return (
    <Card id="documents">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <FileText className="h-5 w-5 text-gold-600" aria-hidden="true" />
            {lang === "bn" ? "আবেদনের ডকুমেন্ট আপলোড" : "Application Documents"}
          </CardTitle>
          <span className="text-xs font-semibold text-navy-900">
            {lang === "bn"
              ? `${totalRequiredCount}টির মধ্যে ${uploadedRequiredCount}টি আবশ্যিক আপলোড`
              : `${uploadedRequiredCount} of ${totalRequiredCount} required documents uploaded`}
          </span>
        </div>
        <CardDescription>
          {lang === "bn"
            ? "PDF, JPG অথবা PNG ফরম্যাট (সর্বোচ্চ ১০ মেগাবাইট)। আপনার সকল ফাইল ব্যক্তিগতভাবে সংরক্ষিত থাকে।"
            : "Accepted formats: PDF, JPG/JPEG, PNG (max 10 MB per file). All files are stored privately and accessible only to you and our advisory team."}
        </CardDescription>

        {/* Progress Bar */}
        <div className="pt-2">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-100">
            <div
              className="h-full rounded-full bg-navy-900 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isDraft ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
            {lang === "bn"
              ? "আবেদনটি জমা দেওয়ার পর ডকুমেন্ট আপলোড চালু হবে।"
              : "Document uploads open once you submit your draft application."}
          </div>
        ) : null}

        {allRequiredUploaded && !isDraft ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed text-emerald-950 sm:text-sm"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <p>
              {lang === "bn"
                ? "সব আবশ্যিক ডকুমেন্ট আপলোড হয়েছে — আমাদের টিম এগুলো পর্যালোচনা করে আপনার আবেদনের স্ট্যাটাস হালনাগাদ করবে।"
                : "All required documents uploaded — our team will review them and update your application status."}
            </p>
          </div>
        ) : null}

        <div className="space-y-3">
          {requirements.map((req) => {
            const doc = docsByReqId.get(req.id);
            const isUploading = uploadingReqId === req.id;
            const isApproved =
              doc?.status === "APPROVED" || doc?.status === "VERIFIED";
            const errMsg = itemErrors[req.id];

            return (
              <div
                key={req.id}
                data-requirement-id={req.id}
                className="rounded-lg border border-border-subtle bg-ivory-50/70 p-4 space-y-3"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-navy-900">
                        {req.name}
                      </h3>
                      <Badge
                        variant={req.isMandatory ? "outline" : "neutral"}
                        className="text-[10px]"
                      >
                        {req.isMandatory
                          ? lang === "bn"
                            ? "আবশ্যিক"
                            : "Required"
                          : lang === "bn"
                            ? "ঐচ্ছিক"
                            : "Optional"}
                      </Badge>
                    </div>
                    {req.description ? (
                      <p className="mt-1 text-xs leading-relaxed text-ink-600">
                        {req.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0">{renderStatusBadge(doc)}</div>
                </div>

                {/* Rejection reason if rejected */}
                {doc?.status === "REJECTED" && doc.rejectionReason ? (
                  <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                    <span>
                      <strong>
                        {lang === "bn" ? "প্রত্যাখ্যানের কারণ:" : "Reason:"}
                      </strong>{" "}
                      {doc.rejectionReason}
                    </span>
                  </div>
                ) : null}

                {/* Validation / server error */}
                {errMsg ? (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    {errMsg}
                  </div>
                ) : null}

                {/* Upload progress */}
                {isUploading ? (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-navy-900">
                      <span>
                        {lang === "bn" ? "আপলোড হচ্ছে..." : "Uploading..."}
                      </span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-gold-500 transition-all"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                ) : null}

                {/* Uploaded file metadata */}
                {doc ? (
                  <div className="rounded-md border border-border-subtle bg-white p-3 text-xs text-ink-700">
                    <p className="font-semibold text-navy-900 break-all">
                      {doc.originalName || doc.documentName}
                    </p>
                    <p className="mt-0.5 text-ink-600">
                      {formatBytes(doc.sizeBytes)}
                      {doc.uploadedAt
                        ? ` • ${
                            lang === "bn" ? "আপলোড:" : "Uploaded:"
                          } ${new Date(doc.uploadedAt).toLocaleDateString("en-AU", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}`
                        : ""}
                    </p>
                  </div>
                ) : null}

                {/* Hidden file input */}
                <input
                  ref={(el) => {
                    fileInputRefs.current[req.id] = el;
                  }}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileSelected(req.id, e)}
                  className="hidden"
                  aria-label={`Upload file for ${req.name}`}
                />

                {/* Action buttons */}
                {!isDraft ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {!doc ? (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={isUploading}
                        onClick={() => fileInputRefs.current[req.id]?.click()}
                        className="w-full sm:w-auto"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {lang === "bn" ? "ফাইল আপলোড করুন" : "Upload Document"}
                      </Button>
                    ) : (
                      <>
                        <a
                          href={`/api/documents/${doc.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={buttonClasses({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === "bn" ? "দেখুন" : "View"}
                        </a>
                        <a
                          href={`/api/documents/${doc.id}/download?download=1`}
                          className={buttonClasses({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === "bn" ? "ডাউনলোড" : "Download"}
                        </a>

                        {!isApproved ? (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isUploading}
                              onClick={() =>
                                fileInputRefs.current[req.id]?.click()
                              }
                            >
                              <RefreshCw
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              {lang === "bn" ? "পরিবর্তন করুন" : "Replace"}
                            </Button>

                            {confirmDeleteId === doc.id ? (
                              <div className="flex items-center gap-1.5">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  disabled={deletingDocId === doc.id}
                                  onClick={() => handleDelete(doc)}
                                  className="border-red-300 text-red-700 hover:bg-red-50"
                                >
                                  {deletingDocId === doc.id
                                    ? "Deleting..."
                                    : lang === "bn"
                                      ? "নিশ্চিত মুছুন"
                                      : "Confirm Delete"}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  {lang === "bn" ? "বাতিল" : "Cancel"}
                                </Button>
                              </div>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmDeleteId(doc.id)}
                                className="text-red-700 hover:bg-red-50"
                              >
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                {lang === "bn" ? "মুছুন" : "Delete"}
                              </Button>
                            )}
                          </>
                        ) : null}
                      </>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
