import { Search, Plus, ChevronLeft, ChevronRight, X, Target, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Student {
  id: string;
  name: string;
  email: string;
  overallScore: number;
  totalEssays: number;
  hasNewSubmissions: boolean;
}

const initialStudents: Student[] = [
  { id: "1", name: "Sophia Chen", email: "sophia.chen@email.com", overallScore: 6.5, totalEssays: 3, hasNewSubmissions: true },
  { id: "2", name: "Ethan Lee", email: "ethan.lee@email.com", overallScore: 7.2, totalEssays: 5, hasNewSubmissions: false },
  { id: "3", name: "Olivia Kim", email: "olivia.kim@email.com", overallScore: 8.1, totalEssays: 4, hasNewSubmissions: true },
  { id: "4", name: "Noah Park", email: "noah.park@email.com", overallScore: 7.8, totalEssays: 6, hasNewSubmissions: false },
  { id: "5", name: "Ava Rodriguez", email: "ava.rodriguez@email.com", overallScore: 6.9, totalEssays: 2, hasNewSubmissions: false },
  { id: "6", name: "Liam Garcia", email: "liam.garcia@email.com", overallScore: 7.5, totalEssays: 7, hasNewSubmissions: false },
  { id: "7", name: "Isabella Martinez", email: "isabella.martinez@email.com", overallScore: 8.3, totalEssays: 3, hasNewSubmissions: false },
  { id: "8", name: "Jackson Hernandez", email: "jackson.hernandez@email.com", overallScore: 7.1, totalEssays: 4, hasNewSubmissions: false },
  { id: "9", name: "Mia Lopez", email: "mia.lopez@email.com", overallScore: 6.7, totalEssays: 5, hasNewSubmissions: false },
  { id: "10", name: "Aiden Gonzalez", email: "aiden.gonzalez@email.com", overallScore: 7.9, totalEssays: 6, hasNewSubmissions: false },
];

const EMAIL_SUGGESTIONS = [
  "wispace@gmail.com",
  "academicadmin@gmail.com"
];

export default function TeacherDashboard() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterNew, setFilterNew] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [, setLocation] = useLocation();

  const handleMyClassClick = () => {
    setLocation("/teacher");
  };
  const [emailInput, setEmailInput] = useState("");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         student.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterNew ? student.hasNewSubmissions : true;
    return matchesSearch && matchesFilter;
  });

  const handleAddStudents = () => {
    const newStudents: Student[] = selectedEmails.map(email => ({
      id: Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0],
      email: email,
      overallScore: 0,
      totalEssays: 0,
      hasNewSubmissions: false
    }));

    setStudents(prev => [...newStudents, ...prev]);
    setIsModalOpen(false);
    setSelectedEmails([]);
    setEmailInput("");
  };

  const toggleEmail = (email: string) => {
    if (selectedEmails.includes(email)) {
      setSelectedEmails(prev => prev.filter(e => e !== email));
    } else {
      setSelectedEmails(prev => [...prev, email]);
      setEmailInput("");
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (e: React.MouseEvent, email: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleEmail(email);
  };

  const filteredSuggestions = EMAIL_SUGGESTIONS.filter(s => 
    s.toLowerCase().includes(emailInput.toLowerCase()) && !selectedEmails.includes(s)
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] p-8">
      {/* Dialog for Adding Student */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px] p-8 rounded-2xl border-none">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-bold text-gray-900">Thêm học viên</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-900">Email</label>
              <div className="relative">
                <Input 
                  placeholder="Nhập email của học viên" 
                  className="h-12 bg-white border border-gray-200 rounded-xl px-4 text-gray-600 focus-visible:ring-1 focus-visible:ring-[#1fb2aa]"
                  value={emailInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setEmailInput(value);
                    setShowSuggestions(value.length > 0);
                  }}
                  onFocus={() => emailInput.length > 0 && setShowSuggestions(true)}
                />
                
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden">
                    {filteredSuggestions.map(suggestion => (
                      <div
                        key={suggestion}
                        onMouseDown={(e) => handleSuggestionClick(e, suggestion)}
                        className="w-full text-left px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                      >
                        {suggestion}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {selectedEmails.map(email => (
                <div 
                  key={email}
                  className="flex items-center gap-2 px-4 py-1.5 bg-[#f0f9f9] border border-[#1fb2aa]/20 rounded-full text-sm text-gray-700 font-medium"
                >
                  <span className="text-[#0d7377]">{email}</span>
                  <button onClick={() => toggleEmail(email)} className="text-gray-400 hover:text-[#1fb2aa] transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4">
              <Button 
                onClick={handleAddStudents}
                disabled={selectedEmails.length === 0}
                className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white rounded-xl h-11 px-8 font-bold disabled:opacity-50"
              >
                Thêm
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Class 8.0, Mon - Wed - Fri</h1>
          <Button 
            onClick={handleMyClassClick}
            className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-lg h-10 px-6 font-bold text-sm shadow-sm transition-all"
          >
            My Class
          </Button>
        </div>
        
        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="rounded-2xl border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-[#1fb2aa]">
                  <div className="w-10 h-10 rounded-full bg-[#1fb2aa]/10 flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-gray-900">Target Score</span>
                </div>
                <span className="text-4xl font-bold text-[#1fb2aa]">8</span>
              </div>
              <div className="flex gap-2 mb-6">
                <span className="px-3 py-1 bg-gray-100 rounded-md text-xs font-medium text-gray-600">01/01/2026</span>
                <span className="px-3 py-1 bg-gray-100 rounded-md text-xs font-medium text-gray-600">01/04/2026</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-gray-400">
                  <span>PROGRESS</span>
                  <span>85%</span>
                </div>
                <Progress value={85} className="h-1.5 bg-gray-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-none shadow-sm">
            <CardContent className="p-6">
              <div className="text-center space-y-1 mb-6">
                <span className="text-4xl font-bold text-[#1fb2aa]">48</span>
                <p className="text-xs font-bold text-gray-400 tracking-wider">TOTAL SUBMISSIONS</p>
              </div>
              <div className="flex justify-between px-4">
                <div className="text-center">
                  <p className="text-[10px] font-bold text-gray-400 mb-1">TASK 1</p>
                  <p className="text-2xl font-bold text-gray-900">28</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-bold text-gray-400 mb-1">TASK 2</p>
                  <p className="text-2xl font-bold text-gray-900">20</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input 
                placeholder="Tìm bằng tên học viên hoặc email" 
                className="pl-10 bg-white border-gray-200 rounded-lg h-12 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button 
              onClick={() => setIsModalOpen(true)}
              className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white rounded-lg h-12 px-6 font-bold text-sm"
            >
              Thêm học viên
            </Button>
          </div>
          <div className="flex items-center justify-end gap-3">
            <span className="text-sm font-bold text-gray-700">Lọc bài mới</span>
            <Switch 
              checked={filterNew}
              onCheckedChange={setFilterNew}
              className="data-[state=checked]:bg-[#1fb2aa]"
            />
          </div>
        </div>

        {/* Students Table Section */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-white">
                  <th className="w-8 px-4 py-4"></th>
                  <th className="px-4 py-4 text-xs font-bold text-gray-900">Tên học viên</th>
                  <th className="px-4 py-4 text-xs font-bold text-gray-900 text-left">Email</th>
                  <th className="px-4 py-4 text-xs font-bold text-gray-900 text-center">Điểm trung bình</th>
                  <th className="px-4 py-4 text-xs font-bold text-gray-900 text-center">Tổng bài viết</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-5 text-center">
                      {student.hasNewSubmissions && (
                        <div className="w-2 h-2 rounded-full bg-red-500 mx-auto shadow-[0_0_8px_rgba(239,68,68,0.4)]" />
                      )}
                    </td>
                    <td className="px-4 py-5 text-sm font-medium text-gray-900">
                      <Link href="/student-pt" className="hover:text-[#1fb2aa] transition-colors cursor-pointer">
                        {student.name}
                      </Link>
                    </td>
                    <td className="px-4 py-5 text-sm text-gray-500 text-left">{student.email}</td>
                    <td className="px-4 py-5 text-sm text-gray-600 text-center font-semibold">{student.overallScore}</td>
                    <td className="px-4 py-5 text-sm text-gray-600 text-center">{student.totalEssays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="mt-8 flex items-center justify-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" className="h-8 w-8 p-0 text-sm bg-[#e5eef1] font-bold">1</Button>
          <Button variant="ghost" className="h-8 w-8 p-0 text-sm font-medium text-gray-500">2</Button>
          <Button variant="ghost" className="h-8 w-8 p-0 text-sm font-medium text-gray-500">3</Button>
          <span className="text-gray-400 px-1">...</span>
          <Button variant="ghost" className="h-8 w-8 p-0 text-sm font-medium text-gray-500">10</Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}