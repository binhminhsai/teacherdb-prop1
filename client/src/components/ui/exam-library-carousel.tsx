import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Info, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import {
  task1Exams,
  task2Exams,
  fullExams,
  questionTypeLabels,
  type Task1QuestionType,
  type Task2QuestionType,
  type Task1Exam,
  type Task2Exam,
  type FullExam,
} from "@/data/exams";

function ImagePlaceholder({ questionType }: { questionType: Task1QuestionType }) {
  const getPlaceholderContent = () => {
    switch (questionType) {
      case "pie-chart":
        return (
          <div className="flex space-x-4 items-center">
            <div className="w-20 h-20 rounded-full border-4 border-teal-400 relative overflow-hidden">
              <div className="absolute inset-0 bg-teal-400" style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }} />
              <div className="absolute inset-0 bg-teal-300" style={{ clipPath: 'polygon(50% 50%, 0 0, 100% 0)' }} />
            </div>
            <div className="space-y-1.5">
              <div className="w-16 h-2.5 bg-gray-300 rounded" />
              <div className="w-12 h-2.5 bg-gray-200 rounded" />
              <div className="w-14 h-2.5 bg-gray-200 rounded" />
            </div>
          </div>
        );
      case "bar-chart":
        return (
          <div className="flex items-end space-x-2">
            <div className="w-6 h-12 bg-teal-400 rounded-t" />
            <div className="w-6 h-16 bg-teal-500 rounded-t" />
            <div className="w-6 h-10 bg-teal-300 rounded-t" />
            <div className="w-6 h-14 bg-teal-400 rounded-t" />
            <div className="w-6 h-8 bg-teal-300 rounded-t" />
          </div>
        );
      case "line-graph":
        return (
          <svg className="w-24 h-16" viewBox="0 0 100 60">
            <path d="M10,50 L30,30 L50,40 L70,20 L90,25" stroke="#14b8a6" strokeWidth="3" fill="none" />
            <path d="M10,45 L30,50 L50,35 L70,45 L90,40" stroke="#0d9488" strokeWidth="2" fill="none" strokeDasharray="4,2" />
          </svg>
        );
      case "table":
        return (
          <div className="border border-gray-300 rounded overflow-hidden">
            <div className="grid grid-cols-3 gap-px bg-gray-300">
              <div className="bg-teal-100 p-1.5 text-xs font-medium text-center">Col 1</div>
              <div className="bg-teal-100 p-1.5 text-xs font-medium text-center">Col 2</div>
              <div className="bg-teal-100 p-1.5 text-xs font-medium text-center">Col 3</div>
              <div className="bg-white p-1.5 text-xs text-center">12.5</div>
              <div className="bg-white p-1.5 text-xs text-center">45.2</div>
              <div className="bg-white p-1.5 text-xs text-center">33.1</div>
              <div className="bg-white p-1.5 text-xs text-center">28.7</div>
              <div className="bg-white p-1.5 text-xs text-center">19.8</div>
              <div className="bg-white p-1.5 text-xs text-center">51.5</div>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex space-x-3 items-end">
            <div className="w-16 h-16 rounded-full border-4 border-teal-400 relative overflow-hidden">
              <div className="absolute inset-0 bg-teal-400" style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }} />
            </div>
            <div className="space-y-1">
              <div className="w-20 h-3 bg-gray-300 rounded" />
              <div className="w-16 h-3 bg-gray-200 rounded" />
              <div className="w-12 h-3 bg-gray-200 rounded" />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full h-32 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      {getPlaceholderContent()}
    </div>
  );
}

function Task1ExamCard({ 
  exam, 
  onInfoClick,
  onStartClick 
}: { 
  exam: Task1Exam;
  onInfoClick: () => void;
  onStartClick: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <Card 
      className="relative overflow-hidden transition-shadow duration-300 hover:shadow-lg cursor-pointer group border border-teal-300 hover:border-teal-400 flex-shrink-0 w-[340px] h-[280px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`card-exam-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onInfoClick();
        }}
        className={`absolute top-3 right-3 z-20 p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-teal-50 transition-all duration-300 ${isHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        data-testid={`button-info-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <Info className="w-4 h-4 text-gray-500 hover:text-teal-600" />
      </button>
      
      <ImagePlaceholder questionType={exam.questionType} />
      
      <CardContent className="p-4 space-y-3 relative">
        <div className="flex items-center justify-between pr-8">
          <h3 className="font-semibold text-gray-900" data-testid={`text-exam-name-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}>
            {exam.testName}
          </h3>
        </div>
        
        <span className="inline-block px-2 py-0.5 text-xs font-medium bg-teal-50 text-teal-600 rounded">
          {questionTypeLabels[exam.questionType] || exam.questionType}
        </span>
        
        <p className="text-sm text-gray-600 line-clamp-3">
          {exam.question}
        </p>
      </CardContent>
      
      <div 
        className="absolute inset-0 bg-white flex flex-col p-4 z-10"
        style={{
          transform: isHovered ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'transform 350ms cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: 'transform'
        }}
        onMouseEnter={() => setIsHovered(true)}
      >
        <p className="text-sm text-gray-700 italic leading-relaxed flex-1 overflow-y-auto">
          {exam.question}
        </p>
        
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onStartClick();
          }}
          size="sm"
          className="w-full mt-3 bg-teal-500 hover:bg-teal-600 text-white text-xs"
          data-testid={`button-start-practice-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
          onMouseEnter={(e) => e.stopPropagation()}
        >
          Practice
        </Button>
      </div>
    </Card>
  );
}

function Task2ExamCard({ 
  exam, 
  onInfoClick,
  onStartClick 
}: { 
  exam: Task2Exam;
  onInfoClick: () => void;
  onStartClick: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <Card 
      className="relative overflow-hidden transition-shadow duration-300 hover:shadow-lg cursor-pointer group border border-teal-300 hover:border-teal-400 flex-shrink-0 w-[340px] h-[280px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`card-exam-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onInfoClick();
        }}
        className={`absolute top-3 right-3 z-20 p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-teal-50 transition-all duration-300 ${isHovered ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        data-testid={`button-info-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <Info className="w-4 h-4 text-gray-500 hover:text-teal-600" />
      </button>
      
      <CardContent className="p-4 space-y-3 relative">
        <div className="flex items-center justify-between pr-8">
          <h3 className="font-semibold text-gray-900" data-testid={`text-exam-name-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}>
            {exam.testName}
          </h3>
        </div>
        
        <span className="inline-block px-2 py-0.5 text-xs font-medium bg-teal-50 text-teal-600 rounded">
          {questionTypeLabels[exam.questionType] || exam.questionType}
        </span>
        
        <p className="text-sm text-gray-600 line-clamp-6">
          {exam.question}
        </p>
      </CardContent>
      
      <div 
        className="absolute inset-0 bg-white flex flex-col p-4 z-10"
        style={{
          transform: isHovered ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 350ms cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: 'transform'
        }}
        onMouseEnter={() => setIsHovered(true)}
      >
        <p className="text-sm text-gray-700 italic leading-relaxed flex-1 overflow-y-auto">
          {exam.question}
        </p>
        
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onStartClick();
          }}
          size="sm"
          className="w-full mt-3 bg-teal-500 hover:bg-teal-600 text-white text-xs"
          data-testid={`button-start-practice-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
          onMouseEnter={(e) => e.stopPropagation()}
        >
          Practice
        </Button>
      </div>
    </Card>
  );
}

function FullExamCard({ 
  exam, 
  onInfoClick,
  onStartClick 
}: { 
  exam: FullExam;
  onInfoClick: () => void;
  onStartClick: () => void;
}) {
  const [activeOverlay, setActiveOverlay] = useState<"task1" | "task2" | null>(null);
  
  return (
    <Card 
      className="relative overflow-hidden transition-shadow duration-300 hover:shadow-lg cursor-pointer group border border-teal-300 hover:border-teal-400 flex-shrink-0 w-[340px] h-[280px]"
      onMouseLeave={() => setActiveOverlay(null)}
      data-testid={`card-full-exam-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onInfoClick();
        }}
        className={`absolute top-3 right-3 z-20 p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-teal-50 transition-all duration-300 ${activeOverlay ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        data-testid={`button-info-full-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <Info className="w-4 h-4 text-gray-500 hover:text-teal-600" />
      </button>
      
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2 pr-8">
          <h3 className="font-semibold text-gray-900" data-testid={`text-full-exam-name-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}>
            {exam.testName}
          </h3>
        </div>
        
        <div 
          className="space-y-1 p-2 rounded-md bg-gray-50 hover:bg-teal-50/50 transition-colors"
          onMouseEnter={() => setActiveOverlay("task1")}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-teal-600">Task 1</span>
            <span className="px-1.5 py-0.5 text-xs bg-teal-100 text-teal-700 rounded">
              {questionTypeLabels[exam.task1.questionType]}
            </span>
          </div>
          <p className="text-xs text-gray-600 line-clamp-2">
            {exam.task1.question}
          </p>
        </div>
        
        <div 
          className="space-y-1 p-2 rounded-md bg-gray-50 hover:bg-orange-50/50 transition-colors"
          onMouseEnter={() => setActiveOverlay("task2")}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-orange-600">Task 2</span>
            <span className="px-1.5 py-0.5 text-xs bg-orange-100 text-orange-700 rounded">
              {questionTypeLabels[exam.task2.questionType]}
            </span>
          </div>
          <p className="text-xs text-gray-600 line-clamp-2">
            {exam.task2.question}
          </p>
        </div>
      </CardContent>
      
      <div 
        className="absolute inset-0 bg-white flex flex-col p-4 z-10"
        style={{
          transform: activeOverlay === "task1" ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'transform 350ms cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: 'transform'
        }}
        onMouseEnter={() => setActiveOverlay("task1")}
      >
        <p className="text-sm text-gray-700 italic leading-relaxed flex-1 overflow-y-auto">
          {exam.task1.question}
        </p>
        
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onStartClick();
          }}
          size="sm"
          className="w-full mt-3 bg-teal-500 hover:bg-teal-600 text-white text-xs"
          data-testid={`button-start-full-exam-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
          onMouseEnter={(e) => e.stopPropagation()}
        >
          Take Exam
        </Button>
      </div>
      
      <div 
        className="absolute inset-0 bg-white flex flex-col p-4 z-10"
        style={{
          transform: activeOverlay === "task2" ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 350ms cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: 'transform'
        }}
        onMouseEnter={() => setActiveOverlay("task2")}
      >
        <p className="text-sm text-gray-700 italic leading-relaxed flex-1 overflow-y-auto">
          {exam.task2.question}
        </p>
        
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onStartClick();
          }}
          size="sm"
          className="w-full mt-3 bg-teal-500 hover:bg-teal-600 text-white text-xs"
          data-testid={`button-start-full-exam-task2-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
          onMouseEnter={(e) => e.stopPropagation()}
        >
          Take Exam
        </Button>
      </div>
    </Card>
  );
}

interface ExamLibraryCarouselProps {
  type: "task1" | "task2" | "full";
  title?: string;
  onStartPractice?: (examId: string, question: string, questionType: string) => void;
}

export function ExamLibraryCarousel({ type, title, onStartPractice }: ExamLibraryCarouselProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedExam, setSelectedExam] = useState<Task1Exam | Task2Exam | FullExam | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [, setLocation] = useLocation();

  const CARDS_VISIBLE = 3;
  const CARDS_PER_SLIDE = 2;
  const CARD_WIDTH = 340;
  const GAP = 16;
  const GUTTER = 12;

  const examsData = type === "task1" ? task1Exams : type === "task2" ? task2Exams : fullExams;
  const maxStartIndex = Math.max(0, examsData.length - CARDS_VISIBLE);
  const maxPage = Math.ceil(maxStartIndex / CARDS_PER_SLIDE);

  const canScrollLeft = currentPage > 0;
  const canScrollRight = currentPage < maxPage;

  // Reset page on type change
  useEffect(() => {
    setCurrentPage(0);
    setSelectedExam(null);
    setShowInfoModal(false);
  }, [type]);

  const scroll = (direction: 'left' | 'right') => {
    if (direction === 'left' && canScrollLeft) {
      setCurrentPage(prev => prev - 1);
    } else if (direction === 'right' && canScrollRight) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const visibleWidth = CARDS_VISIBLE * CARD_WIDTH + (CARDS_VISIBLE - 1) * GAP;
  const translateX = currentPage * CARDS_PER_SLIDE * (CARD_WIDTH + GAP);

  const handleInfoClick = (exam: Task1Exam | Task2Exam | FullExam) => {
    setSelectedExam(exam);
    setShowInfoModal(true);
  };

  const handleStartClick = (exam: Task1Exam | Task2Exam | FullExam) => {
    if (type === "task1") {
      const task1Exam = exam as Task1Exam;
      if (onStartPractice) {
        onStartPractice(task1Exam.id, task1Exam.question, task1Exam.questionType);
      } else {
        const config = {
          question: `**IELTS Writing Task 1:** ${task1Exam.question}`,
          questionType: task1Exam.questionType,
          bandLevel: "6.0",
          timeLimit: "20 minutes",
          hasGeneratedChart: true,
          showPreviewOnLoad: true,
          scrollToQuestion: true,
        };
        sessionStorage.setItem('task1WritingConfig', JSON.stringify(config));
        setLocation('/writing-task-1');
      }
    } else if (type === "task2") {
      const task2Exam = exam as Task2Exam;
      if (onStartPractice) {
        onStartPractice(task2Exam.id, task2Exam.question, task2Exam.questionType);
      } else {
        const config = {
          taskType: 'task2',
          questionType: task2Exam.questionType,
          bandLevel: "6.0",
          timeLimit: "40 minutes",
          question: task2Exam.question,
          timestamp: Date.now(),
          showPreviewOnLoad: true,
          scrollToQuestion: true,
        };
        sessionStorage.setItem('writingTask2Config', JSON.stringify(config));
        setLocation('/writing-practice');
      }
    } else {
      const fullExam = exam as FullExam;
      const examConfig = {
        task1: fullExam.task1,
        task2: fullExam.task2,
        testName: fullExam.testName,
        skipToViewing: true
      };
      sessionStorage.setItem('virtualExamConfig', JSON.stringify(examConfig));
      if (onStartPractice) {
        onStartPractice(fullExam.id, fullExam.task1.question, fullExam.task1.questionType);
      } else {
        setLocation('/virtual-exam-lobby');
      }
    }
  };

  const getTitle = () => {
    if (title) return title;
    switch (type) {
      case "task1":
        return "IELTS Cambridge Test 1 Library";
      case "task2":
        return "IELTS Task 2 Exam Library";
      case "full":
        return "Cambridge & Actual Test Library";
    }
  };

  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{getTitle()}</h2>

      <div className="flex items-center gap-3">
        <button
          onClick={() => scroll('left')}
          disabled={!canScrollLeft}
          className={`p-2 rounded-full border transition-colors flex-shrink-0 ${
            canScrollLeft 
              ? 'border-gray-300 hover:bg-gray-100 text-gray-700' 
              : 'border-gray-200 text-gray-300 cursor-not-allowed'
          }`}
          data-testid="button-scroll-left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div 
          className="overflow-hidden"
          style={{ 
            width: visibleWidth,
            padding: `0 ${GUTTER}px`,
            boxSizing: 'content-box'
          }}
        >
          <div 
            className="flex gap-4 transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${translateX}px)` }}
          >
            {type === "task1" && (examsData as Task1Exam[]).map((exam) => (
              <Task1ExamCard
                key={exam.id}
                exam={exam}
                onInfoClick={() => handleInfoClick(exam)}
                onStartClick={() => handleStartClick(exam)}
              />
            ))}
            {type === "task2" && (examsData as Task2Exam[]).map((exam) => (
              <Task2ExamCard
                key={exam.id}
                exam={exam}
                onInfoClick={() => handleInfoClick(exam)}
                onStartClick={() => handleStartClick(exam)}
              />
            ))}
            {type === "full" && (examsData as FullExam[]).map((exam) => (
              <FullExamCard
                key={exam.id}
                exam={exam}
                onInfoClick={() => handleInfoClick(exam)}
                onStartClick={() => handleStartClick(exam)}
              />
            ))}
          </div>
        </div>

        <button
          onClick={() => scroll('right')}
          disabled={!canScrollRight}
          className={`p-2 rounded-full border transition-colors flex-shrink-0 ${
            canScrollRight 
              ? 'border-gray-300 hover:bg-gray-100 text-gray-700' 
              : 'border-gray-200 text-gray-300 cursor-not-allowed'
          }`}
          data-testid="button-scroll-right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <Dialog open={showInfoModal} onOpenChange={setShowInfoModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedExam && 'testName' in selectedExam ? selectedExam.testName : 'Exam Details'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedExam && type === "task1" && (
              <>
                <div>
                  <span className="inline-block px-2 py-1 text-xs font-medium bg-teal-50 text-teal-600 rounded mb-2">
                    {questionTypeLabels[(selectedExam as Task1Exam).questionType]}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {(selectedExam as Task1Exam).question}
                </p>
              </>
            )}
            {selectedExam && type === "task2" && (
              <>
                <div>
                  <span className="inline-block px-2 py-1 text-xs font-medium bg-teal-50 text-teal-600 rounded mb-2">
                    {questionTypeLabels[(selectedExam as Task2Exam).questionType]}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {(selectedExam as Task2Exam).question}
                </p>
              </>
            )}
            {selectedExam && type === "full" && (
              <>
                <div className="space-y-4">
                  <div className="p-3 bg-teal-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-teal-600">Task 1</span>
                      <span className="px-1.5 py-0.5 text-xs bg-teal-100 text-teal-700 rounded">
                        {questionTypeLabels[(selectedExam as FullExam).task1.questionType]}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {(selectedExam as FullExam).task1.question}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold text-orange-600">Task 2</span>
                      <span className="px-1.5 py-0.5 text-xs bg-orange-100 text-orange-700 rounded">
                        {questionTypeLabels[(selectedExam as FullExam).task2.questionType]}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {(selectedExam as FullExam).task2.question}
                    </p>
                  </div>
                </div>
              </>
            )}
            <Button 
              onClick={() => {
                setShowInfoModal(false);
                if (selectedExam) handleStartClick(selectedExam);
              }}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white"
            >
              Start Practice
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
