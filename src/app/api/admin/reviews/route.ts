import { NextResponse } from "next/server";
import { validateReviews } from "@/lib/reviews";
import {
  GitHubApiError,
  getRepoReviews,
  updateRepoReviews,
  verifyAdminAuth,
} from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const data = await getRepoReviews();
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to load customer reviews from GitHub." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { reviews?: unknown; sha?: unknown; commitMessage?: unknown };
  try {
    body = (await request.json()) as {
      reviews?: unknown;
      sha?: unknown;
      commitMessage?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const validated = validateReviews(body.reviews);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const sha = typeof body.sha === "string" ? body.sha.trim() : null;
  const customMessage =
    typeof body.commitMessage === "string" ? body.commitMessage.trim() : "";

  try {
    const result = await updateRepoReviews({
      reviews: validated.reviews,
      sha,
      commitMessage: customMessage || "chore(reviews): update customer reviews",
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to update customer reviews on GitHub." },
      { status: 500 }
    );
  }
}
