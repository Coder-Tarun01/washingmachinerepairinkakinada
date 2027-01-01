"use client";

import { useState, useEffect, useMemo, useRef, FormEvent, DragEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Film,
  GitCommitHorizontal,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  LogOut,
  PencilLine,
  RefreshCw,
  Send,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import {
  estimateReadingTime,
  getTodayIsoDate,
  isValidSlug,
  slugify,
} from "@/lib/blog-utils";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { BacklinksAdminManager } from "@/components/BacklinksAdminManager";
import { ReviewsAdminManager } from "@/components/ReviewsAdminManager";

interface RepoFileItem {
  slug: string;
  path: string;
  sha: string;
  htmlUrl: string;
}

interface PublishSuccess {
  action: "created" | "updated" | "deleted";
  slug: string;
  renamedFrom?: string;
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

interface MediaFileItem {
  filename: string;
  path: string;
  publicUrl: string;
  mediaType: "image" | "video";
  sizeBytes: number;
  sha?: string;
  htmlUrl?: string;
  localPreviewUrl?: string;
  commitUrl?: string;
}

const MAX_MEDIA_BYTES = 4 * 1024 * 1024;
const ALLOWED_MEDIA_EXTENSIONS = /\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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
  const [showPassword, setShowPassword] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [activeSection, setActiveSection] = useState<"blog" | "reviews" | "backlinks">("blog");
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

  const [mediaFiles, setMediaFiles] = useState<MediaFileItem[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [selectedMediaFile, setSelectedMediaFile] = useState<File | null>(null);
  const [mediaAlt, setMediaAlt] = useState("");
  const [mediaUploading, setMediaUploading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [mediaSuccess, setMediaSuccess] = useState<MediaFileItem | null>(null);
  const [isDraggingMedia, setIsDraggingMedia] = useState(false);
  const [copiedMediaUrl, setCopiedMediaUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const editorFormRef = useRef<HTMLFormElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const localObjectUrlsRef = useRef<string[]>([]);

  const readingTime = estimateReadingTime(content);
  const slugValid = slug.length === 0 || isValidSlug(slug);
  const isRenamingSlug = Boolean(
    editingSlug && slug.trim().toLowerCase() && slug.trim().toLowerCase() !== editingSlug
  );

  useEffect(() => {
    const urls = localObjectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const selectedPreviewUrl = useMemo(() => {
    if (!selectedMediaFile) return null;
    return URL.createObjectURL(selectedMediaFile);
  }, [selectedMediaFile]);

  useEffect(() => {
    if (!selectedPreviewUrl) return;
    return () => {
      URL.revokeObjectURL(selectedPreviewUrl);
    };
  }, [selectedPreviewUrl]);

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

  async function fetchMediaList(password: string): Promise<void> {
    setMediaLoading(true);
    try {
      const response = await fetch("/api/admin/media", {
        method: "GET",
        headers: {
          "x-admin-password": password,
        },
        cache: "no-store",
      });
      if (!response.ok) return;
      const data = (await response.json()) as { files?: MediaFileItem[] };
      if (Array.isArray(data.files)) {
        setMediaFiles((prev) => {
          const previewByUrl = new Map(
            prev
              .filter((item) => item.localPreviewUrl)
              .map((item) => [item.publicUrl, item.localPreviewUrl])
          );
          return data.files!.map((file) => ({
            ...file,
            localPreviewUrl: previewByUrl.get(file.publicUrl),
          }));
        });
      }
    } catch {
      // Non-blocking: editor remains usable even if media list refresh fails
    } finally {
      setMediaLoading(false);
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
    const trimmedPassword = adminPassword.trim();
    const ok = await fetchPostList(trimmedPassword);
    if (ok) {
      setIsUnlocked(true);
      setShowPassword(false);
      void fetchMediaList(trimmedPassword);
    }
    setAuthLoading(false);
  }

  function handleLock() {
    localObjectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    localObjectUrlsRef.current = [];
    setIsUnlocked(false);
    setActiveSection("blog");
    setAdminPassword("");
    setShowPassword(false);
    setPosts([]);
    setMediaFiles([]);
    setSelectedMediaFile(null);
    setMediaAlt("");
    setMediaError(null);
    setMediaSuccess(null);
    setDeleteTarget(null);
    setAuthError(null);
    setError(null);
    setSuccess(null);
  }

  function insertMediaIntoContent(item: {
    publicUrl: string;
    mediaType: "image" | "video";
    filename: string;
    alt?: string;
  }) {
    const fallbackAlt = item.filename
      .replace(/\.[^.]+$/, "")
      .replace(/-[a-z0-9]+-[a-f0-9]{4}$/i, "")
      .replace(/[-_]+/g, " ")
      .trim();
    const cleanAlt = (item.alt?.trim() || fallbackAlt || (item.mediaType === "video" ? "Video" : "Image")).replace(/[\[\]]/g, "");
    const snippet = `![${cleanAlt}](${item.publicUrl})`;

    const textarea = contentTextareaRef.current;
    if (editorTab === "write" && textarea) {
      const start = textarea.selectionStart ?? content.length;
      const end = textarea.selectionEnd ?? content.length;
      const prefix = start > 0 && !content.slice(0, start).endsWith("\n") ? "\n\n" : "";
      const suffix = end < content.length && !content.slice(end).startsWith("\n") ? "\n\n" : "";
      const nextValue = `${content.slice(0, start)}${prefix}${snippet}${suffix}${content.slice(end)}`;
      setContent(nextValue);
      requestAnimationFrame(() => {
        textarea.focus();
        const cursor = start + prefix.length + snippet.length;
        textarea.setSelectionRange(cursor, cursor);
      });
    } else {
      setContent((prev) => (prev.trim() ? `${prev.trimEnd()}\n\n${snippet}\n` : `${snippet}\n`));
      setEditorTab("write");
    }
  }

  function validateAndSelectMedia(file: File | null) {
    setMediaError(null);
    setMediaSuccess(null);
    if (!file) {
      setSelectedMediaFile(null);
      return;
    }
    if (!ALLOWED_MEDIA_EXTENSIONS.test(file.name)) {
      setMediaError(
        "Unsupported file type. Upload JPG, PNG, WebP, GIF images or MP4, WebM, MOV videos."
      );
      return;
    }
    if (file.size === 0) {
      setMediaError("The selected file is empty.");
      return;
    }
    if (file.size > MAX_MEDIA_BYTES) {
      setMediaError(
        `File is ${formatBytes(file.size)}. Maximum upload size is 4 MB (Vercel serverless limit). Compress the file or link a hosted video.`
      );
      return;
    }
    setSelectedMediaFile(file);
  }

  function handleMediaDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDraggingMedia(false);
    const droppedFile = e.dataTransfer.files?.[0] ?? null;
    validateAndSelectMedia(droppedFile);
  }

  async function handleUploadMedia(autoInsert: boolean) {
    if (!selectedMediaFile) {
      setMediaError("Please choose an image or video file first.");
      return;
    }

    setMediaUploading(true);
    setMediaError(null);
    setMediaSuccess(null);

    const formData = new FormData();
    formData.append("file", selectedMediaFile);

    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        headers: {
          "x-admin-password": adminPassword.trim(),
        },
        body: formData,
      });

      const data = (await response.json()) as MediaFileItem & {
        error?: string;
        commitUrl?: string;
      };

      if (!response.ok) {
        setMediaError(data.error || "Failed to upload media to GitHub.");
        return;
      }

      const localPreviewUrl = URL.createObjectURL(selectedMediaFile);
      localObjectUrlsRef.current.push(localPreviewUrl);

      const uploadedItem: MediaFileItem = {
        ...data,
        localPreviewUrl,
      };

      setMediaFiles((prev) => [
        uploadedItem,
        ...prev.filter((item) => item.publicUrl !== uploadedItem.publicUrl),
      ]);
      setMediaSuccess(uploadedItem);

      if (autoInsert) {
        insertMediaIntoContent({
          publicUrl: uploadedItem.publicUrl,
          mediaType: uploadedItem.mediaType,
          filename: uploadedItem.filename,
          alt: mediaAlt,
        });
      }

      setSelectedMediaFile(null);
      setMediaAlt("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch {
      setMediaError("Network error while uploading media.");
    } finally {
      setMediaUploading(false);
    }
  }

  async function handleCopyMediaUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedMediaUrl(url);
      setTimeout(() => {
        setCopiedMediaUrl((prev) => (prev === url ? null : prev));
      }, 2000);
    } catch {
      // Clipboard may be unavailable in insecure contexts
    }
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
      requestAnimationFrame(() => {
        editorFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        titleInputRef.current?.focus();
      });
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
          previousSlug: editingSlug ?? undefined,
          previousSha: editingSha ?? undefined,
          content: trimmedContent,
          excerpt: excerpt.trim(),
          category: category.trim(),
          author: author.trim(),
          date: date.trim(),
          sha: editingSlug && editingSlug !== trimmedSlug ? undefined : (editingSha ?? undefined),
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
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-4 pr-11 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                title={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-slate-500 transition hover:text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-sky-200"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        <div role="tablist" aria-label="Admin sections" className="inline-flex flex-wrap gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "blog"}
            onClick={() => setActiveSection("blog")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeSection === "blog"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
            }`}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Blog Posts</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "reviews"}
            onClick={() => setActiveSection("reviews")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeSection === "reviews"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
            }`}
          >
            <Star className="h-4 w-4" aria-hidden="true" />
            <span>Customer Reviews &amp; Ratings</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "backlinks"}
            onClick={() => setActiveSection("backlinks")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeSection === "backlinks"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
            }`}
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
            <span>Backlinks</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleLock}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Lock Admin</span>
        </button>
      </div>

      <div className={activeSection === "reviews" ? "block" : "hidden"}>
        <ReviewsAdminManager adminPassword={adminPassword.trim()} />
      </div>

      <div className={activeSection === "backlinks" ? "block" : "hidden"}>
        <BacklinksAdminManager adminPassword={adminPassword.trim()} />
      </div>

      <div className={activeSection === "blog" ? "grid gap-8 lg:grid-cols-12" : "hidden"}>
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
                const isSelected = Boolean(
                  (editingSlug && editingSlug === post.slug) ||
                    (editingSha && editingSha === post.sha)
                );
                const isLoading = loadingSlug === post.slug;
                return (
                  <div
                    key={post.path}
                    className={`flex items-center gap-0.5 rounded-xl transition ${
                      isSelected
                        ? "bg-[#0F172A] text-white"
                        : "bg-slate-50 text-slate-700 hover:bg-sky-50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void handleLoadPost(post.slug)}
                      disabled={isLoading || deleting}
                      className={`flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold transition ${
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
                      onClick={() => void handleLoadPost(post.slug)}
                      disabled={isLoading || deleting || submitting}
                      title={`Edit ${post.slug}.md`}
                      aria-label={`Edit ${post.slug}.md`}
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition disabled:opacity-50 ${
                        isSelected
                          ? "text-sky-300 hover:bg-white/10 hover:text-white"
                          : "text-slate-400 hover:bg-sky-100 hover:text-[#0369A1]"
                      }`}
                    >
                      <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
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
          ref={editorFormRef}
          onSubmit={handleSubmit}
          className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                {editingSha ? "Edit Existing Post" : "Create New Blog Post"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {editingSlug ? (
                  <>
                    Editing{" "}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[#0F172A]">
                      content/blog/{editingSlug}.md
                    </code>{" "}
                    — update fields below and save to commit to GitHub.
                  </>
                ) : (
                  <>
                    Publishes directly to GitHub via server-side{" "}
                    <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
                      PUT /repos/&#123;owner&#125;/&#123;repo&#125;/contents/&#123;path&#125;
                    </code>
                  </>
                )}
              </p>
            </div>
            {editingSha ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                  Editing SHA: {editingSha.slice(0, 7)}
                </span>
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={submitting || deleting}
                  className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel Edit
                </button>
              </div>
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
                    {success.renamedFrom ? (
                      <>
                        {" "}
                        (renamed from{" "}
                        <code className="rounded bg-emerald-100 px-1 py-0.5 font-mono text-xs">
                          {success.renamedFrom}.md
                        </code>
                        )
                      </>
                    ) : null}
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
                ref={titleInputRef}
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
                ) : isRenamingSlug ? (
                  <span className="ml-2 font-semibold text-amber-700">
                    Will rename from {editingSlug}.md and remove the old file on save.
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
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                      <ImagePlus className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                      <span>Media Upload (Images &amp; Videos)</span>
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Commits files to{" "}
                      <code className="rounded bg-white px-1 py-0.5 font-mono ring-1 ring-slate-200">
                        public/uploads/blog/
                      </code>{" "}
                      (JPG, PNG, WebP, GIF, MP4, WebM, MOV • max 4 MB).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void fetchMediaList(adminPassword.trim())}
                    disabled={mediaLoading}
                    title="Refresh uploaded media"
                    aria-label="Refresh uploaded media"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${mediaLoading ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingMedia(true);
                  }}
                  onDragLeave={() => setIsDraggingMedia(false)}
                  onDrop={handleMediaDrop}
                  className={`mt-3 rounded-xl border-2 border-dashed p-4 text-center transition ${
                    isDraggingMedia
                      ? "border-[#0284C7] bg-sky-50"
                      : "border-slate-300 bg-white hover:border-sky-400"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    id="post-media-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    onChange={(e) => validateAndSelectMedia(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />

                  {selectedMediaFile ? (
                    <div className="flex flex-col items-center gap-4 text-left sm:flex-row sm:items-start">
                      <div className="w-full max-w-[180px] shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                        {selectedPreviewUrl && selectedMediaFile.type.startsWith("video/") ? (
                          <video
                            src={selectedPreviewUrl}
                            controls
                            muted
                            playsInline
                            className="h-28 w-full bg-black object-cover"
                          />
                        ) : selectedPreviewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={selectedPreviewUrl}
                            alt="Selected upload preview"
                            className="h-28 w-full object-cover"
                          />
                        ) : null}
                      </div>

                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div>
                          <p className="truncate text-sm font-bold text-[#0F172A]">
                            {selectedMediaFile.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatBytes(selectedMediaFile.size)} •{" "}
                            {selectedMediaFile.type.startsWith("video/") ? "Video" : "Image"}
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="post-media-alt"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Alt Text / Caption <span className="font-normal text-slate-400">(optional)</span>
                          </label>
                          <input
                            id="post-media-alt"
                            type="text"
                            maxLength={140}
                            value={mediaAlt}
                            onChange={(e) => setMediaAlt(e.target.value)}
                            placeholder="e.g., Front load drum cleaning before and after"
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-[#0F172A] outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void handleUploadMedia(true)}
                            disabled={mediaUploading || submitting || deleting}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#075985] disabled:opacity-60"
                          >
                            {mediaUploading ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>Upload &amp; Insert</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleUploadMedia(false)}
                            disabled={mediaUploading || submitting || deleting}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                          >
                            <span>Upload Only</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMediaFile(null);
                              setMediaAlt("");
                              setMediaError(null);
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            disabled={mediaUploading}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="post-media-upload"
                      className="flex cursor-pointer flex-col items-center gap-1.5 py-2"
                    >
                      <div className="flex items-center gap-2 text-[#0369A1]">
                        <ImagePlus className="h-5 w-5" aria-hidden="true" />
                        <Film className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="text-sm font-semibold text-[#0F172A]">
                        Click to choose an image or video, or drag &amp; drop here
                      </span>
                      <span className="text-xs text-slate-500">
                        Images (JPG, PNG, WebP, GIF) or Videos (MP4, WebM, MOV) up to 4 MB
                      </span>
                    </label>
                  )}
                </div>

                {mediaError ? (
                  <div
                    role="alert"
                    className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{mediaError}</span>
                  </div>
                ) : null}

                {mediaSuccess ? (
                  <div
                    role="status"
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      Uploaded{" "}
                      <code className="rounded bg-emerald-100 px-1 py-0.5 font-mono">
                        {mediaSuccess.publicUrl}
                      </code>
                    </span>
                    <span className="text-[11px] text-emerald-800">
                      Available on the live site after Vercel rebuilds.
                      {mediaSuccess.commitUrl ? (
                        <>
                          {" "}
                          <a
                            href={mediaSuccess.commitUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold underline"
                          >
                            View commit
                          </a>
                        </>
                      ) : null}
                    </span>
                  </div>
                ) : null}

                {mediaFiles.length > 0 ? (
                  <div className="mt-4 border-t border-slate-200 pt-3">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Uploaded Media ({mediaFiles.length})
                    </p>
                    <div className="grid max-h-48 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                      {mediaFiles.map((item) => {
                        const previewSrc = item.localPreviewUrl || item.publicUrl;
                        const isCopied = copiedMediaUrl === item.publicUrl;
                        return (
                          <div
                            key={item.publicUrl}
                            className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2"
                          >
                            <div className="h-11 w-14 shrink-0 overflow-hidden rounded bg-slate-100">
                              {item.mediaType === "video" ? (
                                item.localPreviewUrl ? (
                                  <video
                                    src={previewSrc}
                                    muted
                                    playsInline
                                    className="h-full w-full bg-black object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-slate-800 text-white">
                                    <Film className="h-4 w-4" aria-hidden="true" />
                                  </div>
                                )
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={previewSrc}
                                  alt={item.filename}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p
                                className="truncate text-xs font-semibold text-[#0F172A]"
                                title={item.filename}
                              >
                                {item.filename}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {item.mediaType === "video" ? "Video" : "Image"} •{" "}
                                {formatBytes(item.sizeBytes)}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  insertMediaIntoContent({
                                    publicUrl: item.publicUrl,
                                    mediaType: item.mediaType,
                                    filename: item.filename,
                                  })
                                }
                                title="Insert into Markdown content"
                                className="rounded-md bg-sky-50 px-2 py-1 text-[11px] font-bold text-[#0369A1] transition hover:bg-sky-100"
                              >
                                Insert
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleCopyMediaUrl(item.publicUrl)}
                                title="Copy URL path"
                                aria-label={`Copy path for ${item.filename}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A]"
                              >
                                {isCopied ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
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
                  ref={contentTextareaRef}
                  id="post-content"
                  required
                  rows={16}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`## Introduction\n\nWrite your blog post in **Markdown**.\n\n- Tip 1\n- Tip 2\n\n### Need a Washing Machine Technician in Kakinada?\n\nCall or WhatsApp to connect with an available independent local technician.`}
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
    </div>
  );
}
