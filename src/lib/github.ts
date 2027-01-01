import crypto from "crypto";
import {
  BACKLINKS_REPO_PATH,
  type BacklinkItem,
  validateBacklinks,
} from "@/lib/backlinks";
import {
  REVIEWS_REPO_PATH,
  type CustomerReview,
  validateReviews,
} from "@/lib/reviews";
import { parseMarkdownPost, type BlogPost } from "@/lib/blog-markdown";
import { isValidSlug } from "@/lib/blog-utils";

export interface GitHubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  contentPath: string;
  mediaPath: string;
}

export class GitHubApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

export function getGitHubConfig(): GitHubConfig {
  const token = process.env.GITHUB_TOKEN?.trim();
  const owner = process.env.GITHUB_OWNER?.trim();
  const repo = process.env.GITHUB_REPO?.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";
  const contentPath = (process.env.GITHUB_CONTENT_PATH?.trim() || "content/blog").replace(
    /^\/+|\/+$/g,
    ""
  );
  const mediaPath = (process.env.GITHUB_MEDIA_PATH?.trim() || "public/uploads/blog").replace(
    /^\/+|\/+$/g,
    ""
  );

  const missing: string[] = [];
  if (!token) missing.push("GITHUB_TOKEN");
  if (!owner) missing.push("GITHUB_OWNER");
  if (!repo) missing.push("GITHUB_REPO");

  if (missing.length > 0) {
    throw new GitHubApiError(
      `Missing required server environment variable(s): ${missing.join(", ")}. Add them in Vercel Project Settings → Environment Variables (or .env.local for local dev).`,
      500
    );
  }

  return {
    token: token!,
    owner: owner!,
    repo: repo!,
    branch,
    contentPath,
    mediaPath,
  };
}

export function verifyAdminAuth(request: Request): { ok: true } | { ok: false; status: number; error: string } {
  const configuredPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!configuredPassword) {
    return {
      ok: false,
      status: 500,
      error:
        "ADMIN_PASSWORD is not configured on the server. Set ADMIN_PASSWORD in Vercel Environment Variables (or .env.local) to protect the blog admin API.",
    };
  }

  const provided = request.headers.get("x-admin-password")?.trim() ?? "";
  if (!provided) {
    return { ok: false, status: 401, error: "Admin password is required." };
  }

  const expectedDigest = crypto.createHash("sha256").update(configuredPassword, "utf8").digest();
  const providedDigest = crypto.createHash("sha256").update(provided, "utf8").digest();

  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return { ok: false, status: 401, error: "Invalid admin password." };
  }

  return { ok: true };
}

function encodeRepoPath(repoPath: string): string {
  return repoPath
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function buildGitHubHeaders(token: string): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "washingmachinerepairinkakinada-blog-admin",
  };
}

function buildContentsUrl(config: GitHubConfig, repoPath: string, includeRef = false): string {
  const base = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${encodeRepoPath(repoPath)}`;
  return includeRef ? `${base}?ref=${encodeURIComponent(config.branch)}` : base;
}

async function parseGitHubErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string };
    if (typeof data?.message === "string" && data.message.trim().length > 0) {
      return data.message;
    }
  } catch {
    // Fallback to HTTP status text
  }
  return response.statusText || "GitHub API request failed";
}

function mapGitHubStatusMessage(status: number, rawMessage: string): string {
  if (status === 401) {
    return `GitHub authentication failed (401): ${rawMessage}. Check that GITHUB_TOKEN is valid and not expired.`;
  }
  if (status === 403) {
    return `GitHub permission denied (403): ${rawMessage}. Ensure GITHUB_TOKEN has Contents read & write permission for this repository.`;
  }
  if (status === 409) {
    return "Conflict detected (409): this file was modified in GitHub since you loaded it. Reload the post and try saving again.";
  }
  return `GitHub API error (${status}): ${rawMessage}`;
}

export interface RepoBlogFileSummary {
  slug: string;
  path: string;
  sha: string;
  htmlUrl: string;
}

export async function listRepoBlogFiles(): Promise<RepoBlogFileSummary[]> {
  const config = getGitHubConfig();
  const url = buildContentsUrl(config, config.contentPath, true);

  const response = await fetch(url, {
    method: "GET",
    headers: buildGitHubHeaders(config.token),
    cache: "no-store",
  });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    const msg = await parseGitHubErrorMessage(response);
    throw new GitHubApiError(mapGitHubStatusMessage(response.status, msg), response.status);
  }

  const items = (await response.json()) as unknown;
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter(
      (item): item is { type: string; name: string; path: string; sha: string; html_url: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        (item as { type?: unknown }).type === "file" &&
        typeof (item as { name?: unknown }).name === "string" &&
        (item as { name: string }).name.endsWith(".md")
    )
    .map((item) => ({
      slug: item.name.replace(/\.md$/, ""),
      path: item.path,
      sha: item.sha,
      htmlUrl: item.html_url,
    }))
    .filter((file) => isValidSlug(file.slug))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export interface RepoBlogFileDetail extends BlogPost {
  path: string;
  sha: string;
  htmlUrl: string;
}

export async function getRepoBlogFile(slug: string): Promise<RepoBlogFileDetail | null> {
  if (!isValidSlug(slug)) {
    throw new GitHubApiError("Invalid blog slug.", 400);
  }

  const config = getGitHubConfig();
  const filePath = `${config.contentPath}/${slug}.md`;
  const url = buildContentsUrl(config, filePath, true);

  const response = await fetch(url, {
    method: "GET",
    headers: buildGitHubHeaders(config.token),
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const msg = await parseGitHubErrorMessage(response);
    throw new GitHubApiError(mapGitHubStatusMessage(response.status, msg), response.status);
  }

  const data = (await response.json()) as {
    content?: string;
    encoding?: string;
    sha: string;
    path: string;
    html_url: string;
  };

  if (!data.content || data.encoding !== "base64") {
    throw new GitHubApiError("Unexpected file encoding returned by GitHub.", 502);
  }

  const rawMarkdown = Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf-8");
  const parsed = parseMarkdownPost(slug, rawMarkdown);

  return {
    ...parsed,
    path: data.path,
    sha: data.sha,
    htmlUrl: data.html_url,
  };
}

export interface UpsertRepoBlogFileResult {
  action: "created" | "updated";
  slug: string;
  path: string;
  sha: string;
  htmlUrl: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
}

export async function upsertRepoBlogFile(params: {
  slug: string;
  markdown: string;
  commitMessage: string;
  sha?: string;
}): Promise<UpsertRepoBlogFileResult> {
  if (!isValidSlug(params.slug)) {
    throw new GitHubApiError(
      "Invalid slug. Use lowercase letters, numbers, and hyphens only.",
      400
    );
  }

  const config = getGitHubConfig();
  const filePath = `${config.contentPath}/${params.slug}.md`;

  let existingSha = params.sha?.trim() || undefined;
  let isUpdate = Boolean(existingSha);

  // If the client did not supply a sha, check GitHub so updating an existing post works cleanly
  if (!existingSha) {
    const lookupRes = await fetch(buildContentsUrl(config, filePath, true), {
      method: "GET",
      headers: buildGitHubHeaders(config.token),
      cache: "no-store",
    });

    if (lookupRes.ok) {
      const existingData = (await lookupRes.json()) as { sha?: string };
      if (typeof existingData.sha === "string") {
        existingSha = existingData.sha;
        isUpdate = true;
      }
    } else if (lookupRes.status !== 404) {
      const msg = await parseGitHubErrorMessage(lookupRes);
      throw new GitHubApiError(mapGitHubStatusMessage(lookupRes.status, msg), lookupRes.status);
    }
  }

  const encodedContent = Buffer.from(params.markdown, "utf-8").toString("base64");

  const payload: Record<string, string> = {
    message: params.commitMessage,
    content: encodedContent,
    branch: config.branch,
  };
  if (existingSha) {
    payload.sha = existingSha;
  }

  const putResponse = await fetch(buildContentsUrl(config, filePath, false), {
    method: "PUT",
    headers: {
      ...buildGitHubHeaders(config.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!putResponse.ok) {
    const msg = await parseGitHubErrorMessage(putResponse);
    throw new GitHubApiError(mapGitHubStatusMessage(putResponse.status, msg), putResponse.status);
  }

  const result = (await putResponse.json()) as {
    content: { path: string; sha: string; html_url: string };
    commit: { sha: string; html_url: string };
  };

  return {
    action: isUpdate ? "updated" : "created",
    slug: params.slug,
    path: result.content.path,
    sha: result.content.sha,
    htmlUrl: result.content.html_url,
    commitSha: result.commit.sha,
    commitUrl: result.commit.html_url,
    branch: config.branch,
  };
}

export interface DeleteRepoBlogFileResult {
  action: "deleted";
  slug: string;
  path: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
}

export async function deleteRepoBlogFile(params: {
  slug: string;
  commitMessage: string;
  sha?: string;
}): Promise<DeleteRepoBlogFileResult> {
  if (!isValidSlug(params.slug)) {
    throw new GitHubApiError(
      "Invalid slug. Use lowercase letters, numbers, and hyphens only.",
      400
    );
  }

  const config = getGitHubConfig();
  const filePath = `${config.contentPath}/${params.slug}.md`;

  let targetSha = params.sha?.trim() || undefined;
  if (!targetSha) {
    const lookupRes = await fetch(buildContentsUrl(config, filePath, true), {
      method: "GET",
      headers: buildGitHubHeaders(config.token),
      cache: "no-store",
    });

    if (lookupRes.status === 404) {
      throw new GitHubApiError("Blog post not found in repository.", 404);
    }
    if (!lookupRes.ok) {
      const msg = await parseGitHubErrorMessage(lookupRes);
      throw new GitHubApiError(mapGitHubStatusMessage(lookupRes.status, msg), lookupRes.status);
    }

    const existingData = (await lookupRes.json()) as { sha?: string };
    if (!existingData.sha) {
      throw new GitHubApiError("Could not determine file SHA from GitHub.", 502);
    }
    targetSha = existingData.sha;
  }

  const deleteResponse = await fetch(buildContentsUrl(config, filePath, false), {
    method: "DELETE",
    headers: {
      ...buildGitHubHeaders(config.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: params.commitMessage,
      sha: targetSha,
      branch: config.branch,
    }),
    cache: "no-store",
  });

  if (!deleteResponse.ok) {
    const msg = await parseGitHubErrorMessage(deleteResponse);
    throw new GitHubApiError(
      mapGitHubStatusMessage(deleteResponse.status, msg),
      deleteResponse.status
    );
  }

  const result = (await deleteResponse.json()) as {
    commit: { sha: string; html_url: string };
  };

  return {
    action: "deleted",
    slug: params.slug,
    path: filePath,
    commitSha: result.commit.sha,
    commitUrl: result.commit.html_url,
    branch: config.branch,
  };
}

const ALLOWED_MEDIA_EXTENSIONS = /\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i;
const VIDEO_EXTENSIONS = /\.(mp4|webm|mov)$/i;
const SAFE_MEDIA_FILENAME = /^[a-z0-9][a-z0-9._-]*\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i;

export interface RepoMediaFileItem {
  filename: string;
  path: string;
  publicUrl: string;
  mediaType: "image" | "video";
  sizeBytes: number;
  sha: string;
  htmlUrl: string;
}

function toPublicMediaUrl(repoPath: string): string {
  const normalized = repoPath.replace(/^\/+/, "");
  if (normalized.startsWith("public/")) {
    return `/${normalized.slice("public/".length)}`;
  }
  return `/${normalized}`;
}

export async function listRepoMediaFiles(): Promise<RepoMediaFileItem[]> {
  const config = getGitHubConfig();
  const url = buildContentsUrl(config, config.mediaPath, true);

  const response = await fetch(url, {
    method: "GET",
    headers: buildGitHubHeaders(config.token),
    cache: "no-store",
  });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    const msg = await parseGitHubErrorMessage(response);
    throw new GitHubApiError(mapGitHubStatusMessage(response.status, msg), response.status);
  }

  const items = (await response.json()) as unknown;
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter(
      (
        item
      ): item is {
        type: string;
        name: string;
        path: string;
        size: number;
        sha: string;
        html_url: string;
      } =>
        Boolean(item) &&
        typeof item === "object" &&
        (item as { type?: unknown }).type === "file" &&
        typeof (item as { name?: unknown }).name === "string" &&
        ALLOWED_MEDIA_EXTENSIONS.test((item as { name: string }).name)
    )
    .map((item) => ({
      filename: item.name,
      path: item.path,
      publicUrl: toPublicMediaUrl(item.path),
      mediaType: VIDEO_EXTENSIONS.test(item.name) ? ("video" as const) : ("image" as const),
      sizeBytes: typeof item.size === "number" ? item.size : 0,
      sha: item.sha,
      htmlUrl: item.html_url,
    }))
    .reverse();
}

export interface UploadRepoMediaFileResult {
  action: "created";
  filename: string;
  path: string;
  publicUrl: string;
  mediaType: "image" | "video";
  sizeBytes: number;
  sha: string;
  htmlUrl: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
}

export async function uploadRepoMediaFile(params: {
  filename: string;
  buffer: Buffer;
  commitMessage: string;
}): Promise<UploadRepoMediaFileResult> {
  if (!SAFE_MEDIA_FILENAME.test(params.filename)) {
    throw new GitHubApiError("Invalid or unsupported media filename.", 400);
  }

  const config = getGitHubConfig();
  const filePath = `${config.mediaPath}/${params.filename}`;
  const encodedContent = params.buffer.toString("base64");

  const putResponse = await fetch(buildContentsUrl(config, filePath, false), {
    method: "PUT",
    headers: {
      ...buildGitHubHeaders(config.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: params.commitMessage,
      content: encodedContent,
      branch: config.branch,
    }),
    cache: "no-store",
  });

  if (!putResponse.ok) {
    const msg = await parseGitHubErrorMessage(putResponse);
    throw new GitHubApiError(mapGitHubStatusMessage(putResponse.status, msg), putResponse.status);
  }

  const result = (await putResponse.json()) as {
    content: { path: string; sha: string; html_url: string; size?: number };
    commit: { sha: string; html_url: string };
  };

  return {
    action: "created",
    filename: params.filename,
    path: result.content.path,
    publicUrl: toPublicMediaUrl(result.content.path),
    mediaType: VIDEO_EXTENSIONS.test(params.filename) ? "video" : "image",
    sizeBytes: result.content.size ?? params.buffer.byteLength,
    sha: result.content.sha,
    htmlUrl: result.content.html_url,
    commitSha: result.commit.sha,
    commitUrl: result.commit.html_url,
    branch: config.branch,
  };
}

export interface RepoBacklinksDetail {
  backlinks: BacklinkItem[];
  path: string;
  sha: string | null;
  htmlUrl: string | null;
}

export async function getRepoBacklinks(): Promise<RepoBacklinksDetail> {
  const config = getGitHubConfig();
  const url = buildContentsUrl(config, BACKLINKS_REPO_PATH, true);

  const response = await fetch(url, {
    method: "GET",
    headers: buildGitHubHeaders(config.token),
    cache: "no-store",
  });

  if (response.status === 404) {
    return {
      backlinks: [],
      path: BACKLINKS_REPO_PATH,
      sha: null,
      htmlUrl: null,
    };
  }

  if (!response.ok) {
    const msg = await parseGitHubErrorMessage(response);
    throw new GitHubApiError(mapGitHubStatusMessage(response.status, msg), response.status);
  }

  const data = (await response.json()) as {
    content?: string;
    encoding?: string;
    sha: string;
    path: string;
    html_url: string;
  };

  if (!data.content || data.encoding !== "base64") {
    throw new GitHubApiError("Unexpected file encoding returned by GitHub.", 502);
  }

  const rawJson = Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf-8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new GitHubApiError(`${BACKLINKS_REPO_PATH} contains invalid JSON.`, 500);
  }

  const validated = validateBacklinks(parsed);
  if (!validated.ok) {
    throw new GitHubApiError(
      `${BACKLINKS_REPO_PATH} is invalid: ${validated.error}`,
      500
    );
  }

  return {
    backlinks: validated.backlinks,
    path: data.path,
    sha: data.sha,
    htmlUrl: data.html_url,
  };
}

export interface UpdateRepoBacklinksResult {
  backlinks: BacklinkItem[];
  path: string;
  sha: string;
  htmlUrl: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
}

export async function updateRepoBacklinks(params: {
  backlinks: BacklinkItem[];
  sha?: string | null;
  commitMessage: string;
}): Promise<UpdateRepoBacklinksResult> {
  const validated = validateBacklinks(params.backlinks);
  if (!validated.ok) {
    throw new GitHubApiError(validated.error, 400);
  }

  const config = getGitHubConfig();
  let existingSha = params.sha?.trim() || undefined;

  if (!existingSha) {
    const lookupRes = await fetch(buildContentsUrl(config, BACKLINKS_REPO_PATH, true), {
      method: "GET",
      headers: buildGitHubHeaders(config.token),
      cache: "no-store",
    });

    if (lookupRes.ok) {
      const existingData = (await lookupRes.json()) as { sha?: string };
      if (typeof existingData.sha === "string") {
        existingSha = existingData.sha;
      }
    } else if (lookupRes.status !== 404) {
      const msg = await parseGitHubErrorMessage(lookupRes);
      throw new GitHubApiError(mapGitHubStatusMessage(lookupRes.status, msg), lookupRes.status);
    }
  }

  const formattedJson = `${JSON.stringify(validated.backlinks, null, 2)}\n`;
  const encodedContent = Buffer.from(formattedJson, "utf-8").toString("base64");

  const payload: Record<string, string> = {
    message: params.commitMessage,
    content: encodedContent,
    branch: config.branch,
  };
  if (existingSha) {
    payload.sha = existingSha;
  }

  const putResponse = await fetch(buildContentsUrl(config, BACKLINKS_REPO_PATH, false), {
    method: "PUT",
    headers: {
      ...buildGitHubHeaders(config.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!putResponse.ok) {
    const msg = await parseGitHubErrorMessage(putResponse);
    throw new GitHubApiError(mapGitHubStatusMessage(putResponse.status, msg), putResponse.status);
  }

  const result = (await putResponse.json()) as {
    content: { path: string; sha: string; html_url: string };
    commit: { sha: string; html_url: string };
  };

  return {
    backlinks: validated.backlinks,
    path: result.content.path,
    sha: result.content.sha,
    htmlUrl: result.content.html_url,
    commitSha: result.commit.sha,
    commitUrl: result.commit.html_url,
    branch: config.branch,
  };
}

export interface RepoReviewsDetail {
  reviews: CustomerReview[];
  path: string;
  sha: string | null;
  htmlUrl: string | null;
}

export async function getRepoReviews(): Promise<RepoReviewsDetail> {
  const config = getGitHubConfig();
  const url = buildContentsUrl(config, REVIEWS_REPO_PATH, true);

  const response = await fetch(url, {
    method: "GET",
    headers: buildGitHubHeaders(config.token),
    cache: "no-store",
  });

  if (response.status === 404) {
    return {
      reviews: [],
      path: REVIEWS_REPO_PATH,
      sha: null,
      htmlUrl: null,
    };
  }

  if (!response.ok) {
    const msg = await parseGitHubErrorMessage(response);
    throw new GitHubApiError(mapGitHubStatusMessage(response.status, msg), response.status);
  }

  const data = (await response.json()) as {
    content?: string;
    encoding?: string;
    sha: string;
    path: string;
    html_url: string;
  };

  if (!data.content || data.encoding !== "base64") {
    throw new GitHubApiError("Unexpected file encoding returned by GitHub.", 502);
  }

  const rawJson = Buffer.from(data.content.replace(/\n/g, ""), "base64")
    .toString("utf-8")
    .replace(/^\uFEFF/, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new GitHubApiError(`${REVIEWS_REPO_PATH} contains invalid JSON.`, 500);
  }

  const validated = validateReviews(parsed);
  if (!validated.ok) {
    throw new GitHubApiError(`${REVIEWS_REPO_PATH} is invalid: ${validated.error}`, 500);
  }

  return {
    reviews: validated.reviews,
    path: data.path,
    sha: data.sha,
    htmlUrl: data.html_url,
  };
}

export interface UpdateRepoReviewsResult {
  reviews: CustomerReview[];
  path: string;
  sha: string;
  htmlUrl: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
}

export async function updateRepoReviews(params: {
  reviews: CustomerReview[];
  sha?: string | null;
  commitMessage: string;
}): Promise<UpdateRepoReviewsResult> {
  const validated = validateReviews(params.reviews);
  if (!validated.ok) {
    throw new GitHubApiError(validated.error, 400);
  }

  const config = getGitHubConfig();
  let existingSha = params.sha?.trim() || undefined;

  if (!existingSha) {
    const lookupRes = await fetch(buildContentsUrl(config, REVIEWS_REPO_PATH, true), {
      method: "GET",
      headers: buildGitHubHeaders(config.token),
      cache: "no-store",
    });

    if (lookupRes.ok) {
      const existingData = (await lookupRes.json()) as { sha?: string };
      if (typeof existingData.sha === "string") {
        existingSha = existingData.sha;
      }
    } else if (lookupRes.status !== 404) {
      const msg = await parseGitHubErrorMessage(lookupRes);
      throw new GitHubApiError(mapGitHubStatusMessage(lookupRes.status, msg), lookupRes.status);
    }
  }

  const formattedJson = `${JSON.stringify(validated.reviews, null, 2)}\n`;
  const encodedContent = Buffer.from(formattedJson, "utf-8").toString("base64");

  const payload: Record<string, string> = {
    message: params.commitMessage,
    content: encodedContent,
    branch: config.branch,
  };
  if (existingSha) {
    payload.sha = existingSha;
  }

  const putResponse = await fetch(buildContentsUrl(config, REVIEWS_REPO_PATH, false), {
    method: "PUT",
    headers: {
      ...buildGitHubHeaders(config.token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!putResponse.ok) {
    const msg = await parseGitHubErrorMessage(putResponse);
    throw new GitHubApiError(mapGitHubStatusMessage(putResponse.status, msg), putResponse.status);
  }

  const result = (await putResponse.json()) as {
    content: { path: string; sha: string; html_url: string };
    commit: { sha: string; html_url: string };
  };

  return {
    reviews: validated.reviews,
    path: result.content.path,
    sha: result.content.sha,
    htmlUrl: result.content.html_url,
    commitSha: result.commit.sha,
    commitUrl: result.commit.html_url,
    branch: config.branch,
  };
}
