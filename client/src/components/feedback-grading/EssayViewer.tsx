import React, { useState, useRef, useEffect } from "react";
import { FileText, Edit2, Trash2, PlusCircle } from "lucide-react";
import { FeedbackItem } from "./types";

interface EssayViewerProps {
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAddComment: (start: number, end: number) => void;
  feedbackItems: FeedbackItem[];
}

const ESSAY_TEXT = `Today, technology is very popular in our life. But people have different ideas about how technology affect our communication. Some think it makes us more sociable, others think it makes us less. This essay will talk about both sides.

On the one hand, technology can help people to be more sociable. For example, with social media like Facebook or Instagram, we can talk to friends from many very easy. Also, we can see their photos and know about their life. Also, we can make new friends online from different countries. This is a good way to be more open and connect with many people.

On the other hand, technology can make people less sociable. Many people, especially young people, spend too much time on their phones. They always look at their screen and do not talk to people around them. For example, in a family, everyone is on their own device and they don't have real conversation. This can make relationships become weak.

In my opinion, I think technology can make us less sociable in real life. Because when we use technology too much, we might forget how to talk to people face-to-face. This is not good for our social skills. We should use technology in a smart way and remember to spend time with family and friends in person.

In conclusion, technology has both good and bad effects on our social life. But I believe we should not let it control our life and remember to communicate in real life.`;

const EssayViewer: React.FC<EssayViewerProps> = ({
  onEdit,
  onDelete,
  onAddComment,
  feedbackItems,
}) => {
  const [activeMenu, setActiveMenu] = useState<{
    id?: string;
    x: number;
    y: number;
    type: "edit" | "add";
    range?: { start: number; end: number };
  } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !containerRef.current) return;

    const range = selection.getRangeAt(0);
    // Only trigger if selection is within the essay container
    if (!containerRef.current.contains(range.commonAncestorContainer)) return;

    const rect = range.getBoundingClientRect();

    const start = containerRef.current.innerText.indexOf(selection.toString());
    const end = start + selection.toString().length;

    setActiveMenu({
      x: rect.left + rect.width / 2,
      y: rect.top,
      type: "add",
      range: { start, end },
    });
  };

  const handleHighlightClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setActiveMenu({
      id,
      x: e.clientX,
      y: e.clientY,
      type: "edit",
    });
  };

  const renderContent = () => {
    const sortedHighlights = [...feedbackItems]
      .filter((item) => item.range)
      .sort((a, b) => a.range!.start - b.range!.start);

    const elements: React.ReactNode[] = [];
    let lastIndex = 0;

    sortedHighlights.forEach((item, idx) => {
      const { start, end } = item.range!;

      if (start > lastIndex) {
        elements.push(
          <span key={`text-${idx}`}>
            {ESSAY_TEXT.substring(lastIndex, start)}
          </span>,
        );
      }

      // Rule: Any manual highlight MUST always be #DDF6F3.
      // We check item.isManual to ensure this color persists forever for manually added items.
      const colorClass = item.isManual
        ? "bg-[#DDF6F3]"
        : "bg-blue-100 border-blue-400";
      const borderClass = item.isManual
        ? "border-[#1fb2aa]"
        : "border-blue-400";

      elements.push(
        <span
          key={`highlight-${item.id}`}
          onClick={(e) => handleHighlightClick(e, item.id)}
          className={`cursor-pointer transition-colors border-b-2 px-0.5 ${colorClass} ${borderClass} hover:opacity-80`}
        >
          {ESSAY_TEXT.substring(start, end)}
        </span>,
      );

      lastIndex = end;
    });

    if (lastIndex < ESSAY_TEXT.length) {
      elements.push(
        <span key="text-last">{ESSAY_TEXT.substring(lastIndex)}</span>,
      );
    }

    return elements;
  };

  return (
    <div className="bg-white border border-slate-200 p-8 rounded-xl shadow-sm relative">
      <h2 className="text-xl font-bold mb-4 text-slate-800">Your Essay</h2>
      <div
        ref={containerRef}
        onMouseUp={handleMouseUp}
        className="rounded-xl p-6 bg-slate-50 min-h-[600px] text-sm leading-relaxed border border-slate-100 whitespace-pre-wrap select-text"
      >
        <div className="flex items-center gap-2 text-[#1fb2aa] font-semibold mb-4 select-none">
          <FileText size={18} />
          Task Response Highlights
        </div>
        <p className="text-xs text-slate-500 mb-6 italic select-none">
          Select any text to "Thêm nhận xét" or click existing highlights.
        </p>

        <div className="text-slate-700">{renderContent()}</div>
      </div>

      {activeMenu && (
        <div
          ref={menuRef}
          style={{ top: activeMenu.y - 10, left: activeMenu.x }}
          className="fixed z-[100] bg-white border border-slate-200 rounded-lg shadow-xl py-1 w-40 overflow-hidden transform -translate-x-1/2 -translate-y-full animate-in fade-in zoom-in duration-200"
        >
          {activeMenu.type === "edit" ? (
            <>
              <button
                onClick={() => {
                  onEdit(activeMenu.id!);
                  setActiveMenu(null);
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
              >
                <Edit2 size={12} className="text-[#1fb2aa]" /> Chỉnh sửa
              </button>
              <button
                onClick={() => {
                  onDelete(activeMenu.id!);
                  setActiveMenu(null);
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors border-t border-slate-100"
              >
                <Trash2 size={12} /> Xoá
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                if (activeMenu.range)
                  onAddComment(activeMenu.range.start, activeMenu.range.end);
                setActiveMenu(null);
                window.getSelection()?.removeAllRanges();
              }}
              className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
            >
              <PlusCircle size={14} className="text-[#1fb2aa]" /> Thêm nhận xét
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default EssayViewer;
