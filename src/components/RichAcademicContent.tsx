import React, { useMemo } from 'react';
import {
  AcademicBlock,
  InlineSpan,
  parseAcademicMarkdownToBlocks,
  parseInlineFormatting,
} from '../utils/academicNoteRenderer';

export const RichInlineText: React.FC<{
  text?: string;
  spans?: InlineSpan[];
  className?: string;
}> = ({ text, spans, className = '' }) => {
  const resolvedSpans = useMemo(() => {
    if (spans) return spans;
    return parseInlineFormatting(text || '');
  }, [text, spans]);

  return (
    <span className={className}>
      {resolvedSpans.map((span, idx) => {
        switch (span.type) {
          case 'bold':
            return (
              <strong
                key={idx}
                className="font-semibold text-[#181623]"
              >
                {span.text}
              </strong>
            );
          case 'italic':
            return (
              <em
                key={idx}
                className="italic text-[#3D3752] font-serif"
              >
                {span.text}
              </em>
            );
          case 'code':
          case 'math':
            return (
              <code
                key={idx}
                className="px-1.5 py-0.5 rounded bg-[#F3EFFF] text-[#281E46] font-mono text-[0.92em]"
              >
                {span.text}
              </code>
            );
          case 'link':
            return (
              <a
                key={idx}
                href={span.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#6948D2] underline underline-offset-2 hover:text-[#4E32B0]"
              >
                {span.text}
              </a>
            );
          default:
            return <React.Fragment key={idx}>{span.text}</React.Fragment>;
        }
      })}
    </span>
  );
};

export const RichAcademicContent: React.FC<{
  content: string;
  className?: string;
  compact?: boolean;
}> = ({ content, className = '', compact = false }) => {
  const blocks: AcademicBlock[] = useMemo(
    () => parseAcademicMarkdownToBlocks(content || ''),
    [content]
  );

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div
      className={`space-y-3.5 text-[#272433] leading-[1.72] ${
        compact ? 'text-xs sm:text-[13.5px]' : 'text-[14px] sm:text-[15px]'
      } ${className}`}
    >
      {blocks.map((block, bIdx) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 2) {
              return (
                <h3
                  key={bIdx}
                  className="font-serif font-bold text-base sm:text-lg text-[#181623] pt-2 pb-1 border-b border-[#EBE4FA]"
                >
                  <RichInlineText spans={block.spans} />
                </h3>
              );
            }
            if (block.level === 3) {
              return (
                <h4
                  key={bIdx}
                  className="font-serif font-bold text-sm sm:text-base text-[#1E1B2E] pt-1.5"
                >
                  <RichInlineText spans={block.spans} />
                </h4>
              );
            }
            return (
              <h5
                key={bIdx}
                className="font-semibold text-xs sm:text-sm uppercase tracking-wider text-[#6246BD] pt-1"
              >
                <RichInlineText spans={block.spans} />
              </h5>
            );
          }

          case 'paragraph':
            return (
              <p key={bIdx} className="text-[#272433] leading-[1.74]">
                <RichInlineText spans={block.spans} />
              </p>
            );

          case 'definitions':
            return (
              <dl
                key={bIdx}
                className="divide-y divide-[#EBE4FA] border-y border-[#EBE4FA] my-2"
              >
                {block.items.map((item, iIdx) => (
                  <div
                    key={iIdx}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                  >
                    <dt className="font-semibold text-[#181623] sm:w-52 shrink-0 text-[13.5px] sm:text-[14px]">
                      <RichInlineText spans={item.termSpans} />
                    </dt>
                    <dd className="text-[#353144] flex-1 leading-[1.68] text-[13.5px] sm:text-[14.5px]">
                      <RichInlineText spans={item.bodySpans} />
                    </dd>
                  </div>
                ))}
              </dl>
            );

          case 'bullet_list':
            return (
              <ul key={bIdx} className="space-y-2 pl-4 list-disc marker:text-[#7857DE]">
                {block.items.map((itemSpans, iIdx) => (
                  <li key={iIdx} className="pl-1 leading-[1.68] text-[#2A2636]">
                    <RichInlineText spans={itemSpans} />
                  </li>
                ))}
              </ul>
            );

          case 'ordered_list':
            return (
              <ol
                key={bIdx}
                className="space-y-2.5 pl-5 list-decimal marker:font-mono marker:font-semibold marker:text-[#6246BD]"
              >
                {block.items.map((itemSpans, iIdx) => (
                  <li key={iIdx} className="pl-1 leading-[1.68] text-[#2A2636]">
                    <RichInlineText spans={itemSpans} />
                  </li>
                ))}
              </ol>
            );

          case 'table':
            return (
              <div
                key={bIdx}
                className="overflow-x-auto rounded-xl border border-[#DFD6F7] my-2.5 bg-white"
              >
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="bg-[#F6F2FF] border-b border-[#DFD6F7]">
                      {block.headers.map((hSpans, hIdx) => (
                        <th
                          key={hIdx}
                          className="py-2.5 px-3 font-semibold text-[#181623] whitespace-nowrap"
                        >
                          <RichInlineText spans={hSpans} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAFA]">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#FAF8FF]">
                        {row.map((cellSpans, cIdx) => (
                          <td
                            key={cIdx}
                            className="py-2 px-3 text-[#2E2A3B] align-top leading-relaxed"
                          >
                            <RichInlineText spans={cellSpans} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'callout':
            return (
              <div
                key={bIdx}
                className="p-3.5 rounded-xl bg-[#F6F2FF] border border-[#E0D6FA] text-[13.5px] text-[#282338]"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#6948D2] block mb-1">
                  {block.label}
                </span>
                <RichInlineText spans={block.spans} />
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
};
