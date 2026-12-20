import crypto from "crypto";
import path from "path";
import { NextResponse } from "next/server";
import { slugify } from "@/lib/blog-utils";
import {
  GitHubApiError,
  listRepoMediaFiles,
  uploadRepoMediaFile,
  verifyAdminAuth,
} from "@/lib/github";

export const dynamic = "force-dynamic";

const MAX_MEDIA_BYTES = 4 * 1024 * 1024; // 4 MB (fits safely inside Vercel's 4.5 MB limit)

const ALLOWED_MEDIA: Record<string, { type: "image" | "video"; mimes: string[] }> = {
  ".jpg": { type: "image", mimes: ["image/jpeg"] },
  ".jpeg": { type: "image", mimes: ["image/jpeg"] },
  ".png": { type: "image", mimes: ["image/png"] },
  ".webp": { type: "image", mimes: ["image/webp"] },
  ".gif": { type: "image", mimes: ["image/gif"] },
  ".mp4": { type: "video", mimes: ["video/mp4"] },
  ".webm": { type: "video", mimes: ["video/webm"] },
  ".mov": { type: "video", mimes: ["video/quicktime", "video/mp4"] },
};

function buildSafeFilename(originalName: string, ext: string): string {
  const baseName = path.basename(originalName, path.extname(originalName));
  const cleanBase = slugify(baseName).slice(0, 60) || "media";
  const suffix = `${Date.now().toString(36)}-${crypto.randomBytes(2).toString("hex")}`;
  return `${cleanBase}-${suffix}${ext}`;
}

export async function GET(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const files = await listRepoMediaFiles();
    return NextResponse.json({ files });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to list media files from GitHub." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data request." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select an image or video file." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
  }

  if (file.size > MAX_MEDIA_BYTES) {
    return NextResponse.json(
      {
        error:
          "File exceeds the 4 MB upload limit (Vercel serverless payload limit). Compress the file or embed large videos via an external link.",
      },
      { status: 413 }
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  const allowed = ALLOWED_MEDIA[ext];
  if (!allowed) {
    return NextResponse.json(
      {
        error:
          "Unsupported file type. Allowed images: JPG, PNG, WebP, GIF. Allowed videos: MP4, WebM, MOV.",
      },
      { status: 400 }
    );
  }

  if (file.type && !allowed.mimes.includes(file.type.toLowerCase())) {
    return NextResponse.json(
      {
        error: `MIME type "${file.type}" does not match the ${ext} file extension.`,
      },
      { status: 400 }
    );
  }

  const filename = buildSafeFilename(file.name, ext);
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const result = await uploadRepoMediaFile({
      filename,
      buffer,
      commitMessage: `chore(blog-media): upload ${filename}`,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to upload media to GitHub." },
      { status: 500 }
    );
  }
}
