"use client";

import React, { useEffect, useRef } from "react";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Underline,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const handleLink = () => {
    const url = window.prompt("Enter URL (https://...)");
    if (url) exec("createLink", url);
  };

  const tools = [
    { icon: Bold, label: "Bold", onClick: () => exec("bold") },
    { icon: Italic, label: "Italic", onClick: () => exec("italic") },
    { icon: Underline, label: "Underline", onClick: () => exec("underline") },
    { icon: Heading2, label: "Heading 2", onClick: () => exec("formatBlock", "<h2>") },
    { icon: Heading3, label: "Heading 3", onClick: () => exec("formatBlock", "<h3>") },
    { icon: List, label: "Bullet List", onClick: () => exec("insertUnorderedList") },
    { icon: ListOrdered, label: "Numbered List", onClick: () => exec("insertOrderedList") },
    { icon: Quote, label: "Blockquote", onClick: () => exec("formatBlock", "<blockquote>") },
    { icon: Link2, label: "Insert Link", onClick: handleLink },
    { icon: RemoveFormatting, label: "Clear Formatting", onClick: () => exec("removeFormat") },
  ];

  return (
    <div className="rounded-xl border border-[#E5DDEE] bg-white overflow-hidden focus-within:border-[#64108A] focus-within:ring-2 focus-within:ring-[#64108A]/15 transition-all">
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-[#EFEAF5] bg-[#F8F5FC]">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.label}
              type="button"
              onClick={tool.onClick}
              title={tool.label}
              aria-label={tool.label}
              className="w-8 h-8 rounded-md text-[#3B075B] hover:bg-[#3B075B]/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder || "Write your content here..."}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="min-h-[240px] max-h-[420px] overflow-y-auto px-4 py-3 text-sm text-[#21152B] leading-relaxed focus:outline-none [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-[#3B075B] [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-[#D9AD55] [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-[#6C5F78] [&_a]:text-[#64108A] [&_a]:underline"
      />
    </div>
  );
}
