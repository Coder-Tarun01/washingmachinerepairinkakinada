import fs from "fs";
import path from "path";
import {
  calculateReviewSummary,
  type ReviewSummary,
  validateReviews,
} from "@/lib/reviews";

export const REVIEWS_FILE_PATH = path.join(process.cwd(), "content", "reviews.json");

export function getPublishedReviewSummary(): ReviewSummary {
  if (!fs.existsSync(REVIEWS_FILE_PATH)) {
    return { publishedReviews: [], count: 0, averageRating: 0 };
  }

  try {
    const raw = fs.readFileSync(REVIEWS_FILE_PATH, "utf-8").replace(/^\uFEFF/, "");
    const parsed: unknown = JSON.parse(raw);
    const validated = validateReviews(parsed);
    if (!validated.ok) {
      return { publishedReviews: [], count: 0, averageRating: 0 };
    }
    return calculateReviewSummary(validated.reviews);
  } catch {
    return { publishedReviews: [], count: 0, averageRating: 0 };
  }
}
