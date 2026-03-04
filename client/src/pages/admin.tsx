import { useState, useRef, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Newspaper,
  DollarSign,
  Settings,
  LogOut,
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronDown,
  ExternalLink,
  Edit,
  CalendarIcon,
  Upload,
  Image as ImageIcon,
  X,
  Trash2,
  Check
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PaginationControl, PageTransition, usePagination } from "@/components/ui/pagination-control";
// import wispaceLogoPath from "@assets/wispace-logo.png";
const wispaceLogoPath = ""; // Placeholder for missing logo

// Use a CSS-based or icon-based logo where wispaceLogoPath is used
// or simply handle the empty string in the component.

type SidebarItem = "dashboard" | "library-exam" | "landing-page" | "blog" | "pricing" | "settings";

interface Task {
  id: string;
  question: string;
  questionType: string;
  topic?: string;
  questionImage?: string;
}

interface Exam {
  id: string;
  title: string;
  category: "cambridge" | "actual-test";
  task1: Task | null;
  task2: Task | null;
}

const mockExams: Exam[] = [
  {
    id: "1",
    title: "CAMBRIDGE 18 - TEST 1",
    category: "cambridge",
    task1: {
      id: "1-t1",
      question: "The tables give information about the average hours work by part-time and full-time men and women in three countries in Europe.",
      questionType: "Multiple Graphs",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "1-t2",
      question: "Some people believe that technology has made our lives more complicated, while others disagree. Discuss both views and give your own opinion.",
      questionType: "Discussion",
      topic: "Technology"
    }
  },
  {
    id: "2",
    title: "CAMBRIDGE 18 - TEST 2",
    category: "cambridge",
    task1: {
      id: "2-t1",
      question: "The bar chart below shows the percentage of adults in five different countries who used their mobile phones to access the internet.",
      questionType: "Bar Chart",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "2-t2",
      question: "Some people think that parents should teach children how to be good members of society. Others, however, believe that school is the place to learn this.",
      questionType: "Opinion",
      topic: "Education"
    }
  },
  {
    id: "3",
    title: "CAMBRIDGE 18 - TEST 3",
    category: "cambridge",
    task1: {
      id: "3-t1",
      question: "The line graph shows the number of visitors to three London museums between 2007 and 2012.",
      questionType: "Line Graph",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "3-t2",
      question: "Many cities around the world are facing problems related to pollution and traffic. What are the problems caused by this? What solutions can you suggest?",
      questionType: "Problem-Solution",
      topic: "Environment"
    }
  },
  {
    id: "4",
    title: "CAMBRIDGE 18 - TEST 4",
    category: "cambridge",
    task1: {
      id: "4-t1",
      question: "The pie charts below show the comparison of household expenditure in a country in 1950 and 2010.",
      questionType: "Pie Chart",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "4-t2",
      question: "In the modern world, it is possible to shop, work and communicate online without any face-to-face contact. Is this a positive or negative development?",
      questionType: "Advantage-Disadvantage",
      topic: "Technology"
    }
  },
  {
    id: "5",
    title: "CAMBRIDGE 17 - TEST 1",
    category: "cambridge",
    task1: {
      id: "5-t1",
      question: "The pie charts below compare the proportion of energy capacity and electricity output by power source in Australia in 2018.",
      questionType: "Pie Chart",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "5-t2",
      question: "More and more people are working from home rather than in an office. What are the advantages and disadvantages of this development?",
      questionType: "Advantage-Disadvantage",
      topic: "Work"
    }
  },
  {
    id: "6",
    title: "CAMBRIDGE 17 - TEST 2",
    category: "cambridge",
    task1: {
      id: "6-t1",
      question: "The diagram below shows the process of making carbonated drinks.",
      questionType: "Process Diagram",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "6-t2",
      question: "In some countries, more and more people are becoming interested in finding out about the history of the house or building they live in. What are the reasons for this? How can people research this?",
      questionType: "Two-Part Question",
      topic: "Society"
    }
  },
  {
    id: "7",
    title: "CAMBRIDGE 17 - TEST 3",
    category: "cambridge",
    task1: {
      id: "7-t1",
      question: "The table below shows the percentage of the population by age group in three different countries.",
      questionType: "Table",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "7-t2",
      question: "Some people say that it is better to work for a large company than a small one. Do you agree or disagree?",
      questionType: "Discussion",
      topic: "Work"
    }
  },
  {
    id: "8",
    title: "CAMBRIDGE 17 - TEST 4",
    category: "cambridge",
    task1: {
      id: "8-t1",
      question: "The bar chart below shows the number of households in the US by their annual income in 2007, 2011 and 2015.",
      questionType: "Bar Chart",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "8-t2",
      question: "Some people believe that crime is a result of social problems and poverty, others think that crime is a result of bad character. Discuss both views and give your opinion.",
      questionType: "Opinion",
      topic: "Society"
    }
  },
  {
    id: "9",
    title: "CAMBRIDGE 16 - TEST 1",
    category: "cambridge",
    task1: {
      id: "9-t1",
      question: "The maps below show the changes that have taken place at Queen Mary Hospital since its construction in 1960.",
      questionType: "Map",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "9-t2",
      question: "Some people think that all university students should study whatever they like. Others believe that they should only be allowed to study subjects that will be useful in the future.",
      questionType: "Opinion",
      topic: "Education"
    }
  },
  {
    id: "10",
    title: "CAMBRIDGE 16 - TEST 2",
    category: "cambridge",
    task1: {
      id: "10-t1",
      question: "The charts below show the number of working hours per week in manufacturing industries and service industries in four selected European countries.",
      questionType: "Multiple Graphs",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "10-t2",
      question: "In many countries, the amount of household waste is increasing. What are the reasons for this? What solutions can be suggested?",
      questionType: "Problem-Solution",
      topic: "Environment"
    }
  },
  {
    id: "11",
    title: "CAMBRIDGE 16 - TEST 3",
    category: "cambridge",
    task1: {
      id: "11-t1",
      question: "The graph below shows the average carbon dioxide emissions per person in four European countries between 1967 and 2007.",
      questionType: "Line Graph",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "11-t2",
      question: "Some people believe that it is best to accept a bad situation, such as an unsatisfactory job or shortage of money. Others argue that it is better to try and improve such situations.",
      questionType: "Discussion",
      topic: "Life"
    }
  },
  {
    id: "12",
    title: "CAMBRIDGE 16 - TEST 4",
    category: "cambridge",
    task1: {
      id: "12-t1",
      question: "The diagram below shows the process by which bricks are manufactured for the building industry.",
      questionType: "Process Diagram",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "12-t2",
      question: "Many manufactured food and drink products contain high levels of sugar, which causes many health problems. Sugary products should be made more expensive to encourage people to consume less sugar.",
      questionType: "Two-Part Question",
      topic: "Health"
    }
  },
  {
    id: "13",
    title: "ACTUAL TEST 15/11/2024",
    category: "actual-test",
    task1: {
      id: "13-t1",
      question: "The bar chart shows the percentage of Australian men and women in different age groups who did regular physical activity in 2010.",
      questionType: "Bar Chart",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "13-t2",
      question: "Some people say that advertising is extremely successful at persuading us to buy things. Other people think that advertising is so common that we no longer pay attention to it.",
      questionType: "Opinion",
      topic: "Media"
    }
  },
  {
    id: "14",
    title: "ACTUAL TEST 22/11/2024",
    category: "actual-test",
    task1: {
      id: "14-t1",
      question: "The table below shows the sales at a small restaurant in a downtown business district.",
      questionType: "Table",
      questionImage: "/placeholder-chart.png"
    },
    task2: {
      id: "14-t2",
      question: "In some countries, young people are encouraged to work or travel for a year between finishing high school and starting university studies. Discuss the advantages and disadvantages.",
      questionType: "Advantage-Disadvantage",
      topic: "Education"
    }
  }
];

const TASK1_QUESTION_TYPES = [
  { value: "line-graph", label: "Line Graph" },
  { value: "bar-chart", label: "Bar Chart" },
  { value: "pie-chart", label: "Pie Chart" },
  { value: "process-diagram", label: "Process Diagram" },
  { value: "table", label: "Table" },
  { value: "map", label: "Map" },
  { value: "multiple-graphs", label: "Multiple Graphs" }
];

const TASK2_QUESTION_TYPES = [
  { value: "opinion", label: "Opinion" },
  { value: "discussion", label: "Discussion" },
  { value: "problem-solution", label: "Problem-Solution" },
  { value: "advantage-disadvantage", label: "Advantage-Disadvantage" },
  { value: "two-part", label: "Two-Part Question" }
];



const CAMBRIDGE_BOOKS = Array.from({ length: 20 }, (_, i) => ({
  value: String(i + 1),
  label: `Book ${i + 1}`
}));

const CAMBRIDGE_TESTS = [
  { value: "1", label: "Test 1" },
  { value: "2", label: "Test 2" },
  { value: "3", label: "Test 3" },
  { value: "4", label: "Test 4" }
];



interface AddExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddExam: (exam: Exam) => void;
  existingExams: Exam[];
}

function AddExamDialog({ open, onOpenChange, onAddExam, existingExams }: AddExamDialogProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("task1");
  const [source, setSource] = useState<"cambridge" | "actual-test" | "">("");
  const [book, setBook] = useState("");
  const [test, setTest] = useState("");
  const [examDate, setExamDate] = useState<Date | undefined>();
  const [bookSearchOpen, setBookSearchOpen] = useState(false);
  const [bookSearchValue, setBookSearchValue] = useState("");

  const [task1Image, setTask1Image] = useState<File | null>(null);
  const [task1ImagePreview, setTask1ImagePreview] = useState<string>("");
  const [task1Question, setTask1Question] = useState("");
  const [task1QuestionType, setTask1QuestionType] = useState("");

  const [task2Question, setTask2Question] = useState("");
  const [task2QuestionType, setTask2QuestionType] = useState("");

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [duplicateError, setDuplicateError] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setSource("");
    setBook("");
    setTest("");
    setExamDate(undefined);
    setTask1Image(null);
    setTask1ImagePreview("");
    setTask1Question("");
    setTask1QuestionType("");
    setTask2Question("");
    setTask2QuestionType("");
    setCsvFile(null);
    if (csvInputRef.current) {
      csvInputRef.current.value = "";
    }
    setActiveTab("task1");
    setDuplicateError("");
    setUploadError("");
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
    }
  };

  const removeCsv = () => {
    setCsvFile(null);
    if (csvInputRef.current) {
      csvInputRef.current.value = "";
    }
  };

  const hasManualFormData = (): boolean => {
    if (activeTab === "task1" || activeTab === "full-exam") {
      if (task1Image || task1Question.trim() || task1QuestionType) {
        return true;
      }
    }
    if (activeTab === "task2" || activeTab === "full-exam") {
      if (task2Question.trim() || task2QuestionType) {
        return true;
      }
    }
    return false;
  };

  const getMissingRequiredFields = (): boolean => {
    if (!source) return true;
    if (source === "cambridge" && (!book || !test)) return true;
    if (source === "actual-test" && !examDate) return true;
    
    if (activeTab === "task1" || activeTab === "full-exam") {
      if (!task1Image || !task1Question.trim() || !task1QuestionType) return true;
    }
    if (activeTab === "task2" || activeTab === "full-exam") {
      if (!task2Question.trim() || !task2QuestionType) return true;
    }
    return false;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setTask1Image(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setTask1ImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setTask1Image(null);
    setTask1ImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getExamTitle = (): string => {
    if (source === "cambridge" && book && test) {
      return `CAMBRIDGE ${book} - TEST ${test}`;
    } else if (source === "actual-test" && examDate) {
      return `ACTUAL TEST ${format(examDate, "dd/MM/yyyy")}`;
    }
    return "";
  };

  const getExamKey = (): string => {
    if (source === "cambridge" && book && test) {
      return `cambridge-${book}-${test}`;
    } else if (source === "actual-test" && examDate) {
      return `actual-${format(examDate, "yyyy-MM-dd")}`;
    }
    return "";
  };

  const findExistingExam = (): Exam | undefined => {
    const key = getExamKey();
    if (!key) return undefined;
    
    return existingExams.find(exam => {
      if (source === "cambridge" && exam.category === "cambridge") {
        const match = exam.title.match(/CAMBRIDGE (\d+) - TEST (\d+)/);
        if (match) {
          return match[1] === book && match[2] === test;
        }
      } else if (source === "actual-test" && exam.category === "actual-test" && examDate) {
        const dateStr = format(examDate, "dd/MM/yyyy");
        return exam.title.includes(dateStr);
      }
      return false;
    });
  };
  
  const checkDuplicateExam = (): Exam | undefined => {
    return findExistingExam();
  };

  const validateTask1 = (): boolean => {
    if (!source) {
      toast({ title: "Error", description: "Please select a source", variant: "destructive" });
      return false;
    }
    if (source === "cambridge" && (!book || !test)) {
      toast({ title: "Error", description: "Please select book and test", variant: "destructive" });
      return false;
    }
    if (source === "actual-test" && !examDate) {
      toast({ title: "Error", description: "Please select a date", variant: "destructive" });
      return false;
    }
    if (!task1Image) {
      toast({ title: "Error", description: "Please upload an image for Task 1", variant: "destructive" });
      return false;
    }
    if (!task1Question.trim()) {
      toast({ title: "Error", description: "Please enter the question for Task 1", variant: "destructive" });
      return false;
    }
    if (!task1QuestionType) {
      toast({ title: "Error", description: "Please select a question type for Task 1", variant: "destructive" });
      return false;
    }
    return true;
  };

  const validateTask2 = (): boolean => {
    if (!source) {
      toast({ title: "Error", description: "Please select a source", variant: "destructive" });
      return false;
    }
    if (source === "cambridge" && (!book || !test)) {
      toast({ title: "Error", description: "Please select book and test", variant: "destructive" });
      return false;
    }
    if (source === "actual-test" && !examDate) {
      toast({ title: "Error", description: "Please select a date", variant: "destructive" });
      return false;
    }
    if (!task2Question.trim()) {
      toast({ title: "Error", description: "Please enter the question for Task 2", variant: "destructive" });
      return false;
    }
    if (!task2QuestionType) {
      toast({ title: "Error", description: "Please select a question type for Task 2", variant: "destructive" });
      return false;
    }
    return true;
  };

  const validateFullExam = (): boolean => {
    return validateTask1() && validateTask2();
  };

  const handleUpload = () => {
    setUploadError("");
    
    if (csvFile && hasManualFormData()) {
      setUploadError("Vui lòng chỉ chọn 1 cách thêm đề: nhập thủ công hoặc dùng file CSV.");
      return;
    }

    if (csvFile) {
      toast({
        title: "Success",
        description: `CSV file "${csvFile.name}" uploaded successfully!`
      });
      resetForm();
      onOpenChange(false);
      return;
    }

    if (!csvFile && getMissingRequiredFields()) {
      setUploadError("Thiếu thông tin đề, vui lòng bổ sung.");
      return;
    }

    let isValid = false;
    
    if (activeTab === "task1") {
      isValid = validateTask1();
    } else if (activeTab === "task2") {
      isValid = validateTask2();
    } else {
      isValid = validateFullExam();
    }

    if (!isValid) return;

    const title = getExamTitle();
    const existingExam = findExistingExam();
    
    if (existingExam) {
      setDuplicateError(`Đã tồn tại ${title}`);
      return;
    }
    
    setDuplicateError("");

    const newId = String(Date.now());

    let task1Data: Task | null = null;
    let task2Data: Task | null = null;

    if (activeTab === "task1" || activeTab === "full-exam") {
      task1Data = {
        id: `${newId}-t1`,
        question: task1Question,
        questionType: TASK1_QUESTION_TYPES.find(t => t.value === task1QuestionType)?.label || task1QuestionType,
        questionImage: task1ImagePreview || undefined
      };
    }

    if (activeTab === "task2" || activeTab === "full-exam") {
      task2Data = {
        id: `${newId}-t2`,
        question: task2Question,
        questionType: TASK2_QUESTION_TYPES.find(t => t.value === task2QuestionType)?.label || task2QuestionType
      };
    }

    const newExam: Exam = {
      id: newId,
      title,
      category: source as "cambridge" | "actual-test",
      task1: task1Data,
      task2: task2Data
    };

    onAddExam(newExam);
    toast({
      title: "Success",
      description: `Exam "${title}" has been added successfully!`
    });
    resetForm();
    onOpenChange(false);
  };

  const filteredBooks = CAMBRIDGE_BOOKS.filter(b => 
    b.label.toLowerCase().includes(bookSearchValue.toLowerCase())
  );

  const renderSourceFields = () => (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium text-gray-700">Nguồn tài liệu *</Label>
        <Select value={source} onValueChange={(val) => { setSource(val as "cambridge" | "actual-test"); setDuplicateError(""); }}>
          <SelectTrigger className="mt-1" data-testid="select-source">
            <SelectValue placeholder="Chọn nguồn">
              {source === "cambridge" ? "Cambridge" : source === "actual-test" ? "Actual Test" : ""}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cambridge">Cambridge</SelectItem>
            <SelectItem value="actual-test">Actual Test</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {source === "cambridge" && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-gray-700">Quyển *</Label>
            <Popover open={bookSearchOpen} onOpenChange={setBookSearchOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={bookSearchOpen}
                  className="w-full justify-between mt-1"
                  data-testid="select-book"
                >
                  {book ? `Quyển ${book}` : "Chọn quyển..."}
                  <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[200px] p-0">
                <Command>
                  <CommandInput 
                    placeholder="Tìm quyển..." 
                    value={bookSearchValue}
                    onValueChange={setBookSearchValue}
                  />
                  <CommandList>
                    <CommandEmpty>No book found.</CommandEmpty>
                    <CommandGroup>
                      {filteredBooks.map((b) => (
                        <CommandItem
                          key={b.value}
                          value={b.value}
                          onSelect={() => {
                            setBook(b.value);
                            setBookSearchOpen(false);
                            setBookSearchValue("");
                            setDuplicateError("");
                          }}
                          data-testid={`book-option-${b.value}`}
                        >
                          {b.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-700">Test *</Label>
            <Select value={test} onValueChange={(val) => { setTest(val); setDuplicateError(""); }}>
              <SelectTrigger className="mt-1" data-testid="select-test">
                <SelectValue placeholder="Chọn Test">
                  {test ? CAMBRIDGE_TESTS.find(t => t.value === test)?.label : ""}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {CAMBRIDGE_TESTS.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {source === "actual-test" && (
        <div>
          <Label className="text-sm font-medium text-gray-700">Ngày thi *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal mt-1"
                data-testid="select-date"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {examDate ? format(examDate, "dd/MM/yyyy") : "Chọn ngày thi"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={examDate}
                onSelect={(date) => { setExamDate(date); setDuplicateError(""); }}
                disabled={(date) => date > new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );

  const renderTask1Fields = () => (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium text-gray-700">Hình ảnh *</Label>
        <div className="mt-1">
          {task1ImagePreview ? (
            <div className="relative rounded-lg border border-gray-200 overflow-hidden">
              <img 
                src={task1ImagePreview} 
                alt="Task 1 preview" 
                className="w-full h-40 object-contain bg-gray-50"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8"
                onClick={removeImage}
                data-testid="button-remove-image"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-teal-500 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon className="h-10 w-10 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Click to upload image</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            data-testid="input-task1-image"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium text-gray-700">Câu hỏi *</Label>
        <Textarea
          value={task1Question}
          onChange={(e) => setTask1Question(e.target.value)}
          placeholder="Nhập câu hỏi cho Task 1..."
          className="mt-1 min-h-[100px]"
          data-testid="input-task1-question"
        />
      </div>

      <div>
        <Label className="text-sm font-medium text-gray-700">Dạng câu hỏi *</Label>
        <Select value={task1QuestionType} onValueChange={setTask1QuestionType}>
          <SelectTrigger className="mt-1" data-testid="select-task1-type">
            <SelectValue placeholder="Chọn dạng câu hỏi">
              {task1QuestionType ? TASK1_QUESTION_TYPES.find(t => t.value === task1QuestionType)?.label : ""}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {TASK1_QUESTION_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderTask2Fields = () => (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-medium text-gray-700">Câu hỏi *</Label>
        <Textarea
          value={task2Question}
          onChange={(e) => setTask2Question(e.target.value)}
          placeholder="Nhập câu hỏi cho Task 2..."
          className="mt-1 min-h-[100px]"
          data-testid="input-task2-question"
        />
      </div>

      <div>
        <Label className="text-sm font-medium text-gray-700">Dạng câu hỏi *</Label>
        <Select value={task2QuestionType} onValueChange={setTask2QuestionType}>
          <SelectTrigger className="mt-1" data-testid="select-task2-type">
            <SelectValue placeholder="Chọn dạng câu hỏi">
              {task2QuestionType ? TASK2_QUESTION_TYPES.find(t => t.value === task2QuestionType)?.label : ""}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {TASK2_QUESTION_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-800">Thêm đề thi mới</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="task1" data-testid="tab-task1">Task 1</TabsTrigger>
            <TabsTrigger value="task2" data-testid="tab-task2">Task 2</TabsTrigger>
            <TabsTrigger value="full-exam" data-testid="tab-full-exam">Full Exam</TabsTrigger>
          </TabsList>

          <div className="mt-6">
            {renderSourceFields()}
          </div>

          <TabsContent value="task1" className="mt-6 space-y-4">
            {renderTask1Fields()}
          </TabsContent>

          <TabsContent value="task2" className="mt-6 space-y-4">
            {renderTask2Fields()}
          </TabsContent>

          <TabsContent value="full-exam" className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="bg-teal-100 text-teal-700 px-2 py-0.5 rounded text-xs">Task 1</span>
              </h3>
              {renderTask1Fields()}
            </div>

            <div className="border-t pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="bg-teal-100 text-teal-700 px-2 py-0.5 rounded text-xs">Task 2</span>
              </h3>
              {renderTask2Fields()}
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-sm text-gray-500 px-2">Hoặc upload nhiều đề một lúc bằng CSV file</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>
          
          <div className="mb-4">
            <Label className="text-sm font-medium text-gray-700">Dùng file CSV</Label>
            <div className="mt-1">
              {csvFile ? (
                <div className="flex items-center justify-between p-3 border border-green-200 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    <span className="text-sm text-green-700 font-medium">{csvFile.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={removeCsv}
                    className="text-gray-500 hover:text-gray-700 h-8 w-8 p-0"
                    data-testid="button-remove-csv"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-teal-500 transition-colors"
                  onClick={() => csvInputRef.current?.click()}
                >
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Click to upload CSV file</p>
                  <p className="text-xs text-gray-400 mt-1">CSV files only</p>
                </div>
              )}
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv"
                onChange={handleCsvUpload}
                className="hidden"
                data-testid="input-csv-file"
              />
            </div>
          </div>

          {duplicateError && (
            <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg" data-testid="error-duplicate-exam">
              <p className="text-sm text-red-600 font-medium">{duplicateError}</p>
            </div>
          )}

          {uploadError && (
            <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg" data-testid="error-upload-validation">
              <p className="text-sm text-red-600 font-medium">{uploadError}</p>
            </div>
          )}

          <Button 
            onClick={handleUpload}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white"
            data-testid="button-upload-exam"
          >
            <Upload className="h-4 w-4 mr-2" />
            Đăng tải
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface EditExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exam: Exam | null;
  onSaveExam: (exam: Exam) => void;
}

function EditExamDialog({ open, onOpenChange, exam, onSaveExam }: EditExamDialogProps) {
  const { toast } = useToast();
  const [source, setSource] = useState<"cambridge" | "actual-test" | "">("");
  const [book, setBook] = useState("");
  const [test, setTest] = useState("");
  const [examDate, setExamDate] = useState<Date | undefined>();
  const [bookSearchOpen, setBookSearchOpen] = useState(false);
  const [bookSearchValue, setBookSearchValue] = useState("");
  
  const [task1Image, setTask1Image] = useState<File | null>(null);
  const [task1ImagePreview, setTask1ImagePreview] = useState<string>("");
  const [task1Question, setTask1Question] = useState("");
  const [task1QuestionType, setTask1QuestionType] = useState("");
  const [task2Question, setTask2Question] = useState("");
  const [task2QuestionType, setTask2QuestionType] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredBooks = CAMBRIDGE_BOOKS.filter(b => 
    b.label.toLowerCase().includes(bookSearchValue.toLowerCase())
  );

  const parseExamTitle = (title: string, category: "cambridge" | "actual-test") => {
    if (category === "cambridge") {
      const match = title.match(/CAMBRIDGE (\d+) - TEST (\d+)/);
      if (match) {
        return { book: match[1], test: match[2] };
      }
    } else if (category === "actual-test") {
      const match = title.match(/ACTUAL TEST (\d{2})\/(\d{2})\/(\d{4})/);
      if (match) {
        const [, day, month, year] = match;
        return { date: new Date(parseInt(year), parseInt(month) - 1, parseInt(day)) };
      }
    }
    return {};
  };

  useEffect(() => {
    if (exam) {
      setSource(exam.category);
      
      const parsed = parseExamTitle(exam.title, exam.category);
      if (exam.category === "cambridge") {
        setBook(parsed.book || "");
        setTest(parsed.test || "");
        setExamDate(undefined);
      } else {
        setBook("");
        setTest("");
        setExamDate(parsed.date);
      }
      
      if (exam.task1) {
        setTask1Question(exam.task1.question);
        const t1Type = TASK1_QUESTION_TYPES.find(t => t.label === exam.task1?.questionType);
        setTask1QuestionType(t1Type?.value || "");
        setTask1ImagePreview(exam.task1.questionImage || "");
      } else {
        setTask1Question("");
        setTask1QuestionType("");
        setTask1ImagePreview("");
      }
      if (exam.task2) {
        setTask2Question(exam.task2.question);
        const t2Type = TASK2_QUESTION_TYPES.find(t => t.label === exam.task2?.questionType);
        setTask2QuestionType(t2Type?.value || "");
      } else {
        setTask2Question("");
        setTask2QuestionType("");
      }
      setTask1Image(null);
    }
  }, [exam]);

  const getExamTitle = (): string => {
    if (source === "cambridge" && book && test) {
      return `CAMBRIDGE ${book} - TEST ${test}`;
    } else if (source === "actual-test" && examDate) {
      return `ACTUAL TEST ${format(examDate, "dd/MM/yyyy")}`;
    }
    return exam?.title || "";
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setTask1Image(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setTask1ImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setTask1Image(null);
    setTask1ImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = () => {
    if (!exam) return;

    if (!source) {
      toast({ title: "Error", description: "Please select a source", variant: "destructive" });
      return;
    }
    if (source === "cambridge" && (!book || !test)) {
      toast({ title: "Error", description: "Please select book and test", variant: "destructive" });
      return;
    }
    if (source === "actual-test" && !examDate) {
      toast({ title: "Error", description: "Please select a date", variant: "destructive" });
      return;
    }

    if (!task1Question.trim() && !task2Question.trim()) {
      toast({ title: "Error", description: "Please enter at least one task question", variant: "destructive" });
      return;
    }

    let task1Data: Task | null = exam.task1;
    let task2Data: Task | null = exam.task2;

    if (task1Question.trim()) {
      if (!task1QuestionType) {
        toast({ title: "Error", description: "Please select a question type for Task 1", variant: "destructive" });
        return;
      }
      task1Data = {
        id: exam.task1?.id || `${exam.id}-t1`,
        question: task1Question,
        questionType: TASK1_QUESTION_TYPES.find(t => t.value === task1QuestionType)?.label || task1QuestionType,
        questionImage: task1ImagePreview || undefined
      };
    }

    if (task2Question.trim()) {
      if (!task2QuestionType) {
        toast({ title: "Error", description: "Please select a question type for Task 2", variant: "destructive" });
        return;
      }
      task2Data = {
        id: exam.task2?.id || `${exam.id}-t2`,
        question: task2Question,
        questionType: TASK2_QUESTION_TYPES.find(t => t.value === task2QuestionType)?.label || task2QuestionType
      };
    }

    const newTitle = getExamTitle();
    const updatedExam: Exam = {
      ...exam,
      title: newTitle,
      category: source as "cambridge" | "actual-test",
      task1: task1Data,
      task2: task2Data
    };

    onSaveExam(updatedExam);
    toast({ title: "Success", description: `Exam "${newTitle}" has been updated successfully!` });
    onOpenChange(false);
  };

  if (!exam) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-800">Chỉnh sửa đề thi</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div>
            <Label className="text-sm font-medium text-gray-700">Source *</Label>
            <Select value={source} onValueChange={(val) => setSource(val as "cambridge" | "actual-test")}>
              <SelectTrigger className="mt-1" data-testid="select-edit-source">
                <SelectValue placeholder="Select source">
                  {source === "cambridge" ? "Cambridge" : source === "actual-test" ? "Actual Test" : ""}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cambridge">Cambridge</SelectItem>
                <SelectItem value="actual-test">Actual Test</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {source === "cambridge" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-700">Quyển *</Label>
                <Popover open={bookSearchOpen} onOpenChange={setBookSearchOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={bookSearchOpen}
                      className="w-full justify-between mt-1"
                      data-testid="select-edit-book"
                    >
                      {book ? `Quyển ${book}` : "Chọn quyển..."}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[200px] p-0">
                    <Command>
                      <CommandInput 
                        placeholder="Tìm quyển..." 
                        value={bookSearchValue}
                        onValueChange={setBookSearchValue}
                      />
                      <CommandList>
                        <CommandEmpty>No book found.</CommandEmpty>
                        <CommandGroup>
                          {filteredBooks.map((b) => (
                            <CommandItem
                              key={b.value}
                              value={b.value}
                              onSelect={() => {
                                setBook(b.value);
                                setBookSearchOpen(false);
                                setBookSearchValue("");
                              }}
                              data-testid={`edit-book-option-${b.value}`}
                            >
                              {b.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-700">Test *</Label>
                <Select value={test} onValueChange={setTest}>
                  <SelectTrigger className="mt-1" data-testid="select-edit-test">
                    <SelectValue placeholder="Chọn Test">
                      {test ? CAMBRIDGE_TESTS.find(t => t.value === test)?.label : ""}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {CAMBRIDGE_TESTS.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {source === "actual-test" && (
            <div>
              <Label className="text-sm font-medium text-gray-700">Ngày thi *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal mt-1"
                    data-testid="select-edit-date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {examDate ? format(examDate, "dd/MM/yyyy") : "Chọn ngày thi"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={examDate}
                    onSelect={setExamDate}
                    disabled={(date) => date > new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-6">
          {exam.task1 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="bg-teal-100 text-teal-700 px-2 py-0.5 rounded text-xs">Task 1</span>
              </h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700">Hình ảnh</Label>
                  <div className="mt-1">
                    {task1ImagePreview ? (
                      <div className="relative rounded-lg border border-gray-200 overflow-hidden">
                        <img 
                          src={task1ImagePreview} 
                          alt="Task 1 preview" 
                          className="w-full h-40 object-contain bg-gray-50"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 h-8 w-8"
                          onClick={removeImage}
                          data-testid="button-edit-remove-image"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div 
                        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-teal-500 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <ImageIcon className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Click to upload image</p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB</p>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      data-testid="input-edit-task1-image"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700">Câu hỏi</Label>
                  <Textarea
                    value={task1Question}
                    onChange={(e) => setTask1Question(e.target.value)}
                    placeholder="Nhập câu hỏi cho Task 1..."
                    className="mt-1 min-h-[100px]"
                    data-testid="input-edit-task1-question"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700">Dạng câu hỏi</Label>
                  <Select value={task1QuestionType} onValueChange={setTask1QuestionType}>
                    <SelectTrigger className="mt-1" data-testid="select-edit-task1-type">
                      <SelectValue placeholder="Chọn dạng câu hỏi">
                        {task1QuestionType ? TASK1_QUESTION_TYPES.find(t => t.value === task1QuestionType)?.label : ""}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {TASK1_QUESTION_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {exam.task2 && (
            <div className="border-t pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="bg-teal-100 text-teal-700 px-2 py-0.5 rounded text-xs">Task 2</span>
              </h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700">Câu hỏi</Label>
                  <Textarea
                    value={task2Question}
                    onChange={(e) => setTask2Question(e.target.value)}
                    placeholder="Nhập câu hỏi cho Task 2..."
                    className="mt-1 min-h-[100px]"
                    data-testid="input-edit-task2-question"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700">Dạng câu hỏi</Label>
                  <Select value={task2QuestionType} onValueChange={setTask2QuestionType}>
                    <SelectTrigger className="mt-1" data-testid="select-edit-task2-type">
                      <SelectValue placeholder="Chọn dạng câu hỏi">
                        {task2QuestionType ? TASK2_QUESTION_TYPES.find(t => t.value === task2QuestionType)?.label : ""}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {TASK2_QUESTION_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200">
          <Button 
            onClick={handleSave}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white"
            data-testid="button-save-exam"
          >
            Lưu
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AdminSidebar({ 
  activeItem, 
  onItemClick,
  collapsed,
  onToggleCollapse
}: { 
  activeItem: SidebarItem; 
  onItemClick: (item: SidebarItem) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const menuItems = [
    { id: "dashboard" as SidebarItem, label: "Dashboard", icon: LayoutDashboard },
    { id: "library-exam" as SidebarItem, label: "Library Exam", icon: BookOpen },
    { id: "landing-page" as SidebarItem, label: "Landing Page", icon: FileText },
    { id: "blog" as SidebarItem, label: "Blog", icon: Newspaper },
    { id: "pricing" as SidebarItem, label: "Pricing", icon: DollarSign },
    { id: "settings" as SidebarItem, label: "Settings", icon: Settings },
  ];

  return (
    <div className={`${collapsed ? 'w-20' : 'w-64'} flex flex-col h-screen bg-white transition-all duration-300 border-r border-gray-200`}>
      <div className="h-[57px] px-4 flex items-center justify-between border-b border-gray-200 bg-white">
        <div className={`flex items-center gap-2 transition-all duration-300 ease-in-out ${collapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-auto opacity-100'}`}>
          <img src={wispaceLogoPath} alt="Wispace Logo" className="w-8 h-8 object-contain flex-shrink-0" />
          <span className="font-semibold text-teal-600 whitespace-nowrap">Wispace</span>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggleCollapse}
          className="hover:bg-teal-50 text-teal-600 transition-colors duration-200"
          data-testid="button-toggle-sidebar"
        >
          <ChevronLeft className={`h-5 w-5 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </Button>
      </div>
      <ScrollArea className="flex-1 py-4">
        <nav className={`space-y-1 transition-all duration-300 ease-in-out ${collapsed ? 'px-2 flex flex-col items-center' : 'px-3'}`}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onItemClick(item.id)}
                className={`relative flex items-center transition-colors duration-200 ${
                  collapsed 
                    ? 'w-10 h-10 justify-center rounded-md' 
                    : 'w-full gap-3 px-3 py-2.5 rounded-lg'
                } text-sm font-medium ${
                  isActive
                    ? `${collapsed ? '' : 'border-l-4 border-teal-600'} bg-teal-50 text-teal-700`
                    : "text-gray-600 hover:bg-teal-50 hover:text-teal-600"
                }`}
                data-testid={`sidebar-item-${item.id}`}
              >
                <Icon className={`h-5 w-5 flex-shrink-0 transition-colors duration-200 ${isActive ? 'text-teal-700' : 'text-gray-600 group-hover:text-teal-600'}`} />
                <span 
                  className={`whitespace-nowrap transition-all duration-300 ease-in-out ${
                    collapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-auto opacity-100'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </ScrollArea>
      <div className="p-4 border-t border-gray-200">
        <div className={`flex items-center transition-all duration-300 ease-in-out ${collapsed ? 'justify-center' : 'gap-3'} mb-4`}>
          <Avatar className="h-10 w-10 flex-shrink-0">
            <AvatarImage src="https://i.pravatar.cc/150?img=32" alt="Admin" />
            <AvatarFallback>HN</AvatarFallback>
          </Avatar>
          <div className={`min-w-0 transition-all duration-300 ease-in-out ${collapsed ? 'w-0 opacity-0 overflow-hidden' : 'flex-1 opacity-100'}`}>
            <p className="text-sm font-medium text-gray-800 truncate whitespace-nowrap">Harper Nelson</p>
            <p className="text-xs text-gray-500 whitespace-nowrap">Admin Manager</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          className={`transition-colors duration-200 ${collapsed ? 'w-10 p-0 justify-center' : 'w-full justify-start'} text-gray-600 hover:text-teal-600 hover:bg-teal-50`}
          data-testid="button-logout"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          <span className={`ml-2 whitespace-nowrap transition-all duration-300 ease-in-out ${collapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-auto opacity-100'}`}>
            Log out
          </span>
        </Button>
      </div>
    </div>
  );
}

interface ExamCardProps {
  exam: Exam;
  onEdit: (exam: Exam) => void;
  onDelete: (exam: Exam) => void;
}

function ExamCard({ exam, onEdit, onDelete }: ExamCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [task1Expanded, setTask1Expanded] = useState(false);
  const [task2Expanded, setTask2Expanded] = useState(false);

  const getExamTypeLabel = () => {
    if (exam.task1 && exam.task2) return "Full Exam";
    if (exam.task1) return "Task 1";
    if (exam.task2) return "Task 2";
    return null;
  };

  const examTypeLabel = getExamTypeLabel();

  return (
    <>
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xoá</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xoá {exam.title}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid={`button-cancel-delete-${exam.id}`}>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => onDelete(exam)}
              data-testid={`button-confirm-delete-${exam.id}`}
            >
              Xoá
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <Card className="border hover:shadow-md transition-shadow relative" style={{ borderColor: '#1fb2aa' }} data-testid={`card-exam-${exam.id}`}>
        {examTypeLabel && (
          <span className={`absolute top-2 left-2 z-10 px-2 py-0.5 text-xs font-semibold rounded ${
            examTypeLabel === "Full Exam" 
              ? "bg-purple-100 text-purple-700" 
              : examTypeLabel === "Task 1" 
                ? "bg-teal-100 text-teal-700" 
                : "bg-orange-100 text-orange-700"
          }`} data-testid={`label-exam-type-${exam.id}`}>
            {examTypeLabel}
          </span>
        )}
        <CardContent className="p-4 pt-8">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-semibold text-teal-600">{exam.title}</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(exam)}
                className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                data-testid={`button-edit-exam-${exam.id}`}
              >
                <Edit className="h-4 w-4 text-blue-500 hover:text-blue-600" />
              </button>
              <button
                onClick={() => setDeleteDialogOpen(true)}
                className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                data-testid={`button-delete-exam-${exam.id}`}
              >
                <Trash2 className="h-4 w-4 text-red-500 hover:text-red-600" />
              </button>
            </div>
          </div>

        <div className="space-y-2">
          {exam.task1 && (
            <Collapsible open={task1Expanded} onOpenChange={setTask1Expanded}>
              <div className={exam.task2 ? "pb-2 border-b border-gray-200" : ""}>
                <CollapsibleTrigger className="w-full text-left" data-testid={`trigger-task1-${exam.id}`} onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-1 cursor-pointer hover:bg-gray-50 -mx-1 px-1 py-0.5 rounded">
                    <span className="text-xs font-semibold text-gray-700">Task 1</span>
                    <ChevronDown className={`h-3 w-3 text-gray-400 transition-transform ${task1Expanded ? 'rotate-180' : ''}`} />
                  </div>
                </CollapsibleTrigger>
                <p className="text-xs text-teal-600 font-medium mb-1">{exam.task1.questionType}</p>
                <p className={`text-xs text-gray-500 leading-relaxed ${task1Expanded ? '' : 'line-clamp-2'}`}>{exam.task1.question}</p>
                
                <CollapsibleContent>
                  <div className="mt-3 space-y-3">
                    {exam.task1.questionImage && (
                      <div className="rounded-md border border-gray-200 overflow-hidden bg-gray-50">
                        <img 
                          src={exam.task1.questionImage.startsWith('data:') ? exam.task1.questionImage : `https://placehold.co/280x160/e8f5f4/0d9488?text=${encodeURIComponent(exam.task1.questionType)}`}
                          alt={`${exam.title} Task 1 chart`}
                          className="w-full h-auto object-contain"
                        />
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          )}

          {exam.task2 && (
            <Collapsible open={task2Expanded} onOpenChange={setTask2Expanded}>
              <div>
                <CollapsibleTrigger className="w-full text-left" data-testid={`trigger-task2-${exam.id}`} onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-1 cursor-pointer hover:bg-gray-50 -mx-1 px-1 py-0.5 rounded">
                    <span className="text-xs font-semibold text-gray-700">Task 2</span>
                    <ChevronDown className={`h-3 w-3 text-gray-400 transition-transform ${task2Expanded ? 'rotate-180' : ''}`} />
                  </div>
                </CollapsibleTrigger>
                <p className="text-xs text-teal-600 font-medium mb-1">
                  {exam.task2.questionType}
                </p>
                <p className={`text-xs text-gray-500 leading-relaxed ${task2Expanded ? '' : 'line-clamp-2'}`}>{exam.task2.question}</p>
              </div>
            </Collapsible>
          )}
        </div>
      </CardContent>
    </Card>
    </>
  );
}

type SortFilter = "newest" | "oldest" | "incomplete" | null;

function LibraryExamContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<string[]>(["all"]);
  const [sortFilter, setSortFilter] = useState<SortFilter>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [examToEdit, setExamToEdit] = useState<Exam | null>(null);
  const [exams, setExams] = useState<Exam[]>(mockExams);
  const [currentPage, setCurrentPage] = useState(1);

  const handleEditExam = (exam: Exam) => {
    setExamToEdit(exam);
    setEditDialogOpen(true);
  };

  const handleSaveExam = (updatedExam: Exam) => {
    setExams(prev => prev.map(e => e.id === updatedExam.id ? updatedExam : e));
  };

  const handleDeleteExam = (exam: Exam) => {
    setExams(prev => prev.filter(e => e.id !== exam.id));
  };

  const toggleFilter = (filter: string) => {
    if (filter === "all") {
      setActiveFilters(["all"]);
    } else {
      let newFilters = activeFilters.filter(f => f !== "all");
      if (newFilters.includes(filter)) {
        newFilters = newFilters.filter(f => f !== filter);
      } else {
        newFilters.push(filter);
      }
      if (newFilters.length === 0) {
        newFilters = ["all"];
      }
      setActiveFilters(newFilters);
    }
    setCurrentPage(1);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortFilter]);

  const handleAddExam = (newExam: Exam) => {
    setExams(prev => {
      const existingIndex = prev.findIndex(e => e.id === newExam.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newExam;
        return updated;
      }
      return [newExam, ...prev];
    });
  };

  const parseExamInfo = (title: string) => {
    const cambridgeMatch = title.match(/CAMBRIDGE\s*(\d+)\s*-\s*TEST\s*(\d+)/i);
    if (cambridgeMatch) {
      return { type: 'cambridge', book: parseInt(cambridgeMatch[1]), test: parseInt(cambridgeMatch[2]), date: null };
    }
    const actualMatch = title.match(/ACTUAL\s*TEST\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
    if (actualMatch) {
      const date = new Date(parseInt(actualMatch[3]), parseInt(actualMatch[2]) - 1, parseInt(actualMatch[1]));
      return { type: 'actual-test', book: 0, test: 0, date };
    }
    return { type: 'unknown', book: 0, test: 0, date: null };
  };

  const defaultSort = (a: Exam, b: Exam) => {
    const aHasOnlyTask1 = a.task1 && !a.task2;
    const bHasOnlyTask1 = b.task1 && !b.task2;
    const aHasOnlyTask2 = !a.task1 && a.task2;
    const bHasOnlyTask2 = !b.task1 && b.task2;
    
    if (aHasOnlyTask1 && !bHasOnlyTask1) return -1;
    if (!aHasOnlyTask1 && bHasOnlyTask1) return 1;
    if (aHasOnlyTask2 && !bHasOnlyTask2) return -1;
    if (!aHasOnlyTask2 && bHasOnlyTask2) return 1;
    
    const aInfo = parseExamInfo(a.title);
    const bInfo = parseExamInfo(b.title);
    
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
  };

  const filteredExams = useMemo(() => {
    return exams
      .filter(exam => {
        const matchesSearch = exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (exam.task1?.question?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
          (exam.task2?.question?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
        
        const matchesFilter = activeFilters.includes("all") ||
          (activeFilters.includes("cambridge") && exam.category === "cambridge") ||
          (activeFilters.includes("actual-test") && exam.category === "actual-test");
        
        const matchesSortFilter = sortFilter !== "incomplete" || (!exam.task1 || !exam.task2);
        
        return matchesSearch && matchesFilter && matchesSortFilter;
      })
      .sort((a, b) => {
        if (sortFilter === "newest") {
          return parseInt(b.id) - parseInt(a.id);
        } else if (sortFilter === "oldest") {
          return parseInt(a.id) - parseInt(b.id);
        }
        return defaultSort(a, b);
      });
  }, [exams, searchQuery, activeFilters, sortFilter]);

  const { totalPages, getPaginatedItems } = usePagination(filteredExams, 12);
  const paginatedExams = getPaginatedItems(currentPage);

  return (
    <div className="p-6">
      <AddExamDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onAddExam={handleAddExam}
        existingExams={exams}
      />
      <EditExamDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        exam={examToEdit}
        onSaveExam={handleSaveExam}
      />
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <Button 
          className="bg-teal-600 hover:bg-teal-700 text-white"
          onClick={() => setAddDialogOpen(true)}
          data-testid="button-add-exam"
        >
          <Plus className="h-4 w-4 mr-2" />
          Thêm đề thi
        </Button>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-full sm:w-64"
              data-testid="input-search-exams"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`${sortFilter ? 'border-teal-600 text-teal-600' : 'text-gray-600 border-gray-300'} hover:bg-gray-100`}
                  data-testid="button-sort-filter"
                >
                  <Filter className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => setSortFilter(sortFilter === "newest" ? null : "newest")}
                  className="flex items-center justify-between cursor-pointer"
                  data-testid="filter-option-newest"
                >
                  <span>Mới nhất</span>
                  {sortFilter === "newest" && <Check className="h-4 w-4 text-teal-600" />}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setSortFilter(sortFilter === "oldest" ? null : "oldest")}
                  className="flex items-center justify-between cursor-pointer"
                  data-testid="filter-option-oldest"
                >
                  <span>Cũ nhất</span>
                  {sortFilter === "oldest" && <Check className="h-4 w-4 text-teal-600" />}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="flex gap-2">
              {[
                { id: "cambridge", label: "Cambridge" },
                { id: "actual-test", label: "Actual Test" },
                { id: "all", label: "Tất cả" }
              ].map((filter) => (
                <Button
                  key={filter.id}
                  variant={activeFilters.includes(filter.id) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleFilter(filter.id)}
                  className={activeFilters.includes(filter.id) 
                    ? "bg-teal-600 hover:bg-teal-700 text-white" 
                    : "text-gray-600 border-gray-300 hover:bg-gray-100"}
                  data-testid={`button-filter-${filter.id}`}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <PageTransition pageKey={currentPage}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {paginatedExams.map((exam) => (
            <ExamCard 
              key={exam.id} 
              exam={exam} 
              onEdit={handleEditExam} 
              onDelete={handleDeleteExam}
            />
          ))}
        </div>

        {filteredExams.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy đề thi phù hợp</p>
          </div>
        )}
      </PageTransition>

      <PaginationControl 
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}

function DashboardContent() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-1">Total Exams</p>
            <p className="text-3xl font-bold text-gray-900">156</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-1">Active Users</p>
            <p className="text-3xl font-bold text-gray-900">2,345</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-1">Essays Graded</p>
            <p className="text-3xl font-bold text-gray-900">12,890</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-1">Premium Users</p>
            <p className="text-3xl font-bold text-gray-900">456</p>
          </CardContent>
        </Card>
      </div>
      <p className="text-gray-500 mt-8 text-center">Dashboard content coming soon...</p>
    </div>
  );
}

function EmptyContent({ title }: { title: string }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{title}</h1>
        <p className="text-gray-500">This section is under construction.</p>
      </div>
    </div>
  );
}

export default function Admin() {
  const [activeItem, setActiveItem] = useState<SidebarItem>("library-exam");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderContent = () => {
    switch (activeItem) {
      case "dashboard":
        return <DashboardContent />;
      case "library-exam":
        return <LibraryExamContent />;
      case "landing-page":
        return <EmptyContent title="Landing Page" />;
      case "blog":
        return <EmptyContent title="Blog Management" />;
      case "pricing":
        return <EmptyContent title="Pricing" />;
      case "settings":
        return <EmptyContent title="Settings" />;
      default:
        return <LibraryExamContent />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar 
        activeItem={activeItem} 
        onItemClick={setActiveItem}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main className="flex-1 overflow-auto">
        <div className="h-[57px] px-6 flex items-center border-b border-teal-500/30 bg-gradient-to-r from-teal-600 via-teal-700 to-teal-600">
          <div className="flex items-center justify-between w-full">
            <h1 className="text-xl font-semibold text-white">
              {activeItem === "dashboard" && "Dashboard"}
              {activeItem === "library-exam" && "Library Exam"}
              {activeItem === "landing-page" && "Landing Page"}
              {activeItem === "blog" && "Blog"}
              {activeItem === "pricing" && "Pricing"}
              {activeItem === "settings" && "Settings"}
            </h1>
            <Link href="/" className="text-sm text-white hover:text-gray-100 flex items-center gap-1">
              <ExternalLink className="h-4 w-4" />
              View Site
            </Link>
          </div>
        </div>
        {renderContent()}
      </main>
    </div>
  );
}
