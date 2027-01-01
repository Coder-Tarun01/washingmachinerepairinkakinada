export interface CustomerReview {
  id: string;
  customerName: string;
  locality?: string;
  serviceType: string;
  rating: number;
  feedback: string;
  reviewDate: string;
  published: boolean;
}

export interface ReviewSummary {
  publishedReviews: CustomerReview[];
  count: number;
  averageRating: number;
}

export const REVIEWS_REPO_PATH = "content/reviews.json";
export const MAX_REVIEWS = 200;
export const MAX_REVIEW_ID_LENGTH = 80;
export const MAX_CUSTOMER_NAME_LENGTH = 80;
export const MAX_LOCALITY_LENGTH = 80;
export const MAX_SERVICE_TYPE_LENGTH = 120;
export const MAX_FEEDBACK_LENGTH = 1000;
export const MIN_FEEDBACK_LENGTH = 10;

const SAFE_REVIEW_ID_REGEX = /^[a-z0-9][a-z0-9_-]*$/i;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_NUMBER_REGEX = /(?<!\d)(?:\+?91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}(?!\d)|(?<!\d)\d{10,}(?!\d)/;
const EMAIL_REGEX = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === value;
}

export function containsPrivateContactInfo(text: string): boolean {
  return PHONE_NUMBER_REGEX.test(text) || EMAIL_REGEX.test(text);
}

export function generateReviewId(): string {
  const timestamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `rev-${timestamp}-${rand}`;
}

export function validateSingleReview(
  item: unknown,
  label = "Review"
): { ok: true; review: CustomerReview } | { ok: false; error: string } {
  if (!item || typeof item !== "object") {
    return { ok: false, error: `${label} must be a valid object.` };
  }

  const raw = item as Record<string, unknown>;
  const id = typeof raw.id === "string" ? raw.id.trim() : "";
  const customerName = typeof raw.customerName === "string" ? raw.customerName.trim() : "";
  const locality = typeof raw.locality === "string" ? raw.locality.trim() : "";
  const serviceType = typeof raw.serviceType === "string" ? raw.serviceType.trim() : "";
  const feedback = typeof raw.feedback === "string" ? raw.feedback.trim() : "";
  const reviewDate = typeof raw.reviewDate === "string" ? raw.reviewDate.trim() : "";
  const rating = raw.rating;
  const published = raw.published;

  if (!id || id.length > MAX_REVIEW_ID_LENGTH || !SAFE_REVIEW_ID_REGEX.test(id)) {
    return { ok: false, error: `${label} has an invalid ID.` };
  }

  if (customerName.length < 2 || customerName.length > MAX_CUSTOMER_NAME_LENGTH) {
    return {
      ok: false,
      error: `${label}: customer display name must be between 2 and ${MAX_CUSTOMER_NAME_LENGTH} characters.`,
    };
  }
  if (containsPrivateContactInfo(customerName)) {
    return {
      ok: false,
      error: `${label}: do not include phone numbers or email addresses in the customer name.`,
    };
  }

  if (locality.length > MAX_LOCALITY_LENGTH) {
    return {
      ok: false,
      error: `${label}: locality must be ${MAX_LOCALITY_LENGTH} characters or fewer.`,
    };
  }
  if (locality && containsPrivateContactInfo(locality)) {
    return {
      ok: false,
      error: `${label}: do not include phone numbers or email addresses in the locality.`,
    };
  }

  if (serviceType.length < 2 || serviceType.length > MAX_SERVICE_TYPE_LENGTH) {
    return {
      ok: false,
      error: `${label}: service type must be between 2 and ${MAX_SERVICE_TYPE_LENGTH} characters.`,
    };
  }

  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return {
      ok: false,
      error: `${label}: star rating must be a whole number between 1 and 5.`,
    };
  }

  if (feedback.length < MIN_FEEDBACK_LENGTH || feedback.length > MAX_FEEDBACK_LENGTH) {
    return {
      ok: false,
      error: `${label}: feedback must be between ${MIN_FEEDBACK_LENGTH} and ${MAX_FEEDBACK_LENGTH} characters.`,
    };
  }
  if (containsPrivateContactInfo(feedback)) {
    return {
      ok: false,
      error: `${label}: please remove phone numbers or email addresses from customer feedback to protect privacy.`,
    };
  }

  if (!isValidIsoDate(reviewDate)) {
    return {
      ok: false,
      error: `${label}: review date must be a valid YYYY-MM-DD date.`,
    };
  }

  if (typeof published !== "boolean") {
    return { ok: false, error: `${label}: published status must be true or false.` };
  }

  return {
    ok: true,
    review: {
      id,
      customerName,
      ...(locality ? { locality } : {}),
      serviceType,
      rating,
      feedback,
      reviewDate,
      published,
    },
  };
}

export function validateReviews(
  input: unknown
): { ok: true; reviews: CustomerReview[] } | { ok: false; error: string } {
  if (!Array.isArray(input)) {
    return { ok: false, error: "Reviews must be an array." };
  }
  if (input.length > MAX_REVIEWS) {
    return { ok: false, error: `Maximum of ${MAX_REVIEWS} reviews allowed.` };
  }

  const seenIds = new Set<string>();
  const normalized: CustomerReview[] = [];

  for (let i = 0; i < input.length; i += 1) {
    const validated = validateSingleReview(input[i], `Review #${i + 1}`);
    if (!validated.ok) {
      return validated;
    }
    if (seenIds.has(validated.review.id)) {
      return { ok: false, error: `Duplicate review ID detected: "${validated.review.id}".` };
    }
    seenIds.add(validated.review.id);
    normalized.push(validated.review);
  }

  normalized.sort(
    (a, b) =>
      b.reviewDate.localeCompare(a.reviewDate) || a.customerName.localeCompare(b.customerName)
  );

  return { ok: true, reviews: normalized };
}

export function calculateReviewSummary(reviews: CustomerReview[]): ReviewSummary {
  const publishedReviews = reviews
    .filter((review) => review.published)
    .sort(
      (a, b) =>
        b.reviewDate.localeCompare(a.reviewDate) || a.customerName.localeCompare(b.customerName)
    );

  const count = publishedReviews.length;
  if (count === 0) {
    return { publishedReviews: [], count: 0, averageRating: 0 };
  }

  const sum = publishedReviews.reduce((acc, review) => acc + review.rating, 0);
  const averageRating = Math.round((sum / count) * 10) / 10;

  return { publishedReviews, count, averageRating };
}
