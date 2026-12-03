"use client";

import React from "react";

interface FormattedAiTextProps {
  text: string;
  className?: string;
}

function renderInlineFormatting(line: string): React.ReactNode[] {
  // Split on **bold** and *italic* segments safely without dangerouslySetInnerHTML
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#0F2042]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-[#161B26]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function FormattedAiText({ text, className = "" }: FormattedAiTextProps) {
  const rawLines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keyPrefix: number) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol
          key={`ol-${keyPrefix}`}
          className="list-decimal list-outside pl-4 space-y-1.5 text-xs text-[#161B26] leading-relaxed"
        >
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`ul-${keyPrefix}`}
          className="list-disc list-outside pl-4 space-y-1.5 text-xs text-[#161B26] leading-relaxed"
        >
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  rawLines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    // Headings (#, ##, ###)
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushList(idx);
      blocks.push(
        <h5
          key={`h-${idx}`}
          className="text-xs font-bold text-[#0F2042] pt-1 tracking-tight"
        >
          {renderInlineFormatting(headingMatch[1])}
        </h5>
      );
      return;
    }

    // Unordered bullets (- or *)
    const ulMatch = line.match(/^[-•*]\s+(.+)$/);
    if (ulMatch) {
      if (!listItems || listItems.ordered) {
        flushList(idx);
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(ulMatch[1]);
      return;
    }

    // Ordered list (1. )
    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (!listItems || !listItems.ordered) {
        flushList(idx);
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(olMatch[1]);
      return;
    }

    flushList(idx);
    blocks.push(
      <p key={`p-${idx}`} className="text-xs text-[#161B26] leading-relaxed">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList(rawLines.length);

  return <div className={`space-y-2.5 ${className}`}>{blocks}</div>;
}
