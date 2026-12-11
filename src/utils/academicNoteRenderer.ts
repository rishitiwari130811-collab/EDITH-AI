/**
 * Pure, deterministic parser, math normalizer, topic-boundary enforcer, and deduplicator
 * for the OFFICER OS — EDITH Intelligent Notes Engine.
 *
 * Ensures zero raw Markdown syntax (**bold**, *italic*, ###, \frac, etc.) is ever exposed
 * literally, removes redundant duplicate bullets, and separates related provisions cleanly.
 */

export type InlineSpan =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'code'; text: string }
  | { type: 'math'; text: string }
  | { type: 'link'; text: string; href: string };

export interface DefinitionEntry {
  term: string;
  meaning: string;
}

export type AcademicBlock =
  | { type: 'heading'; level: 2 | 3 | 4; spans: InlineSpan[] }
  | { type: 'paragraph'; spans: InlineSpan[] }
  | { type: 'definitions'; items: Array<{ termSpans: InlineSpan[]; bodySpans: InlineSpan[] }> }
  | { type: 'bullet_list'; items: InlineSpan[][] }
  | { type: 'ordered_list'; items: InlineSpan[][] }
  | { type: 'table'; headers: InlineSpan[][]; rows: InlineSpan[][][] }
  | { type: 'callout'; label: string; spans: InlineSpan[] };

/**
 * Converts common LaTeX mathematical expressions into clean, readable Unicode mathematical notation
 * so formulas never expose raw backslashes (\sin, \frac, \sqrt, \theta) or clip on mobile screens.
 */
export function normalizeMathNotation(input: string): string {
  if (!input) return '';
  let out = input;

  // Strip display/inline math delimiters $$ and $ while keeping inner math
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
  out = out.replace(/\$([^$\n]+)\$/g, '$1');

  // Text macro first: \text{...} -> ...
  out = out.replace(/\\text\{([^{}]+)\}/g, '$1');

  // Square roots before fractions so \frac{d\sqrt{3}}{2} has inner braces resolved first
  out = out.replace(/\\sqrt\{([^{}]+)\}/g, (_m, inner) => {
    const clean = inner.trim();
    return clean.length <= 2 ? `√${clean}` : `√(${clean})`;
  });

  // Fractions: \frac{a}{b} -> (a) / (b) or a/b when simple (run twice for any nested fractions)
  for (let pass = 0; pass < 2; pass++) {
    out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (_m, num, den) => {
      const cleanNum = num.trim();
      const cleanDen = den.trim();
      const nWrap = /[+\-\s]/.test(cleanNum) ? `(${cleanNum})` : cleanNum;
      const dWrap = /[+\-\s]/.test(cleanDen) ? `(${cleanDen})` : cleanDen;
      return `${nWrap} / ${dWrap}`;
    });
  }

  // Greek letters & trig/math operators
  const replacements: Array<[RegExp, string]> = [
    [/\\sin/g, 'sin '],
    [/\\cos/g, 'cos '],
    [/\\tan/g, 'tan '],
    [/\\sec/g, 'sec '],
    [/\\csc/g, 'csc '],
    [/\\cot/g, 'cot '],
    [/\\theta/g, 'θ'],
    [/\\alpha/g, 'α'],
    [/\\beta/g, 'β'],
    [/\\gamma/g, 'γ'],
    [/\\delta/g, 'Δ'],
    [/\\Delta/g, 'Δ'],
    [/\\pi/g, 'π'],
    [/\\implies/g, '⇒'],
    [/\\Rightarrow/g, '⇒'],
    [/\\iff/g, '⇔'],
    [/\\pm/g, '±'],
    [/\\mp/g, '∓'],
    [/\\times/g, '×'],
    [/\\cdot/g, '·'],
    [/\\leq/g, '≤'],
    [/\\geq/g, '≥'],
    [/\\neq/g, '≠'],
    [/\\approx/g, '≈'],
    [/\^\\circ/g, '°'],
    [/\\circ/g, '°'],
    [/\^2\b/g, '²'],
    [/\^3\b/g, '³'],
  ];

  for (const [pattern, replacement] of replacements) {
    out = out.replace(pattern, replacement);
  }

  // Collapse double spaces created after trig function replacements before symbols like θ
  out = out.replace(/\b(sin|cos|tan|sec|csc|cot)\s+([²³])/g, '$1$2 ');
  out = out.replace(/\b(sin|cos|tan|sec|csc|cot)\s+([θa-zA-Z])/g, '$1 $2');

  return out;
}

/**
 * Strips raw HTML tags and residual unclosed Markdown markers from plain text.
 */
export function stripRawFormattingArtifacts(input: string): string {
  if (!input) return '';
  let text = normalizeMathNotation(input);

  // Strip raw HTML tags like <b>, <i>, <script>, <div>
  text = text.replace(/<\/?[a-zA-Z][^>]*>/g, '');

  // Strip bold/italic markers
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
  text = text.replace(/__([^_]+)__/g, '$1');
  text = text.replace(/\*([^*\n]+)\*/g, '$1');
  text = text.replace(/_([^_\n]+)_/g, '$1');
  text = text.replace(/`([^`\n]+)`/g, '$1');

  // Strip leading heading hashes or duplicate bullets
  text = text.replace(/^#{1,6}\s+/gm, '');
  text = text.replace(/^[•\-*]\s*[•\-*]\s+/gm, '• ');

  // Remove any stray unmatched ** or ###
  text = text.replace(/\*\*/g, '');

  return text.trim();
}

/**
 * Parses inline Markdown (**bold**, *italic*, `code`, [link](url)) into safe structured InlineSpan tokens.
 * Never leaves literal ** or * syntax visible.
 */
export function parseInlineFormatting(rawLine: string): InlineSpan[] {
  if (!rawLine) return [];
  // Sanitize any raw HTML tags first
  const cleaned = normalizeMathNotation(rawLine.replace(/<\/?[a-zA-Z][^>]*>/g, ''));

  const spans: InlineSpan[] = [];
  // Combined token matcher: link | bold | code | italic
  const tokenRegex =
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*\n]+)\*|_([^_\n]+)_/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      const plainPiece = cleaned.slice(lastIndex, match.index).replace(/\*\*/g, '');
      if (plainPiece) spans.push({ type: 'text', text: plainPiece });
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      spans.push({
        type: 'link',
        text: match[1].replace(/\*\*/g, ''),
        href: match[2],
      });
    } else if (match[3] !== undefined || match[4] !== undefined) {
      const boldText = (match[3] ?? match[4] ?? '').replace(/\*/g, '');
      spans.push({ type: 'bold', text: boldText });
    } else if (match[5] !== undefined) {
      spans.push({ type: 'code', text: match[5] });
    } else if (match[6] !== undefined || match[7] !== undefined) {
      const italicText = (match[6] ?? match[7] ?? '').replace(/\*/g, '');
      spans.push({ type: 'italic', text: italicText });
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    const trailing = cleaned.slice(lastIndex).replace(/\*\*/g, '');
    if (trailing) spans.push({ type: 'text', text: trailing });
  }

  return spans.length > 0 ? spans : [{ type: 'text', text: cleaned.replace(/\*\*/g, '') }];
}

/**
 * Parses a Markdown / structured note body into semantic digital-textbook blocks:
 * headings, prose paragraphs, definition lists, bullet/ordered lists, comparison tables, and callouts.
 */
export function parseAcademicMarkdownToBlocks(rawContent: string): AcademicBlock[] {
  if (!rawContent || !rawContent.trim()) return [];

  const lines = rawContent.replace(/\r\n/g, '\n').split('\n');
  const blocks: AcademicBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i].trim();

    if (!rawLine) {
      i++;
      continue;
    }

    // 1. Markdown Table detection: | Header 1 | Header 2 |
    if (rawLine.startsWith('|') && rawLine.endsWith('|') && rawLine.split('|').length >= 3) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const parseRow = (rowStr: string) =>
          rowStr
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => parseInlineFormatting(cell.trim()));

        const headers = parseRow(tableLines[0]);
        const dataLines = tableLines.slice(1).filter((l) => !/^\|[\s\-:|]+\|$/.test(l));
        const rows = dataLines.map(parseRow);
        if (rows.length > 0) {
          blocks.push({ type: 'table', headers, rows });
          continue;
        }
      }
      continue;
    }

    // 2. Markdown Heading: #, ##, ###
    const headingMatch = rawLine.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const hashes = headingMatch[1].length;
      const level: 2 | 3 | 4 = hashes === 1 ? 2 : hashes === 2 ? 3 : 4;
      blocks.push({
        type: 'heading',
        level,
        spans: parseInlineFormatting(headingMatch[2].trim()),
      });
      i++;
      continue;
    }

    // 3. Callout / Blockquote: > Label: text
    if (rawLine.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s*/, ''));
        i++;
      }
      const joined = quoteLines.join(' ');
      blocks.push({
        type: 'callout',
        label: 'Key Insight',
        spans: parseInlineFormatting(joined),
      });
      continue;
    }

    // 4. Bullet or Definition List: •, -, *
    if (/^[•\-*]\s+/.test(rawLine)) {
      const listRawLines: string[] = [];
      while (i < lines.length && /^[•\-*]\s+/.test(lines[i].trim())) {
        // Strip duplicate leading bullets such as "• - "
        const cleanedItem = lines[i]
          .trim()
          .replace(/^[•\-*]\s+(?:[•\-*]\s+)*/, '')
          .trim();
        if (cleanedItem) listRawLines.push(cleanedItem);
        i++;
      }

      // Check if all or most items follow "**Term**: Explanation" definition style
      const defPattern = /^\*\*([^*]+)\*\*\s*:\s*(.+)$/;
      const defMatches = listRawLines.map((l) => l.match(defPattern));
      const allDefinitions =
        listRawLines.length > 0 && defMatches.every((m) => m !== null);

      if (allDefinitions) {
        blocks.push({
          type: 'definitions',
          items: defMatches.map((m) => ({
            termSpans: parseInlineFormatting(m![1].trim()),
            bodySpans: parseInlineFormatting(m![2].trim()),
          })),
        });
      } else {
        blocks.push({
          type: 'bullet_list',
          items: listRawLines.map((item) => parseInlineFormatting(item)),
        });
      }
      continue;
    }

    // 5. Ordered List: 1. , 2.
    if (/^\d+[.)]\s+/.test(rawLine)) {
      const orderedItems: InlineSpan[][] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        const cleanedItem = lines[i].trim().replace(/^\d+[.)]\s+/, '').trim();
        if (cleanedItem) {
          orderedItems.push(parseInlineFormatting(cleanedItem));
        }
        i++;
      }
      if (orderedItems.length > 0) {
        blocks.push({ type: 'ordered_list', items: orderedItems });
      }
      continue;
    }

    // 6. Standalone Definition Line (**Term**: Meaning) vs Standard Editorial Paragraph
    const singleDefMatch = rawLine.match(/^\*\*([^*]{2,55})\*\*\s*:\s*(.+)$/);
    if (singleDefMatch) {
      const defItems: Array<{ termSpans: InlineSpan[]; bodySpans: InlineSpan[] }> = [];
      while (i < lines.length) {
        const m = lines[i].trim().match(/^\*\*([^*]{2,55})\*\*\s*:\s*(.+)$/);
        if (!m) break;
        defItems.push({
          termSpans: parseInlineFormatting(m[1].trim()),
          bodySpans: parseInlineFormatting(m[2].trim()),
        });
        i++;
      }
      blocks.push({ type: 'definitions', items: defItems });
      continue;
    }

    // 7. Standard Editorial Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('|') &&
      !lines[i].trim().startsWith('>') &&
      !/^[•\-*]\s+/.test(lines[i].trim()) &&
      !/^\d+[.)]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        spans: parseInlineFormatting(paraLines.join(' ')),
      });
    }
  }

  return blocks;
}

/**
 * Enforces topic boundaries on a section's text.
 * Specifically detects when a section focused on a bounded Constitutional Article range
 * (e.g., "Right to Equality (Articles 14–18)") contains statements about out-of-range articles
 * (such as Articles 20 & 21) and separates them into `relatedProvisions` instead of mixing them
 * into the main explanation.
 */
export function enforceTopicBoundariesOnContent(
  topicTitle: string,
  rawContent: string
): {
  focusedContent: string;
  separatedRelatedNotes: string[];
} {
  if (!rawContent) return { focusedContent: '', separatedRelatedNotes: [] };

  // Check if topic title specifies an Article range like "Articles 14–18" or "Articles 14-18"
  const rangeMatch = topicTitle.match(/Articles?\s+(\d+)\s*[–\-to]+\s*(\d+)/i);
  if (!rangeMatch) {
    return { focusedContent: rawContent, separatedRelatedNotes: [] };
  }

  const minArt = Number(rangeMatch[1]);
  const maxArt = Number(rangeMatch[2]);

  const lines = rawContent.split(/\r?\n/);
  const keptLines: string[] = [];
  const separatedRelatedNotes: string[] = [];

  for (const line of lines) {
    // Strip broad range references like "Articles 12–35" or "Articles 14–18" first
    // so overarching Part III headers are never treated as out-of-range individual articles
    const lineWithoutBroadRanges = line.replace(
      /\bArticles?\s+\d+\s*(?:[–\-]|to)\s*\d+/gi,
      ''
    );

    const artMentions = Array.from(
      lineWithoutBroadRanges.matchAll(
        /\bArticles?\s+(\d+)(?:\s*(?:&|and|,|aur)\s*(\d+))?\b/gi
      )
    );

    if (artMentions.length > 0) {
      const nums = artMentions
        .flatMap((m) => [Number(m[1]), m[2] ? Number(m[2]) : null])
        .filter((n): n is number => n !== null && !Number.isNaN(n));

      const allOutOfRange =
        nums.length > 0 && nums.every((n) => n < minArt || n > maxArt);

      if (allOutOfRange) {
        separatedRelatedNotes.push(stripRawFormattingArtifacts(line.replace(/^[•\-*]\s*/, '')));
        continue;
      }
    }
    keptLines.push(line);
  }

  return {
    focusedContent: keptLines.join('\n').trim(),
    separatedRelatedNotes,
  };
}

/**
 * Deduplicates candidate summary/formula items against the main explanation prose
 * so the same bullet or sentence is never repeated twice on the same page.
 */
export function deduplicateKeyPointsAgainstProse(
  mainProse: string,
  candidatePoints: string[]
): string[] {
  const normalizedMain = stripRawFormattingArtifacts(mainProse).toLowerCase();
  const seen = new Set<string>();
  const result: string[] = [];

  for (const rawPoint of candidatePoints) {
    const cleaned = stripRawFormattingArtifacts(rawPoint).replace(/^[•\-*]\s*/, '').trim();
    if (!cleaned || cleaned.length < 4) continue;

    const fingerprint = cleaned.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seen.has(fingerprint)) continue;

    // If the candidate point is a verbatim substring of the main prose and longer than 28 chars, skip duplicating it
    if (cleaned.length > 28 && normalizedMain.includes(cleaned.toLowerCase())) {
      continue;
    }

    seen.add(fingerprint);
    result.push(cleaned);
  }

  return result;
}
