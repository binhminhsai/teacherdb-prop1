import React, { useState } from "react";
import { useLocation, useRoute } from "wouter";
import ScoreCard from "@/components/feedback-grading/ScoreCard";
import AssessmentCard from "@/components/feedback-grading/AssessmentCard";
import EssayViewer from "@/components/feedback-grading/EssayViewer";
import FeedbackSection from "@/components/feedback-grading/FeedbackSection";
import ConfirmationModal from "@/components/feedback-grading/ConfirmationModal";
import DeleteConfirmationModal from "@/components/feedback-grading/DeleteConfirmationModal";
import { ChevronLeft } from "lucide-react";
import { FeedbackItem } from "@/components/feedback-grading/types";

const INITIAL_FEEDBACK: FeedbackItem[] = [
  {
    id: "1",
    text: "The sentence is too vague and lacks development.",
    checked: true,
    range: { start: 0, end: 43 },
  },
  {
    id: "2",
    text: "The essay mentions both views but does not fully develop them.",
    checked: false,
    range: { start: 190, end: 231 },
  },
  {
    id: "3",
    text: "The opinion is expressed, but the explanation is weak.",
    checked: false,
    range: { start: 500, end: 574 },
  },
];

export default function EssayFeedback() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/essay/:id/feedback");
  const essayId = params?.id;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [feedbackItems, setFeedbackItems] =
    useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [scores, setScores] = useState({
    task: 7,
    coherence: 8,
    lexical: 7,
    grammar: 7,
  });
  const [strengths, setStrengths] = useState<string[]>([
    "The essay addresses both views of the topic as required.",
    "Some examples like Facebook and Instagram are provided.",
  ]);
  const [improvements, setImprovements] = useState<string[]>([
    "The essay lacks detailed development of each view.",
    "The conclusion does not effectively summarize the discussion.",
  ]);

  const handleEditRequest = (id: string) => {
    setEditingId(id);
    document
      .getElementById(`feedback-item-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleDeleteRequest = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setFeedbackItems((prev) =>
        prev.filter((item) => item.id !== itemToDelete),
      );
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const handleUpdateFeedback = (id: string, newText: string) => {
    setFeedbackItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, text: newText, isNew: false, checked: true }
          : item,
      ),
    );
    setEditingId(null);
  };

  const handleAddNewFeedback = (start: number, end: number) => {
    const newId = `new-${Date.now()}`;
    const newItem: FeedbackItem = {
      id: newId,
      text: "",
      checked: false,
      isNew: true,
      isManual: true,
      range: { start, end },
    };
    setFeedbackItems((prev) =>
      [...prev, newItem].sort(
        (a, b) => (a.range?.start || 0) - (b.range?.start || 0),
      ),
    );
    setEditingId(newId);
    setTimeout(() => {
      document
        .getElementById(`feedback-item-${newId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  const handleAddGeneralFeedback = () => {
    const newId = `gen-${Date.now()}`;
    const newItem: FeedbackItem = {
      id: newId,
      text: "",
      checked: false,
      isNew: true,
      isManual: true,
    };
    setFeedbackItems((prev) => [newItem, ...prev]);
    setEditingId(newId);
    setTimeout(() => {
      document
        .getElementById(`feedback-item-${newId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  const handleScoreUpdate = (key: keyof typeof scores, value: number) => {
    setScores((prev) => ({ ...prev, [key]: Math.floor(value) }));
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Nút Trở lại → về /student-pt */}
        <button
          onClick={() => navigate("/student-pt")}
          className="flex items-center gap-2 text-slate-500 hover:text-[#1fb2aa] mb-6 transition-colors group"
        >
          <ChevronLeft className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Trở lại</span>
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-10">
          <h1 className="text-2xl md:text-3xl font-bold text-center mb-10 text-slate-800 leading-tight">
            Your essay has been evaluated based on the IELTS Task 2 criteria!
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <ScoreCard scores={scores} onScoreUpdate={handleScoreUpdate} />
            <AssessmentCard />
          </div>

          <div className="bg-teal-50 border border-[#1fb2aa]/30 rounded-xl p-6 mb-12">
            <h3 className="text-[#1fb2aa] font-bold text-sm mb-2 uppercase tracking-wide">
              IELTS Writing Task 2:
            </h3>
            <p className="text-sm text-slate-700 italic leading-relaxed">
              Today, technology is very popular in our life. But people have
              different ideas about how technology affect our communication.
              Some think it makes us more sociable, others think it makes us
              less. This essay will talk about both sides.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <EssayViewer
              onEdit={handleEditRequest}
              onDelete={handleDeleteRequest}
              onAddComment={handleAddNewFeedback}
              feedbackItems={feedbackItems}
            />
            <FeedbackSection
              items={feedbackItems}
              editingId={editingId}
              scores={scores}
              strengths={strengths}
              improvements={improvements}
              onUpdate={handleUpdateFeedback}
              onBulkUpdate={setFeedbackItems}
              onDelete={handleDeleteRequest}
              onToggleCheck={(id) =>
                setFeedbackItems((prev) =>
                  prev.map((item) =>
                    item.id === id ? { ...item, checked: !item.checked } : item,
                  ),
                )
              }
              onCancelNew={(id) => {
                setFeedbackItems((prev) =>
                  prev.filter((item) => item.id !== id),
                );
                setEditingId(null);
              }}
              onAddGeneralFeedback={handleAddGeneralFeedback}
              onScoreUpdate={handleScoreUpdate}
              onStrengthsUpdate={setStrengths}
              onImprovementsUpdate={setImprovements}
              setEditingId={setEditingId}
            />
          </div>

          <div className="mt-16 flex justify-center border-t border-slate-100 pt-10">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-16 py-4 rounded-xl bg-[#1fb2aa] text-white hover:bg-[#1a9b94] font-bold text-xl shadow-lg"
            >
              Hoàn thành
            </button>
          </div>
        </div>
      </main>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => {
          setIsModalOpen(false);
          // Set flag in localStorage for student-pt to pick up
          const newlyGraded = JSON.parse(localStorage.getItem("newlyGradedEssays") || "[]");
          if (essayId && !newlyGraded.includes(essayId)) {
            newlyGraded.push(essayId);
            localStorage.setItem("newlyGradedEssays", JSON.stringify(newlyGraded));
          }
          navigate("/student-pt");
        }}
        onConfirmNext={() => {
          setIsModalOpen(false);
          // Set flag in localStorage for student-pt to pick up
          const newlyGraded = JSON.parse(localStorage.getItem("newlyGradedEssays") || "[]");
          if (essayId && !newlyGraded.includes(essayId)) {
            newlyGraded.push(essayId);
            localStorage.setItem("newlyGradedEssays", JSON.stringify(newlyGraded));
          }
          navigate("/student-pt");
        }}
      />
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
