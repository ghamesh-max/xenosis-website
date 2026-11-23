import test from 'node:test';
import assert from 'node:assert/strict';
import { isSafeMarkdownUrl, parseInlineMarkdown, parseMarkdownBlocks } from './markdown';

test('isSafeMarkdownUrl allows http, https, mailto, relative paths, and hashes while blocking XSS protocols', () => {
  assert.equal(isSafeMarkdownUrl('https://xenosis.in/docs'), true);
  assert.equal(isSafeMarkdownUrl('http://localhost:3000/course/demo'), true);
  assert.equal(isSafeMarkdownUrl('mailto:info@xenosis.in'), true);
  assert.equal(isSafeMarkdownUrl('/assets/diagram.png'), true);
  assert.equal(isSafeMarkdownUrl('#section-1'), true);

  assert.equal(isSafeMarkdownUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMarkdownUrl('JAVASCRIPT:alert(1)'), false);
  assert.equal(isSafeMarkdownUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeMarkdownUrl('//evil.example.com/script.js'), false);
  assert.equal(isSafeMarkdownUrl(''), false);
});

test('parseInlineMarkdown handles bold, italic, code, safe links, safe images, and neutralizes XSS links', () => {
  const nodes = parseInlineMarkdown(
    'Learn **GenAI** with *Python* using `prompt()` via [Xenosis](https://xenosis.in) and [bad](javascript:alert(1)).'
  );

  assert.equal(nodes.some((n) => n.type === 'strong'), true);
  assert.equal(nodes.some((n) => n.type === 'em'), true);
  assert.equal(nodes.some((n) => n.type === 'code' && n.value === 'prompt()'), true);
  assert.equal(nodes.some((n) => n.type === 'link' && n.href === 'https://xenosis.in'), true);
  // javascript: link must be downgraded to plain text
  assert.equal(
    nodes.some((n) => n.type === 'link' && n.href.toLowerCase().includes('javascript')),
    false
  );
  assert.equal(
    nodes.some((n) => n.type === 'text' && n.value === 'bad'),
    true
  );
});

test('parseMarkdownBlocks parses headings, paragraphs, lists, fenced code blocks, images, blockquotes, and hr', () => {
  const md = [
    '# Introduction to AI',
    '',
    'Artificial intelligence powers modern workflows.',
    '',
    '## Key Takeaways',
    '- Supervised learning',
    '- Generative AI',
    '',
    '1. Read the lesson',
    '2. Take the test',
    '',
    '> Always verify AI outputs before shipping.',
    '',
    '```python',
    'def greet(name):',
    '    return f"Hello, {name}"',
    '```',
    '',
    '![Architecture diagram](/assets/diagram.png)',
    '',
    '---',
  ].join('\n');

  const blocks = parseMarkdownBlocks(md);

  assert.equal(blocks[0].type, 'heading');
  if (blocks[0].type === 'heading') {
    assert.equal(blocks[0].level, 1);
  }
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'heading');
  assert.equal(blocks[3].type, 'list');
  if (blocks[3].type === 'list') {
    assert.equal(blocks[3].ordered, false);
    assert.equal(blocks[3].items.length, 2);
  }
  assert.equal(blocks[4].type, 'list');
  if (blocks[4].type === 'list') {
    assert.equal(blocks[4].ordered, true);
    assert.equal(blocks[4].items.length, 2);
  }
  assert.equal(blocks[5].type, 'blockquote');
  assert.equal(blocks[6].type, 'code');
  if (blocks[6].type === 'code') {
    assert.equal(blocks[6].language, 'python');
    assert.equal(blocks[6].code.includes('def greet(name):'), true);
  }
  assert.equal(blocks[7].type, 'image');
  assert.equal(blocks[8].type, 'hr');
});
