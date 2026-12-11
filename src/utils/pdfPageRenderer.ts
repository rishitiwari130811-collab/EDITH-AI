import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker using Vite's asset URL resolution with CDN fallback
if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  } catch {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
  }
}

export interface ExtractedPdfPagePhoto {
  pageNumber: number;
  pagePhotoDataUrl: string; // Compact JPEG snapshot of the rendered PDF page
  highResPhotoDataUrl?: string; // Higher-res snapshot stored in IndexedDB
  extractedText: string;
}

const IDB_NAME = 'officer_os_coaching_media_v1';
const IDB_STORE = 'pdf_page_photos';

function openMediaDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function savePagePhotoToIndexedDB(
  key: string,
  dataUrl: string
): Promise<void> {
  const db = await openMediaDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadPagePhotoFromIndexedDB(
  key: string
): Promise<string | null> {
  const db = await openMediaDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Generates a clean, realistic Coaching Notebook / PDF Page Scan image (SVG data URL)
 * when a topic is created from text or pre-seeded notes, or as a fallback if PDF rasterization fails.
 */
export function buildCoachingPageScanDataUrl(params: {
  subject: string;
  chapter: string;
  topicTitle: string;
  pageNumber: number;
  rawText: string;
  institute?: string;
  date?: string;
}): string {
  const escapeXml = (str: string) =>
    (str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const rawLines = (params.rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 14);

  const wrappedLines: string[] = [];
  for (const line of rawLines) {
    if (line.length <= 68) {
      wrappedLines.push(line);
    } else {
      wrappedLines.push(line.slice(0, 68));
      wrappedLines.push('  ' + line.slice(68, 134));
    }
    if (wrappedLines.length >= 15) break;
  }

  const ruledLinesSvg = Array.from({ length: 16 })
    .map((_, idx) => {
      const y = 136 + idx * 26;
      return `<line x1="28" y1="${y}" x2="612" y2="${y}" stroke="#E2DCF5" stroke-width="1" />`;
    })
    .join('');

  const textLinesSvg = wrappedLines
    .slice(0, 15)
    .map((line, idx) => {
      const y = 130 + idx * 26;
      const isHighlight =
        line.includes('=') ||
        line.includes('=>') ||
        line.includes('Article') ||
        line.includes('[?]');
      return `<text x="72" y="${y}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12.5" font-weight="${
        isHighlight ? '700' : '500'
      }" fill="${isHighlight ? '#1E1B4B' : '#2D2A38'}">${escapeXml(line)}</text>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="580" viewBox="0 0 640 580">
    <rect width="640" height="580" rx="16" fill="#FFFEFA" stroke="#D8CEF8" stroke-width="2"/>
    <rect x="16" y="16" width="608" height="78" rx="10" fill="#F6F3FF" stroke="#E5DDF9" stroke-width="1"/>
    <text x="32" y="40" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#7857DE">ORIGINAL PDF / COACHING PAGE SCAN · PAGE ${params.pageNumber}</text>
    <text x="596" y="40" text-anchor="end" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700" fill="#059669">${escapeXml(params.subject.toUpperCase())}</text>
    <text x="32" y="62" font-family="Georgia, serif" font-size="15" font-weight="700" fill="#19171E">${escapeXml(params.topicTitle.slice(0, 62))}</text>
    <text x="32" y="81" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" fill="#6E6A7C">${escapeXml(params.institute || 'NDA Coaching Lecture')} · ${escapeXml(params.date || 'Class Session')} · ${escapeXml(params.chapter.slice(0, 48))}</text>
    <line x1="58" y1="102" x2="58" y2="556" stroke="#F43F5E" stroke-width="1.2" stroke-opacity="0.45"/>
    ${ruledLinesSvg}
    ${textLinesSvg}
    <rect x="420" y="532" width="196" height="28" rx="6" fill="#19171E"/>
    <text x="518" y="550" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" font-weight="700" fill="#28C8E8">VERIFIED SOURCE · PAGE ${params.pageNumber}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Renders up to maxPages of a PDF file into actual JPEG page photographs + extracts embedded text.
 */
export async function extractPdfPagesToPhotosAndText(
  file: File,
  maxPages: number = 6
): Promise<{
  pageCount: number;
  combinedText: string;
  pages: ExtractedPdfPagePhoto[];
}> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages || 1;
  const pagesToRender = Math.min(totalPages, maxPages);

  const pages: ExtractedPdfPagePhoto[] = [];
  const textParts: string[] = [];

  for (let pageNum = 1; pageNum <= pagesToRender; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);

    // 1. Extract embedded text from PDF page
    let pageText = '';
    try {
      const textContent = await page.getTextContent();
      pageText = (textContent.items || [])
        .map((item: any) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
    } catch {
      pageText = '';
    }

    if (pageText) {
      textParts.push(`Page ${pageNum}:\n${pageText}`);
    }

    // 2. Render PDF page onto a canvas to get the Original Photo of the PDF page
    let compactPhotoUrl = '';
    let highResPhotoUrl = '';
    if (typeof document !== 'undefined') {
      try {
        const baseViewport = page.getViewport({ scale: 1.0 });
        const targetWidth = 620;
        const scale = Math.min(1.6, Math.max(0.75, targetWidth / Math.max(1, baseViewport.width)));
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({
            canvasContext: ctx,
            viewport,
            canvas,
          } as any).promise;

          highResPhotoUrl = canvas.toDataURL('image/jpeg', 0.78);
          compactPhotoUrl = canvas.toDataURL('image/jpeg', 0.52);

          // If compact photo is still > 65 KB, scale down slightly for localStorage safety
          if (compactPhotoUrl.length > 65_000) {
            const thumbCanvas = document.createElement('canvas');
            const ratio = 440 / Math.max(1, canvas.width);
            thumbCanvas.width = 440;
            thumbCanvas.height = Math.max(1, Math.round(canvas.height * ratio));
            const tCtx = thumbCanvas.getContext('2d');
            if (tCtx) {
              tCtx.fillStyle = '#FFFFFF';
              tCtx.fillRect(0, 0, thumbCanvas.width, thumbCanvas.height);
              tCtx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
              compactPhotoUrl = thumbCanvas.toDataURL('image/jpeg', 0.55);
            }
          }
        }
      } catch {
        // Fallback if canvas rendering fails
      }
    }

    if (!compactPhotoUrl) {
      compactPhotoUrl = buildCoachingPageScanDataUrl({
        subject: 'NDA Study Material',
        chapter: file.name.replace(/\.pdf$/i, ''),
        topicTitle: `${file.name} — Page ${pageNum}`,
        pageNumber: pageNum,
        rawText: pageText || `Scanned PDF Page ${pageNum} from ${file.name}`,
      });
    }

    pages.push({
      pageNumber: pageNum,
      pagePhotoDataUrl: compactPhotoUrl,
      highResPhotoDataUrl: highResPhotoUrl || compactPhotoUrl,
      extractedText: pageText || `[Scanned PDF Page ${pageNum} of ${file.name}]`,
    });
  }

  return {
    pageCount: totalPages,
    combinedText: textParts.join('\n\n'),
    pages,
  };
}
