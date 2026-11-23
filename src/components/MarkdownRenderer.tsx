import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { MarkdownBlockNode, MarkdownInlineNode, parseMarkdownBlocks } from '../utils/markdown';

interface MarkdownRendererProps {
  content: string;
}

const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="my-5 rounded-xl overflow-hidden bg-[#0c0d12] border border-[#242836] shadow-md">
      <div className="flex items-center justify-between px-4 py-2 bg-[#141720] border-b border-[#242836]">
        <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-neutral-300 hover:text-white bg-[#1c202c] hover:bg-[#252a3a] border border-[#2c3142] transition-colors cursor-pointer"
          aria-label={copied ? 'Code copied' : 'Copy code snippet'}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-neutral-200 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderInlineNodes(nodes: MarkdownInlineNode[], keyPrefix: string): React.ReactNode {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case 'text':
        return <React.Fragment key={key}>{node.value}</React.Fragment>;
      case 'strong':
        return (
          <strong key={key} className="font-semibold text-white">
            {renderInlineNodes(node.children, key)}
          </strong>
        );
      case 'em':
        return (
          <em key={key} className="italic text-neutral-200">
            {renderInlineNodes(node.children, key)}
          </em>
        );
      case 'code':
        return (
          <code
            key={key}
            className="px-1.5 py-0.5 rounded bg-[#1a1d27] border border-[#2a2f3f] text-[0.875em] font-mono text-[#ff868b] break-words"
          >
            {node.value}
          </code>
        );
      case 'link': {
        const isExternal = node.href.startsWith('http://') || node.href.startsWith('https://');
        return (
          <a
            key={key}
            href={node.href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="inline-flex items-baseline gap-1 text-[#ff6b70] hover:text-[#ff9498] underline decoration-[#ea1d24]/60 underline-offset-4 transition-colors break-words"
          >
            <span>{node.text}</span>
            {isExternal && <ExternalLink className="w-3 h-3 shrink-0 self-center" aria-hidden="true" />}
          </a>
        );
      }
      case 'image':
        return (
          <img
            key={key}
            src={node.src}
            alt={node.alt}
            loading="lazy"
            className="inline-block max-w-full rounded-lg border border-[#262a37] my-2"
          />
        );
      default:
        return null;
    }
  });
}

function renderBlock(block: MarkdownBlockNode, index: number): React.ReactNode {
  const key = `md-block-${index}`;

  switch (block.type) {
    case 'heading': {
      if (block.level === 1) {
        return (
          <h2
            key={key}
            className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-8 first:mt-0 mb-4 pb-2.5 border-b border-[#232733]"
          >
            {renderInlineNodes(block.children, key)}
          </h2>
        );
      }
      if (block.level === 2) {
        return (
          <h3 key={key} className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-7 first:mt-0 mb-3">
            {renderInlineNodes(block.children, key)}
          </h3>
        );
      }
      if (block.level === 3) {
        return (
          <h4 key={key} className="text-lg sm:text-xl font-semibold text-white tracking-tight mt-6 first:mt-0 mb-2.5">
            {renderInlineNodes(block.children, key)}
          </h4>
        );
      }
      return (
        <h5 key={key} className="text-base sm:text-lg font-semibold text-neutral-100 mt-5 first:mt-0 mb-2">
          {renderInlineNodes(block.children, key)}
        </h5>
      );
    }

    case 'paragraph':
      return (
        <p key={key} className="text-sm sm:text-base text-neutral-300 leading-7 mb-4 last:mb-0">
          {renderInlineNodes(block.children, key)}
        </p>
      );

    case 'code':
      return <CodeBlock key={key} language={block.language} code={block.code} />;

    case 'list': {
      if (block.ordered) {
        return (
          <ol key={key} className="list-decimal list-outside pl-5 space-y-2 my-4 text-sm sm:text-base text-neutral-300 leading-7 marker:text-[#ea1d24] marker:font-semibold">
            {block.items.map((item, idx) => (
              <li key={`${key}-li-${idx}`} className="pl-1">
                {renderInlineNodes(item, `${key}-li-${idx}`)}
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ul key={key} className="list-disc list-outside pl-5 space-y-2 my-4 text-sm sm:text-base text-neutral-300 leading-7 marker:text-[#ea1d24]">
          {block.items.map((item, idx) => (
            <li key={`${key}-li-${idx}`} className="pl-1">
              {renderInlineNodes(item, `${key}-li-${idx}`)}
            </li>
          ))}
        </ul>
      );
    }

    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="my-5 pl-4 sm:pl-5 py-3 pr-4 rounded-r-xl bg-[#141722] border-l-4 border-[#ea1d24] text-sm sm:text-base text-neutral-200 leading-relaxed italic"
        >
          {renderInlineNodes(block.children, key)}
        </blockquote>
      );

    case 'image':
      return (
        <figure key={key} className="my-6 space-y-2">
          <div className="overflow-hidden rounded-xl border border-[#262a37] bg-[#0c0d12]">
            <img
              src={block.src}
              alt={block.alt}
              loading="lazy"
              className="w-full h-auto max-h-[520px] object-contain mx-auto"
            />
          </div>
          {block.alt && (
            <figcaption className="text-xs text-neutral-400 text-center">{block.alt}</figcaption>
          )}
        </figure>
      );

    case 'hr':
      return <hr key={key} className="my-7 border-t border-[#232733]" />;

    default:
      return null;
  }
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  if (blocks.length === 0) {
    return (
      <div className="p-6 rounded-xl bg-[#101218] border border-dashed border-[#2c3142] text-sm text-neutral-400">
        Lesson notes for this module are being prepared. You can review the summary above or continue when ready.
      </div>
    );
  }

  return <div className="min-w-0 break-words">{blocks.map((block, index) => renderBlock(block, index))}</div>;
};
