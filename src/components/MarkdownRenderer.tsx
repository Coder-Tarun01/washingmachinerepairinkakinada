import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="mt-8 mb-4 text-3xl font-extrabold tracking-tight text-[#0F172A] first:mt-0 sm:text-4xl">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-10 mb-3 border-b border-slate-200 pb-2 text-2xl font-extrabold tracking-tight text-[#0F172A] first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-7 mb-2.5 text-xl font-bold tracking-tight text-[#0F172A]">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-6 mb-2 text-lg font-bold text-[#0F172A]">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="my-4 text-base leading-7 text-slate-700">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="my-4 list-disc space-y-2 pl-6 text-base leading-7 text-slate-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-4 list-decimal space-y-2 pl-6 text-base leading-7 text-slate-700">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-6 rounded-r-xl border-l-4 border-[#0284C7] bg-sky-50/70 px-5 py-3 text-slate-700 italic">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => {
    const safeHref =
      href && /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : undefined;
    const isExternal = safeHref ? /^https?:/i.test(safeHref) : false;
    return (
      <a
        href={safeHref}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className="font-semibold text-[#0369A1] underline decoration-sky-300 underline-offset-2 transition-colors hover:text-[#0F172A]"
      >
        {children}
      </a>
    );
  },
  strong: ({ children }) => (
    <strong className="font-bold text-[#0F172A]">{children}</strong>
  ),
  hr: () => <hr className="my-8 border-slate-200" />,
  code: ({ className, children }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return (
        <code className="block font-mono text-sm leading-6 text-slate-100">
          {children}
        </code>
      );
    }
    return (
      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-[#0F172A] ring-1 ring-slate-200">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-6 overflow-x-auto rounded-xl bg-[#0F172A] p-4 shadow-sm">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-slate-100 text-[#0F172A]">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-slate-200 px-4 py-3 font-bold">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-b border-slate-100 px-4 py-3 text-slate-700">{children}</td>
  ),
  img: ({ src, alt }) => {
    const rawSrc = typeof src === "string" ? src.trim() : "";
    const safeSrc = /^(https?:\/\/|\/)/i.test(rawSrc) ? rawSrc : undefined;
    const cleanPath = safeSrc ? safeSrc.split(/[?#]/)[0].toLowerCase() : "";
    const isVideo = /\.(mp4|webm|mov)$/i.test(cleanPath);

    if (isVideo && safeSrc) {
      const mimeType = cleanPath.endsWith(".webm")
        ? "video/webm"
        : cleanPath.endsWith(".mov")
          ? "video/quicktime"
          : "video/mp4";
      return (
        <figure className="my-6">
          <video
            controls
            playsInline
            preload="metadata"
            aria-label={alt || "Embedded video"}
            className="h-auto w-full rounded-xl border border-slate-200 bg-black shadow-xs"
          >
            <source src={safeSrc} type={mimeType} />
            Your browser does not support the video tag.
          </video>
          {alt ? (
            <figcaption className="mt-2 text-center text-xs text-slate-500">
              {alt}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={alt || ""}
        className="my-6 h-auto w-full rounded-xl border border-slate-200 shadow-xs"
        loading="lazy"
      />
    );
  },
};

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="min-w-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
