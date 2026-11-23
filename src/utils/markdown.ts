/**
 * Pure, XSS-safe Markdown block & inline parser producing a typed AST
 * for React rendering without dangerouslySetInnerHTML.
 */

export type MarkdownInlineNode =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: MarkdownInlineNode[] }
  | { type: 'em'; children: MarkdownInlineNode[] }
  | { type: 'code'; value: string }
  | { type: 'link'; text: string; href: string }
  | { type: 'image'; alt: string; src: string };

export type MarkdownBlockNode =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; children: MarkdownInlineNode[] }
  | { type: 'paragraph'; children: MarkdownInlineNode[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'list'; ordered: boolean; items: MarkdownInlineNode[][] }
  | { type: 'blockquote'; children: MarkdownInlineNode[] }
  | { type: 'image'; alt: string; src: string }
  | { type: 'hr' };

/**
 * Validates Markdown link and image URLs to prevent javascript:/data: XSS payloads.
 */
export function isSafeMarkdownUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return true;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

/**
 * Parses inline markdown syntax: images, links, inline code, bold, and italic.
 */
export function parseInlineMarkdown(input: string): MarkdownInlineNode[] {
  const nodes: MarkdownInlineNode[] = [];
  const tokenRegex =
    /(!\[([^\]]*)\]\(([^)\s]+)\))|(\[([^\]]+)\]\(([^)\s]+)\))|(`([^`]+)`)|(\*\*([^*]+)\*\*)|(\*([^*]+)\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }

    if (match[1]) {
      // Image ![alt](src)
      const alt = match[2] || '';
      const src = match[3] || '';
      if (isSafeMarkdownUrl(src)) {
        nodes.push({ type: 'image', alt, src });
      } else {
        nodes.push({ type: 'text', value: alt || src });
      }
    } else if (match[4]) {
      // Link [text](href)
      const text = match[5] || '';
      const href = match[6] || '';
      if (isSafeMarkdownUrl(href)) {
        nodes.push({ type: 'link', text, href });
      } else {
        nodes.push({ type: 'text', value: text });
      }
    } else if (match[7]) {
      // Inline code `code`
      nodes.push({ type: 'code', value: match[8] || '' });
    } else if (match[9]) {
      // Bold **text**
      nodes.push({ type: 'strong', children: parseInlineMarkdown(match[10] || '') });
    } else if (match[11]) {
      // Italic *text*
      nodes.push({ type: 'em', children: parseInlineMarkdown(match[12] || '') });
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return nodes;
}

/**
 * Parses a Markdown document string into structured block nodes.
 */
export function parseMarkdownBlocks(markdown: string): MarkdownBlockNode[] {
  if (!markdown || !markdown.trim()) return [];

  const normalized = markdown.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const blocks: MarkdownBlockNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Blank line
    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      blocks.push({
        type: 'code',
        language,
        code: codeLines.join('\n'),
      });
      continue;
    }

    // Horizontal rule --- or ***
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Headings # .. ####
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      blocks.push({
        type: 'heading',
        level,
        children: parseInlineMarkdown(headingMatch[2].trim()),
      });
      i += 1;
      continue;
    }

    // Standalone image block ![alt](src)
    const imageBlockMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (imageBlockMatch && isSafeMarkdownUrl(imageBlockMatch[2])) {
      blocks.push({
        type: 'image',
        alt: imageBlockMatch[1] || '',
        src: imageBlockMatch[2],
      });
      i += 1;
      continue;
    }

    // Blockquote > ...
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({
        type: 'blockquote',
        children: parseInlineMarkdown(quoteLines.join(' ')),
      });
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: MarkdownInlineNode[][] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^[-*+]\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: MarkdownInlineNode[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i += 1;
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    // Paragraph (coalesce contiguous plain text lines)
    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith('```') ||
        cur.startsWith('>') ||
        /^(#{1,4})\s+/.test(cur) ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(cur) ||
        /^!\[([^\]]*)\]\(([^)\s]+)\)$/.test(cur)
      ) {
        break;
      }
      paragraphLines.push(cur);
      i += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        children: parseInlineMarkdown(paragraphLines.join(' ')),
      });
    } else {
      i += 1;
    }
  }

  return blocks;
}
