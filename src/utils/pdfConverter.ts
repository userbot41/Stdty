import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { ConvertedDocument, NoteBlock, TocItem } from '../types/notes';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface RawLine {
  text: string;
  fontSize: number;
  y: number;
  x: number;
  page: number;
}

const BULLET_REGEX = /^[•●○▪▫‣⁃\-*]\s+(.+)$/;
const NUMBERED_REGEX = /^(?:\d+[.)]|[a-zA-Z][.)])\s+(.+)$/;
const CALLOUT_REGEX =
  /^(Note|Important|Tip|Warning|Definition|Example|Key Takeaway|Summary)\s*:\s*(.+)$/i;

function computeMedianFontSize(lines: RawLine[]): number {
  const sizes: number[] = [];
  for (const line of lines) {
    if (line.text.trim().length > 15 && line.fontSize > 0) {
      sizes.push(Math.round(line.fontSize * 10) / 10);
    }
  }
  if (sizes.length === 0) return 11;
  sizes.sort((a, b) => a - b);
  return sizes[Math.floor(sizes.length / 2)];
}

function slugify(text: string, index: number): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return base ? `${base}-${index}` : `section-${index}`;
}

export async function convertPdfToWebpage(file: File): Promise<ConvertedDocument> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;

  const allLines: RawLine[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    interface PositionedItem {
      str: string;
      x: number;
      y: number;
      fontSize: number;
      width: number;
    }

    const items: PositionedItem[] = [];
    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      if (!str || !str.trim()) continue;
      const transform = item.transform as number[];
      const fontSize = Math.hypot(transform[0], transform[1]) || item.height || 11;
      items.push({
        str,
        x: transform[4],
        y: transform[5],
        fontSize,
        width: item.width || 0,
      });
    }

    // Sort top-to-bottom (descending Y in PDF coords), then left-to-right (ascending X)
    items.sort((a, b) => {
      if (Math.abs(b.y - a.y) > 3.5) {
        return b.y - a.y;
      }
      return a.x - b.x;
    });

    // Group into lines
    const pageLines: RawLine[] = [];
    for (const item of items) {
      const lastLine = pageLines[pageLines.length - 1];
      if (lastLine && Math.abs(lastLine.y - item.y) <= 3.5) {
        const needsSpace =
          !lastLine.text.endsWith(' ') && !item.str.startsWith(' ');
        lastLine.text += (needsSpace ? ' ' : '') + item.str;
        lastLine.fontSize = Math.max(lastLine.fontSize, item.fontSize);
      } else {
        pageLines.push({
          text: item.str.trim(),
          fontSize: item.fontSize,
          y: item.y,
          x: item.x,
          page: pageNum,
        });
      }
    }

    for (const line of pageLines) {
      const cleaned = line.text.replace(/\s+/g, ' ').trim();
      if (cleaned) {
        allLines.push({ ...line, text: cleaned });
      }
    }
  }

  const bodySize = computeMedianFontSize(allLines);
  const blocks: NoteBlock[] = [];
  const toc: TocItem[] = [];

  let detectedTitle = file.name.replace(/\.pdf$/i, '');
  let titleClaimed = false;
  let blockCounter = 0;
  let currentPage = 1;

  let paragraphBuffer = '';
  let paragraphPage = 1;
  let lastLineY: number | null = null;

  let listType: 'bullet-list' | 'numbered-list' | null = null;
  let listItems: string[] = [];
  let listPage = 1;

  const flushParagraph = () => {
    const trimmed = paragraphBuffer.trim();
    if (trimmed) {
      blocks.push({
        id: `block-${blockCounter++}`,
        type: 'paragraph',
        text: trimmed,
        page: paragraphPage,
      });
    }
    paragraphBuffer = '';
  };

  const flushList = () => {
    if (listType && listItems.length > 0) {
      blocks.push({
        id: `block-${blockCounter++}`,
        type: listType,
        items: [...listItems],
        page: listPage,
      });
    }
    listType = null;
    listItems = [];
  };

  for (const line of allLines) {
    if (line.page !== currentPage) {
      flushParagraph();
      flushList();
      currentPage = line.page;
      lastLineY = null;
      blocks.push({
        id: `page-${currentPage}`,
        type: 'page-break',
        page: currentPage,
      });
    }

    const ratio = line.fontSize / bodySize;
    const isShortLine = line.text.length <= 95;
    const bulletMatch = line.text.match(BULLET_REGEX);
    const numberMatch = line.text.match(NUMBERED_REGEX);
    const calloutMatch = line.text.match(CALLOUT_REGEX);

    // Detect document title from the largest prominent line on page 1
    if (!titleClaimed && line.page === 1 && ratio >= 1.35 && isShortLine) {
      detectedTitle = line.text;
      titleClaimed = true;
      lastLineY = line.y;
      continue;
    }

    // Headings (allow numbered section headings like "1. Introduction" when font size is clearly larger)
    if (ratio >= 1.38 && isShortLine && !bulletMatch) {
      flushParagraph();
      flushList();
      const id = slugify(line.text, blockCounter++);
      blocks.push({ id, type: 'h1', text: line.text, page: line.page });
      toc.push({ id, text: line.text, level: 1, page: line.page });
      lastLineY = line.y;
      continue;
    }

    if (ratio >= 1.16 && isShortLine && !bulletMatch) {
      flushParagraph();
      flushList();
      const id = slugify(line.text, blockCounter++);
      blocks.push({ id, type: 'h2', text: line.text, page: line.page });
      toc.push({ id, text: line.text, level: 2, page: line.page });
      lastLineY = line.y;
      continue;
    }

    if (
      ratio >= 1.05 &&
      line.text.length <= 65 &&
      !line.text.endsWith('.') &&
      !bulletMatch &&
      !numberMatch &&
      !calloutMatch
    ) {
      flushParagraph();
      flushList();
      const id = slugify(line.text, blockCounter++);
      blocks.push({ id, type: 'h3', text: line.text, page: line.page });
      toc.push({ id, text: line.text, level: 3, page: line.page });
      lastLineY = line.y;
      continue;
    }

    // Callout blocks (Note:, Tip:, Definition:, etc.)
    if (calloutMatch) {
      flushParagraph();
      flushList();
      blocks.push({
        id: `block-${blockCounter++}`,
        type: 'callout',
        label: calloutMatch[1],
        text: calloutMatch[2],
        page: line.page,
      });
      lastLineY = line.y;
      continue;
    }

    // Bullet lists
    if (bulletMatch) {
      flushParagraph();
      if (listType !== 'bullet-list') {
        flushList();
        listType = 'bullet-list';
        listPage = line.page;
      }
      listItems.push(bulletMatch[1].trim());
      lastLineY = line.y;
      continue;
    }

    // Numbered lists
    if (numberMatch) {
      flushParagraph();
      if (listType !== 'numbered-list') {
        flushList();
        listType = 'numbered-list';
        listPage = line.page;
      }
      listItems.push(numberMatch[1].trim());
      lastLineY = line.y;
      continue;
    }

    // Regular paragraph text (or continuation of an immediately preceding callout)
    flushList();
    const verticalGap = lastLineY !== null ? Math.abs(lastLineY - line.y) : 0;
    const isTightContinuation = lastLineY !== null && verticalGap <= bodySize * 1.85;
    const prevBlock = blocks[blocks.length - 1];

    if (!paragraphBuffer && prevBlock?.type === 'callout' && prevBlock.page === line.page && isTightContinuation) {
      prevBlock.text = `${prevBlock.text ?? ''} ${line.text}`.trim();
      lastLineY = line.y;
      continue;
    }

    const isNewParagraph = lastLineY !== null && verticalGap > bodySize * 1.85;

    if (isNewParagraph) {
      flushParagraph();
    }

    if (!paragraphBuffer) {
      paragraphBuffer = line.text;
      paragraphPage = line.page;
    } else if (paragraphBuffer.endsWith('-')) {
      paragraphBuffer = paragraphBuffer.slice(0, -1) + line.text;
    } else {
      paragraphBuffer += ' ' + line.text;
    }

    lastLineY = line.y;
  }

  flushParagraph();
  flushList();

  const wordCount = blocks.reduce((sum, block) => {
    if (block.text) return sum + block.text.split(/\s+/).filter(Boolean).length;
    if (block.items) {
      return (
        sum +
        block.items.reduce(
          (itemSum, item) => itemSum + item.split(/\s+/).filter(Boolean).length,
          0
        )
      );
    }
    return sum;
  }, 0);

  return {
    title: detectedTitle,
    fileName: file.name,
    pageCount: pdf.numPages,
    wordCount,
    readingTimeMinutes: Math.max(1, Math.ceil(wordCount / 200)),
    blocks,
    toc,
  };
}
