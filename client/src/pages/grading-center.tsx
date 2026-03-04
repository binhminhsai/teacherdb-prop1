import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  GraduationCap, 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  ClipboardList, 
  Calendar, 
  MessageSquare, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreVertical,
  Star,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Folder,
  Search,
  Plus,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  format, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  eachWeekOfInterval, 
  startOfWeek, 
  endOfWeek,
  isSameMonth,
  isSameWeek,
  addWeeks
} from "date-fns";

interface GradingItem {
  id: string;
  user?: string;
  topic: string;
  taskType: string;
  questionType: string;
  status: "Tự chấm" | "Sửa bài AI" | "Chưa có" | "Đã chấm lại" | "Chưa chấm lại";
  aiScore: number;
  yourScore?: number | string;
  isStarred: boolean;
  isUnread?: boolean;
  verificationStatus?: "Đang đánh giá" | "Đạt" | "Chưa đạt";
}

const MOCK_DATA: GradingItem[] = [
  {
    id: "1",
    user: "Nguyễn Văn A",
    topic: "IELTS Writing Task 2: Some people think that the best way to reduce crime is to...",
    taskType: "Task 2",
    questionType: "Discussion",
    status: "Tự chấm",
    aiScore: 7.0,
    isStarred: true,
  },
  {
    id: "2",
    user: "Trần Thị B",
    topic: "IELTS Writing Task 1: The graph below shows the changes in the price of fresh fruits...",
    taskType: "Task 1",
    questionType: "Line Graph",
    status: "Sửa bài AI",
    aiScore: 6.5,
    isStarred: false,
  },
  {
    id: "3",
    user: "Lê Văn C",
    topic: "IELTS Writing Task 2: Modern technology is now being used to replace physical museums...",
    taskType: "Task 2",
    questionType: "Opinion",
    status: "Chưa có",
    aiScore: 6.0,
    isStarred: false,
  },
  {
    id: "4",
    user: "-",
    topic: "IELTS Writing Task 1: The diagrams below show the development of a local museum...",
    taskType: "Task 1",
    questionType: "Map",
    status: "Tự chấm",
    aiScore: 6.0,
    isStarred: true,
  },
  {
    id: "5",
    user: "-",
    topic: "IELTS Writing Task 2: Some people argue that it is better to work for the same organization...",
    taskType: "Task 2",
    questionType: "Discussion",
    status: "Tự chấm",
    aiScore: 7.5,
    isStarred: false,
  },
  {
    id: "6",
    user: "-",
    topic: "IELTS Writing Task 1: The table shows the number of visitors to a particular museum...",
    taskType: "Task 1",
    questionType: "Table",
    status: "Sửa bài AI",
    aiScore: 5.5,
    isStarred: false,
  },
  {
    id: "7",
    user: "-",
    topic: "IELTS Writing Task 2: In many countries, the tradition of families having meals together is...",
    taskType: "Task 2",
    questionType: "Reasons & Effects",
    status: "Chưa có",
    aiScore: 5.0,
    isStarred: false,
  },
];

const MOCK_FAILED_DATA: GradingItem[] = [
  {
    id: "f1",
    topic: "IELTS Writing Task 2: Some people think that the best way to reduce crime is to...",
    taskType: "Task 2",
    questionType: "Discussion",
    yourScore: "6.0",
    aiScore: 7.0,
    status: "Chưa chấm lại",
    isStarred: false,
    isUnread: true,
  },
  {
    id: "f2",
    topic: "IELTS Writing Task 1: The graph below shows the changes in the price of fresh fruits...",
    taskType: "Task 1",
    questionType: "Line Graph",
    yourScore: "7.5",
    aiScore: 6.5,
    status: "Chưa chấm lại",
    isStarred: false,
    isUnread: true,
  },
  {
    id: "f3",
    topic: "IELTS Writing Task 2: Modern technology is now being used to replace physical museums...",
    taskType: "Task 2",
    questionType: "Opinion",
    yourScore: 6.5,
    aiScore: 6.0,
    status: "Đã chấm lại",
    isStarred: false,
    verificationStatus: "Chưa đạt",
  },
  {
    id: "f4",
    topic: "IELTS Writing Task 1: The diagrams below show the development of a local museum...",
    taskType: "Task 1",
    questionType: "Map",
    yourScore: 7.0,
    aiScore: 6.0,
    status: "Đã chấm lại",
    isStarred: false,
    verificationStatus: "Đang đánh giá",
  },
  {
    id: "f5",
    topic: "IELTS Writing Task 2: Some people argue that it is better to work for the same organization...",
    taskType: "Task 2",
    questionType: "Discussion",
    yourScore: 7.5,
    aiScore: 7.5,
    status: "Đã chấm lại",
    isStarred: false,
    verificationStatus: "Đạt",
  },
];

export default function GradingCenter() {
  const [filterType, setFilterType] = useState<"week" | "month">("week");
  const [activeTab, setActiveTab] = useState("assigned");
  const [isStarredOnly, setIsStarredOnly] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 1)); // March 1, 2026
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [, setLocation] = useLocation();

  const [assignedData, setAssignedData] = useState<GradingItem[]>(MOCK_DATA);
  const [failedData, setFailedData] = useState<GradingItem[]>(MOCK_FAILED_DATA);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isGradingModeModalOpen, setIsGradingModeModalOpen] = useState(false);
  const [isConfirmReGradeOpen, setIsConfirmReGradeOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<GradingItem | null>(null);
  const [pendingMode, setPendingMode] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<{id: string, isFailed: boolean} | null>(null);

  const [assignedFilters, setAssignedFilters] = useState({
    status: "all",
    taskType: "all",
  });

  const [failedFilters, setFailedFilters] = useState({
    status: "all",
    regradeStatus: "all",
    verificationStatus: "all",
  });

  const months = [0, 1, 2].map(i => subMonths(startOfMonth(new Date(2026, 2, 1)), i));
  
  const weeks = eachWeekOfInterval({
    start: subMonths(new Date(2026, 2, 1), 3),
    end: new Date(2026, 2, 1)
  }).reverse();

  const toggleStar = (id: string, isFailed: boolean) => {
    if (isFailed) {
      setFailedData(prev => prev.map(item => item.id === id ? { ...item, isStarred: !item.isStarred } : item));
    } else {
      setAssignedData(prev => prev.map(item => item.id === id ? { ...item, isStarred: !item.isStarred } : item));
    }
  };

  const handleDeleteClick = (id: string, isFailed: boolean) => {
    setItemToDelete({id, isFailed});
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete) return;
    if (itemToDelete.isFailed) {
      setFailedData(prev => prev.filter(item => item.id !== itemToDelete.id));
    } else {
      setAssignedData(prev => prev.filter(item => item.id !== itemToDelete.id));
    }
    setIsDeleteModalOpen(false);
    setItemToDelete(null);
  };

  const filteredAssignedData = assignedData.filter(item => {
    if (isStarredOnly && !item.isStarred) return false;
    if (assignedFilters.status !== "all") {
      const statusMap: Record<string, string> = { self: "Tự chấm", ai: "Sửa bài AI", none: "Chưa có" };
      if (item.status !== statusMap[assignedFilters.status]) return false;
    }
    if (assignedFilters.taskType !== "all") {
      const typeMap: Record<string, string> = { task1: "Task 1", task2: "Task 2", virtual: "Virtual Exam" };
      if (item.taskType !== typeMap[assignedFilters.taskType]) return false;
    }
    return true;
  });

  const handleSelectGradingMode = (mode: string) => {
    if (selectedItem?.status === mode) {
      setPendingMode(mode);
      setIsConfirmReGradeOpen(true);
    } else {
      // Proceed with grading
      setIsGradingModeModalOpen(false);
    }
  };

  const handleConfirmReGrade = () => {
    // Proceed with grading
    setIsConfirmReGradeOpen(false);
    setIsGradingModeModalOpen(false);
  };

  const filteredFailedData = failedData.filter(item => {
    if (failedFilters.status !== "all") {
      const statusMap: Record<string, string> = { self: "Tự chấm", ai: "Sửa bài AI", none: "Chưa có" };
      const itemStatus = item.id === "f1" || item.id === "f4" ? "Tự chấm" : "Sửa bài AI";
      if (itemStatus !== statusMap[failedFilters.status]) return false;
    }
    if (failedFilters.regradeStatus !== "all") {
      const statusMap: Record<string, string> = { not_regraded: "Chưa chấm lại", regraded: "Đã chấm lại" };
      if (item.status !== statusMap[failedFilters.regradeStatus]) return false;
    }
    if (failedFilters.verificationStatus !== "all") {
      if (item.verificationStatus !== failedFilters.verificationStatus) return false;
    }
    return true;
  });

  const handlePrev = () => {
    const nextDate = new Date(currentDate);
    if (filterType === "week") {
      nextDate.setDate(currentDate.getDate() - 7);
    } else {
      nextDate.setMonth(currentDate.getMonth() - 1);
    }
    setCurrentDate(nextDate);
  };

  const handleNext = () => {
    const nextDate = new Date(currentDate);
    if (filterType === "week") {
      nextDate.setDate(currentDate.getDate() + 7);
    } else {
      nextDate.setMonth(currentDate.getMonth() + 1);
    }
    setCurrentDate(nextDate);
  };

  const formatDisplayDate = () => {
    if (filterType === "week") {
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return `Tuần ${format(currentDate, "dd/MM")} - ${format(end, "dd/MM")}`;
    } else {
      return `Tháng ${format(currentDate, "MM/yyyy")}`;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* Sidebar - Copied from TeacherSpace for consistency */}
      <aside className={`${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-100 flex flex-col transition-all duration-300 ease-in-out`}>
        <div className={`p-6 flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} mb-4`}>
          <div className="flex items-center gap-2">
            <div className="bg-[#1fb2aa] p-1.5 rounded-lg text-white shrink-0">
              <GraduationCap className="h-6 w-6" />
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden whitespace-nowrap">
                <h1 className="font-bold text-gray-900 leading-tight">Wispace</h1>
                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Giáo viên</p>
              </div>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="h-8 w-8 text-gray-400 hover:text-[#1fb2aa]"
          >
            <LayoutDashboard className={`h-4 w-4 transition-transform duration-300 ${isSidebarCollapsed ? 'rotate-180' : ''}`} />
          </Button>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-hidden py-4">
          {!isSidebarCollapsed && <div className="text-[10px] font-bold text-gray-400 px-3 mb-2 tracking-widest uppercase whitespace-nowrap">Quản lý</div>}
          
          <NavItem icon={<GraduationCap className="h-4 w-4" />} label="Lớp của bạn" collapsed={isSidebarCollapsed} onClick={() => setLocation("/teacher")} />
          <NavItem icon={<Folder className="h-4 w-4" />} label="Trung tâm chấm bài" active collapsed={isSidebarCollapsed} />
        </nav>

        <div className="p-4 border-t border-gray-50">
          <div className={`flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center' : 'p-3'} mb-3`}>
            <div className="h-10 w-10 rounded-full bg-[#1fb2aa] flex items-center justify-center text-white font-bold shrink-0">
              NT
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-gray-900 truncate">Nguyễn Thị A</p>
                <p className="text-[11px] text-gray-500 truncate">teacher@wispace.com</p>
              </div>
            )}
          </div>
          <Button variant="outline" className={`w-full flex items-center gap-2 text-gray-600 border-gray-100 h-10 font-bold text-xs ${isSidebarCollapsed ? 'px-0 justify-center' : ''}`}>
            <LogOut className="h-4 w-4" />
            {!isSidebarCollapsed && "Đăng xuất"}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold text-center text-[#0f172a] mb-8">Trung tâm chấm bài</h1>

          <div className="flex flex-col items-center mb-8">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full max-w-2xl">
              <TabsList className="grid w-full grid-cols-2 bg-transparent h-auto p-0 border-b border-gray-100 rounded-none">
                <TabsTrigger 
                  value="assigned" 
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#1fb2aa] data-[state=active]:bg-transparent data-[state=active]:shadow-none py-4 font-bold text-gray-500 data-[state=active]:text-[#1fb2aa]"
                >
                  Bài chấm AI chưa ground truth
                </TabsTrigger>
                <TabsTrigger 
                  value="failed"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#1fb2aa] data-[state=active]:bg-transparent data-[state=active]:shadow-none py-4 font-bold text-gray-500 data-[state=active]:text-[#1fb2aa]"
                >
                  Bài chấm AI đã ground truth
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Select value={filterType} onValueChange={(val: "week" | "month") => setFilterType(val)}>
                  <SelectTrigger className="w-[140px] h-10 bg-white border-gray-200 rounded-lg font-medium text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <SelectValue>
                        {filterType === "week" ? "Theo tuần" : "Theo tháng"}
                      </SelectValue>
                    </div>
                  </SelectTrigger>
                  <SelectContent className="z-[9999]">
                    <SelectItem value="week">Theo tuần</SelectItem>
                    <SelectItem value="month">Theo tháng</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex items-center bg-white border border-gray-200 rounded-lg h-10 px-4 gap-2">
                  <Select 
                    value={filterType === "week" ? currentDate.toISOString() : startOfMonth(currentDate).toISOString()} 
                    onValueChange={(val) => setCurrentDate(new Date(val))}
                  >
                    <SelectTrigger className="border-none shadow-none bg-transparent h-auto p-0 focus:ring-0 text-sm font-medium text-gray-700 min-w-[120px] text-center">
                      <SelectValue>{formatDisplayDate()}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="z-[9999]">
                      {filterType === "week" ? (
                        weeks.map((w, i) => (
                          <SelectItem key={i} value={w.toISOString()}>
                            Tuần {format(w, "dd/MM")} - {format(endOfWeek(w, { weekStartsOn: 1 }), "dd/MM")}
                          </SelectItem>
                        ))
                      ) : (
                        months.map((m, i) => (
                          <SelectItem key={i} value={m.toISOString()}>
                            Tháng {format(m, "MM/yyyy")}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {activeTab === "assigned" ? (
                <>
                  <Select value={assignedFilters.status} onValueChange={(val) => setAssignedFilters(prev => ({ ...prev, status: val }))}>
                    <SelectTrigger className="w-[120px] h-10 bg-white border-gray-200 rounded-lg font-medium text-gray-600 focus:ring-0">
                      <SelectValue>
                        {assignedFilters.status === "all" ? "Hình thức" : 
                         assignedFilters.status === "self" ? "Tự chấm" : 
                         assignedFilters.status === "ai" ? "Sửa bài AI" : "Chưa có"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="z-[9999]">
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="self">Tự chấm</SelectItem>
                      <SelectItem value="ai">Sửa bài AI</SelectItem>
                      <SelectItem value="none">Chưa có</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={assignedFilters.taskType} onValueChange={(val) => setAssignedFilters(prev => ({ ...prev, taskType: val }))}>
                    <SelectTrigger className="w-[140px] h-10 bg-white border-gray-200 rounded-lg font-medium text-gray-600 focus:ring-0">
                      <SelectValue>
                        {assignedFilters.taskType === "all" ? "Loại bài viết" : 
                         assignedFilters.taskType === "task1" ? "Task 1" : 
                         assignedFilters.taskType === "task2" ? "Task 2" : "Virtual Exam"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="z-[9999]">
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="task1">Task 1</SelectItem>
                      <SelectItem value="task2">Task 2</SelectItem>
                      <SelectItem value="virtual">Virtual Exam</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button 
                    variant="outline" 
                    onClick={() => setIsStarredOnly(!isStarredOnly)}
                    className={`h-10 px-4 rounded-lg font-medium transition-all ${isStarredOnly ? 'bg-amber-50 border-amber-200 text-amber-600 shadow-sm' : 'bg-white border-gray-200 text-gray-600'}`}
                  >
                    <Star className={`h-4 w-4 mr-2 ${isStarredOnly ? 'fill-current' : ''}`} />
                    Đã đánh dấu
                  </Button>
                </>
              ) : (
                <>
                  <Select value={failedFilters.status} onValueChange={(val) => setFailedFilters(prev => ({ ...prev, status: val }))}>
                    <SelectTrigger className="w-[120px] h-10 bg-white border-gray-200 rounded-lg font-medium text-gray-600 focus:ring-0">
                      <SelectValue>
                        {failedFilters.status === "all" ? "Hình thức" : 
                         failedFilters.status === "self" ? "Tự chấm" : 
                         failedFilters.status === "ai" ? "Sửa bài AI" : "Chưa có"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="z-[9999]">
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="self">Tự chấm</SelectItem>
                      <SelectItem value="ai">Sửa bài AI</SelectItem>
                      <SelectItem value="none">Chưa có</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={failedFilters.regradeStatus} onValueChange={(val) => setFailedFilters(prev => ({ ...prev, regradeStatus: val }))}>
                    <SelectTrigger className="w-[140px] h-10 bg-white border-gray-200 rounded-lg font-medium text-gray-600 focus:ring-0">
                      <SelectValue>
                        {failedFilters.regradeStatus === "all" ? "Tình trạng" : 
                         failedFilters.regradeStatus === "not_regraded" ? "Chưa chấm lại" : "Đã chấm lại"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="z-[9999]">
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="not_regraded">Chưa chấm lại</SelectItem>
                      <SelectItem value="regraded">Đã chấm lại</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={failedFilters.verificationStatus} onValueChange={(val) => setFailedFilters(prev => ({ ...prev, verificationStatus: val }))}>
                    <SelectTrigger className="w-[140px] h-10 bg-white border-gray-200 rounded-lg font-medium text-gray-600 focus:ring-0">
                      <SelectValue>
                        {failedFilters.verificationStatus === "all" ? "Kết quả duyệt" : failedFilters.verificationStatus}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="z-[9999]">
                      <SelectItem value="all">Tất cả</SelectItem>
                      <SelectItem value="Đạt">Đạt</SelectItem>
                      <SelectItem value="Chưa đạt">Chưa đạt</SelectItem>
                      <SelectItem value="Đang đánh giá">Đang đánh giá</SelectItem>
                    </SelectContent>
                  </Select>
                </>
              )}
            </div>
          </div>

          {activeTab === "assigned" && (
            <div className="bg-white rounded-[20px] border border-gray-300 shadow-sm overflow-hidden p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Bài chấm được phân công</h2>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-gray-100">
                    <TableHead className="font-bold text-black text-[13px] tracking-tight">User</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight">Topic</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-center">Hình thức</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-center">Điểm AI</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignedData.map((item) => (
                    <TableRow 
                      key={item.id} 
                      className="hover:bg-gray-50/30 border-b border-gray-150 transition-colors h-8 cursor-pointer"
                      onClick={() => {
                        setSelectedItem(item);
                        setIsGradingModeModalOpen(true);
                      }}
                    >
                      <TableCell className="text-gray-900 text-[14px]">{item.user}</TableCell>
                      <TableCell className="max-w-md">
                        <div className="flex flex-col">
                          <span className="text-[14px] text-gray-700 line-clamp-1">{item.topic}</span>
                          <span className="text-[12px] text-gray-400 font-medium">{item.taskType} - {item.questionType}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center gap-1">
                          <Badge variant="outline" className={`
                            rounded-full px-3 py-0 text-[11px] font-bold border-none
                            ${item.status === "Tự chấm" ? "bg-emerald-50 text-emerald-600" : ""}
                            ${item.status === "Sửa bài AI" ? "bg-orange-50 text-orange-600" : ""}
                            ${item.status === "Chưa có" ? "bg-gray-50 text-gray-400" : ""}
                          `}>
                            {item.status}
                          </Badge>
                          {item.id === "1" && (
                             <Badge variant="outline" className="bg-orange-50 text-orange-600 border-none rounded-full px-3 py-0 text-[11px] font-bold">
                               Sửa bài AI
                             </Badge>
                          )}
                          {item.id === "5" && (
                             <Badge variant="outline" className="bg-orange-50 text-orange-600 border-none rounded-full px-3 py-0 text-[11px] font-bold">
                               Sửa bài AI
                             </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="inline-flex items-center justify-center px-3 py-0 rounded-full bg-[#1fb2aa] text-white font-bold text-[11px] min-w-[45px]">
                          {item.aiScore.toFixed(1)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-0">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => toggleStar(item.id, false)}
                            className={`h-8 w-8 ${item.isStarred ? 'text-amber-400 hover:text-amber-500' : 'text-gray-300 hover:text-amber-400'}`}
                          >
                            <Star className={`h-4 w-4 ${item.isStarred ? 'fill-current' : ''}`} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteClick(item.id, false)}
                            className="h-8 w-8 text-red-500 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {activeTab === "failed" && (
            <div className="bg-white rounded-[20px] border border-gray-300 shadow-sm overflow-hidden p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Bài chấm chưa đạt</h2>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-gray-200">
                    <TableHead className="w-[350px] font-bold text-black text-[13px] tracking-tight">Topic</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-center">Điểm của bạn</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-center">Điểm AI</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-center">Hình thức</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-center">Tình trạng</TableHead>
                    <TableHead className="font-bold text-black text-[13px] tracking-tight text-center">Kết quả duyệt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFailedData.map((item, index) => (
                    <TableRow key={item.id} className="hover:bg-gray-50/30 border-b border-gray-150 transition-colors h-8">
                      <TableCell className="relative pl-6">
                        {item.isUnread && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-red-500" />
                        )}
                        <span className={`text-[14px] text-gray-700 line-clamp-1 ${item.isUnread ? "font-bold" : "font-medium"}`}>
                          {item.topic}
                        </span>
                        <span className="text-[12px] text-gray-400 font-medium">{item.taskType} - {item.questionType}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="inline-flex items-center justify-center px-3 py-0 rounded-full bg-[#1fb2aa] text-white font-bold text-[11px] min-w-[45px]">
                          {item.yourScore}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="inline-flex items-center justify-center px-3 py-0 rounded-full bg-teal-100 text-teal-600 font-bold text-[11px] min-w-[45px]">
                          {item.aiScore.toFixed(1)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className={`
                          rounded-full px-3 py-0 text-[11px] font-bold border-none
                          ${item.id === "f1" || item.id === "f4" ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600"}
                        `}>
                          {item.id === "f1" || item.id === "f4" ? "Tự chấm" : "Sửa bài AI"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`text-[11px] font-bold ${item.status === "Chưa chấm lại" ? "text-red-500" : "text-gray-400"}`}>
                          {item.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <span 
                          className="text-[11px] font-bold"
                          style={{ 
                            color: item.status === "Chưa chấm lại" ? "inherit" :
                                   item.verificationStatus === "Đạt" ? "#1F7A4C" : 
                                   item.verificationStatus === "Chưa đạt" ? "#B42318" : 
                                   item.verificationStatus === "Đang đánh giá" ? "#9CA3AF" : "transparent"
                          }}
                        >
                          {item.status === "Chưa chấm lại" ? "-" : (item.verificationStatus || "")}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {activeTab === "assigned" && (
            <div className="mt-12 flex justify-center">
              <Button className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white px-8 h-12 rounded-xl font-bold flex items-center gap-2 text-base shadow-lg shadow-[#1fb2aa]/20 transition-all active:scale-95">
                <Plus className="h-5 w-5" />
                Nhận thêm bài viết
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-[400px] p-8 rounded-xl border-none text-center shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-gray-900 mb-2">Xác nhận xóa</DialogTitle>
          </DialogHeader>
          <p className="text-gray-500 font-medium mb-8 leading-relaxed px-4">
            Bạn có chắc muốn xoá bài này không? <br/>
            Hành động này không thể hoàn tác.
          </p>
          <div className="flex gap-3 justify-center">
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteModalOpen(false)}
              className="h-8 px-4 rounded-lg border-gray-300 text-gray-600 font-bold hover:bg-gray-50 transition-all flex-1"
            >
              Huỷ
            </Button>
            <Button 
              onClick={confirmDelete}
              className="h-8 px-4 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold border-none shadow-sm shadow-red-200 transition-all flex-1"
            >
              Xoá
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Grading Mode Selection Modal */}
      <Dialog open={isGradingModeModalOpen} onOpenChange={setIsGradingModeModalOpen}>
        <DialogContent className="sm:max-w-[500px] p-8 rounded-3xl border-none shadow-2xl overflow-hidden">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-center text-xl font-bold text-gray-900 leading-tight">
              Bạn muốn chấm bài viết này theo hình thức nào?
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Button 
              className="h-auto py-5 px-6 rounded-2xl bg-white border-2 border-orange-300 hover:border-orange-600 hover:bg-orange-40 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg flex flex-col items-center text-center gap-1 group shadow-sm whitespace-normal break-words overflow-visible"
              onClick={() => handleSelectGradingMode("Sửa bài AI")}
            >
              <span className="text-lg font-bold text-orange-600 group-hover:text-orange-600">Sửa bài chấm của AI</span>
              <span className="text-xs text-gray-700 font-normal leading-relaxed w-full">
                Bạn sẽ được xem bài chấm từ AI và sửa trực tiếp vào nội dung chấm.
              </span>
            </Button>
            
            <Button 
              className="h-auto py-5 px-6 rounded-2xl bg-white border-2 border-emerald-400 hover:border-emerald-600 hover:bg-emerald-30 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg flex flex-col items-center text-center gap-1 group shadow-sm whitespace-normal break-words overflow-visible"
              onClick={() => handleSelectGradingMode("Tự chấm")}
            >
              <span className="text-lg font-bold text-emerald-600 group-hover:text-emerald-600">Tự chấm</span>
              <span className="text-xs text-gray-700 font-normal leading-relaxed w-full">
                Bạn sẽ tự chấm mà không xem kết quả từ AI, hình thức này giúp bạn không bị ảnh hưởng bởi ý kiến của AI
              </span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Re-grade Confirmation Modal */}
      <Dialog open={isConfirmReGradeOpen} onOpenChange={setIsConfirmReGradeOpen}>
        <DialogContent className="sm:max-w-[400px] p-8 rounded-3xl border-none text-center shadow-2xl">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-center text-xl font-bold text-gray-900 leading-tight">
              Bạn đã chấm bài viết theo hình thức này, bạn có chắc muốn chấm lại không?
            </DialogTitle>
          </DialogHeader>
          <div className="flex gap-3 justify-center mt-4">
            <Button 
              variant="outline" 
              onClick={() => setIsConfirmReGradeOpen(false)}
              className="h-12 px-8 rounded-2xl border-gray-100 text-gray-600 font-bold hover:bg-gray-50 transition-all flex-1"
            >
              Không
            </Button>
            <Button 
              onClick={handleConfirmReGrade}
              className="h-12 px-8 rounded-2xl bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white font-bold border-none shadow-sm transition-all flex-1"
            >
              Có
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NavItem({ 
  icon, 
  label, 
  active = false, 
  collapsed = false,
  onClick
}: { 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean;
  collapsed?: boolean;
  onClick?: () => void;
}) {
  return (
    <div 
      onClick={onClick}
      className={`
        flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer group
        ${active 
          ? 'bg-[#1fb2aa]/10 text-[#1fb2aa]' 
          : 'text-gray-500 hover:bg-gray-50 hover:text-[#1fb2aa]'
        }
        ${collapsed ? 'justify-center' : ''}
      `}
    >
      <div className={`shrink-0 transition-transform duration-200 ${!active ? 'group-hover:scale-110' : ''}`}>
        {icon}
      </div>
      {!collapsed && <span className="text-sm font-bold tracking-tight whitespace-nowrap">{label}</span>}
      {!collapsed && active && (
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#1fb2aa]" />
      )}
    </div>
  );
}