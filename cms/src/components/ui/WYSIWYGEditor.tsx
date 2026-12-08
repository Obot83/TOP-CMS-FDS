"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Unlink,
  Quote,
  Minus,
  Undo,
  Redo,
  Code,
  Maximize2,
  Minimize2,
  Eraser,
  Indent,
  Outdent,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WYSIWYGEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: string;
}

export default function WYSIWYGEditor({
  value,
  onChange,
  placeholder = "Tulis isi dokumen di sini...",
  className,
  minHeight = "320px",
}: WYSIWYGEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string>(value || "");
  const [isSourceMode, setIsSourceMode] = useState(false);
  const [sourceCode, setSourceCode] = useState(value || "");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentBlock, setCurrentBlock] = useState("P");
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    insertUnorderedList: false,
    insertOrderedList: false,
    justifyLeft: false,
    justifyCenter: false,
    justifyRight: false,
    justifyFull: false,
  });

  // Sync external value changes into editor innerHTML
  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML && value !== lastHtmlRef.current) {
      editorRef.current.innerHTML = value || "";
      lastHtmlRef.current = value || "";
      setSourceCode(value || "");
    }
  }, [value]);

  // Synchronize active format states based on current selection
  const updateActiveStates = useCallback(() => {
    if (typeof document === "undefined" || isSourceMode) return;
    try {
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        insertOrderedList: document.queryCommandState("insertOrderedList"),
        justifyLeft: document.queryCommandState("justifyLeft"),
        justifyCenter: document.queryCommandState("justifyCenter"),
        justifyRight: document.queryCommandState("justifyRight"),
        justifyFull: document.queryCommandState("justifyFull"),
      });

      const block = document.queryCommandValue("formatBlock");
      if (block) {
        setCurrentBlock(block.toUpperCase().replace(/[<>]/g, "") || "P");
      }
    } catch {
      // Ignore queryCommandState issues in unsupported edge cases
    }
  }, [isSourceMode]);

  // Handle content change in editor
  const handleInput = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastHtmlRef.current = html;
    setSourceCode(html);
    onChange(html);
    updateActiveStates();
  };

  // Execute standard formatting commands
  const execCmd = (command: string, arg: string | undefined = undefined) => {
    if (isSourceMode) return;
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      editorRef.current.focus();
      handleInput();
    }
  };

  // Change heading / block format
  const handleBlockChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const tag = e.target.value;
    setCurrentBlock(tag);
    execCmd("formatBlock", `<${tag}>`);
  };

  // Insert or edit link
  const handleAddLink = () => {
    if (isSourceMode) return;
    const selection = window.getSelection();
    const currentLink = selection?.anchorNode?.parentElement?.closest("a")?.getAttribute("href") || "";
    const url = window.prompt("Masukkan URL Tautan:", currentLink || "https://");
    if (url !== null && url.trim() !== "") {
      execCmd("createLink", url.trim());
    }
  };

  const handleRemoveLink = () => {
    execCmd("unlink");
  };

  // Toggle between WYSIWYG Visual and Source Code mode
  const toggleSourceMode = () => {
    if (isSourceMode) {
      // Return to visual: update editor with sourceCode
      if (editorRef.current) {
        editorRef.current.innerHTML = sourceCode;
      }
      lastHtmlRef.current = sourceCode;
      onChange(sourceCode);
      setIsSourceMode(false);
    } else {
      // Switch to source: capture editor innerHTML
      const currentHtml = editorRef.current?.innerHTML || value || "";
      setSourceCode(currentHtml);
      setIsSourceMode(true);
    }
  };

  // Handle source textarea change
  const handleSourceChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setSourceCode(val);
    lastHtmlRef.current = val;
    onChange(val);
  };

  // ESC to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen]);

  // Word and character count calculation
  const textContent = (isSourceMode ? sourceCode : editorRef.current?.innerText || "").trim();
  const charCount = textContent.length;
  const wordCount = textContent ? textContent.split(/\s+/).filter(Boolean).length : 0;

  return (
    <div
      className={cn(
        "border border-gray-300 rounded-xl bg-white flex flex-col transition-all shadow-sm focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-100",
        isFullscreen
          ? "fixed inset-4 z-[70] shadow-2xl rounded-2xl flex flex-col max-h-[calc(100vh-2rem)]"
          : "relative",
        className
      )}
    >
      {/* WYSIWYG Toolbar */}
      <div className="bg-gray-50/90 border-b border-gray-200 px-3 py-2 rounded-t-xl flex flex-wrap items-center gap-1 text-gray-700 select-none">
        {/* Undo & Redo */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-300">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("undo"); }}
            disabled={isSourceMode}
            title="Urungkan (Ctrl+Z)"
            className="toolbar-btn"
          >
            <Undo size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("redo"); }}
            disabled={isSourceMode}
            title="Ulangi (Ctrl+Y)"
            className="toolbar-btn"
          >
            <Redo size={15} />
          </button>
        </div>

        {/* Heading / Block Style Dropdown */}
        <div className="pr-1.5 border-r border-gray-300">
          <select
            value={["H1", "H2", "H3", "BLOCKQUOTE"].includes(currentBlock) ? currentBlock : "P"}
            onChange={handleBlockChange}
            disabled={isSourceMode}
            className="text-xs font-medium bg-white border border-gray-300 rounded-lg px-2 py-1 text-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer disabled:bg-gray-100"
          >
            <option value="P">Paragraf Normal</option>
            <option value="H1">Judul Utama (H1)</option>
            <option value="H2">Sub Judul (H2)</option>
            <option value="H3">Pasal / Poin (H3)</option>
            <option value="BLOCKQUOTE">Kutipan / Catatan</option>
          </select>
        </div>

        {/* Text Styling (Bold, Italic, Underline, Strike) */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-300">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("bold"); }}
            disabled={isSourceMode}
            title="Tebal (Ctrl+B)"
            className={cn("toolbar-btn", activeFormats.bold && "toolbar-btn-active")}
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("italic"); }}
            disabled={isSourceMode}
            title="Miring (Ctrl+I)"
            className={cn("toolbar-btn", activeFormats.italic && "toolbar-btn-active")}
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("underline"); }}
            disabled={isSourceMode}
            title="Garis Bawah (Ctrl+U)"
            className={cn("toolbar-btn", activeFormats.underline && "toolbar-btn-active")}
          >
            <Underline size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("strikeThrough"); }}
            disabled={isSourceMode}
            title="Coret"
            className={cn("toolbar-btn", activeFormats.strikeThrough && "toolbar-btn-active")}
          >
            <Strikethrough size={15} />
          </button>
        </div>

        {/* Alignments (Left, Center, Right, Justify) */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-300">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("justifyLeft"); }}
            disabled={isSourceMode}
            title="Rata Kiri"
            className={cn("toolbar-btn", activeFormats.justifyLeft && "toolbar-btn-active")}
          >
            <AlignLeft size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("justifyCenter"); }}
            disabled={isSourceMode}
            title="Rata Tengah"
            className={cn("toolbar-btn", activeFormats.justifyCenter && "toolbar-btn-active")}
          >
            <AlignCenter size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("justifyRight"); }}
            disabled={isSourceMode}
            title="Rata Kanan"
            className={cn("toolbar-btn", activeFormats.justifyRight && "toolbar-btn-active")}
          >
            <AlignRight size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("justifyFull"); }}
            disabled={isSourceMode}
            title="Rata Kiri-Kanan (Justify - Dokumen Hukum)"
            className={cn("toolbar-btn", activeFormats.justifyFull && "toolbar-btn-active")}
          >
            <AlignJustify size={15} />
          </button>
        </div>

        {/* Lists & Indentation */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-300">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("insertUnorderedList"); }}
            disabled={isSourceMode}
            title="Daftar Poin (Bulleted List)"
            className={cn("toolbar-btn", activeFormats.insertUnorderedList && "toolbar-btn-active")}
          >
            <List size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("insertOrderedList"); }}
            disabled={isSourceMode}
            title="Daftar Bernomor (Numbered List - Poin Pasal)"
            className={cn("toolbar-btn", activeFormats.insertOrderedList && "toolbar-btn-active")}
          >
            <ListOrdered size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("outdent"); }}
            disabled={isSourceMode}
            title="Geser Kiri (Outdent)"
            className="toolbar-btn"
          >
            <Outdent size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("indent"); }}
            disabled={isSourceMode}
            title="Geser Kanan (Indent)"
            className="toolbar-btn"
          >
            <Indent size={15} />
          </button>
        </div>

        {/* Insert Link, Divider, Clear Formatting */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-gray-300">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); handleAddLink(); }}
            disabled={isSourceMode}
            title="Sisipkan Tautan (Link)"
            className="toolbar-btn"
          >
            <LinkIcon size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); handleRemoveLink(); }}
            disabled={isSourceMode}
            title="Hapus Tautan"
            className="toolbar-btn"
          >
            <Unlink size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("insertHorizontalRule"); }}
            disabled={isSourceMode}
            title="Garis Pemisah (Horizontal Rule)"
            className="toolbar-btn"
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); execCmd("removeFormat"); }}
            disabled={isSourceMode}
            title="Hapus Format Tulisan"
            className="toolbar-btn text-gray-500 hover:text-red-600"
          >
            <Eraser size={15} />
          </button>
        </div>

        {/* Right Utility: Mode HTML & Fullscreen */}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); toggleSourceMode(); }}
            title={isSourceMode ? "Beralih ke Editor Visual" : "Lihat & Edit Kode Sumber HTML"}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors",
              isSourceMode
                ? "bg-primary-600 text-white shadow-sm"
                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-100"
            )}
          >
            <Code size={14} />
            <span>{isSourceMode ? "Visual Editor" : "<> HTML"}</span>
          </button>

          <button
            type="button"
            onClick={(e) => { e.preventDefault(); setIsFullscreen(!isFullscreen); }}
            title={isFullscreen ? "Keluar Layar Penuh (Esc)" : "Mode Layar Penuh"}
            className="toolbar-btn"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {/* Editor Body Area */}
      <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden">
        {isSourceMode ? (
          /* Source Code (Raw HTML) Mode */
          <textarea
            value={sourceCode}
            onChange={handleSourceChange}
            className="w-full flex-1 p-4 font-mono text-xs text-gray-800 bg-gray-900 text-gray-100 resize-none focus:outline-none"
            style={{ minHeight }}
            placeholder="<p>Ketikkan kode HTML di sini...</p>"
            spellCheck={false}
          />
        ) : (
          /* Visual WYSIWYG Mode */
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            onKeyUp={updateActiveStates}
            onMouseUp={updateActiveStates}
            className="wysiwyg-content p-5 flex-1 overflow-y-auto outline-none text-sm text-gray-800 cursor-text"
            style={{ minHeight }}
            data-placeholder={placeholder}
          />
        )}
      </div>

      {/* Footer Info & Stats */}
      <div className="px-4 py-2 border-t border-gray-100 bg-gray-50/70 rounded-b-xl flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-600">
            {isSourceMode ? "Mode: Kode Sumber HTML" : "Mode: Visual WYSIWYG"}
          </span>
          {isFullscreen && <span className="text-gray-400">· Tekan Esc untuk keluar layar penuh</span>}
        </div>
        <div className="flex items-center gap-3">
          <span>{wordCount} kata</span>
          <span>·</span>
          <span>{charCount} karakter</span>
        </div>
      </div>
    </div>
  );
}
