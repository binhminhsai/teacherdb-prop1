import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PaginationControl, PageTransition, usePagination } from "@/components/ui/pagination-control";
import { Search, Info, Loader2 } from "lucide-react";
import {
  task1Exams,
  task2Exams,
  fullExams,
  task1QuestionTypes,
  task2QuestionTypes,
  examSourceOptions,
  questionTypeLabels,
  type Task1QuestionType,
  type Task2QuestionType,
  type Task1Exam,
  type Task2Exam,
  type FullExam,
} from "@/data/exams";

function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-teal-500 to-teal-700 z-50 flex flex-col items-center justify-center">
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-white/30 rounded-full animate-spin border-t-white"></div>
          <Loader2 className="absolute inset-0 m-auto w-8 h-8 text-white animate-pulse" />
        </div>
        <p className="text-white text-lg font-medium">{message}</p>
        <p className="text-white/70 text-sm">Đang tải bài thi...</p>
      </div>
    </div>
  );
}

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

function ExamCard({ 
  testName, 
  questionType,
  question, 
  onCardClick,
  onStartClick,
  taskType
}: { 
  testName: string; 
  questionType: string;
  question: string; 
  onCardClick: () => void;
  onStartClick: () => void;
  taskType: "task1" | "task2";
}) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <Card 
      className={`relative overflow-hidden transition-shadow duration-300 hover:shadow-lg cursor-pointer group border border-teal-300 hover:border-teal-400 ${taskType === "task1" ? "h-[280px]" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onCardClick}
      data-testid={`card-exam-${testName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {taskType === "task1" ? (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCardClick();
            }}
            className="absolute top-3 right-3 z-20 p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-teal-50 transition-colors"
            data-testid={`button-info-${testName.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <Info className="w-4 h-4 text-gray-500 hover:text-teal-600" />
          </button>
          <ImagePlaceholder questionType={questionType as Task1QuestionType} />
          <CardContent className="p-4 space-y-3 relative">
            <h3 className="font-semibold text-gray-900" data-testid={`text-exam-name-${testName.toLowerCase().replace(/\s+/g, '-')}`}>
              {testName}
            </h3>
            <span className="inline-block px-2 py-0.5 text-xs font-medium bg-teal-50 text-teal-600 rounded">
              {questionTypeLabels[questionType] || questionType}
            </span>
            <p 
              className="text-sm text-gray-600 line-clamp-3"
              data-testid={`text-question-preview-${testName.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {question}
            </p>
          </CardContent>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between p-3 pb-0">
            <h3 className="font-semibold text-gray-900" data-testid={`text-exam-name-${testName.toLowerCase().replace(/\s+/g, '-')}`}>
              {testName}
            </h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCardClick();
              }}
              className="p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-teal-50 transition-colors"
              data-testid={`button-info-${testName.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <Info className="w-4 h-4 text-gray-500 hover:text-teal-600" />
            </button>
          </div>
          <CardContent className="p-4 pt-2 space-y-3 relative">
            <span className="inline-block px-2 py-0.5 text-xs font-medium bg-teal-50 text-teal-600 rounded">
              {questionTypeLabels[questionType] || questionType}
            </span>
            <p 
              className="text-sm text-gray-600 line-clamp-6"
              data-testid={`text-question-preview-${testName.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {question}
            </p>
          </CardContent>
        </>
      )}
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
          {question}
        </p>
        
        <Button 
          onClick={(e) => {
            e.stopPropagation();
            onStartClick();
          }}
          className="w-full mt-3 bg-teal-500 hover:bg-teal-600 text-white"
          data-testid={`button-start-practice-${testName.toLowerCase().replace(/\s+/g, '-')}`}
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
  onCardClick, 
  onStartClick 
}: { 
  exam: FullExam; 
  onCardClick: () => void;
  onStartClick: () => void;
}) {
  const [activeOverlay, setActiveOverlay] = useState<"task1" | "task2" | null>(null);
  
  return (
    <Card 
      className="relative overflow-hidden transition-shadow duration-300 hover:shadow-lg cursor-pointer group border border-teal-300 hover:border-teal-400"
      onClick={onCardClick}
      onMouseLeave={() => setActiveOverlay(null)}
      data-testid={`card-full-exam-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="flex items-center justify-between p-3 pb-0">
        <h3 className="font-semibold text-gray-900" data-testid={`text-full-exam-name-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}>
          {exam.testName}
        </h3>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onCardClick();
          }}
          className="p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-teal-50 transition-colors"
          data-testid={`button-info-full-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
        >
          <Info className="w-4 h-4 text-gray-500 hover:text-teal-600" />
        </button>
      </div>
      <CardContent className="p-4 pt-2 space-y-3">
        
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
          className="w-full mt-3 bg-teal-500 hover:bg-teal-600 text-white"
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
          className="w-full mt-3 bg-teal-500 hover:bg-teal-600 text-white"
          data-testid={`button-start-full-exam-task2-${exam.testName.toLowerCase().replace(/\s+/g, '-')}`}
          onMouseEnter={(e) => e.stopPropagation()}
        >
          Take Exam
        </Button>
      </div>
    </Card>
  );
}

function Task1ModalContent({ testName, questionType, question }: { testName: string; questionType: Task1QuestionType; question: string }) {
  return (
    <div className="space-y-4">
      <div className="border-b border-gray-200 pb-3">
        <h2 className="text-xl font-bold text-gray-900">{testName}</h2>
      </div>
      
      <div className="text-teal-600 font-medium">Task 1 Academic</div>
      
      <p className="text-gray-700 leading-relaxed">{question}</p>
      
      <div className="bg-gray-50 rounded-lg p-6 flex items-center justify-center min-h-[200px]">
        <div className="text-center space-y-4">
          <ImagePlaceholder questionType={questionType} />
          <p className="text-xs text-gray-400 italic">Image placeholder - actual chart will be displayed here</p>
        </div>
      </div>
    </div>
  );
}

function Task2ModalContent({ testName, questionType, question }: { testName: string; questionType: Task2QuestionType; question: string }) {
  return (
    <div className="space-y-4">
      <div className="border-b border-gray-200 pb-3">
        <h2 className="text-xl font-bold text-gray-900">{testName}</h2>
      </div>
      
      <div className="text-teal-600 font-medium">Task 2 - {questionTypeLabels[questionType]}</div>
      
      <p className="text-gray-700 leading-relaxed">{question}</p>
    </div>
  );
}

function FullExamModalContent({ testName, task1, task2 }: { 
  testName: string; 
  task1: { questionType: Task1QuestionType; question: string };
  task2: { questionType: Task2QuestionType; question: string };
}) {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-3">
        <h2 className="text-xl font-bold text-gray-900">{testName}</h2>
      </div>
      
      <div className="space-y-3">
        <div className="text-teal-600 font-semibold">Task 1 - {questionTypeLabels[task1.questionType]}</div>
        <p className="text-sm text-gray-700">{task1.question}</p>
        <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-center">
          <ImagePlaceholder questionType={task1.questionType} />
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="text-orange-600 font-semibold">Task 2 - {questionTypeLabels[task2.questionType]}</div>
        <p className="text-sm text-gray-700">{task2.question}</p>
      </div>
    </div>
  );
}

export default function ExamLibrary() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("task1");
  const [searchQuery, setSearchQuery] = useState("");
  const [task1Filter, setTask1Filter] = useState("all");
  const [task2Filter, setTask2Filter] = useState("all");
  const [fullExamFilter, setFullExamFilter] = useState("all");
  
  const [task1Page, setTask1Page] = useState(1);
  const [task2Page, setTask2Page] = useState(1);
  const [fullExamPage, setFullExamPage] = useState(1);
  
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  
  const [selectedExam, setSelectedExam] = useState<{
    testName: string;
    questionType: string;
    question: string;
    task1?: { questionType: Task1QuestionType; question: string };
    task2?: { questionType: Task2QuestionType; question: string };
    type: "task1" | "task2" | "full";
    id: string;
  } | null>(null);

  const filteredTask1Exams = useMemo(() => {
    return task1Exams.filter(exam => {
      const matchesSearch = exam.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.question.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = task1Filter === "all" || exam.questionType === task1Filter;
      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, task1Filter]);

  const filteredTask2Exams = useMemo(() => {
    return task2Exams.filter(exam => {
      const matchesSearch = exam.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.question.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = task2Filter === "all" || exam.questionType === task2Filter;
      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, task2Filter]);

  const parseFullExamInfo = (testName: string, source: string) => {
    if (source === 'cambridge') {
      const match = testName.match(/CAMBRIDGE\s*(\d+)\s*-\s*TEST\s*(\d+)/i);
      if (match) {
        return { type: 'cambridge', book: parseInt(match[1]), test: parseInt(match[2]), date: null };
      }
    }
    if (source === 'actual-test') {
      const match = testName.match(/Actual\s*Test\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
      if (match) {
        const date = new Date(parseInt(match[3]), parseInt(match[2]) - 1, parseInt(match[1]));
        return { type: 'actual-test', book: 0, test: 0, date };
      }
    }
    return { type: 'unknown', book: 0, test: 0, date: null };
  };

  const filteredFullExams = useMemo(() => {
    return fullExams
      .filter(exam => {
        const matchesSearch = exam.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exam.task1.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exam.task2.question.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = fullExamFilter === "all" || exam.source === fullExamFilter;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        const aInfo = parseFullExamInfo(a.testName, a.source);
        const bInfo = parseFullExamInfo(b.testName, b.source);
        
        if (aInfo.type === 'cambridge' && bInfo.type === 'actual-test') return -1;
        if (aInfo.type === 'actual-test' && bInfo.type === 'cambridge') return 1;
        
        if (aInfo.type === 'cambridge' && bInfo.type === 'cambridge') {
          if (aInfo.book !== bInfo.book) return bInfo.book - aInfo.book;
          return aInfo.test - bInfo.test;
        }
        
        if (aInfo.type === 'actual-test' && bInfo.type === 'actual-test' && aInfo.date && bInfo.date) {
          return bInfo.date.getTime() - aInfo.date.getTime();
        }
        
        return 0;
      });
  }, [searchQuery, fullExamFilter]);

  const { totalPages: task1TotalPages, getPaginatedItems: getTask1Paginated } = usePagination(filteredTask1Exams, 12);
  const { totalPages: task2TotalPages, getPaginatedItems: getTask2Paginated } = usePagination(filteredTask2Exams, 12);
  const { totalPages: fullExamTotalPages, getPaginatedItems: getFullExamPaginated } = usePagination(filteredFullExams, 12);

  const paginatedTask1Exams = getTask1Paginated(task1Page);
  const paginatedTask2Exams = getTask2Paginated(task2Page);
  const paginatedFullExams = getFullExamPaginated(fullExamPage);

  useEffect(() => {
    setTask1Page(1);
  }, [searchQuery, task1Filter]);

  useEffect(() => {
    setTask2Page(1);
  }, [searchQuery, task2Filter]);

  useEffect(() => {
    setFullExamPage(1);
  }, [searchQuery, fullExamFilter]);

  const handleTask1Start = (exam: { questionType: string; question: string }) => {
    const config = {
      question: `**IELTS Writing Task 1:** ${exam.question}`,
      questionType: exam.questionType,
      bandLevel: "6.0",
      timeLimit: "20 minutes",
      hasGeneratedChart: true,
      showPreviewOnLoad: true,
      scrollToQuestion: true,
    };
    sessionStorage.setItem('task1WritingConfig', JSON.stringify(config));
    setInfoModalOpen(false);
    setLocation('/writing-task-1');
  };

  const handleTask2Start = (exam: { questionType: string; question: string }) => {
    const config = {
      taskType: 'task2',
      questionType: exam.questionType,
      bandLevel: "6.0",
      timeLimit: "40 minutes",
      question: exam.question,
      timestamp: Date.now(),
      showPreviewOnLoad: true,
      scrollToQuestion: true,
    };
    sessionStorage.setItem('writingTask2Config', JSON.stringify(config));
    setInfoModalOpen(false);
    setLocation('/writing-practice');
  };

  const handleFullExamStart = (examId: string) => {
    const exam = fullExams.find(e => e.id === examId);
    if (exam) {
      const examConfig = {
        task1: exam.task1,
        task2: exam.task2,
        testName: exam.testName,
        skipToViewing: true
      };
      sessionStorage.setItem('virtualExamConfig', JSON.stringify(examConfig));
      setInfoModalOpen(false);
      setLocation('/virtual-exam-lobby');
    }
  };

  const openTask1Modal = (exam: Task1Exam) => {
    setSelectedExam({
      testName: exam.testName,
      questionType: exam.questionType,
      question: exam.question,
      type: "task1",
      id: exam.id
    });
    setInfoModalOpen(true);
  };

  const openTask2Modal = (exam: Task2Exam) => {
    setSelectedExam({
      testName: exam.testName,
      questionType: exam.questionType,
      question: exam.question,
      type: "task2",
      id: exam.id
    });
    setInfoModalOpen(true);
  };

  const openFullExamModal = (exam: FullExam) => {
    setSelectedExam({
      testName: exam.testName,
      questionType: "",
      question: "",
      task1: exam.task1,
      task2: exam.task2,
      type: "full",
      id: exam.id
    });
    setInfoModalOpen(true);
  };

  useEffect(() => {
    return () => {
      setIsLoading(false);
    };
  }, []);

  if (isLoading) {
    return <LoadingScreen message={loadingMessage} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6" data-testid="text-page-title">IELTS Exam Library</h1>
        
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex gap-2" data-testid="filter-buttons-exam-type">
              <Button
                onClick={() => setActiveTab("task1")}
                className={`h-10 px-6 font-medium shadow-sm ${
                  activeTab === "task1"
                    ? "bg-teal-500 hover:bg-teal-600 text-white"
                    : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
                }`}
                data-testid="button-task1"
              >
                Task 1
              </Button>
              <Button
                onClick={() => setActiveTab("task2")}
                className={`h-10 px-6 font-medium shadow-sm ${
                  activeTab === "task2"
                    ? "bg-teal-500 hover:bg-teal-600 text-white"
                    : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
                }`}
                data-testid="button-task2"
              >
                Task 2
              </Button>
              <Button
                onClick={() => setActiveTab("full")}
                className={`h-10 px-6 font-medium shadow-sm ${
                  activeTab === "full"
                    ? "bg-teal-500 hover:bg-teal-600 text-white"
                    : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
                }`}
                data-testid="button-full-exam"
              >
                Full Exam
              </Button>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Tìm kiếm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-200 h-10"
                  data-testid="input-search"
                />
              </div>
              
              {activeTab === "task1" && (
                <Select value={task1Filter} onValueChange={setTask1Filter}>
                  <SelectTrigger className="w-[180px] bg-white h-10" data-testid="select-task1-filter">
                    <SelectValue>
                      {task1QuestionTypes.find(t => t.value === task1Filter)?.label || "Tất cả chủ đề"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {task1QuestionTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              
              {activeTab === "task2" && (
                <Select value={task2Filter} onValueChange={setTask2Filter}>
                  <SelectTrigger className="w-[180px] bg-white h-10" data-testid="select-task2-filter">
                    <SelectValue>
                      {task2QuestionTypes.find(t => t.value === task2Filter)?.label || "Tất cả chủ đề"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {task2QuestionTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              
              {activeTab === "full" && (
                <Select value={fullExamFilter} onValueChange={setFullExamFilter}>
                  <SelectTrigger className="w-[180px] bg-white h-10" data-testid="select-full-exam-filter">
                    <SelectValue>
                      {examSourceOptions.find(o => o.value === fullExamFilter)?.label || "Tất cả chủ đề"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {examSourceOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
          
          {activeTab === "task1" && (
            <div className="mt-6">
              <PageTransition pageKey={task1Page}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                  {paginatedTask1Exams.map(exam => (
                    <ExamCard
                      key={exam.id}
                      testName={exam.testName}
                      questionType={exam.questionType}
                      question={exam.question}
                      taskType="task1"
                      onCardClick={() => openTask1Modal(exam)}
                      onStartClick={() => handleTask1Start(exam)}
                    />
                  ))}
                </div>
                {filteredTask1Exams.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    Không tìm thấy bài thi phù hợp.
                  </div>
                )}
              </PageTransition>
              <PaginationControl 
                currentPage={task1Page}
                totalPages={task1TotalPages}
                onPageChange={setTask1Page}
              />
            </div>
          )}
          
          {activeTab === "task2" && (
            <div className="mt-6">
              <PageTransition pageKey={task2Page}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                  {paginatedTask2Exams.map(exam => (
                    <ExamCard
                      key={exam.id}
                      testName={exam.testName}
                      questionType={exam.questionType}
                      question={exam.question}
                      taskType="task2"
                      onCardClick={() => openTask2Modal(exam)}
                      onStartClick={() => handleTask2Start(exam)}
                    />
                  ))}
                </div>
                {filteredTask2Exams.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    Không tìm thấy bài thi phù hợp.
                  </div>
                )}
              </PageTransition>
              <PaginationControl 
                currentPage={task2Page}
                totalPages={task2TotalPages}
                onPageChange={setTask2Page}
              />
            </div>
          )}
          
          {activeTab === "full" && (
            <div className="mt-6">
              <PageTransition pageKey={fullExamPage}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                  {paginatedFullExams.map(exam => (
                    <FullExamCard
                      key={exam.id}
                      exam={exam}
                      onCardClick={() => openFullExamModal(exam)}
                      onStartClick={() => handleFullExamStart(exam.id)}
                    />
                  ))}
                </div>
                {filteredFullExams.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    Không tìm thấy bài thi phù hợp.
                  </div>
                )}
              </PageTransition>
              <PaginationControl 
                currentPage={fullExamPage}
                totalPages={fullExamTotalPages}
                onPageChange={setFullExamPage}
              />
            </div>
          )}
        </div>
      </div>
      <Dialog open={infoModalOpen} onOpenChange={setInfoModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="sr-only">
            <DialogTitle>{selectedExam?.testName}</DialogTitle>
          </DialogHeader>
          
          {selectedExam?.type === "task1" && (
            <Task1ModalContent 
              testName={selectedExam.testName}
              questionType={selectedExam.questionType as Task1QuestionType}
              question={selectedExam.question}
            />
          )}
          
          {selectedExam?.type === "task2" && (
            <Task2ModalContent 
              testName={selectedExam.testName}
              questionType={selectedExam.questionType as Task2QuestionType}
              question={selectedExam.question}
            />
          )}
          
          {selectedExam?.type === "full" && selectedExam.task1 && selectedExam.task2 && (
            <FullExamModalContent 
              testName={selectedExam.testName}
              task1={selectedExam.task1}
              task2={selectedExam.task2}
            />
          )}
          
          <div className="mt-6">
            <Button 
              onClick={() => {
                if (selectedExam?.type === "task1") {
                  handleTask1Start({
                    questionType: selectedExam.questionType,
                    question: selectedExam.question
                  });
                } else if (selectedExam?.type === "task2") {
                  handleTask2Start({
                    questionType: selectedExam.questionType,
                    question: selectedExam.question
                  });
                } else if (selectedExam?.type === "full") {
                  handleFullExamStart(selectedExam.id);
                }
              }}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white"
              data-testid="button-modal-start-practice"
            >{selectedExam?.type === "full" ? "Take Exam" : "Practice"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
