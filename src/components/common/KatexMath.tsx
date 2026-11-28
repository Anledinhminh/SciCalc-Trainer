import React, { useMemo } from 'react';
import katex from 'katex';

interface KatexProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const KatexMath: React.FC<KatexProps> = ({ latex, displayMode = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex || '\\phantom{0}', {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

/**
 * Renders prose containing inline $...$ LaTeX, **bold**, and `code` segments smoothly.
 */
export const MixedLatexText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const segments = useMemo(() => {
    const parts: Array<{ type: 'text' | 'math' | 'bold' | 'code'; content: string }> = [];
    const regex = /\$([^$]+)\$|\*\*([^*]+)\*\*|`([^`]+)`/g;
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        parts.push({ type: 'text', content: text.slice(lastIdx, match.index) });
      }
      if (match[1] !== undefined) {
        parts.push({ type: 'math', content: match[1] });
      } else if (match[2] !== undefined) {
        parts.push({ type: 'bold', content: match[2] });
      } else if (match[3] !== undefined) {
        parts.push({ type: 'code', content: match[3] });
      }
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < text.length) {
      parts.push({ type: 'text', content: text.slice(lastIdx) });
    }
    return parts;
  }, [text]);

  return (
    <span className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'math') {
          return <KatexMath key={i} latex={seg.content} className="mx-0.5" />;
        }
        if (seg.type === 'bold') {
          return (
            <strong key={i} className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              <MixedLatexText text={seg.content} />
            </strong>
          );
        }
        if (seg.type === 'code') {
          return (
            <code
              key={i}
              className="px-1 py-0.5 mx-0.5 rounded-[3px] border font-mono-tech text-[11px] font-semibold"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              {seg.content}
            </code>
          );
        }
        return <React.Fragment key={i}>{seg.content}</React.Fragment>;
      })}
    </span>
  );
};
