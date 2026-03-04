import React, { useState, useRef, useEffect } from "react";
import {
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Star,
  Save,
  X,
  Edit2,
  Trash2,
} from "lucide-react";
import { FeedbackItem, FeedbackCategory } from "./types";

interface FeedbackSectionProps {
  items: FeedbackItem[];
  editingId: string | null;
  scores: { task: number; coherence: number; lexical: number; grammar: number };
  strengths: string[];
  improvements: string[];
  onUpdate: (id: string, text: string) => void;
  onBulkUpdate: (newItems: FeedbackItem[]) => void;
  onDelete: (id: string) => void;
  onToggleCheck: (id: string) => void;
  onCancelNew: (id: string) => void;
  onAddGeneralFeedback: () => void;
  onScoreUpdate: (key: any, val: number) => void;
  onStrengthsUpdate: (val: string[]) => void;
  onImprovementsUpdate: (val: string[]) => void;
  setEditingId: (id: string | null) => void;
}

const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  items,
  editingId,
  scores,
  strengths,
  improvements,
  onUpdate,
  onBulkUpdate,
  onDelete,
  onToggleCheck,
  onCancelNew,
  onAddGeneralFeedback,
  onScoreUpdate,
  onStrengthsUpdate,
  onImprovementsUpdate,
  setEditingId,
}) => {
  const [activeTab, setActiveTab] = useState<FeedbackCategory>(
    FeedbackCategory.TASK_RESPONSE,
  );
  const [isBulkEditing, setIsBulkEditing] = useState(false);
  const [bulkDrafts, setBulkDrafts] = useState<{ [key: string]: string }>({});
  const [contextMenu, setContextMenu] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // States for category-wide editing
  const [isEditingStrengths, setIsEditingStrengths] = useState(false);
  const [strengthsDraft, setStrengthsDraft] = useState("");

  const [isEditingImprovements, setIsEditingImprovements] = useState(false);
  const [improvementsDraft, setImprovementsDraft] = useState("");

  const [isEditingReason, setIsEditingReason] = useState(false);
  const [reasonScoreDraft, setReasonScoreDraft] = useState(0);

  const categories = [
    FeedbackCategory.TASK_RESPONSE,
    FeedbackCategory.COHERENCE_COHESION,
    FeedbackCategory.LEXICAL_RESOURCE,
    FeedbackCategory.GRAMMAR_ACCURACY,
  ];

  // Logic to map scores to descriptions
  const getReasonText = (score: number) => {
    if (score >= 9)
      return "Exceptional performance. The response is highly developed, fully addressing the task with deep insights and sophisticated support.";
    if (score >= 8)
      return "Very strong performance. All parts of the task are well-covered with clear development and relevant supporting evidence.";
    if (score >= 7)
      return "Main ideas are presented but lack sufficient development, explanation, and supporting evidence, leading to a limited response to the task.";
    if (score >= 6)
      return "The requirements of the task are addressed generally, but the response is repetitive or lacks focus in several areas.";
    if (score >= 5)
      return "The response addresses the task only partially and lacks a coherent structure or development of ideas.";
    return "The response barely addresses the prompt and contains significant inaccuracies.";
  };

  const currentScoreKey =
    activeTab === FeedbackCategory.TASK_RESPONSE
      ? "task"
      : activeTab === FeedbackCategory.COHERENCE_COHESION
        ? "coherence"
        : activeTab === FeedbackCategory.LEXICAL_RESOURCE
          ? "lexical"
          : "grammar";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setContextMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const startBulkEdit = () => {
    const drafts: { [key: string]: string } = {};
    items.forEach((item) => {
      drafts[item.id] = item.text;
    });
    setBulkDrafts(drafts);
    setIsBulkEditing(true);
  };

  const cancelBulkEdit = () => {
    setIsBulkEditing(false);
    setBulkDrafts({});
    setEditingId(null);
  };

  const saveBulkEdit = () => {
    const updatedItems = items.map((item) => ({
      ...item,
      text: bulkDrafts[item.id] || item.text,
      checked: true,
    }));
    onBulkUpdate(updatedItems);
    setIsBulkEditing(false);
  };

  const handleCardClick = (e: React.MouseEvent, id: string) => {
    if (isBulkEditing) return;
    const item = items.find((i) => i.id === id);
    if (item?.isNew) return;
    e.stopPropagation();
    setContextMenu({ id, x: e.clientX, y: e.clientY });
  };

  const handleSingleSave = (id: string) => {
    const textarea = document.getElementById(
      `textarea-${id}`,
    ) as HTMLTextAreaElement;
    const text = isBulkEditing ? bulkDrafts[id] : textarea?.value || "";
    // App handler will handle 'checked: true' automatically
    onUpdate(id, text);
  };

  const startStrengthsEdit = () => {
    setStrengthsDraft(strengths.join("\n"));
    setIsEditingStrengths(true);
  };

  const saveStrengths = () => {
    onStrengthsUpdate(
      strengthsDraft.split("\n").filter((s) => s.trim() !== ""),
    );
    setIsEditingStrengths(false);
  };

  const startImprovementsEdit = () => {
    setImprovementsDraft(improvements.join("\n"));
    setIsEditingImprovements(true);
  };

  const saveImprovements = () => {
    onImprovementsUpdate(
      improvementsDraft.split("\n").filter((s) => s.trim() !== ""),
    );
    setIsEditingImprovements(false);
  };

  const startReasonEdit = () => {
    setReasonScoreDraft(scores[currentScoreKey]);
    setIsEditingReason(true);
  };

  const saveReason = () => {
    onScoreUpdate(currentScoreKey, reasonScoreDraft);
    setIsEditingReason(false);
  };

  const handleReasonScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) {
      setReasonScoreDraft(Math.min(9, Math.max(0, val)));
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent,
    id: string,
    onSave: (id: string) => void,
  ) => {
    if (e.key === "Enter") {
      if (e.shiftKey || e.metaKey || e.ctrlKey) {
        // Shift+Enter or Cmd+Enter (metaKey) -> New line
        return;
      } else {
        // Enter -> Save
        e.preventDefault();
        onSave(id);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold mb-4 text-slate-800">Feedback</h2>
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-all ${
                activeTab === cat
                  ? "bg-[#1fb2aa] text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2 text-[#1fb2aa] font-bold">
              <ClipboardCheck size={20} />
              Detailed Feedback
            </div>
            <div className="flex items-center gap-2">
              {!isBulkEditing ? (
                <>
                  <button
                    onClick={onAddGeneralFeedback}
                    className="bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-500 px-4 py-1.5 rounded-md text-xs font-bold transition-all"
                  >
                    Nhận xét toàn bài
                  </button>
                  <button
                    onClick={startBulkEdit}
                    className="text-[#1fb2aa] hover:bg-teal-50 border border-[#1fb2aa] px-4 py-1.5 rounded-md text-xs font-bold transition-all"
                  >
                    Chỉnh sửa
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={cancelBulkEdit}
                    className="text-slate-500 hover:bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <X size={14} /> Huỷ
                  </button>
                  <button
                    onClick={saveBulkEdit}
                    className="bg-[#1fb2aa] hover:bg-[#1a9b94] text-white px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <Save size={14} /> Lưu
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {items.length === 0 ? (
              <p className="text-sm text-slate-400 italic text-center py-4">
                No feedback items for this category.
              </p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  id={`feedback-item-${item.id}`}
                  onClick={(e) => handleCardClick(e, item.id)}
                  className={`relative p-4 rounded-lg border transition-all ${
                    isBulkEditing || editingId === item.id || item.isNew
                      ? "bg-white border-[#1fb2aa] ring-4 ring-teal-50 shadow-lg"
                      : "bg-slate-50 border-slate-100 hover:border-teal-200 cursor-pointer"
                  }`}
                >
                  <div className="flex-1">
                    {isBulkEditing || editingId === item.id || item.isNew ? (
                      <div className="space-y-3">
                        <textarea
                          id={`textarea-${item.id}`}
                          autoFocus={editingId === item.id || item.isNew}
                          value={
                            isBulkEditing
                              ? (bulkDrafts[item.id] ?? item.text)
                              : editingId === item.id
                                ? undefined
                                : item.text
                          }
                          defaultValue={
                            editingId === item.id ? item.text : undefined
                          }
                          onChange={(e) =>
                            isBulkEditing &&
                            setBulkDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) =>
                            handleKeyDown(e, item.id, handleSingleSave)
                          }
                          className="w-full min-h-[80px] text-sm text-slate-700 bg-white focus:outline-none resize-none border-none p-0"
                          placeholder="Nhập nội dung nhận xét..."
                          onClick={(e) => e.stopPropagation()}
                        />
                        {(editingId === item.id || item.isNew) &&
                          !isBulkEditing && (
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-50">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  item.isNew
                                    ? onCancelNew(item.id)
                                    : setEditingId(null);
                                }}
                                className="text-slate-500 hover:bg-slate-50 border border-slate-200 px-3 py-1 rounded-md text-xs font-bold transition-all"
                              >
                                Huỷ
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSingleSave(item.id);
                                }}
                                className="bg-[#1fb2aa] hover:bg-[#1a9b94] text-white px-3 py-1 rounded-md text-xs font-bold transition-all"
                              >
                                Lưu
                              </button>
                            </div>
                          )}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600 leading-relaxed pr-6">
                        {item.text}
                      </p>
                    )}
                  </div>
                  <div
                    className="absolute top-1/2 right-0 transform -translate-y-1/2 translate-x-1/2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => onToggleCheck(item.id)}
                      className="h-6 w-6 rounded-md border-slate-300 text-[#1fb2aa] focus:ring-[#1fb2aa] cursor-pointer bg-white shadow-sm ring-4 ring-white"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {contextMenu && (
        <div
          ref={menuRef}
          style={{ top: contextMenu.y - 10, left: contextMenu.x }}
          className="fixed z-[120] bg-white border border-slate-200 rounded-lg shadow-xl py-1 w-32 overflow-hidden transform -translate-x-1/2 -translate-y-full animate-in fade-in zoom-in duration-150"
        >
          <button
            onClick={() => {
              setEditingId(contextMenu.id);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
          >
            <Edit2 size={12} className="text-[#1fb2aa]" /> Chỉnh sửa
          </button>
          <button
            onClick={() => {
              onDelete(contextMenu.id);
              setContextMenu(null);
            }}
            className="w-full text-left px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors border-t border-slate-100"
          >
            <Trash2 size={12} /> Xoá
          </button>
        </div>
      )}

      {/* Strengths Section */}
      <div className="bg-green-50/50 border border-green-200 rounded-xl p-6 relative shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2 text-green-600 font-bold">
            <CheckCircle2 size={20} />
            Strengths
          </div>
          {!isEditingStrengths ? (
            <button
              onClick={startStrengthsEdit}
              className="text-[#1fb2aa] hover:bg-teal-50 border border-[#1fb2aa] px-3 py-1 rounded-md text-xs font-semibold"
            >
              Chỉnh sửa
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditingStrengths(false)}
                className="bg-white border border-slate-200 px-3 py-1 rounded-md text-xs font-bold text-slate-500"
              >
                Huỷ
              </button>
              <button
                onClick={saveStrengths}
                className="bg-[#1fb2aa] text-white px-3 py-1 rounded-md text-xs font-bold"
              >
                Lưu
              </button>
            </div>
          )}
        </div>
        {isEditingStrengths ? (
          <textarea
            value={strengthsDraft}
            onChange={(e) => setStrengthsDraft(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, "strengths", saveStrengths)}
            className="w-full min-h-[100px] text-sm text-slate-700 bg-white border border-green-200 rounded-lg p-3 focus:outline-none"
            placeholder="Mỗi dòng một điểm mạnh..."
          />
        ) : (
          <ul className="list-disc list-inside text-sm text-slate-700 space-y-3">
            {strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Areas for Improvement Section */}
      <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-6 relative shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2 text-amber-600 font-bold">
            <AlertTriangle size={20} />
            Areas for Improvement
          </div>
          {!isEditingImprovements ? (
            <button
              onClick={startImprovementsEdit}
              className="text-[#1fb2aa] hover:bg-teal-50 border border-[#1fb2aa] px-3 py-1 rounded-md text-xs font-semibold"
            >
              Chỉnh sửa
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditingImprovements(false)}
                className="bg-white border border-slate-200 px-3 py-1 rounded-md text-xs font-bold text-slate-500"
              >
                Huỷ
              </button>
              <button
                onClick={saveImprovements}
                className="bg-[#1fb2aa] text-white px-3 py-1 rounded-md text-xs font-bold"
              >
                Lưu
              </button>
            </div>
          )}
        </div>
        {isEditingImprovements ? (
          <textarea
            value={improvementsDraft}
            onChange={(e) => setImprovementsDraft(e.target.value)}
            onKeyDown={(e) =>
              handleKeyDown(e, "improvements", saveImprovements)
            }
            className="w-full min-h-[100px] text-sm text-slate-700 bg-white border border-amber-200 rounded-lg p-3 focus:outline-none"
            placeholder="Mỗi dòng một điểm cần cải thiện..."
          />
        ) : (
          <ul className="list-disc list-inside text-sm text-slate-700 space-y-3">
            {improvements.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Reason for Band Section */}
      <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-6 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2 text-blue-600 font-bold">
            <Star size={20} />
            Reason for Band{" "}
            {isEditingReason ? (
              <input
                type="number"
                step="1"
                min="0"
                max="9"
                value={reasonScoreDraft}
                onChange={handleReasonScoreChange}
                onKeyDown={(e) => {
                  if (e.key === "." || e.key === ",") e.preventDefault();
                  if (e.key === "Enter") {
                    e.preventDefault();
                    saveReason();
                  }
                }}
                className="w-14 px-1 bg-white border border-blue-300 rounded text-center text-blue-600 font-bold outline-none"
              />
            ) : (
              scores[currentScoreKey].toFixed(0)
            )}
          </div>
          {!isEditingReason ? (
            <button
              onClick={startReasonEdit}
              className="text-[#1fb2aa] hover:bg-teal-50 border border-[#1fb2aa] px-3 py-1 rounded-md text-xs font-semibold"
            >
              Chỉnh sửa
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditingReason(false)}
                className="bg-white border border-slate-200 px-3 py-1 rounded-md text-xs font-bold text-slate-500"
              >
                Huỷ
              </button>
              <button
                onClick={saveReason}
                className="bg-[#1fb2aa] text-white px-3 py-1 rounded-md text-xs font-bold"
              >
                Lưu
              </button>
            </div>
          )}
        </div>
        <p className="text-sm text-slate-700 leading-relaxed italic">
          {isEditingReason
            ? getReasonText(reasonScoreDraft)
            : getReasonText(scores[currentScoreKey])}
        </p>
      </div>
    </div>
  );
};

export default FeedbackSection;
