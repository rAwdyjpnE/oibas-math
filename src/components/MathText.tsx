import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  latex,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  if (display) {
    return (
      <div
        className={`my-2 overflow-x-auto py-1 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders inline ($...$) and display ($$...$$) KaTeX math alongside **bold**,
 * *italic*, and newlines — including when math appears INSIDE bold/italic spans.
 */
function renderInlineWithMath(raw: string, keyPrefix: string): React.ReactNode[] {
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      const plain = raw.slice(lastIndex, match.index);
      nodes.push(...renderNewlines(plain, `${keyPrefix}-p-${partIdx++}`));
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      nodes.push(
        <MathFormula key={`${keyPrefix}-d-${partIdx++}`} latex={token.slice(2, -2).trim()} display />
      );
    } else {
      nodes.push(
        <MathFormula key={`${keyPrefix}-i-${partIdx++}`} latex={token.slice(1, -1).trim()} />
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    nodes.push(...renderNewlines(raw.slice(lastIndex), `${keyPrefix}-p-${partIdx++}`));
  }
  return nodes;
}

function renderNewlines(raw: string, keyPrefix: string): React.ReactNode[] {
  const lines = raw.split('\n');
  const out: React.ReactNode[] = [];
  lines.forEach((line, i) => {
    if (i > 0) out.push(<br key={`${keyPrefix}-br-${i}`} />);
    if (line) out.push(<React.Fragment key={`${keyPrefix}-t-${i}`}>{line}</React.Fragment>);
  });
  return out;
}

function renderMarkdownAndMath(text: string): React.ReactNode[] {
  // First protect $$...$$ and $...$ by matching them OR **...** OR *...*
  // Parse **bold** (which may contain $...$) and *italic* (outside math) cleanly.
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*(?:[^*]|\*(?!\*))+?\*\*|\*(?!\s)[^*\n]+?(?<!\s)\*)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;

  while ((m = tokenRegex.exec(text)) !== null) {
    if (m.index > last) {
      out.push(...renderNewlines(text.slice(last, m.index), `plain-${idx++}`));
    }
    const tok = m[0];
    if (tok.startsWith('$$') && tok.endsWith('$$')) {
      out.push(<MathFormula key={`disp-${idx++}`} latex={tok.slice(2, -2).trim()} display />);
    } else if (tok.startsWith('$') && tok.endsWith('$')) {
      out.push(<MathFormula key={`inl-${idx++}`} latex={tok.slice(1, -1).trim()} />);
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      const inner = tok.slice(2, -2);
      out.push(
        <strong key={`b-${idx++}`} className="font-semibold text-inherit">
          {renderInlineWithMath(inner, `bi-${idx}`)}
        </strong>
      );
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      const inner = tok.slice(1, -1);
      out.push(
        <em key={`em-${idx++}`} className="italic">
          {renderInlineWithMath(inner, `ei-${idx}`)}
        </em>
      );
    }
    last = tokenRegex.lastIndex;
  }

  if (last < text.length) {
    out.push(...renderNewlines(text.slice(last), `tail-${idx++}`));
  }

  return out;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const rendered = useMemo(() => (text ? renderMarkdownAndMath(text) : []), [text]);
  return <span className={className}>{rendered}</span>;
};
