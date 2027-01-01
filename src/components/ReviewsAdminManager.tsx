"use client";

import { useCallback, useEffect, useMemo, useState, FormEvent } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  GitCommitHorizontal,
  Loader2,
  MapPin,
  PencilLine,
  Plus,
  RefreshCw,
  Send,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { ALL_WASHING_MACHINE_SERVICES } from "@/data/services";
import { formatPostDate, getTodayIsoDate } from "@/lib/blog-utils";
import {
  MAX_CUSTOMER_NAME_LENGTH,
  MAX_FEEDBACK_LENGTH,
  MAX_LOCALITY_LENGTH,
  MIN_FEEDBACK_LENGTH,
  REVIEWS_REPO_PATH,
  type CustomerReview,
  calculateReviewSummary,
  generateReviewId,
  validateSingleReview,
} from "@/lib/reviews";

interface ReviewsSaveSuccess {
  path: string;
  sha: string;
  htmlUrl: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
  actionSummary: string;
}

interface ReviewsAdminManagerProps {
  adminPassword: string;
}

const SERVICE_TYPE_OPTIONS = [
  ...ALL_WASHING_MACHINE_SERVICES.map((s) => s.title),
  "General Washing Machine Repair",
];

function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`h-4 w-4 ${
            value <= rating
              ? "fill-amber-400 text-amber-500"
              : "fill-slate-100 text-slate-300"
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function ReviewsAdminManager({ adminPassword }: ReviewsAdminManagerProps) {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [sha, setSha] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<ReviewsSaveSuccess | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [locality, setLocality] = useState("");
  const [serviceType, setServiceType] = useState<string>(SERVICE_TYPE_OPTIONS[0]);
  const [rating, setRating] = useState<number>(5);
  const [feedback, setFeedback] = useState("");
  const [reviewDate, setReviewDate] = useState<string>(() => getTodayIsoDate());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const summary = useMemo(() => calculateReviewSummary(reviews), [reviews]);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setCustomerName("");
    setLocality("");
    setServiceType(SERVICE_TYPE_OPTIONS[0]);
    setRating(5);
    setFeedback("");
    setReviewDate(getTodayIsoDate());
  }, []);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/reviews", {
        method: "GET",
        headers: {
          "x-admin-password": adminPassword,
        },
        cache: "no-store",
      });
      const data = (await response.json()) as {
        reviews?: CustomerReview[];
        sha?: string | null;
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "Failed to load customer reviews from GitHub.");
        return;
      }
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setSha(data.sha ?? null);
      setHasLoaded(true);
    } catch {
      setError("Network error while loading customer reviews.");
    } finally {
      setLoading(false);
    }
  }, [adminPassword]);

  useEffect(() => {
    if (!adminPassword) return;
    let cancelled = false;

    async function fetchInitial() {
      try {
        const response = await fetch("/api/admin/reviews", {
          method: "GET",
          headers: {
            "x-admin-password": adminPassword,
          },
          cache: "no-store",
        });
        const data = (await response.json()) as {
          reviews?: CustomerReview[];
          sha?: string | null;
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok) {
          setError(data.error || "Failed to load customer reviews from GitHub.");
          return;
        }
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setSha(data.sha ?? null);
        setHasLoaded(true);
      } catch {
        if (!cancelled) {
          setError("Network error while loading customer reviews.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchInitial();
    return () => {
      cancelled = true;
    };
  }, [adminPassword]);

  async function persistReviews(
    nextReviews: CustomerReview[],
    commitMessage: string,
    actionSummary: string
  ): Promise<boolean> {
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const response = await fetch("/api/admin/reviews", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          reviews: nextReviews,
          sha,
          commitMessage,
        }),
      });
      const data = (await response.json()) as Omit<ReviewsSaveSuccess, "actionSummary"> & {
        reviews?: CustomerReview[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "Failed to save customer reviews to GitHub.");
        return false;
      }
      setReviews(Array.isArray(data.reviews) ? data.reviews : nextReviews);
      setSha(data.sha);
      setSuccess({ ...data, actionSummary });
      return true;
    } catch {
      setError("Network error while saving customer reviews.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(publishNow: boolean, e?: FormEvent) {
    if (e) e.preventDefault();
    setError(null);
    setSuccess(null);

    const existing = editingId ? reviews.find((r) => r.id === editingId) : undefined;
    const candidate = {
      id: existing ? existing.id : generateReviewId(),
      customerName: customerName.trim(),
      locality: locality.trim(),
      serviceType: serviceType.trim(),
      rating,
      feedback: feedback.trim(),
      reviewDate: reviewDate.trim(),
      published: publishNow,
    };

    const validated = validateSingleReview(candidate, "Review");
    if (!validated.ok) {
      setError(validated.error);
      return;
    }

    const nextReviews = existing
      ? reviews.map((r) => (r.id === existing.id ? validated.review : r))
      : [validated.review, ...reviews];

    const verb = existing
      ? publishNow
        ? "update and publish"
        : "update draft"
      : publishNow
        ? "publish"
        : "save draft";

    const ok = await persistReviews(
      nextReviews,
      `chore(reviews): ${verb} review by ${validated.review.customerName}`,
      existing
        ? publishNow
          ? `Review by "${validated.review.customerName}" updated and published.`
          : `Review by "${validated.review.customerName}" saved as unpublished draft.`
        : publishNow
          ? `Review by "${validated.review.customerName}" published.`
          : `Review by "${validated.review.customerName}" saved as unpublished draft.`
    );

    if (ok) {
      resetForm();
    }
  }

  function handleStartEdit(review: CustomerReview) {
    setError(null);
    setSuccess(null);
    setConfirmDeleteId(null);
    setEditingId(review.id);
    setCustomerName(review.customerName);
    setLocality(review.locality ?? "");
    setServiceType(review.serviceType);
    setRating(review.rating);
    setFeedback(review.feedback);
    setReviewDate(review.reviewDate);
  }

  async function handleTogglePublish(review: CustomerReview) {
    setConfirmDeleteId(null);
    const nextPublished = !review.published;
    const nextReviews = reviews.map((r) =>
      r.id === review.id ? { ...r, published: nextPublished } : r
    );
    await persistReviews(
      nextReviews,
      `chore(reviews): ${nextPublished ? "publish" : "unpublish"} review by ${review.customerName}`,
      nextPublished
        ? `Review by "${review.customerName}" is now published.`
        : `Review by "${review.customerName}" has been unpublished and hidden from the homepage.`
    );
  }

  async function handleDelete(review: CustomerReview) {
    const nextReviews = reviews.filter((r) => r.id !== review.id);
    const ok = await persistReviews(
      nextReviews,
      `chore(reviews): delete review by ${review.customerName}`,
      `Review by "${review.customerName}" has been deleted.`
    );
    if (ok) {
      setConfirmDeleteId(null);
      if (editingId === review.id) {
        resetForm();
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F172A]">
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>Customer Reviews &amp; Ratings</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Stored in{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[#0F172A]">
                {REVIEWS_REPO_PATH}
              </code>
              . Enter only genuine feedback shared with customer permission — never include phone
              numbers or email addresses.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {sha ? (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                SHA: {sha.slice(0, 7)}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setSuccess(null);
                void loadReviews();
              }}
              disabled={loading || saving}
              title="Refresh reviews from GitHub"
              aria-label="Refresh reviews from GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Entries
            </span>
            <span className="mt-1 block text-xl font-black text-[#0F172A]">{reviews.length}</span>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Published
            </span>
            <span className="mt-1 block text-xl font-black text-emerald-900">{summary.count}</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Unpublished
            </span>
            <span className="mt-1 block text-xl font-black text-slate-700">
              {reviews.length - summary.count}
            </span>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Published Avg
            </span>
            <span className="mt-1 block text-xl font-black text-amber-950">
              {summary.count > 0 ? `${summary.averageRating.toFixed(1)} / 5` : "—"}
            </span>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {success ? (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{success.actionSummary}</p>
                <p className="mt-1 text-xs text-emerald-800">
                  Saved directly to{" "}
                  <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono">
                    {success.path}
                  </code>{" "}
                  on branch{" "}
                  <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono">
                    {success.branch}
                  </code>
                  . Vercel automatically rebuilds and updates the live homepage.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-bold">
                  <a
                    href={success.commitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-900 underline underline-offset-2 hover:text-emerald-700"
                  >
                    <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Commit {success.commitSha.slice(0, 7)}</span>
                  </a>
                  <a
                    href={success.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-900 underline underline-offset-2 hover:text-emerald-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View File on GitHub</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Add / Edit form */}
        <form
          onSubmit={(e) => void handleSubmit(true, e)}
          className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0F172A]">
              {editingId ? (
                <>
                  <PencilLine className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                  <span>Edit Customer Review</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                  <span>Add New Customer Review</span>
                </>
              )}
            </h3>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel Edit</span>
              </button>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="review-customer-name"
                className="block text-xs font-bold text-slate-700"
              >
                Customer Display Name <span className="text-red-600">*</span>
              </label>
              <input
                id="review-customer-name"
                type="text"
                required
                minLength={2}
                maxLength={MAX_CUSTOMER_NAME_LENGTH}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g., Ramesh K."
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>

            <div>
              <label htmlFor="review-locality" className="block text-xs font-bold text-slate-700">
                Locality <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="review-locality"
                type="text"
                maxLength={MAX_LOCALITY_LENGTH}
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g., Kakinada area"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>

            <div>
              <label
                htmlFor="review-service-type"
                className="block text-xs font-bold text-slate-700"
              >
                Service Type <span className="text-red-600">*</span>
              </label>
              <select
                id="review-service-type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              >
                {SERVICE_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="review-date" className="block text-xs font-bold text-slate-700">
                Review Date <span className="text-red-600">*</span>
              </label>
              <input
                id="review-date"
                type="date"
                required
                value={reviewDate}
                onChange={(e) => setReviewDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>
          </div>

          <div className="mt-4">
            <span className="block text-xs font-bold text-slate-700">
              Star Rating (1–5) <span className="text-red-600">*</span>
            </span>
            <div className="mt-1.5 flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  onClick={() => setRating(value)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white transition hover:border-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Star
                    className={`h-5 w-5 ${
                      value <= rating
                        ? "fill-amber-400 text-amber-500"
                        : "fill-slate-100 text-slate-300"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-bold text-slate-600">{rating} / 5</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="review-feedback" className="block text-xs font-bold text-slate-700">
                Customer Feedback <span className="text-red-600">*</span>
              </label>
              <span className="text-[11px] text-slate-500">
                {feedback.trim().length} / {MAX_FEEDBACK_LENGTH} chars (min {MIN_FEEDBACK_LENGTH})
              </span>
            </div>
            <textarea
              id="review-feedback"
              required
              minLength={MIN_FEEDBACK_LENGTH}
              maxLength={MAX_FEEDBACK_LENGTH}
              rows={4}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Enter genuine customer feedback shared with permission. Do not include phone numbers or emails."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={saving || loading}
              onClick={() => void handleSubmit(false)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <EyeOff className="h-4 w-4" aria-hidden="true" />
              <span>{editingId ? "Save Unpublished" : "Save as Draft"}</span>
            </button>
            <button
              type="submit"
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{editingId ? "Update & Publish" : "Publish Review"}</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Existing Reviews List */}
        <div className="mt-8">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0F172A]">
            Saved Reviews ({reviews.length})
          </h3>

          {loading && !hasLoaded ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Loading reviews from GitHub…</span>
            </div>
          ) : reviews.length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">No customer reviews added yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                The &ldquo;Customer Reviews &amp; Ratings&rdquo; section stays hidden on the
                homepage until at least one review is published.
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#0F172A]">
                          {review.customerName}
                        </span>
                        <RatingStars rating={review.rating} />
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            review.published
                              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                              : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                          }`}
                        >
                          {review.published ? "Published" : "Unpublished"}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="font-semibold text-[#0369A1]">{review.serviceType}</span>
                        {review.locality ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" aria-hidden="true" />
                            {review.locality}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          <time dateTime={review.reviewDate}>
                            {formatPostDate(review.reviewDate)}
                          </time>
                        </span>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                        {review.feedback}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleTogglePublish(review)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                          review.published
                            ? "border border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100"
                            : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        {review.published ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Unpublish</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Publish</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleStartEdit(review)}
                        aria-label={`Edit review by ${review.customerName}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                      >
                        <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {confirmDeleteId === review.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDelete(review)}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => setConfirmDeleteId(null)}
                            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => setConfirmDeleteId(review.id)}
                          aria-label={`Delete review by ${review.customerName}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
