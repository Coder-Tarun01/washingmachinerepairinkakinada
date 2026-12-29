"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  GitCommitHorizontal,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import {
  BACKLINKS_REPO_PATH,
  MAX_BACKLINKS,
  type BacklinkItem,
  isValidBacklinkUrl,
} from "@/lib/backlinks";

interface BacklinksSaveSuccess {
  path: string;
  sha: string;
  htmlUrl: string;
  commitSha: string;
  commitUrl: string;
  branch: string;
}

interface BacklinksAdminManagerProps {
  adminPassword: string;
}

export function BacklinksAdminManager({ adminPassword }: BacklinksAdminManagerProps) {
  const [backlinks, setBacklinks] = useState<BacklinkItem[]>([]);
  const [sha, setSha] = useState<string | null>(null);
  const [commitMessage, setCommitMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<BacklinksSaveSuccess | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  const loadBacklinks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/backlinks", {
        method: "GET",
        headers: {
          "x-admin-password": adminPassword,
        },
        cache: "no-store",
      });
      const data = (await response.json()) as {
        backlinks?: BacklinkItem[];
        sha?: string | null;
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "Failed to load backlinks from GitHub.");
        return;
      }
      setBacklinks(Array.isArray(data.backlinks) ? data.backlinks : []);
      setSha(data.sha ?? null);
      setHasLoaded(true);
    } catch {
      setError("Network error while loading backlinks.");
    } finally {
      setLoading(false);
    }
  }, [adminPassword]);

  useEffect(() => {
    if (!adminPassword) return;
    let cancelled = false;

    async function fetchInitial() {
      try {
        const response = await fetch("/api/admin/backlinks", {
          method: "GET",
          headers: {
            "x-admin-password": adminPassword,
          },
          cache: "no-store",
        });
        const data = (await response.json()) as {
          backlinks?: BacklinkItem[];
          sha?: string | null;
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok) {
          setError(data.error || "Failed to load backlinks from GitHub.");
          return;
        }
        setBacklinks(Array.isArray(data.backlinks) ? data.backlinks : []);
        setSha(data.sha ?? null);
        setHasLoaded(true);
      } catch {
        if (!cancelled) {
          setError("Network error while loading backlinks.");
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

  function handleFieldChange(index: number, field: keyof BacklinkItem, value: string) {
    setBacklinks((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }

  function handleAddRow() {
    setSuccess(null);
    setError(null);
    if (backlinks.length >= MAX_BACKLINKS) {
      setError(`You can have at most ${MAX_BACKLINKS} backlinks.`);
      return;
    }
    setBacklinks((prev) => [...prev, { label: "", href: "https://" }]);
  }

  function handleRemoveRow(index: number) {
    setSuccess(null);
    setBacklinks((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleMoveRow(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= backlinks.length) return;
    setSuccess(null);
    setBacklinks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const cleaned = backlinks.map((item) => ({
      label: item.label.trim(),
      href: item.href.trim(),
    }));

    for (let i = 0; i < cleaned.length; i += 1) {
      if (!cleaned[i].label) {
        setError(`Backlink #${i + 1} is missing a label.`);
        return;
      }
      if (!isValidBacklinkUrl(cleaned[i].href)) {
        setError(
          `Backlink #${i + 1} ("${cleaned[i].label}") must be a valid http:// or https:// URL.`
        );
        return;
      }
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/backlinks", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          backlinks: cleaned,
          sha,
          commitMessage: commitMessage.trim() || undefined,
        }),
      });

      const data = (await response.json()) as BacklinksSaveSuccess & {
        backlinks?: BacklinkItem[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || "Failed to save backlinks to GitHub.");
        return;
      }

      setBacklinks(Array.isArray(data.backlinks) ? data.backlinks : cleaned);
      setSha(data.sha);
      setCommitMessage("");
      setSuccess(data);
    } catch {
      setError("Network error while saving backlinks.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0F172A]">
            <Link2 className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
            <span>Manage Footer Backlinks</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Updates{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[#0F172A]">
              {BACKLINKS_REPO_PATH}
            </code>{" "}
            (&ldquo;Other Appliance Services in Kakinada&rdquo; in the site footer).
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
              void loadBacklinks();
            }}
            disabled={loading || saving}
            title="Refresh backlinks from GitHub"
            aria-label="Refresh backlinks from GitHub"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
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
              <p className="font-bold">
                Backlinks saved to{" "}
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
                Vercel has been triggered to rebuild and redeploy your site. Updated footer links
                will appear once the deployment finishes.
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

      <div className="mt-6 space-y-4">
        {loading && !hasLoaded ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Loading backlinks from GitHub…</span>
          </div>
        ) : backlinks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-semibold text-slate-700">No backlinks configured yet.</p>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;Add Backlink&rdquo; below to add a footer link.
            </p>
          </div>
        ) : (
          backlinks.map((item, index) => {
            const urlValid = !item.href.trim() || isValidBacklinkUrl(item.href.trim());
            return (
              <div
                key={index}
                className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-5">
                  <label
                    htmlFor={`backlink-label-${index}`}
                    className="block text-xs font-bold text-slate-700"
                  >
                    Link Label #{index + 1}
                  </label>
                  <input
                    id={`backlink-label-${index}`}
                    type="text"
                    required
                    maxLength={120}
                    value={item.label}
                    onChange={(e) => handleFieldChange(index, "label", e.target.value)}
                    placeholder="e.g., AC Repair in Kakinada"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label
                    htmlFor={`backlink-url-${index}`}
                    className="block text-xs font-bold text-slate-700"
                  >
                    URL
                  </label>
                  <input
                    id={`backlink-url-${index}`}
                    type="url"
                    required
                    maxLength={500}
                    value={item.href}
                    onChange={(e) => handleFieldChange(index, "href", e.target.value)}
                    placeholder="https://example.com/"
                    className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 font-mono text-xs text-[#0F172A] shadow-xs outline-none transition focus:ring-2 sm:text-sm ${
                      urlValid
                        ? "border-slate-300 focus:border-[#0284C7] focus:ring-sky-200"
                        : "border-red-400 focus:border-red-500 focus:ring-red-100"
                    }`}
                  />
                </div>

                <div className="flex items-center justify-end gap-1 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => handleMoveRow(index, -1)}
                    disabled={index === 0 || saving}
                    title="Move up"
                    aria-label={`Move backlink ${index + 1} up`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveRow(index, 1)}
                    disabled={index === backlinks.length - 1 || saving}
                    title="Move down"
                    aria-label={`Move backlink ${index + 1} down`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {isValidBacklinkUrl(item.href.trim()) ? (
                    <a
                      href={item.href.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open link in new tab"
                      aria-label={`Open ${item.label || `backlink ${index + 1}`}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-sky-50 hover:text-[#0369A1]"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(index)}
                    disabled={saving}
                    title="Remove backlink"
                    aria-label={`Remove ${item.label || `backlink ${index + 1}`}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })
        )}

        <div>
          <button
            type="button"
            onClick={handleAddRow}
            disabled={saving || backlinks.length >= MAX_BACKLINKS}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2.5 text-sm font-bold text-[#0369A1] ring-1 ring-sky-200 transition hover:bg-sky-100 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Backlink</span>
          </button>
        </div>

        <div className="pt-2">
          <label
            htmlFor="backlinks-commit-message"
            className="block text-sm font-bold text-slate-800"
          >
            Commit Message <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="backlinks-commit-message"
            type="text"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            placeholder="chore(backlinks): update footer sister website backlinks"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-xs outline-none transition focus:border-[#0284C7] focus:ring-2 focus:ring-sky-200"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <p className="text-xs text-slate-500">
          Commits directly to <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">{BACKLINKS_REPO_PATH}</code> and triggers a Vercel rebuild.
        </p>
        <button
          type="submit"
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0369A1] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving to GitHub…</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Backlinks to GitHub</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
