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
 * Renders prose containing inline $...$ LaTeX segments smoothly.
 */
export const MixedLatexText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const segments = useMemo(() => {
    const parts: Array<{ type: 'text' | 'math'; content: string }> = [];
    const regex = /\$([^$]+)\$/g;
    let lastIdx = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        parts.push({ type: 'text', content: text.slice(lastIdx, match.index) });
      }
      parts.push({ type: 'math', content: match[1] });
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < text.length) {
      parts.push({ type: 'text', content: text.slice(lastIdx) });
    }
    return parts;
  }, [text]);

  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.type === 'math' ? (
          <KatexMath key={i} latex={seg.content} className="mx-0.5" />
        ) : (
          <React.Fragment key={i}>{seg.content}</React.Fragment>
        )
      )}
    </span>
  );
};
