import { LayoutDashboard, Users, BookOpen, GraduationCap, ClipboardList, Calendar, MessageSquare, Plus, Edit2, Copy, Trash2, LogOut, GraduationCap as GraduationCapIcon, X, Info, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { format } from "date-fns";

interface ClassItem {
  id: string;
  level: string;
  target: string;
  name: string;
  description: string;
  students: number;
  sessions: number;
  startDate: string;
  endDate: string;
}

const INITIAL_CLASSES: ClassItem[] = [
  {
    id: "1",
    level: "IELTS 6.0",
    target: "IELTS 7.0",
    name: "IELTS 6.0 - Sáng T2-T4-T6",
    description: "Lớp học IELTS mục tiêu 6.0, lịch học sáng thứ 2, 4, 6 hàng tuần với giáo trình chuyên sâu về Writing và Speaking.",
    students: 1,
    sessions: 0,
    startDate: "2024-02-12",
    endDate: "2024-05-12"
  }
];

export default function TeacherSpace() {
  const [classes, setClasses] = useState<ClassItem[]>(INITIAL_CLASSES);
  const [isClassDialogOpen, setIsClassDialogOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState<string | null>(null);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [newClass, setNewClass] = useState({
    name: "",
    level: "IELTS 5.0",
    target: "IELTS 6.0",
    description: "",
    startDate: format(new Date(), "yyyy-MM-dd"),
    endDate: format(new Date(), "yyyy-MM-dd")
  });

  const handleCreateClass = () => {
    if (!newClass.name.trim()) return;
    
    if (editingClass) {
      setClasses(prev => prev.map(c => c.id === editingClass.id ? { ...c, ...newClass } : c));
    } else {
      const createdClass: ClassItem = {
        id: Math.random().toString(36).substr(2, 9),
        name: newClass.name,
        level: newClass.level,
        target: newClass.target,
        description: newClass.description || `Lớp học IELTS mục tiêu ${newClass.target}, giáo trình chuyên sâu về Writing và Speaking.`,
        students: 0,
        sessions: 0,
        startDate: newClass.startDate,
        endDate: newClass.endDate
      };
      setClasses(prev => [createdClass, ...prev]);
    }

    setIsClassDialogOpen(false);
    setEditingClass(null);
    setNewClass({ name: "", level: "IELTS 5.0", target: "IELTS 6.0", description: "", startDate: format(new Date(), "yyyy-MM-dd"), endDate: format(new Date(), "yyyy-MM-dd") });
  };

  const openEditDialog = (cls: ClassItem) => {
    setEditingClass(cls);
    setNewClass({
      name: cls.name,
      level: cls.level,
      target: cls.target,
      description: cls.description,
      startDate: cls.startDate,
      endDate: cls.endDate
    });
    setIsClassDialogOpen(true);
  };

  const confirmDelete = (id: string) => {
    setClassToDelete(id);
    setIsDeleteConfirmOpen(true);
  };

  const handleDelete = () => {
    if (classToDelete) {
      setClasses(prev => prev.filter(c => c.id !== classToDelete));
      setIsDeleteConfirmOpen(false);
      setClassToDelete(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <TooltipProvider>
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col">
        <div className="p-6 flex items-center gap-2 mb-4">
          <div className="bg-[#1fb2aa] p-1.5 rounded-lg text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 leading-tight">Wispace</h1>
            <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Giáo viên</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          <div className="text-[10px] font-bold text-gray-400 px-3 mb-2 tracking-widest uppercase">Quản lý</div>
          
          <NavItem icon={<GraduationCap className="h-4 w-4" />} label="Lớp học" active />
          <Link href="/grading-center">
            <NavItem icon={<Folder className="h-4 w-4" />} label="Trung tâm chấm bài" />
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-50">
          <div className="flex items-center gap-3 p-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-[#1fb2aa] flex items-center justify-center text-white font-bold">
              NT
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-900 truncate">Nguyễn Thị A</p>
              <p className="text-[11px] text-gray-500 truncate">teacher@wispace.com</p>
            </div>
          </div>
          <Button variant="outline" className="w-full flex items-center gap-2 text-gray-600 border-gray-100 h-10 font-bold text-xs">
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <div className="flex justify-between items-start mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Lớp học</h2>
            <p className="text-gray-500 font-medium">Quản lý các lớp học IELTS của bạn</p>
          </div>
          <Button 
            onClick={() => {
              setEditingClass(null);
              setNewClass({ name: "", level: "IELTS 5.0", target: "IELTS 6.0", description: "", startDate: format(new Date(), "yyyy-MM-dd"), endDate: format(new Date(), "yyyy-MM-dd") });
              setIsClassDialogOpen(true);
            }}
            className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white rounded-xl h-12 px-6 font-bold flex items-center gap-2 shadow-sm"
          >
            <Plus className="h-5 w-5" />
            Tạo lớp mới
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
          {classes.map((cls) => (
            <div key={cls.id} className="block">
              <Card className="group relative border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-2xl overflow-hidden bg-white h-full flex flex-col">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-wrap gap-2">
                      <div className="bg-[#fffbeb] border border-[#fef3c7] px-3 py-1.5 rounded-lg flex flex-col items-center min-w-[80px]">
                        <span className="text-[9px] font-bold text-[#d97706] uppercase tracking-wider">TRÌNH ĐỘ</span>
                        <span className="text-sm font-extrabold text-[#92400e]">{cls.level}</span>
                      </div>
                      <div className="bg-[#f5f3ff] border border-[#ede9fe] px-3 py-1.5 rounded-lg flex flex-col items-center min-w-[80px]">
                        <span className="text-[9px] font-bold text-[#7c3aed] uppercase tracking-wider">MỤC TIÊU</span>
                        <span className="text-sm font-extrabold text-[#5b21b6]">{cls.target}</span>
                      </div>
                    </div>
                    <div className="bg-[#f0f9f9] p-3 rounded-xl text-[#1fb2aa]">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 items-center mb-4 text-xs font-medium text-gray-500 bg-gray-50 w-fit px-3 py-1 rounded-full border border-gray-100">
                    <Calendar className="h-3 w-3" />
                    <span>{format(new Date(cls.startDate), "dd/MM/yyyy")} – {format(new Date(cls.endDate), "dd/MM/yyyy")}</span>
                  </div>

                  <Link href="/teacher-dashboard">
                    <h3 className="text-2xl font-extrabold text-[#0f172a] mb-4 group-hover:text-[#1fb2aa] transition-colors cursor-pointer leading-tight line-clamp-2 min-h-[3.5rem]">{cls.name}</h3>
                  </Link>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <p className="text-[15px] text-[#64748b] leading-relaxed mb-6 line-clamp-3 font-medium flex-grow cursor-default">
                        {cls.description}
                      </p>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs bg-gray-900 text-white border-none p-3 rounded-lg text-sm leading-relaxed shadow-2xl">
                      {cls.description}
                    </TooltipContent>
                  </Tooltip>

                  <div className="flex items-center gap-8 mb-6 mt-auto">
                    <div className="flex items-center gap-2.5 text-[#94a3b8]">
                      <Users className="h-5 w-5" />
                      <span className="text-[15px] font-bold text-[#475569]">{cls.students} học viên</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-[#94a3b8]">
                      <Calendar className="h-5 w-5" />
                      <span className="text-[15px] font-bold text-[#475569]">{cls.sessions} buổi</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border-t border-gray-50 pt-6 mt-auto">
                    <Button 
                      onClick={(e) => {
                        e.preventDefault();
                        openEditDialog(cls);
                      }}
                      variant="outline" 
                      className="flex-1 h-11 flex items-center justify-center gap-2 text-[#475569] hover:text-[#1fb2aa] hover:bg-[#f0f9f9] rounded-xl border border-gray-200 text-sm font-bold transition-all shadow-sm px-4"
                    >
                      <Edit2 className="h-4 w-4" />
                      Sửa
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-[1.5] h-11 flex items-center justify-center gap-3 text-[#475569] hover:text-[#1fb2aa] hover:bg-[#f0f9f9] rounded-xl border border-gray-200 text-sm font-bold transition-all shadow-sm px-4"
                    >
                      <Copy className="h-4 w-4" />
                      <div className="flex flex-col text-left leading-tight">
                        <span className="text-[13px]">Sao chép</span>
                      </div>
                    </Button>
                    <Button 
                      onClick={(e) => {
                        e.preventDefault();
                        confirmDelete(cls.id);
                      }}
                      variant="outline" 
                      className="h-11 w-11 p-0 text-[#fca5a5] hover:text-red-500 hover:bg-red-50 rounded-xl border border-gray-200 transition-all shadow-sm shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {/* Add New Class Card */}
          <div 
            onClick={() => {
              setEditingClass(null);
              setNewClass({ name: "", level: "IELTS 5.0", target: "IELTS 6.0", description: "", startDate: format(new Date(), "yyyy-MM-dd"), endDate: format(new Date(), "yyyy-MM-dd") });
              setIsClassDialogOpen(true);
            }}
            className="group border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-10 hover:border-[#1fb2aa]/50 hover:bg-[#f0f9f9]/30 transition-all duration-300 cursor-pointer h-full min-h-[450px]"
          >
            <div className="h-14 w-14 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 mb-4 group-hover:bg-[#f0f9f9] group-hover:text-[#1fb2aa] transition-all duration-300">
              <Plus className="h-7 w-7" />
            </div>
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest group-hover:text-[#1fb2aa] transition-colors duration-300">Thêm lớp học mới</span>
          </div>
        </div>
      </main>

      {/* Create/Edit Class Dialog */}
      <Dialog open={isClassDialogOpen} onOpenChange={setIsClassDialogOpen}>
        <DialogContent className="sm:max-w-[480px] p-6 rounded-2xl border-none shadow-2xl">
          <DialogHeader className="mb-4">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  {editingClass ? "Cập nhật lớp học" : "Tạo lớp học mới"}
                </DialogTitle>
                <p className="text-sm text-gray-500 mt-1">Nhập thông tin lớp học bên dưới</p>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-5 overflow-y-auto max-h-[70vh] pr-2 custom-scrollbar">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900">Tên lớp học</label>
              <Input 
                placeholder="VD: Lớp IELTS Sáng T2-T4-T6"
                className="h-11 bg-white border-gray-200 rounded-xl px-4 focus-visible:ring-1 focus-visible:ring-[#1fb2aa] placeholder:text-gray-400"
                value={newClass.name}
                onChange={(e) => setNewClass(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900">Trình độ hiện tại</label>
                <Select value={newClass.level} onValueChange={(val) => setNewClass(prev => ({ ...prev, level: val }))}>
                  <SelectTrigger className="h-11 bg-white border-gray-200 rounded-xl px-4 focus:ring-[#1fb2aa]">
                    <SelectValue placeholder="Chọn trình độ" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                    <SelectItem value="IELTS 5.0">IELTS 5.0</SelectItem>
                    <SelectItem value="IELTS 5.5">IELTS 5.5</SelectItem>
                    <SelectItem value="IELTS 6.0">IELTS 6.0</SelectItem>
                    <SelectItem value="IELTS 6.5">IELTS 6.5</SelectItem>
                    <SelectItem value="IELTS 7.0">IELTS 7.0</SelectItem>
                    <SelectItem value="IELTS 7.5+">IELTS 7.5+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-900">Mục tiêu</label>
                <Select value={newClass.target} onValueChange={(val) => setNewClass(prev => ({ ...prev, target: val }))}>
                  <SelectTrigger className="h-11 bg-white border-gray-200 rounded-xl px-4 focus:ring-[#1fb2aa]">
                    <SelectValue placeholder="Chọn mục tiêu" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                    <SelectItem value="IELTS 5.0">IELTS 5.0</SelectItem>
                    <SelectItem value="IELTS 5.5">IELTS 5.5</SelectItem>
                    <SelectItem value="IELTS 6.0">IELTS 6.0</SelectItem>
                    <SelectItem value="IELTS 6.5">IELTS 6.5</SelectItem>
                    <SelectItem value="IELTS 7.0">IELTS 7.0</SelectItem>
                    <SelectItem value="IELTS 7.5+">IELTS 7.5+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
              <label className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#1fb2aa]" />
                Thời gian
              </label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Từ</span>
                  <Input 
                    type="date"
                    className="h-11 bg-white border-gray-200 rounded-xl px-4 focus-visible:ring-1 focus-visible:ring-[#1fb2aa]"
                    value={newClass.startDate}
                    onChange={(e) => setNewClass(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider ml-1">Đến</span>
                  <Input 
                    type="date"
                    className="h-11 bg-white border-gray-200 rounded-xl px-4 focus-visible:ring-1 focus-visible:ring-[#1fb2aa]"
                    value={newClass.endDate}
                    onChange={(e) => setNewClass(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900">Mô tả</label>
              <Textarea 
                placeholder="Mô tả về lớp học..."
                className="min-h-[100px] bg-white border-gray-200 rounded-xl px-4 py-3 focus-visible:ring-1 focus-visible:ring-[#1fb2aa] placeholder:text-gray-400 resize-none"
                value={newClass.description}
                onChange={(e) => setNewClass(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter className="mt-8 flex gap-3 sm:justify-end">
            <Button 
              variant="outline" 
              onClick={() => setIsClassDialogOpen(false)}
              className="h-11 px-6 rounded-xl border-gray-100 text-gray-600 font-bold hover:bg-gray-50"
            >
              Hủy
            </Button>
            <Button 
              onClick={handleCreateClass}
              className="h-11 px-6 rounded-xl bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white font-bold border-none shadow-sm transition-all"
            >
              {editingClass ? "Cập nhật" : "Tạo lớp"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-[400px] p-8 rounded-3xl border-none text-center shadow-2xl">
          <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6">
            <Trash2 className="h-8 w-8" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900 mb-2">Xác nhận xóa</DialogTitle>
          </DialogHeader>
          <p className="text-gray-500 font-medium mb-8 leading-relaxed px-4">
            Bạn có chắc chắn muốn xoá lớp học này không? <br/>
            Hành động này không thể hoàn tác.
          </p>
          <div className="flex gap-3 justify-center">
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteConfirmOpen(false)}
              className="h-12 px-8 rounded-2xl border-gray-100 text-gray-600 font-bold hover:bg-gray-50 transition-all flex-1"
            >
              Huỷ
            </Button>
            <Button 
              onClick={handleDelete}
              className="h-12 px-8 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold border-none shadow-sm shadow-red-200 transition-all flex-1"
            >
              Xoá
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </TooltipProvider>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
      active 
      ? 'bg-[#1fb2aa] text-white shadow-sm' 
      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 font-medium'
    }`}>
      {icon}
      <span className="text-sm font-bold">{label}</span>
    </div>
  );
}
