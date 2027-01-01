import { Calendar, MapPin, MessageSquareQuote, Star } from "lucide-react";
import { formatPostDate } from "@/lib/blog-utils";
import type { ReviewSummary } from "@/lib/reviews";

interface CustomerReviewsSectionProps {
  summary: ReviewSummary;
}

export function CustomerReviewsSection({ summary }: CustomerReviewsSectionProps) {
  if (summary.count === 0 || summary.publishedReviews.length === 0) {
    return null;
  }

  const reviewWord = summary.count === 1 ? "review" : "reviews";

  return (
    <section
      id="customer-reviews"
      aria-labelledby="customer-reviews-heading"
      className="border-t border-slate-200 bg-white py-14 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              Customer Feedback
            </span>
            <h2
              id="customer-reviews-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl"
            >
              Customer Reviews &amp; Ratings
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Genuine customer feedback entered by Inti Tarun Services with customer permission.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-4 self-start rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-3.5 md:self-auto"
            aria-label={`Average rating ${summary.averageRating.toFixed(1)} out of 5 based on ${summary.count} published ${reviewWord}`}
          >
            <div className="text-3xl font-black tracking-tight text-[#0F172A]">
              {summary.averageRating.toFixed(1)}
            </div>
            <div>
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star
                    key={value}
                    className={`h-4 w-4 ${
                      value <= Math.round(summary.averageRating)
                        ? "fill-amber-400 text-amber-500"
                        : "fill-amber-100 text-amber-300"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-0.5 text-xs font-bold text-slate-700">
                {summary.count} published {reviewWord}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {summary.publishedReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 shadow-xs transition-colors duration-300 hover:border-sky-300 hover:bg-white"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="inline-flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        className={`h-4 w-4 ${
                          value <= review.rating
                            ? "fill-amber-400 text-amber-500"
                            : "fill-slate-100 text-slate-300"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={review.reviewDate}>
                      {formatPostDate(review.reviewDate)}
                    </time>
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700">{review.feedback}</p>
              </div>

              <div className="mt-4 border-t border-slate-200/80 pt-3">
                <p className="text-sm font-extrabold text-[#0F172A]">{review.customerName}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                  <span className="font-semibold text-[#0369A1]">{review.serviceType}</span>
                  {review.locality ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      {review.locality}
                    </span>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
