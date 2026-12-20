"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  FilePlus2,
  FileText,
  GitCommitHorizontal,
  Loader2,
  Lock,
  LogOut,
  PencilLine,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import {
  estimateReadingTime,
  getTodayIsoDate,
  isValidSlug,
  slugify,
} from "@/lib/blog-utils";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

interface RepoFileItem {
  slug: string;
  path: string;
  sha: string;
  htmlUrl: string;
}

interface PublishSuccess {
  action: "created" | "updated" | "deleted";
  slug: string;
  path: string;
  sha?: string;
  htmlUrl?: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
}

interface DeleteTarget {
  slug: string;
  path: string;
  sha?: string;
  title?: string;
}

const DEFAULT_CATEGORIES = [
  "Repair Tips",
  "Maintenance",
  "Troubleshooting",
  "Installation Guide",
  "Kakinada Care Guide",
];

export function BlogAdminForm() {
  const [adminPassword, setAdminPassword] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [posts, setPosts] = useState<RepoFileItem[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [author, setAuthor] = useState<string>(SITE_CONFIG.brandName);
  const [date, setDate] = useState(getTodayIsoDate);
  const [content, setContent] = useState("");
  const [commitMessage, setCommitMessage] = useState("");
  const [editingSha, setEditingSha] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<PublishSuccess | null>(null);

  const readingTime = estimateReadingTime(content);
  const slugValid = slug.length === 0 || isValidSlug(slug);

  useEffect(() => {
    if (!deleteTarget || deleting) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDeleteTarget(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteTarget, deleting]);

  async function fetchPostList(password: string): Promise<boolean> {
    setPostsLoading(true);
    try {
      const response = await fetch("/api/admin/posts", {
        method: "GET",
        headers: {
          "x-admin-password": password,
        },
        cache: "no-store",
      });
      const data = (await response.json()) as {
        files?: RepoFileItem[];
        error?: string;
      };
      if (!response.ok) {
        setAuthError(data.error || "Unable to authenticate.");
        return false;
      }
      setPosts(data.files ?? []);
      setAuthError(null);
      return true;
    } catch {
      setAuthError("Network error while connecting to the admin API.");
      return false;
    } finally {
      setPostsLoading(false);
    }
  }

  async function handleUnlock(e: FormEvent) {
    e.preventDefault();
    if (!adminPassword.trim()) {
      setAuthError("Please enter the admin password.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    const ok = await fetchPostList(adminPassword.trim());
    if (ok) {
      setIsUnlocked(true);
    }
    setAuthLoading(false);
  }

  function handleLock() {
    setIsUnlocked(false);
    setAdminPassword("");
    setPosts([]);
    setDeleteTarget(null);
    setAuthError(null);
    setError(null);
    setSuccess(null);
  }

  function resetForm() {
    setTitle("");
    setSlug("");
    setSlugTouched(false);
    setExcerpt("");
    setCategory(DEFAULT_CATEGORIES[0]);
    setAuthor(SITE_CONFIG.brandName);
    setDate(getTodayIsoDate());
    setContent("");
    setCommitMessage("");
    setEditingSha(null);
    setEditingSlug(null);
    setEditorTab("write");
    setError(null);
    setSuccess(null);
  }

  async function handleLoadPost(targetSlug: string) {
    setLoadingSlug(targetSlug);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(
        `/api/admin/posts/${encodeURIComponent(targetSlug)}`,
        {
          method: "GET",
          headers: {
            "x-admin-password": adminPassword.trim(),
          },
          cache: "no-store",
        }
      );
      const data = (await response.json()) as {
        post?: {
          slug: string;
          title: string;
          excerpt: string;
          category: string;
          author: string;
          date: string;
          content: string;
          sha: string;
        };
        error?: string;
      };
      if (!response.ok || !data.post) {
        setError(data.error || "Failed to load post from GitHub.");
        return;
      }
      setTitle(data.post.title);
      setSlug(data.post.slug);
      setSlugTouched(true);
      setExcerpt(data.post.excerpt);
      setCategory(data.post.category);
      setAuthor(data.post.author);
      setDate(data.post.date);
      setContent(data.post.content);
      setCommitMessage("");
      setEditingSha(data.post.sha);
      setEditingSlug(data.post.slug);
      setEditorTab("write");
    } catch {
      setError("Network error while loading the post.");
    } finally {
      setLoadingSlug(null);
    }
  }

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched && !editingSha) {
      setSlug(slugify(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlugTouched(true);
    setSlug(value.toLowerCase().replace(/\s+/g, "-"));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedTitle = title.trim();
    const trimmedSlug = slug.trim().toLowerCase();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setError("Please enter a post title.");
      return;
    }
    if (!isValidSlug(trimmedSlug)) {
      setError(
        "Slug must contain only lowercase letters, numbers, and single hyphens (e.g., front-load-maintenance-tips)."
      );
      return;
    }
    if (!trimmedContent) {
      setError("Please write some Markdown content for the post.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/posts", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword.trim(),
        },
        body: JSON.stringify({
          title: trimmedTitle,
          slug: trimmedSlug,
          content: trimmedContent,
          excerpt: excerpt.trim(),
          category: category.trim(),
          author: author.trim(),
          date: date.trim(),
          sha: editingSha ?? undefined,
          commitMessage: commitMessage.trim() || undefined,
          isExisting: Boolean(editingSha),
        }),
      });

      const data = (await response.json()) as PublishSuccess & { error?: string };
      if (!response.ok) {
        setError(data.error || "Failed to publish post to GitHub.");
        return;
      }

      setSuccess(data);
      if (data.sha) {
        setEditingSha(data.sha);
        setEditingSlug(data.slug);
      }
      setSlugTouched(true);
      setCommitMessage("");
      await fetchPostList(adminPassword.trim());
    } catch {
      setError("Network error while publishing post.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;

    setDeleting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(
        `/api/admin/posts/${encodeURIComponent(deleteTarget.slug)}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            "x-admin-password": adminPassword.trim(),
          },
          body: JSON.stringify({
            sha: deleteTarget.sha,
            commitMessage: deleteTarget.title
              ? `chore(blog): delete "${deleteTarget.title}" (${deleteTarget.slug}.md)`
              : `chore(blog): delete ${deleteTarget.slug}.md`,
          }),
        }
      );

      const data = (await response.json()) as PublishSuccess & { error?: string };
      if (!response.ok) {
        setError(data.error || "Failed to delete post from GitHub.");
        setDeleteTarget(null);
        return;
      }

      if (
        editingSha &&
        (editingSha === deleteTarget.sha || editingSlug === deleteTarget.slug)
      ) {
        resetForm();
      }
      setDeleteTarget(null);
      setSuccess(data);
      await fetchPostList(adminPassword.trim());
    } catch {
      setError("Network error while deleting post.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-[#0369A1]">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-center text-xl font-extrabold text-[#0F172A]">
          Unlock Blog Admin
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Enter your <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">ADMIN_PASSWORD</code> to create or update Markdown blog posts via GitHub.
        </p>

        <form onSubmit={handleUnlock} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-slate-800"
            >
              Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
            />
          </div>

          {authError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={authLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {authLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Verifying…</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>Unlock Editor</span>
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <aside className="lg:col-span-4 xl:col-span-3">
        <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0F172A]">
              Repository Posts
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void fetchPostList(adminPassword.trim())}
                disabled={postsLoading}
                title="Refresh posts from GitHub"
                aria-label="Refresh posts from GitHub"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${postsLoading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={handleLock}
                title="Lock editor"
                aria-label="Lock editor"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={resetForm}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-50 px-3.5 py-2.5 text-sm font-bold text-[#0369A1] ring-1 ring-sky-200 transition hover:bg-sky-100"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>New Blog Post</span>
          </button>

          <div className="mt-4 max-h-[26rem] space-y-1.5 overflow-y-auto pr-1">
            {postsLoading && posts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Loading posts from GitHub…
              </p>
            ) : posts.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No Markdown posts found yet. Create your first post using the form.
              </p>
            ) : (
              posts.map((post) => {
                const isSelected = Boolean(editingSha && editingSha === post.sha);
                const isLoading = loadingSlug === post.slug;
                return (
                  <div
                    key={post.path}
                    className={`flex items-center gap-1 rounded-xl transition ${
                      isSelected
                        ? "bg-[#0F172A] text-white"
                        : "bg-slate-50 text-slate-700 hover:bg-sky-50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void handleLoadPost(post.slug)}
                      disabled={isLoading || deleting}
                      className={`flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5 text-left text-xs font-semibold transition ${
                        isSelected ? "text-white" : "text-slate-700 hover:text-[#0369A1]"
                      }`}
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                      ) : (
                        <FileText className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                      )}
                      <span className="truncate">{post.slug}.md</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          slug: post.slug,
                          path: post.path,
                          sha: post.sha,
                          title: isSelected && title.trim() ? title.trim() : undefined,
                        })
                      }
                      disabled={deleting || submitting}
                      title={`Delete ${post.slug}.md`}
                      aria-label={`Delete ${post.slug}.md`}
                      className={`mr-1.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition disabled:opacity-50 ${
                        isSelected
                          ? "text-slate-300 hover:bg-red-500/20 hover:text-red-200"
                          : "text-slate-400 hover:bg-red-50 hover:text-red-600"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </aside>

      <div className="lg:col-span-8 xl:col-span-9">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                {editingSha ? "Edit Existing Post" : "Create New Blog Post"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Publishes directly to GitHub via server-side{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
                  PUT /repos/&#123;owner&#125;/&#123;repo&#125;/contents/&#123;path&#125;
                </code>
              </p>
            </div>
            {editingSha ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                Editing SHA: {editingSha.slice(0, 7)}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                New File
              </span>
            )}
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
                  <p className="font-bold">
                    Post{" "}
                    {success.action === "created"
                      ? "published"
                      : success.action === "updated"
                        ? "updated"
                        : "deleted"}{" "}
                    {success.action === "deleted" ? "from" : "to"}{" "}
                    <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-xs">
                      {success.path}
                    </code>{" "}
                    on branch{" "}
                    <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-xs">
                      {success.branch}
                    </code>
                    .
                  </p>
                  <p className="mt-1 text-xs text-emerald-800">
                    {success.action === "deleted" ? (
                      <>
                        Vercel has been triggered to rebuild and redeploy your site.{" "}
                        <code className="rounded bg-emerald-100 px-1 py-0.5 font-mono">
                          /blog/{success.slug}
                        </code>{" "}
                        will be removed once the deployment completes.
                      </>
                    ) : (
                      <>
                        Vercel has been triggered to rebuild and redeploy your site. Your live post will appear at{" "}
                        <Link
                          href={`/blog/${success.slug}`}
                          className="font-bold underline underline-offset-2"
                        >
                          /blog/{success.slug}
                        </Link>{" "}
                        once the deployment completes.
                      </>
                    )}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold">
                    <a
                      href={success.commitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-900 underline underline-offset-2 hover:text-emerald-700"
                    >
                      <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Commit {success.commitSha.slice(0, 7)}</span>
                    </a>
                    {success.htmlUrl ? (
                      <a
                        href={success.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-900 underline underline-offset-2 hover:text-emerald-700"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View File on GitHub</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="post-title"
                className="block text-sm font-bold text-slate-800"
              >
                Title <span className="text-red-600">*</span>
              </label>
              <input
                id="post-title"
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., 5 Signs Your Front Load Washing Machine Needs Drum Descaling"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="post-slug"
                className="block text-sm font-bold text-slate-800"
              >
                Slug <span className="text-red-600">*</span>
              </label>
              <input
                id="post-slug"
                type="text"
                required
                maxLength={100}
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="e.g., front-load-drum-descaling-signs"
                className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 font-mono text-sm text-[#0F172A] shadow-xs outline-none transition focus:ring-2 ${
                  slugValid
                    ? "border-slate-300 focus:border-[#0284C7] focus:ring-sky-200"
                    : "border-red-400 focus:border-red-500 focus:ring-red-100"
                }`}
              />
              <p className="mt-1.5 text-xs text-slate-500">
                File path:{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                  content/blog/{slug || "your-post-slug"}.md
                </code>
                {!slugValid ? (
                  <span className="ml-2 font-semibold text-red-600">
                    Use lowercase letters, numbers, and single hyphens only.
                  </span>
                ) : null}
              </p>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="post-excerpt"
                className="block text-sm font-bold text-slate-800"
              >
                Excerpt / SEO Summary
              </label>
              <input
                id="post-excerpt"
                type="text"
                maxLength={280}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Short summary shown on the blog listing page and search results"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>

            <div>
              <label
                htmlFor="post-category"
                className="block text-sm font-bold text-slate-800"
              >
                Category
              </label>
              <input
                id="post-category"
                type="text"
                list="blog-categories"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
              <datalist id="blog-categories">
                {DEFAULT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="post-date"
                className="block text-sm font-bold text-slate-800"
              >
                Publish Date
              </label>
              <input
                id="post-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>

            <div>
              <label
                htmlFor="post-author"
                className="block text-sm font-bold text-slate-800"
              >
                Author
              </label>
              <input
                id="post-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>

            <div>
              <label
                htmlFor="post-commit-message"
                className="block text-sm font-bold text-slate-800"
              >
                Commit Message <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="post-commit-message"
                type="text"
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder="Auto-generated if left blank"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="post-content"
                  className="block text-sm font-bold text-slate-800"
                >
                  Content (Markdown) <span className="text-red-600">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    ~{readingTime} min read
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setEditorTab("write")}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition ${
                        editorTab === "write"
                          ? "bg-white text-[#0F172A] shadow-xs"
                          : "text-slate-600 hover:text-[#0F172A]"
                      }`}
                    >
                      <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Write</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("preview")}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition ${
                        editorTab === "preview"
                          ? "bg-white text-[#0F172A] shadow-xs"
                          : "text-slate-600 hover:text-[#0F172A]"
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>
              </div>

              {editorTab === "write" ? (
                <textarea
                  id="post-content"
                  required
                  rows={16}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`## Introduction\n\nWrite your blog post in **Markdown**.\n\n- Tip 1\n- Tip 2\n\n### Need Doorstep Service in Kakinada?\n\nCall or WhatsApp our certified technicians anytime.`}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm leading-6 text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
                />
              ) : (
                <div className="mt-2 min-h-[24rem] rounded-xl border border-slate-200 bg-slate-50/70 p-6">
                  {content.trim() ? (
                    <MarkdownRenderer content={content} />
                  ) : (
                    <p className="text-sm text-slate-500">
                      Nothing to preview yet. Switch to Write and add Markdown content.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <p className="text-xs text-slate-500">
              Your GitHub token stays strictly on the server inside Vercel Environment Variables.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {editingSha && editingSlug ? (
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({
                      slug: editingSlug,
                      path: `content/blog/${editingSlug}.md`,
                      sha: editingSha,
                      title: title.trim() || undefined,
                    })
                  }
                  disabled={submitting || deleting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete Post</span>
                </button>
              ) : null}
              <button
                type="submit"
                disabled={submitting || deleting || !slugValid}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0369A1] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Publishing to GitHub…</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{editingSha ? "Update Post on GitHub" : "Publish Post to GitHub"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {deleteTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-post-dialog-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3
              id="delete-post-dialog-title"
              className="mt-4 text-lg font-extrabold text-[#0F172A]"
            >
              Delete Blog Post?
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              This will permanently commit the removal of{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-[#0F172A]">
                {deleteTarget.path}
              </code>{" "}
              from GitHub and trigger a Vercel rebuild.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Deleting…</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Delete from GitHub</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
