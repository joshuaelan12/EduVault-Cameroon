'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

/** Renders AI answers. Raw HTML in the text is ignored (react-markdown default). */
export default function Markdown({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('space-y-2.5 break-words text-sm leading-relaxed', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h3 className="pt-1 text-base font-bold">{children}</h3>,
          h2: ({ children }) => <h3 className="pt-1 text-base font-bold">{children}</h3>,
          h3: ({ children }) => <h4 className="pt-1 font-semibold">{children}</h4>,
          h4: ({ children }) => <h4 className="pt-1 font-semibold">{children}</h4>,
          p: ({ children }) => <p>{children}</p>,
          ul: ({ children }) => <ul className="ml-5 list-disc space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="ml-5 list-decimal space-y-1">{children}</ol>,
          strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
          code: ({ children }) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">{children}</code>,
          pre: ({ children }) => <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">{children}</pre>,
          blockquote: ({ children }) => <blockquote className="border-l-4 border-primary/30 pl-3 italic text-muted-foreground">{children}</blockquote>,
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="border bg-muted px-2 py-1 text-left font-semibold">{children}</th>,
          td: ({ children }) => <td className="border px-2 py-1 align-top">{children}</td>,
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-primary underline">
              {children}
            </a>
          ),
          img: () => null,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
