import React, { useState } from 'react';
import { Check, Copy, ExternalLink, FileCode, FileText, Globe, Image as ImageIcon } from 'lucide-react';
import { EdithWebCitation } from '../../utils/edithEngine';

interface EdithMarkdownRendererProps {
  content: string;
  citations?: EdithWebCitation[];
  attachments?: Array<{
    id: string;
    name: string;
    mimeType: string;
    sizeBytes: number;
    kind: 'image' | 'text' | 'pdf' | 'code';
    previewSnippet?: string;
    dataUrl?: string;
  }>;
  isUser?: boolean;
}

const CodeBlockView: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="my-2.5 rounded-xl overflow-hidden border border-white/15 bg-[#08090D] text-slate-100">
      <div className="flex items-center justify-between px-3 py-1.5 bg-white/[0.05] border-b border-white/10 text-[11px] font-mono text-slate-400">
        <span className="uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 text-xs font-mono overflow-x-auto leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Split by inline code `...`, bold **...**, or markdown links [label](url)
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-white/10 border border-white/10 font-mono text-[11px] text-sky-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-300 underline hover:text-sky-200 inline-flex items-center gap-0.5"
        >
          <span>{linkMatch[1]}</span>
          <ExternalLink className="w-3 h-3 inline" />
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const EdithMarkdownRenderer: React.FC<EdithMarkdownRendererProps> = ({
  content,
  citations,
  attachments,
  isUser = false,
}) => {
  // Split content into fenced code blocks vs standard markdown blocks
  const segments: Array<{ type: 'code' | 'text'; lang?: string; value: string }> = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: content.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: 'code',
      lang: match[1] || 'code',
      value: match[2].replace(/\n$/, ''),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push({
      type: 'text',
      value: content.slice(lastIndex),
    });
  }

  const renderTextBlock = (raw: string, blockIdx: number) => {
    const lines = raw.split('\n');
    const elements: React.ReactNode[] = [];
    let tableRows: string[][] = [];

    const flushTable = (keyPrefix: string) => {
      if (tableRows.length === 0) return;
      const header = tableRows[0];
      const body = tableRows.slice(1).filter((r) => !r.every((cell) => /^[-:\s]+$/.test(cell)));
      elements.push(
        <div key={keyPrefix} className="my-2.5 overflow-x-auto rounded-xl border border-white/15">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-white/[0.07] border-b border-white/15 text-slate-200">
                {header.map((cell, cIdx) => (
                  <th key={cIdx} className="py-2 px-3 font-semibold">
                    {renderInlineFormatting(cell.trim())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {body.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-white/[0.03]">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2 px-3 text-slate-300">
                      {renderInlineFormatting(cell.trim())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
    };

    lines.forEach((line, lIdx) => {
      const trimmed = line.trim();

      // Table row detection
      if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 2) {
        const cells = trimmed
          .slice(1, -1)
          .split('|')
          .map((c) => c.trim());
        tableRows.push(cells);
        return;
      } else if (tableRows.length > 0) {
        flushTable(`tbl-${blockIdx}-${lIdx}`);
      }

      if (!trimmed) {
        elements.push(<div key={`sp-${blockIdx}-${lIdx}`} className="h-2" />);
        return;
      }

      if (trimmed.startsWith('### ')) {
        elements.push(
          <h4
            key={`h3-${blockIdx}-${lIdx}`}
            className="font-serif font-bold text-sm sm:text-base text-white mt-2.5 mb-1 tracking-tight"
          >
            {renderInlineFormatting(trimmed.slice(4))}
          </h4>
        );
        return;
      }

      if (trimmed.startsWith('## ')) {
        elements.push(
          <h3
            key={`h2-${blockIdx}-${lIdx}`}
            className="font-serif font-bold text-base sm:text-lg text-white mt-3 mb-1.5 tracking-tight"
          >
            {renderInlineFormatting(trimmed.slice(3))}
          </h3>
        );
        return;
      }

      if (trimmed.startsWith('# ')) {
        elements.push(
          <h2
            key={`h1-${blockIdx}-${lIdx}`}
            className="font-serif font-bold text-lg sm:text-xl text-white mt-3 mb-1.5 tracking-tight"
          >
            {renderInlineFormatting(trimmed.slice(2))}
          </h2>
        );
        return;
      }

      if (/^[-*•]\s+/.test(trimmed)) {
        elements.push(
          <div
            key={`li-${blockIdx}-${lIdx}`}
            className="flex items-start gap-2 pl-1 py-0.5 text-slate-200"
          >
            <span className="text-slate-400 mt-1 text-[10px]">•</span>
            <span className="flex-1 leading-relaxed">
              {renderInlineFormatting(trimmed.replace(/^[-*•]\s+/, ''))}
            </span>
          </div>
        );
        return;
      }

      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numMatch) {
        elements.push(
          <div
            key={`ol-${blockIdx}-${lIdx}`}
            className="flex items-start gap-2 pl-1 py-0.5 text-slate-200"
          >
            <span className="font-mono text-[11px] text-slate-400 mt-0.5 shrink-0">
              {numMatch[1]}.
            </span>
            <span className="flex-1 leading-relaxed">{renderInlineFormatting(numMatch[2])}</span>
          </div>
        );
        return;
      }

      elements.push(
        <p key={`p-${blockIdx}-${lIdx}`} className="leading-relaxed">
          {renderInlineFormatting(line)}
        </p>
      );
    });

    if (tableRows.length > 0) {
      flushTable(`tbl-end-${blockIdx}`);
    }

    return elements;
  };

  return (
    <div className="space-y-2">
      {/* Attached Files Cards */}
      {attachments && attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.08] border border-white/15 max-w-xs"
            >
              {att.kind === 'image' && att.dataUrl ? (
                <img
                  src={att.dataUrl}
                  alt={att.name}
                  className="w-10 h-10 rounded-lg object-cover border border-white/20 shrink-0"
                />
              ) : att.kind === 'code' ? (
                <div className="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shrink-0">
                  <FileCode className="w-4 h-4 text-sky-300" />
                </div>
              ) : att.kind === 'image' ? (
                <div className="w-9 h-9 rounded-lg bg-purple-500/20 border border-purple-400/30 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-4 h-4 text-purple-300" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-emerald-300" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-white truncate">{att.name}</div>
                <div className="text-[10px] font-mono text-slate-400">
                  {(att.sizeBytes / 1024).toFixed(1)} KB · {att.kind.toUpperCase()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Message Content */}
      <div className={isUser ? 'text-white' : 'text-slate-100'}>
        {segments.map((seg, idx) =>
          seg.type === 'code' ? (
            <CodeBlockView key={idx} language={seg.lang || 'code'} code={seg.value} />
          ) : (
            <React.Fragment key={idx}>{renderTextBlock(seg.value, idx)}</React.Fragment>
          )
        )}
      </div>

      {/* Web Search Grounding Citations */}
      {citations && citations.length > 0 && (
        <div className="pt-2.5 mt-2.5 border-t border-white/10 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-sky-300">
            <Globe className="w-3 h-3" />
            <span>Verified Web Sources ({citations.length})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {citations.map((cit, idx) => (
              <a
                key={idx}
                href={cit.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-sky-400/40 text-[11px] text-slate-200 transition-all max-w-[240px]"
              >
                <span className="truncate font-medium group-hover:text-sky-200">
                  {cit.title || cit.domain}
                </span>
                <ExternalLink className="w-2.5 h-2.5 text-slate-400 group-hover:text-sky-300 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
