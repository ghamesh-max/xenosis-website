/**
 * Generates 8 Xenosis-branded Python Lecture Notes PDFs (Red / Black / White theme)
 * using jsPDF, embedding the official Xenosis emblem, removing all third-party logos
 * and watermarks, and omitting "Let's Practice" problems (kept separate inside the course).
 *
 * Run: npx tsx scripts/generate-python-pdfs.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import { PYTHON_MODULES, type NotesSection, type NotesTable } from '../src/data/pythonCourseData';

const OUT_DIR = path.resolve(process.cwd(), 'public/assets/python-notes');
const LOGO_PATH = path.resolve(process.cwd(), 'public/assets/aistudio/logo_f53aa2a1.png');

// Brand palette (Red, Black, White)
const RED: [number, number, number] = [234, 29, 36];        // #ea1d24
const BLACK: [number, number, number] = [14, 15, 19];       // #0e0f13
const CHARCOAL: [number, number, number] = [24, 27, 34];    // #181b22
const SLATE_DARK: [number, number, number] = [48, 52, 64];  // #303440
const SLATE_MID: [number, number, number] = [100, 106, 120];// #646a78
const SLATE_LIGHT: [number, number, number] = [244, 245, 248]; // #f4f5f8
const BORDER_GRAY: [number, number, number] = [220, 223, 230]; // #dcdfe6
const WHITE: [number, number, number] = [255, 255, 255];

// A4 Portrait (mm)
const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_X = 16;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_CONTENT_Y = 26;
const BOTTOM_LIMIT_Y = 276;

let logoDataUrl: string | null = null;
if (fs.existsSync(LOGO_PATH)) {
  const buf = fs.readFileSync(LOGO_PATH);
  logoDataUrl = `data:image/png;base64,${buf.toString('base64')}`;
}

function drawWatermark(doc: jsPDF): void {
  doc.saveGraphicsState();
  // Soft translucent watermark
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gState = new (doc as any).GState({ opacity: 0.045 });
  doc.setGState(gState);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(BLACK[0], BLACK[1], BLACK[2]);
  doc.text('XENOSIS IT SOLUTIONS', PAGE_W / 2 + 12, PAGE_H / 2 + 18, {
    align: 'center',
    angle: 35,
  });
  doc.restoreGraphicsState();
}

function drawHeader(doc: jsPDF, moduleOrder: number, moduleTitle: string, isFirstPage: boolean): void {
  // Subtle top bar accent
  doc.setFillColor(RED[0], RED[1], RED[2]);
  doc.rect(0, 0, PAGE_W, 2.2, 'F');

  if (!isFirstPage) {
    // Clean running header on pages 2+
    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'PNG', MARGIN_X, 6.8, 8.5, 8.5);
    }
    const wordmarkX = logoDataUrl ? MARGIN_X + 10.5 : MARGIN_X;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(RED[0], RED[1], RED[2]);
    doc.text('XENOSIS', wordmarkX, 12.2);
    const xenWidth = doc.getTextWidth('XENOSIS ');
    doc.setTextColor(BLACK[0], BLACK[1], BLACK[2]);
    doc.text('IT SOLUTIONS', wordmarkX + xenWidth, 12.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(SLATE_MID[0], SLATE_MID[1], SLATE_MID[2]);
    doc.text(
      `Python Certification  ·  Module ${moduleOrder}: ${moduleTitle}`,
      PAGE_W - MARGIN_X,
      12.2,
      { align: 'right' }
    );

    // Hairline rule with subtle red left segment
    doc.setDrawColor(BORDER_GRAY[0], BORDER_GRAY[1], BORDER_GRAY[2]);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_X, 17.5, PAGE_W - MARGIN_X, 17.5);
    doc.setDrawColor(RED[0], RED[1], RED[2]);
    doc.setLineWidth(0.7);
    doc.line(MARGIN_X, 17.5, MARGIN_X + 26, 17.5);
  }
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number): void {
  const lineY = 283;
  doc.setDrawColor(BORDER_GRAY[0], BORDER_GRAY[1], BORDER_GRAY[2]);
  doc.setLineWidth(0.3);
  doc.line(MARGIN_X, lineY, PAGE_W - MARGIN_X, lineY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(SLATE_MID[0], SLATE_MID[1], SLATE_MID[2]);
  doc.text('Xenosis IT Solutions  ·  Free Python Certification Lecture Notes  ·  xenosis.in', MARGIN_X, lineY + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(BLACK[0], BLACK[1], BLACK[2]);
  doc.text(`Page ${pageNum} of ${totalPages}`, PAGE_W - MARGIN_X, lineY + 5.5, { align: 'right' });
}

interface PdfCursor {
  doc: jsPDF;
  y: number;
  moduleOrder: number;
  moduleTitle: string;
}

function addNewPage(cursor: PdfCursor): void {
  cursor.doc.addPage();
  drawWatermark(cursor.doc);
  drawHeader(cursor.doc, cursor.moduleOrder, cursor.moduleTitle, false);
  cursor.y = TOP_CONTENT_Y;
}

function ensureSpace(cursor: PdfCursor, neededHeight: number): void {
  if (cursor.y + neededHeight > BOTTOM_LIMIT_Y) {
    addNewPage(cursor);
  }
}

function drawHeroBanner(cursor: PdfCursor, mod: (typeof PYTHON_MODULES)[number]): void {
  const { doc } = cursor;
  const bannerX = MARGIN_X;
  const bannerY = 10;
  const bannerH = 54;

  // Dark charcoal card
  doc.setFillColor(BLACK[0], BLACK[1], BLACK[2]);
  doc.roundedRect(bannerX, bannerY, CONTENT_W, bannerH, 3, 3, 'F');

  // Crisp left red bar
  doc.setFillColor(RED[0], RED[1], RED[2]);
  doc.rect(bannerX, bannerY, 2.8, bannerH, 'F');

  // Top row inside banner: Logo + XENOSIS IT SOLUTIONS
  if (logoDataUrl) {
    doc.addImage(logoDataUrl, 'PNG', bannerX + 8, bannerY + 6.5, 9, 9);
  }
  const lx = logoDataUrl ? bannerX + 19.5 : bannerX + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(RED[0], RED[1], RED[2]);
  doc.text('XENOSIS', lx, bannerY + 12.2);
  const xw = doc.getTextWidth('XENOSIS ');
  doc.setTextColor(WHITE[0], WHITE[1], WHITE[2]);
  doc.text('IT SOLUTIONS', lx + xw, bannerY + 12.2);

  // Right tag
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(220, 224, 232);
  doc.text(`FREE PYTHON COURSE  ·  ${mod.level.toUpperCase()}`, bannerX + CONTENT_W - 8, bannerY + 12, {
    align: 'right',
  });

  // Module eyebrow
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(RED[0], RED[1], RED[2]);
  doc.text(`MODULE ${String(mod.order).padStart(2, '0')}  ·  LECTURE ${mod.lectureNumber} NOTES`, bannerX + 8, bannerY + 24);

  // Big bold title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(WHITE[0], WHITE[1], WHITE[2]);
  doc.text(mod.title, bannerX + 8, bannerY + 35);

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(205, 210, 220);
  const subLines = doc.splitTextToSize(mod.subtitle, CONTENT_W - 16);
  doc.text(subLines.slice(0, 2), bannerX + 8, bannerY + 42.5);

  // Key Topics subtle strip right below banner
  cursor.y = bannerY + bannerH + 6;
  const noteStripH = 12;
  doc.setFillColor(SLATE_LIGHT[0], SLATE_LIGHT[1], SLATE_LIGHT[2]);
  doc.setDrawColor(BORDER_GRAY[0], BORDER_GRAY[1], BORDER_GRAY[2]);
  doc.setLineWidth(0.25);
  doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, noteStripH, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(RED[0], RED[1], RED[2]);
  doc.text('STUDY NOTE:', MARGIN_X + 4, cursor.y + 7.2);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(SLATE_DARK[0], SLATE_DARK[1], SLATE_DARK[2]);
  const noteLines = doc.splitTextToSize(
    'Practice problems are separated into the interactive Practice Problems Lab inside the Xenosis Python Course.',
    CONTENT_W - 30
  ) as string[];
  doc.text(noteLines[0], MARGIN_X + 25.5, cursor.y + 7.2);

  cursor.y += noteStripH + 8;
}

function drawSectionHeading(cursor: PdfCursor, title: string): void {
  const { doc } = cursor;
  ensureSpace(cursor, 16);

  doc.setFillColor(RED[0], RED[1], RED[2]);
  doc.rect(MARGIN_X, cursor.y - 3.6, 1.5, 5.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(BLACK[0], BLACK[1], BLACK[2]);
  doc.text(title, MARGIN_X + 4.2, cursor.y + 0.6);

  cursor.y += 3.2;
  doc.setDrawColor(BORDER_GRAY[0], BORDER_GRAY[1], BORDER_GRAY[2]);
  doc.setLineWidth(0.25);
  doc.line(MARGIN_X, cursor.y, PAGE_W - MARGIN_X, cursor.y);
  cursor.y += 5;
}

function drawSubHeading(cursor: PdfCursor, title: string): void {
  const { doc } = cursor;
  ensureSpace(cursor, 11);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.2);
  doc.setTextColor(CHARCOAL[0], CHARCOAL[1], CHARCOAL[2]);
  doc.text(title, MARGIN_X, cursor.y);
  cursor.y += 4.8;
}

function drawParagraph(cursor: PdfCursor, text: string): void {
  const { doc } = cursor;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(SLATE_DARK[0], SLATE_DARK[1], SLATE_DARK[2]);
  const lines = doc.splitTextToSize(text, CONTENT_W) as string[];
  const lineH = 4.9;
  ensureSpace(cursor, Math.min(lines.length * lineH, 28));

  for (const line of lines) {
    ensureSpace(cursor, lineH + 1);
    doc.text(line, MARGIN_X, cursor.y);
    cursor.y += lineH;
  }
  cursor.y += 2.5;
}

function drawBullets(cursor: PdfCursor, bullets: string[]): void {
  const { doc } = cursor;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.3);
  doc.setTextColor(SLATE_DARK[0], SLATE_DARK[1], SLATE_DARK[2]);
  const lineH = 4.8;

  for (const bullet of bullets) {
    const wrapped = doc.splitTextToSize(bullet, CONTENT_W - 7) as string[];
    ensureSpace(cursor, wrapped.length * lineH + 2);
    // Crisp red square bullet
    doc.setFillColor(RED[0], RED[1], RED[2]);
    doc.rect(MARGIN_X + 1.2, cursor.y - 2.3, 1.8, 1.8, 'F');
    wrapped.forEach((line, idx) => {
      doc.text(line, MARGIN_X + 6, cursor.y + idx * lineH);
    });
    cursor.y += wrapped.length * lineH + 1.4;
  }
  cursor.y += 2.2;
}

function drawDiagramBoxes(cursor: PdfCursor, boxes: string[]): void {
  const { doc } = cursor;
  const h = 13;
  ensureSpace(cursor, h + 6);

  const arrowW = 10;
  const totalArrowsW = arrowW * (boxes.length - 1);
  const boxW = (CONTENT_W - totalArrowsW) / boxes.length;

  boxes.forEach((label, idx) => {
    const bx = MARGIN_X + idx * (boxW + arrowW);
    const isMiddle = idx === 1;
    doc.setFillColor(isMiddle ? BLACK[0] : SLATE_LIGHT[0], isMiddle ? BLACK[1] : SLATE_LIGHT[1], isMiddle ? BLACK[2] : SLATE_LIGHT[2]);
    doc.setDrawColor(isMiddle ? RED[0] : BORDER_GRAY[0], isMiddle ? RED[1] : BORDER_GRAY[1], isMiddle ? RED[2] : BORDER_GRAY[2]);
    doc.setLineWidth(isMiddle ? 0.5 : 0.3);
    doc.roundedRect(bx, cursor.y, boxW, h, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(isMiddle ? WHITE[0] : BLACK[0], isMiddle ? WHITE[1] : BLACK[1], isMiddle ? WHITE[2] : BLACK[2]);
    const wrapped = doc.splitTextToSize(label, boxW - 4) as string[];
    const textY = wrapped.length > 1 ? cursor.y + 5.6 : cursor.y + 7.6;
    doc.text(wrapped, bx + boxW / 2, textY, { align: 'center' });

    if (idx < boxes.length - 1) {
      const ax = bx + boxW + 2;
      const ay = cursor.y + h / 2;
      doc.setDrawColor(RED[0], RED[1], RED[2]);
      doc.setLineWidth(0.5);
      doc.line(ax, ay, ax + arrowW - 4, ay);
      doc.line(ax + arrowW - 5.5, ay - 1.5, ax + arrowW - 4, ay);
      doc.line(ax + arrowW - 5.5, ay + 1.5, ax + arrowW - 4, ay);
    }
  });

  cursor.y += h + 6;
}

function drawCodeAndOutput(cursor: PdfCursor, code: string, output?: string, label?: string): void {
  const { doc } = cursor;
  const codeLines = code.split('\n');
  const lineH = 4.55;
  const padTop = 5.5;
  const padBottom = 4.5;
  const codeH = codeLines.length * lineH + padTop + padBottom;
  const labelH = label ? 5 : 0;

  let outLines: string[] = [];
  let outH = 0;
  if (output) {
    outLines = output.split('\n');
    outH = outLines.length * 4.2 + 10.5;
  }

  ensureSpace(cursor, labelH + codeH + (output ? outH + 3 : 0) + 4);

  if (label) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(SLATE_MID[0], SLATE_MID[1], SLATE_MID[2]);
    doc.text(label, MARGIN_X, cursor.y + 1);
    cursor.y += labelH;
  }

  // Light slate code card with black left accent
  doc.setFillColor(SLATE_LIGHT[0], SLATE_LIGHT[1], SLATE_LIGHT[2]);
  doc.setDrawColor(BORDER_GRAY[0], BORDER_GRAY[1], BORDER_GRAY[2]);
  doc.setLineWidth(0.25);
  doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, codeH, 2, 2, 'FD');
  doc.setFillColor(BLACK[0], BLACK[1], BLACK[2]);
  doc.rect(MARGIN_X, cursor.y, 1.8, codeH, 'F');

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.6);

  let cy = cursor.y + padTop + 1;
  for (const rawLine of codeLines) {
    const trimmed = rawLine.trimStart();
    if (trimmed.startsWith('#')) {
      doc.setTextColor(120, 128, 142);
    } else if (/^(def |class |if |elif |else:|for |while |return|import |with |break|continue|pass|@staticmethod)/.test(trimmed)) {
      doc.setTextColor(RED[0], RED[1], RED[2]);
    } else {
      doc.setTextColor(BLACK[0], BLACK[1], BLACK[2]);
    }
    const safe = rawLine.length > 94 ? `${rawLine.slice(0, 91)}...` : rawLine;
    doc.text(safe, MARGIN_X + 5.5, cy);
    cy += lineH;
  }

  cursor.y += codeH + 2.5;

  // Dark terminal output card
  if (output && outLines.length > 0) {
    doc.setFillColor(BLACK[0], BLACK[1], BLACK[2]);
    doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, outH, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(RED[0], RED[1], RED[2]);
    doc.text('OUTPUT', MARGIN_X + 4.5, cursor.y + 4.3);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(236, 239, 244);
    let oy = cursor.y + 8.8;
    for (const oLine of outLines) {
      const safeOut = oLine.length > 96 ? `${oLine.slice(0, 93)}...` : oLine;
      doc.text(safeOut, MARGIN_X + 4.5, oy);
      oy += 4.2;
    }
    cursor.y += outH + 4;
  } else {
    cursor.y += 2;
  }
}

function drawTable(cursor: PdfCursor, table: NotesTable): void {
  const { doc } = cursor;
  const cols = table.headers.length;
  const isKeywordGrid = cols === 5 && table.headers[0] === 'Keywords';

  const colWidths =
    cols === 2
      ? [CONTENT_W * 0.34, CONTENT_W * 0.66]
      : cols === 3
        ? [CONTENT_W * 0.22, CONTENT_W * 0.44, CONTENT_W * 0.34]
        : Array(cols).fill(CONTENT_W / cols);

  const rowH = isKeywordGrid ? 7.2 : 7.8;
  const headerH = isKeywordGrid ? 6.5 : 8;

  // Check if entire small table fits, else paginate before header
  const estTotal = headerH + table.rows.length * rowH;
  if (estTotal < 130) {
    ensureSpace(cursor, estTotal + 4);
  } else {
    ensureSpace(cursor, headerH + rowH * 2);
  }

  // Header row (Black with white bold text + thin red bottom edge)
  doc.setFillColor(BLACK[0], BLACK[1], BLACK[2]);
  doc.rect(MARGIN_X, cursor.y, CONTENT_W, headerH, 'F');
  doc.setFillColor(RED[0], RED[1], RED[2]);
  doc.rect(MARGIN_X, cursor.y + headerH - 0.6, CONTENT_W, 0.6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  doc.setTextColor(WHITE[0], WHITE[1], WHITE[2]);

  let hx = MARGIN_X;
  table.headers.forEach((h, idx) => {
    if (h) {
      doc.text(h, hx + 3.2, cursor.y + headerH - 2.6);
    }
    hx += colWidths[idx];
  });
  cursor.y += headerH;

  // Body rows
  table.rows.forEach((row, rIdx) => {
    // Calculate wrapped height for row
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    let maxLines = 1;
    const cellLines = row.map((cell, cIdx) => {
      const wrapped = doc.splitTextToSize(cell, colWidths[cIdx] - 5.5) as string[];
      if (wrapped.length > maxLines) maxLines = wrapped.length;
      return wrapped;
    });
    const actualRowH = Math.max(rowH, maxLines * 4.2 + 3.2);
    ensureSpace(cursor, actualRowH + 2);

    if (rIdx % 2 === 1) {
      doc.setFillColor(SLATE_LIGHT[0], SLATE_LIGHT[1], SLATE_LIGHT[2]);
    } else {
      doc.setFillColor(WHITE[0], WHITE[1], WHITE[2]);
    }
    doc.setDrawColor(BORDER_GRAY[0], BORDER_GRAY[1], BORDER_GRAY[2]);
    doc.setLineWidth(0.2);
    doc.rect(MARGIN_X, cursor.y, CONTENT_W, actualRowH, 'FD');

    let cx = MARGIN_X;
    cellLines.forEach((lines, cIdx) => {
      if (isKeywordGrid) {
        doc.setFont('courier', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(RED[0], RED[1], RED[2]);
      } else if (cIdx === 0 && (cols === 2 || cols === 3) && (row[0].includes('(') || row[0].includes('.') || /^[a-zA-Z'"+*\[\]]+$/.test(row[0].trim()))) {
        doc.setFont('courier', 'bold');
        doc.setFontSize(8.1);
        doc.setTextColor(RED[0], RED[1], RED[2]);
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.4);
        doc.setTextColor(SLATE_DARK[0], SLATE_DARK[1], SLATE_DARK[2]);
      }
      doc.text(lines, cx + 3.2, cursor.y + 4.8);
      cx += colWidths[cIdx];
    });
    cursor.y += actualRowH;
  });

  cursor.y += 5;
}

function drawNoteBox(cursor: PdfCursor, note: string): void {
  const { doc } = cursor;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.6);
  const lines = doc.splitTextToSize(note, CONTENT_W - 10) as string[];
  const boxH = lines.length * 4.4 + 6;
  ensureSpace(cursor, boxH + 4);

  doc.setFillColor(253, 244, 244); // Ultra-subtle red tint
  doc.setDrawColor(244, 200, 202);
  doc.setLineWidth(0.25);
  doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, boxH, 1.8, 1.8, 'FD');
  doc.setFillColor(RED[0], RED[1], RED[2]);
  doc.rect(MARGIN_X, cursor.y, 1.8, boxH, 'F');

  doc.setTextColor(SLATE_DARK[0], SLATE_DARK[1], SLATE_DARK[2]);
  doc.text(lines, MARGIN_X + 5, cursor.y + 4.8);
  cursor.y += boxH + 4;
}

function renderSection(cursor: PdfCursor, sec: NotesSection): void {
  if (sec.pageBreakBefore && cursor.y > 40) {
    addNewPage(cursor);
  }

  if (sec.heading !== '13b. Type Casting Examples') {
    const firstBlockH =
      !sec.diagramBoxes?.length && !sec.bullets?.length && !sec.table && sec.codeBlocks?.[0]
        ? sec.codeBlocks[0].code.split('\n').length * 4.55 +
          14 +
          (sec.codeBlocks[0].output ? sec.codeBlocks[0].output.split('\n').length * 4.2 + 13 : 2)
        : !sec.diagramBoxes?.length && !sec.bullets?.length && !sec.table && sec.subSections?.[0]
          ? 34
          : 0;
    if (firstBlockH > 0) {
      ensureSpace(cursor, Math.min(18 + (sec.intro ? 12 : 0) + firstBlockH, 95));
    }
    drawSectionHeading(cursor, sec.heading);
  }

  if (sec.intro) {
    drawParagraph(cursor, sec.intro);
  }

  if (sec.diagramBoxes && sec.diagramBoxes.length > 0) {
    drawDiagramBoxes(cursor, sec.diagramBoxes);
  }

  if (sec.bullets && sec.bullets.length > 0) {
    drawBullets(cursor, sec.bullets);
  }

  if (sec.table) {
    drawTable(cursor, sec.table);
  }

  if (sec.codeBlocks && sec.codeBlocks.length > 0) {
    for (const cb of sec.codeBlocks) {
      drawCodeAndOutput(cursor, cb.code, cb.output, cb.label);
    }
  }

  if (sec.subSections && sec.subSections.length > 0) {
    for (const sub of sec.subSections) {
      // Keep subheading + short text attached to the following code block / table
      const estCodeH = sub.code
        ? sub.code.split('\n').length * 4.55 + 10 + (sub.output ? sub.output.split('\n').length * 4.2 + 13 : 2)
        : 0;
      const estTableH = sub.table ? 8 + sub.table.rows.length * 7.8 + 5 : 0;
      const estTextH = sub.text ? 9 : 0;
      const keepTogetherH = Math.min(12 + estTextH + estCodeH + estTableH, 120);
      ensureSpace(cursor, Math.max(keepTogetherH, 32));

      drawSubHeading(cursor, sub.subheading);
      if (sub.text) drawParagraph(cursor, sub.text);
      if (sub.table) drawTable(cursor, sub.table);
      if (sub.code) drawCodeAndOutput(cursor, sub.code, sub.output);
    }
  }

  if (sec.notes && sec.notes.length > 0) {
    for (const n of sec.notes) {
      drawNoteBox(cursor, n);
    }
  }

  cursor.y += 2;
}

function buildModulePdf(mod: (typeof PYTHON_MODULES)[number]): { filePath: string; pages: number } {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  doc.setProperties({
    title: `Xenosis Python Certification - Module ${mod.order}: ${mod.title}`,
    subject: mod.subtitle,
    author: 'Xenosis IT Solutions',
    creator: 'Xenosis IT Solutions',
  });

  drawWatermark(doc);
  drawHeader(doc, mod.order, mod.title, true);

  const cursor: PdfCursor = {
    doc,
    y: 12,
    moduleOrder: mod.order,
    moduleTitle: mod.title,
  };

  drawHeroBanner(cursor, mod);

  for (const sec of mod.sections) {
    renderSection(cursor, sec);
  }

  // Practice Lab referral card at the end of each PDF (since practice problems live separately in course)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  const refBody = doc.splitTextToSize(
    'Open the Practice Problems Lab tab in the Xenosis Python Course (xenosis.in/free-python-certificate) for hands-on exercises and solutions.',
    CONTENT_W - 14
  ) as string[];
  const refH = 14 + refBody.length * 4.4;
  ensureSpace(cursor, refH + 8);

  const refY = cursor.y + 4;
  doc.setFillColor(BLACK[0], BLACK[1], BLACK[2]);
  doc.roundedRect(MARGIN_X, refY, CONTENT_W, refH, 2.5, 2.5, 'F');
  doc.setFillColor(RED[0], RED[1], RED[2]);
  doc.rect(MARGIN_X, refY, 2.5, refH, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(WHITE[0], WHITE[1], WHITE[2]);
  doc.text('Ready to Practice Module ' + mod.order + '?', MARGIN_X + 7, refY + 7.4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(210, 214, 224);
  doc.text(refBody, MARGIN_X + 7, refY + 13.0);

  // Stamp footers on every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawFooter(doc, p, totalPages);
  }

  const filePath = path.join(OUT_DIR, mod.pdfFileName);
  const arrayBuffer = doc.output('arraybuffer');
  fs.writeFileSync(filePath, Buffer.from(arrayBuffer));

  return { filePath, pages: totalPages };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`Generating 8 Xenosis Python PDFs in ${OUT_DIR}...\n`);
  for (const mod of PYTHON_MODULES) {
    const res = buildModulePdf(mod);
    console.log(
      `  ✓ Module ${mod.order} (${mod.title}): ${path.basename(res.filePath)} — ${res.pages} pages (A4 Portrait)`
    );
  }
  console.log('\nDone!');
}

main();
