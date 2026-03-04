import { Pen, ArrowRight, ArrowLeft, CheckCircle, XCircle, AlertTriangle, AlertCircle, Check, X, Info, Target, FileText, ClipboardList, Puzzle, BookOpen, CheckCheck, ChartLine, TrendingUp, List, Plus, Save, Search, CheckCircle2, Pencil, Trash2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ChemicalFlaskLoader } from "@/components/ui/chemical-flask-loader";
import type { VocabularyCard } from "@shared/schema";
import { Task2LoadingScreen } from "@/components/ui/task2-loading-screen";
import { DrawingCanvas } from "@/components/ui/drawing-canvas";

// Possible issues in essay
type IssueType = 'error' | 'suggestion' | 'good';

interface SentenceIssue {
  type: IssueType;
  original: string;
  correction?: string;
  reason?: string;
  issueDetail?: string;
}

// Enhanced highlighting types
type HighlightType = 'red' | 'yellow' | 'green';

interface HighlightData {
  type: HighlightType;
  tooltip?: {
    category: string;
    original: string;
    improved?: string;
    corrected?: string;
    explanation: string;
    bandImpact?: string;
    rule?: string;
    severity?: string;
  };
}

// Mock feedback data
interface FeedbackData {
  scores: {
    taskAchievement: number;
    coherenceCohesion: number;
    lexicalResource: number;
    grammar: number;
    overall: number;
  };
  stats: {
    totalWords: number;
    completionTime: string;
    vocabularyRange: string;
    grammarAccuracy: string;
  };
  feedback: {
    strengths: string[];
    improvements: string[];
  };
  analysis?: {
    sentences: Record<string, SentenceIssue>;
  };
}

interface FeedbackInterfaceProps {
  essayContent: string;
  onTryAgain: () => void;
  onNextPractice: () => void;
  context?: "writing-practice" | "essay-grading";
  taskType?: "task1" | "task2";
  currentConfig?: {
    question: string;
    questionType: string;
    bandLevel: string;
    timeLimit: string;
  };
}

export function FeedbackInterface({
  essayContent,
  onTryAgain,
  onNextPractice,
  context = "writing-practice",
  taskType,
  currentConfig,
}: FeedbackInterfaceProps) {
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [isRedoLoading, setIsRedoLoading] = useState(false);
  const [showAIUpgrade, setShowAIUpgrade] = useState(false);
  const [isLoadingUpgrade, setIsLoadingUpgrade] = useState(false);
  const [selectedBand, setSelectedBand] = useState<string>("");
  const [showBandWarning, setShowBandWarning] = useState(false);
  const [isEditingBand, setIsEditingBand] = useState(false);
  const [bandEssays, setBandEssays] = useState<Record<string, string>>({});

  const improvedEssayTemplate = `In contemporary society, technology has become an integral part of our daily lives. However, people hold divergent opinions about its impact on interpersonal communication. While some argue that technology enhances our social connectivity, others contend that it diminishes meaningful human interaction. This essay will examine both perspectives before presenting my personal viewpoint.

On the one hand, technology has revolutionized the way people connect and communicate. Through social media platforms such as Facebook and Instagram, individuals can maintain relationships with friends across geographical boundaries effortlessly. Furthermore, these digital tools enable users to share life updates through photographs and status updates, fostering a sense of ongoing connection. Additionally, online platforms provide invaluable opportunities for introverted individuals or those with limited social circles to forge new friendships in virtual communities.

On the other hand, critics argue that technology has paradoxically contributed to social isolation. They observe that excessive screen time has replaced face-to-face interaction, particularly among younger generations. A common scene in restaurants, for instance, depicts family members engrossed in their smartphones rather than engaging in conversation with one another. This phenomenon undermines the quality of personal relationships, as authentic communication requires physical presence and emotional engagement.

In conclusion, technology exerts both positive and negative influences on human communication patterns. I firmly believe that we should adopt a balanced approach, utilizing technology as a tool to supplement rather than substitute genuine human connection. By exercising moderation and mindfulness in our digital consumption, we can harness technology's benefits while preserving the irreplaceable value of face-to-face interaction.`;

  const handleViewUpgrade = () => {
    if (!selectedBand) {
      setShowBandWarning(true);
      return;
    }
    setIsLoadingUpgrade(true);
    setTimeout(() => {
      setIsLoadingUpgrade(false);
      setShowAIUpgrade(true);
      
      setBandEssays(prev => ({
        ...prev,
        [selectedBand]: improvedEssayTemplate
      }));
    }, 5000);
  };

  const handleBandChange = (newBand: string) => {
    setSelectedBand(newBand);
    setIsEditingBand(false);
    
    // If we have data for this band, show it immediately
    if (bandEssays[newBand]) {
      setShowAIUpgrade(true);
    } else {
      setShowAIUpgrade(false);
    }
  };
  const [showWordListDialog, setShowWordListDialog] = useState(false);
  const [showDeckSelectDialog, setShowDeckSelectDialog] = useState(false);
  const [showCreateDeckDialog, setShowCreateDeckDialog] = useState(false);
  const [deckSearchQuery, setDeckSearchQuery] = useState("");
  const [selectedDeckId, setSelectedDeckId] = useState<number | null>(null);
  const [newDeckName, setNewDeckName] = useState("");
  const [newDeckCategory, setNewDeckCategory] = useState("");
  const [isSavingVocab, setIsSavingVocab] = useState(false);
  
  const [showAddVocabDialog, setShowAddVocabDialog] = useState(false);
  const [addVocabStep, setAddVocabStep] = useState<"input" | "result">("input");
  const [newVocabWord, setNewVocabWord] = useState("");
  const [newVocabPartOfSpeech, setNewVocabPartOfSpeech] = useState("");
  const [newVocabContent, setNewVocabContent] = useState("");
  const [generatedVocabResult, setGeneratedVocabResult] = useState<{
    word: string;
    partOfSpeech: string;
    meaning: string;
    example: string;
    level: string;
  } | null>(null);
  
  // Edit/Delete word state
  const [editingWordIndex, setEditingWordIndex] = useState<number | null>(null);
  const [editWordData, setEditWordData] = useState<{ meaning: string; example: string; pos: string }>({ meaning: "", example: "", pos: "" });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteWordIndex, setDeleteWordIndex] = useState<number | null>(null);
  const highlightSentences = [
    {
      sentence: "This essay will examine both perspectives before presenting my personal viewpoint.",
      type: "TR",
      color: "#ccf2ff",
      tooltip: {
        type: "Task Response",
        original: "This essay will talk about both sides.",
        reason: "Câu này được cải thiện để làm rõ mục tiêu bài viết bằng cách sử dụng ngôn ngữ học thuật chính xác hơn. Thay vì nói một cách chung chung và không chính thức (“talk about”), phiên bản nâng cấp thể hiện rõ ràng rằng bài viết sẽ phân tích hai quan điểm và đưa ra lập luận cá nhân, giúp đáp ứng đầy đủ yêu cầu đề bài."
      }
    },
    {
      sentence: "These platforms facilitate the sharing of life updates through photographs and status updates, fostering a sense of ongoing connection.",
      type: "CC",
      color: "#ccf2ff",
      tooltip: {
        type: "Coherence & Cohesion",
        original: "Also, we can see their photos and know about their life. Also, we can make new friends online.",
        reason: "Câu gốc lặp lại từ nối “Also” và các ý rời rạc. Phiên bản cải thiện liên kết các ý trong một cấu trúc mạch lạc, sử dụng từ nối học thuật để tăng độ trôi chảy và tính logic cho đoạn văn."
      }
    },
    {
      sentence: "We should adopt a balanced approach, utilizing technology as a tool to supplement rather than substitute genuine human connection.",
      type: "LR",
      color: "#e9d5ff",
      tooltip: {
        type: "Lexical Resource",
        original: "Technology should help us, not replace real human connection.",
        reason: "Phiên bản cải thiện sử dụng từ vựng học thuật và chính xác hơn như “supplement”, “substitute”, và “genuine human connection”, thể hiện vốn từ phong phú và khả năng diễn đạt linh hoạt."
      }
    },
    {
      sentence: "Moreover, for individuals who are introverted or socially anxious, online environments offer a low-pressure space to form meaningful connections that may otherwise be difficult to establish in face-to-face settings.",
      type: "GRA",
      color: "#fef9c3",
      tooltip: {
        type: "Grammatical Range & Accuracy",
        original: "This is very good for people who are shy or don't have many friends in real life.",
        reason: "Câu được mở rộng với cấu trúc ngữ pháp phức như mệnh đề quan hệ, cụm phân từ và cách diễn đạt trang trọng, thể hiện phạm vi và độ chính xác ngữ pháp ở band cao."
      }
    }
  ];

  const sampleEssay80 = `In today's digital age, the influence of technology on human communication is undeniable. While some believe it fosters greater connection, others argue it weakens face-to-face interactions. This essay will discuss both perspectives and offer a personal view.

On one hand, technology allows people to stay connected across long distances. Social media platforms, video calls, and instant messaging enable friends and families to maintain close relationships, regardless of geographic location. Moreover, introverted individuals may find it easier to express themselves online, building confidence in social interactions.

On the other hand, overreliance on digital communication can reduce the quality of real-life conversations. Many people spend hours on their devices, neglecting those physically around them. For instance, it is common to see groups at restaurants silently staring at their phones. This behavior can erode meaningful relationships and create emotional distance.

In conclusion, while technology provides useful tools for staying connected, it should not replace face-to-face communication. A balanced approach that combines digital convenience with in-person interaction is key to maintaining healthy social relationships.`;

  const [activeTab, setActiveTab] = useState<"ai" | "sample">("ai");

  const renderHighlightedContent = (content: string) => {
    if (!content) return null;
    let result: (string | JSX.Element)[] = [content];

    highlightSentences.forEach((hs) => {
      const newResult: (string | JSX.Element)[] = [];
      result.forEach((item) => {
        if (typeof item !== 'string') {
          newResult.push(item);
          return;
        }

        // Normalize spaces and look for the sentence
        const normalizedItem = item.replace(/\s+/g, ' ');
        const normalizedSentence = hs.sentence.replace(/\s+/g, ' ');
        
        if (normalizedItem.includes(normalizedSentence)) {
          // Use regex to split while preserving the original whitespace as much as possible
          const escapedSentence = hs.sentence.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
          const regex = new RegExp(`(${escapedSentence})`, 'g');
          const parts = item.split(regex);
          
          parts.forEach((part, index) => {
            if (part.match(regex)) {
              newResult.push(
                <TooltipProvider key={`${hs.type}-${index}`}>
                  <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                      <span 
                        className="cursor-help transition-colors px-0.5 rounded" 
                        style={{ backgroundColor: hs.color }}
                      >
                        {part}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-sm p-4 bg-white border border-[#1fb2aa] shadow-xl text-gray-800">
                      <div className="space-y-2 text-xs">
                        <p><span className="font-bold text-[#0d7377]">Type:</span> {hs.tooltip.type}</p>
                        <p><span className="font-bold text-[#0d7377]">Original fragment:</span> "{hs.tooltip.original}"</p>
                        <div className="pt-1 border-t-2 border-[#1fb2aa]">
                          <p className="font-bold text-[#0d7377] mb-1">Reason:</p>
                          <p className="leading-relaxed whitespace-pre-wrap">{hs.tooltip.reason}</p>
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            } else if (part !== '') {
              newResult.push(part);
            }
          });
        } else {
          newResult.push(item);
        }
      });
      result = newResult;
    });

    return result;
  };

  const [recentlyUpdatedIndex, setRecentlyUpdatedIndex] = useState<number | null>(null);
  
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // AI suggested words for the word list - now as state so it can be updated
  const [wordList, setWordList] = useState([
    { word: "Sustainable", pos: "Adj", level: "B2", meaning: "Bền vững", example: "Sustainable development requires balancing economic growth with environmental protection.", content: "" },
    { word: "Prioritize", pos: "V", level: "B2", meaning: "Ưu tiên", example: "Governments must prioritize environmental policies alongside economic goals.", content: "" },
    { word: "Conservation", pos: "N", level: "B2", meaning: "Sự bảo tồn", example: "Conservation efforts are essential for protecting endangered species.", content: "" },
    { word: "Prosperity", pos: "N", level: "B2", meaning: "Sự thịnh vượng", example: "Economic prosperity should not come at the cost of environmental degradation.", content: "" },
    { word: "Detrimental", pos: "Adj", level: "B2", meaning: "Có hại", example: "Industrial pollution is detrimental to both human health and ecosystems.", content: "" },
    { word: "Advocate", pos: "V", level: "B2", meaning: "Ủng hộ, vận động", example: "Many organizations advocate for stricter environmental regulations.", content: "" },
  ]);

  // Fetch existing vocabulary cards
  const { data: vocabularyCards = [] } = useQuery<VocabularyCard[]>({
    queryKey: ["/api/vocabulary-cards"],
  });

  // Filter cards based on search query
  const filteredCards = vocabularyCards.filter(card =>
    card.title.toLowerCase().includes(deckSearchQuery.toLowerCase())
  );

  // Mutation to create a new vocabulary card
  const createCardMutation = useMutation({
    mutationFn: async (cardData: { title: string; category: string; description: string; difficulty: string; wordCount: number; createdAt: string }): Promise<VocabularyCard> => {
      const response = await apiRequest("POST", "/api/vocabulary-cards", cardData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-cards"] });
    },
  });

  // Mutation to add a word to a vocabulary card
  const addWordMutation = useMutation({
    mutationFn: async (wordData: { cardId: number; word: string; pronunciation: string; partOfSpeech: string; definition: string; vietnamese: string; example: string; exampleVietnamese: string }) => {
      return await apiRequest("POST", "/api/vocabulary-words", wordData);
    },
  });

  // Mutation to generate vocabulary
  const generateVocabMutation = useMutation({
    mutationFn: async (data: { word: string; partOfSpeech: string }) => {
      const response = await apiRequest("POST", "/api/generate-vocabulary", data);
      const result = await response.json();
      return result as { word: string; partOfSpeech: string; meaning: string; example: string; level: string };
    },
    onSuccess: (data) => {
      setGeneratedVocabResult(data);
      setAddVocabStep("result");
    },
  });

  // Reset add vocab form
  const resetAddVocabForm = () => {
    setNewVocabWord("");
    setNewVocabPartOfSpeech("");
    setNewVocabContent("");
    setGeneratedVocabResult(null);
    setAddVocabStep("input");
  };

  // Handle edit word
  const handleStartEdit = (index: number) => {
    const word = wordList[index];
    setEditWordData({ meaning: word.meaning, example: word.example, pos: word.pos });
    setEditingWordIndex(index);
  };

  const handleSaveEdit = () => {
    if (editingWordIndex === null) return;
    
    setWordList(prevList => {
      const newList = [...prevList];
      newList[editingWordIndex] = {
        ...newList[editingWordIndex],
        meaning: editWordData.meaning,
        example: editWordData.example,
        pos: editWordData.pos,
      };
      return newList;
    });
    
    setRecentlyUpdatedIndex(editingWordIndex);
    setTimeout(() => setRecentlyUpdatedIndex(null), 1500);
    
    toast({
      title: "Cập nhật thành công!",
      description: `Đã cập nhật từ "${wordList[editingWordIndex].word}".`,
    });
    
    setEditingWordIndex(null);
    setEditWordData({ meaning: "", example: "", pos: "" });
  };

  const handleCancelEdit = () => {
    setEditingWordIndex(null);
    setEditWordData({ meaning: "", example: "", pos: "" });
  };

  // Handle delete word
  const handleDeleteWord = (index: number) => {
    setDeleteWordIndex(index);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteWord = () => {
    if (deleteWordIndex === null) return;
    
    const deletedWord = wordList[deleteWordIndex].word;
    setWordList(prevList => prevList.filter((_, i) => i !== deleteWordIndex));
    
    toast({
      title: "Đã xóa!",
      description: `Đã xóa từ "${deletedWord}" khỏi danh sách.`,
    });
    
    setShowDeleteConfirm(false);
    setDeleteWordIndex(null);
  };

  // Handle generate vocabulary
  const handleGenerateNewVocab = () => {
    if (newVocabWord.trim() && newVocabPartOfSpeech) {
      generateVocabMutation.mutate({
        word: newVocabWord.trim(),
        partOfSpeech: newVocabPartOfSpeech,
      });
    }
  };

  // Handle save vocabulary directly (without AI generation)
  const handleSaveVocabDirect = async () => {
    if (!newVocabWord.trim() || !newVocabPartOfSpeech) return;
    setIsSavingVocab(true);
    
    try {
      const firstCard = vocabularyCards[0];
      if (firstCard) {
        await addWordMutation.mutateAsync({
          cardId: firstCard.id,
          word: newVocabWord.trim(),
          pronunciation: "",
          partOfSpeech: newVocabPartOfSpeech,
          definition: newVocabContent.trim() || newVocabWord.trim(),
          vietnamese: newVocabContent.trim() || "",
          example: "",
          exampleVietnamese: "",
        });
        
        queryClient.invalidateQueries({ queryKey: [`/api/vocabulary-cards/${firstCard.id}/words`] });
        queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-cards"] });
        
        // Add new word to the word list state for immediate UI update
        const newEntry = {
          word: newVocabWord.trim(),
          pos: newVocabPartOfSpeech,
          level: "B2",
          meaning: "",
          example: "",
          content: newVocabContent.trim() || "",
        };
        setWordList(prevList => [...prevList, newEntry]);
        
        toast({
          title: "Thành công!",
          description: `Đã thêm từ "${newVocabWord.trim()}" vào bộ thẻ.`,
        });
        
        setShowAddVocabDialog(false);
        resetAddVocabForm();
      } else {
        toast({
          title: "Lỗi!",
          description: "Chưa có bộ thẻ nào. Vui lòng tạo bộ thẻ trước.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving vocabulary:", error);
      toast({
        title: "Lỗi!",
        description: "Không thể lưu từ vựng. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsSavingVocab(false);
    }
  };

  // Handle save generated vocabulary
  const handleSaveNewVocab = async () => {
    if (!generatedVocabResult) return;
    setIsSavingVocab(true);
    
    try {
      const firstCard = vocabularyCards[0];
      if (firstCard) {
        await addWordMutation.mutateAsync({
          cardId: firstCard.id,
          word: generatedVocabResult.word,
          pronunciation: "",
          partOfSpeech: generatedVocabResult.partOfSpeech,
          definition: generatedVocabResult.meaning,
          vietnamese: generatedVocabResult.meaning,
          example: generatedVocabResult.example,
          exampleVietnamese: "",
        });
        
        queryClient.invalidateQueries({ queryKey: [`/api/vocabulary-cards/${firstCard.id}/words`] });
        queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-cards"] });
        
        // Add new word to the word list state for immediate UI update
        const newEntry = {
          word: generatedVocabResult.word,
          pos: generatedVocabResult.partOfSpeech,
          level: generatedVocabResult.level,
          meaning: generatedVocabResult.meaning,
          example: generatedVocabResult.example,
          content: newVocabContent.trim() || "",
        };
        setWordList(prevList => [...prevList, newEntry]);
        
        toast({
          title: "Thành công!",
          description: `Đã thêm từ "${generatedVocabResult.word}" vào bộ thẻ.`,
        });
        
        setShowAddVocabDialog(false);
        resetAddVocabForm();
      } else {
        toast({
          title: "Lỗi!",
          description: "Chưa có bộ thẻ nào. Vui lòng tạo bộ thẻ trước.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving vocabulary:", error);
      toast({
        title: "Lỗi!",
        description: "Không thể lưu từ vựng. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsSavingVocab(false);
    }
  };

  // Handle saving vocabulary to an existing deck
  const handleSaveToExistingDeck = async () => {
    if (!selectedDeckId) return;
    setIsSavingVocab(true);
    
    try {
      for (const word of wordList) {
        await addWordMutation.mutateAsync({
          cardId: selectedDeckId,
          word: word.word,
          pronunciation: "",
          partOfSpeech: word.pos,
          definition: word.meaning,
          vietnamese: word.meaning,
          example: word.example,
          exampleVietnamese: "",
        });
      }
      
      queryClient.invalidateQueries({ queryKey: [`/api/vocabulary-cards/${selectedDeckId}/words`] });
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-cards"] });
      setShowDeckSelectDialog(false);
      setSelectedDeckId(null);
      
      toast({
        title: "Thành công!",
        description: `Đã thêm ${wordList.length} từ vựng vào bộ thẻ.`,
      });
    } catch (error) {
      console.error("Error saving vocabulary:", error);
      toast({
        title: "Lỗi!",
        description: "Không thể lưu từ vựng. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsSavingVocab(false);
    }
  };

  // Handle creating a new deck with vocabulary
  const handleCreateNewDeck = async () => {
    if (!newDeckName.trim() || !newDeckCategory) return;
    setIsSavingVocab(true);
    
    try {
      const newCard = await createCardMutation.mutateAsync({
        title: newDeckName,
        category: newDeckCategory,
        description: `Từ vựng từ bài Writing Task 2`,
        difficulty: "Intermediate",
        wordCount: wordList.length,
        createdAt: new Date().toISOString().split('T')[0],
      });
      
      const cardId = newCard.id;
      
      for (const word of wordList) {
        await addWordMutation.mutateAsync({
          cardId: cardId,
          word: word.word,
          pronunciation: "",
          partOfSpeech: word.pos,
          definition: word.meaning,
          vietnamese: word.meaning,
          example: word.example,
          exampleVietnamese: "",
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-cards"] });
      setShowCreateDeckDialog(false);
      setNewDeckName("");
      setNewDeckCategory("");
      
      toast({
        title: "Thành công!",
        description: `Đã tạo bộ thẻ "${newDeckName}" với ${wordList.length} từ vựng.`,
      });
    } catch (error) {
      console.error("Error creating deck:", error);
      toast({
        title: "Lỗi!",
        description: "Không thể tạo bộ thẻ. Vui lòng thử lại.",
        variant: "destructive",
      });
    } finally {
      setIsSavingVocab(false);
    }
  };

  // Handle opening deck selection from save button
  const handleOpenDeckSelect = () => {
    setShowWordListDialog(false);
    setShowDeckSelectDialog(true);
  };

  // Handle "Làm lại bài" functionality
  const handleRedoEssay = () => {
    if (!taskType || !currentConfig) {
      console.error('Task type or configuration not provided');
      return;
    }

    // Create enhanced configuration with pre-generated features
    const redoConfig = {
      ...currentConfig,
      timeLimit: 'no-limit',
      timestamp: Date.now(),
      // Pre-generated question analysis and vocabulary
      preGenerated: {
        questionAnalysis: {
          isGenerated: true,
          content: {
            questionType: "Opinion Essay - Discuss Both Views",
            keyPoints: [
              "Discuss the first viewpoint about economic growth priority",
              "Explain the second viewpoint about environmental protection",
              "Give your own opinion on which approach is better",
              "Provide relevant examples and supporting evidence"
            ],
            structure: {
              introduction: "Hook + Background + Thesis statement presenting both views",
              bodyParagraph1: "Arguments supporting economic growth priority",
              bodyParagraph2: "Arguments supporting environmental protection", 
              conclusion: "Personal opinion and balanced recommendation"
            },
            tips: [
              "Use clear topic sentences for each body paragraph",
              "Include specific examples from real countries or situations",
              "Balance both viewpoints equally before stating your opinion",
              "Use appropriate linking words to show contrast and addition"
            ]
          }
        },
        vocabulary: {
          isGenerated: true,
          suggestions: [
            {
              category: "Academic Phrases",
              words: ["sustainable development", "economic prosperity", "environmental degradation", "long-term viability"]
            },
            {
              category: "Opinion Language",
              words: ["in my view", "I strongly believe", "it seems evident that", "from my perspective"]
            },
            {
              category: "Contrasting Ideas",
              words: ["however", "on the other hand", "nevertheless", "conversely"]
            },
            {
              category: "Examples & Evidence",
              words: ["for instance", "a prime example", "research indicates", "studies have shown"]
            }
          ]
        }
      }
    };

    // Save to sessionStorage based on task type
    const storageKey = taskType === 'task1' ? 'task1WritingConfig' : 'writingTask2Config';
    sessionStorage.setItem(storageKey, JSON.stringify(redoConfig));

    // Start loading screen
    setIsRedoLoading(true);
  };

  const handleRedoComplete = () => {
    // Navigate to appropriate practice page
    const practiceUrl = taskType === 'task1' ? '/writing-task-1/practice' : '/writing-task-2/practice';
    setLocation(practiceUrl);
  };

  // Example sustainable development essay - 300 words
  const sampleEssay = `In recent years, sustainable development has become one of the most critical issues facing governments worldwide.
While some people argue that economic growth should be the primary focus, others believe environmental protection must take priority.
This essay will examine both perspectives and present my own viewpoint.
On one hand, supporters of economic growth argue that development is essential for improving living standards and reducing poverty.
They believe that industrial expansion create jobs and generate income, which allow people to meet their basic needs.
For example, developing countries like China and India have achieved significant economic progress through manufacturing and industrialization.
These nations has lifted millions of people out of poverty and improved infrastructure substantially.
Moreover, proponents claim that wealthier societies are better equipped to invest in clean technologies and environmental solutions.
On the other hand, environmentalists contend that unchecked economic growth leads to serious ecological problems.
They argue that industrial activities cause pollution, deforestation, and climate change, which threaten the planet's future.
For instance, excessive carbon emissions from factories and vehicles has contributed to global warming and extreme weather events.
Many scientists warn that without immediate action, the environmental damage will be irreversible and affect future generations severely.
Furthermore, they suggest that sustainable practices can actually boost long-term economic benefits through green technologies.
In my opinion, I believe both economic development and environmental protection are equally important for society's well-being.
However, I think governments should prioritize sustainable growth over rapid expansion.
Countries must invest in renewable energy, promote eco-friendly industries, and implement strict environmental regulations.
This approach ensures that economic progress does not compromise the planet's health for future generations.
To conclude, while economic growth remains important for human development, it must be balanced with environmental sustainability.
Only through careful planning and responsible policies can societies achieve prosperity without destroying the natural world that supports all life.`;

  // This would normally come from an API based on essay analysis
  // Using sample data that follows the design in the screenshots
  const feedbackData: FeedbackData = {
    scores: {
      taskAchievement: 7.0,
      coherenceCohesion: 7.0,
      lexicalResource: 7.0,
      grammar: 7.0,
      overall: 7.0,
    },
    stats: {
      totalWords: sampleEssay.split(/\s+/).filter(Boolean).length || 299,
      completionTime: "35:22",
      vocabularyRange: "Good",
      grammarAccuracy: "Good",
    },
    feedback: {
      strengths: [
        "Strong introduction that clearly presents both viewpoints",
        "Good use of topic sentences and paragraph structure",
        "Effective use of transition words to connect ideas",
        "Clear personal opinion in the conclusion",
      ],
      improvements: [
        "Some examples could be more specific and developed",
        "A few grammar errors in complex sentences",
        "Consider expanding your vocabulary range for academic contexts",
        "Some sentences are too long and could be broken down for clarity",
      ],
    },
    analysis: {
      sentences: {
        "In recent years, sustainable development has become one of the most critical issues facing governments worldwide.": {
          type: 'good',
          original: "In recent years, sustainable development has become one of the most critical issues facing governments worldwide."
        },
        "This essay will examine both perspectives and present my own viewpoint.": {
          type: 'good',
          original: "This essay will examine both perspectives and present my own viewpoint."
        },
        "They believe that industrial expansion create jobs and generate income, which allow people to meet their basic needs.": {
          type: 'error',
          original: "They believe that industrial expansion create jobs and generate income, which allow people to meet their basic needs.",
          correction: "They believe that industrial expansion creates jobs and generates income, which allows people to meet their basic needs.",
          reason: "Subject-verb agreement errors affect the overall grammatical accuracy score. The singular subject 'industrial expansion' requires the verbs 'creates' and 'generates' rather than 'create' and 'generate'.",
          issueDetail: "Grammar - subject-verb agreement error (expansion creates, not create)"
        },
        "These nations has lifted millions of people out of poverty and improved infrastructure substantially.": {
          type: 'error',
          original: "These nations has lifted millions of people out of poverty and improved infrastructure substantially.",
          correction: "These nations have lifted millions of people out of poverty and improved infrastructure substantially.",
          reason: "The plural subject 'These nations' requires the plural auxiliary verb 'have' rather than the singular 'has'. This is a fundamental grammar rule that affects the overall accuracy score.",
          issueDetail: "Grammar - incorrect auxiliary verb (nations have, not has)"
        },
        "For instance, excessive carbon emissions from factories and vehicles has contributed to global warming and extreme weather events.": {
          type: 'error',
          original: "For instance, excessive carbon emissions from factories and vehicles has contributed to global warming and extreme weather events.",
          correction: "For instance, excessive carbon emissions from factories and vehicles have contributed to global warming and extreme weather events.",
          reason: "The plural subject 'emissions' requires the plural auxiliary verb 'have' rather than the singular 'has'. This grammatical error affects sentence clarity and scoring.",
          issueDetail: "Grammar - plural subject needs plural verb (emissions have, not has)"
        },
        "Many scientists warn that without immediate action, the environmental damage will be irreversible and affect future generations severely.": {
          type: 'suggestion',
          original: "Many scientists warn that without immediate action, the environmental damage will be irreversible and affect future generations severely.",
          correction: "Many scientists warn that without immediate action, environmental damage will be irreversible and severely affect future generations.",
          reason: "Repositioning 'severely' improves sentence flow and sounds more natural. Academic writing benefits from varied sentence structures and natural word order.",
          issueDetail: "The adverb placement could be more natural"
        },
        "However, I think governments should prioritize sustainable growth over rapid expansion.": {
          type: 'good',
          original: "However, I think governments should prioritize sustainable growth over rapid expansion."
        }
      }
    }
  };



  // Enhanced highlighting data - 2 sentences per color type
  const highlightMapping: Record<string, HighlightData> = {
    // Red highlights (errors with tooltips)
    "They believe that industrial expansion create jobs and generate income, which allow people to meet their basic needs.": {
      type: 'red',
      tooltip: {
        category: 'Verb Tense OR Sentence Structure',
        original: 'industrial expansion create jobs and generate income',
        corrected: 'industrial expansion creates jobs and generates income',
        explanation: 'Singular subjects like "industrial expansion" require singular verbs. Use "creates" and "generates" instead of "create" and "generate".',
        rule: 'Singular subjects take singular verbs',
        severity: 'High'
      }
    },
    "These nations has lifted millions of people out of poverty and improved infrastructure substantially.": {
      type: 'red',
      tooltip: {
        category: 'Verb Tense OR Sentence Structure',
        original: 'These nations has lifted',
        corrected: 'These nations have lifted',
        explanation: 'Plural subjects like "These nations" require plural auxiliary verbs. Use "have" instead of "has".',
        rule: 'Plural subjects take plural verbs',
        severity: 'High'
      }
    },
    
    // Yellow highlights (vocabulary enhancement with tooltips)
    "For example, developing countries like China and India have achieved significant economic progress through manufacturing and industrialization.": {
      type: 'yellow',
      tooltip: {
        category: 'Vocabulary Enhancement',
        original: 'achieved significant economic progress',
        improved: 'attained substantial economic advancement',
        explanation: 'Using more sophisticated vocabulary improves the academic tone of the writing.',
        bandImpact: 'Improves Lexical Resource to Band 7+'
      }
    },
    "Many scientists warn that without immediate action, the environmental damage will be irreversible and affect future generations severely.": {
      type: 'yellow',
      tooltip: {
        category: 'Vocabulary Enhancement',
        original: 'environmental damage will be irreversible',
        improved: 'ecological deterioration will be irremediable',
        explanation: 'Academic synonyms enhance the sophistication and precision of environmental vocabulary.',
        bandImpact: 'Improves Lexical Resource to Band 7+'
      }
    },
    
    // Green highlights (good examples with suggestions)
    "In recent years, sustainable development has become one of the most critical issues facing governments worldwide.": {
      type: 'green',
      tooltip: {
        category: 'Introduction Phrasing',
        original: 'In recent years, sustainable development has become',
        improved: 'Over the past decade, sustainable development has emerged as OR In contemporary society, sustainable development represents',
        explanation: 'This opening effectively establishes the topic\'s relevance and timeliness, creating a strong foundation for the essay.',
        bandImpact: 'Improves Task Response and Coherence/Cohesion'
      }
    },
    "Only through careful planning and responsible policies can societies achieve prosperity without destroying the natural world that supports all life.": {
      type: 'green',
      tooltip: {
        category: 'Conclusion Phrasing',
        original: 'Only through careful planning and responsible policies',
        improved: 'Through strategic planning and accountable governance OR Via comprehensive planning and sustainable policies',
        explanation: 'This conclusion effectively synthesizes the main arguments while providing a clear recommendation for future action.',
        bandImpact: 'Improves Task Response and Coherence/Cohesion'
      }
    }
  };

  // Helper function to highlight sentences with multi-color system
  const highlightEssay = (text: string) => {
    if (!text) return null;

    // Split text into sentences
    const sentences = text.split(/(?<=[.!?])\s+/);
    const result: JSX.Element[] = [];

    sentences.forEach((sentence, index) => {
      const trimmedSentence = sentence.trim();
      const highlightData = highlightMapping[trimmedSentence];
      const targetAISentence = "This essay will examine both perspectives before presenting my personal viewpoint.";
      const isTargetAI = trimmedSentence === targetAISentence;
      
      if (highlightData || isTargetAI) {
        let className = "inline cursor-pointer hover:opacity-80 transition-opacity px-1 rounded";
        let bgColor = "";
        
        if (isTargetAI) {
          bgColor = "bg-[#ccf2ff]";
        } else if (highlightData) {
          // Apply color based on highlight type
          switch (highlightData.type) {
            case 'red':
              className = "inline cursor-pointer hover:opacity-80 transition-opacity px-1 rounded";
              bgColor = "bg-[#ffcdd2] text-[#c62828]";
              break;
            case 'yellow':
              className = "inline cursor-pointer hover:opacity-80 transition-opacity px-1 rounded";
              bgColor = "bg-[#fef9c3] text-[#92400e]";
              break;
            case 'green':
              className = "inline cursor-pointer hover:opacity-80 transition-opacity px-1 rounded";
              bgColor = "bg-[#dcfce7] text-[#166534]";
              break;
          }
        }

        const sentenceContent = (
          <span className={`${isTargetAI ? 'bg-[#ccf2ff] px-1 rounded inline' : `${className} ${bgColor}`}`}>
            {sentence}
            {isTargetAI && (
              <sup className="ml-[0.5px] text-[11px] font-bold text-[#1fb2aa] relative -top-[0.5em]">1</sup>
            )}
          </span>
        );

        // Add tooltip for all highlight types
        if (highlightData && highlightData.tooltip) {
          let tooltipContent;
          
          if (highlightData.type === 'red') {
            // Red highlight tooltip structure
            tooltipContent = (
              <div className="max-w-sm space-y-3">
                <div>
                  <div className="font-semibold text-sm mb-1 text-red-400">Category:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.category}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-yellow-400">Original:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.original}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-green-400">Corrected:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.corrected}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-blue-400">Explanation:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.explanation}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-purple-400">Rule:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.rule}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-orange-400">Severity:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.severity}
                  </div>
                </div>
              </div>
            );
          } else {
            // Yellow and green highlight tooltip structure
            tooltipContent = (
              <div className="max-w-sm space-y-3">
                <div>
                  <div className="font-semibold text-sm mb-1 text-yellow-400">Category:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.category}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-red-400">Original:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.original}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-green-400">
                    {highlightData.type === 'green' ? 'Suggested:' : 'Improved:'}
                  </div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.improved}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-blue-400">Explanation:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.explanation}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1 text-purple-400">Band Impact:</div>
                  <div className="text-xs text-gray-200">
                    {highlightData.tooltip.bandImpact}
                  </div>
                </div>
              </div>
            );
          }

          result.push(
            <Tooltip key={index}>
              <TooltipTrigger asChild>
                {sentenceContent}
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-gray-800 text-white p-4 max-w-md">
                {tooltipContent}
              </TooltipContent>
            </Tooltip>
          );
        } else {
          // Non-tooltip highlights (red highlights or highlights without tooltip data)
          result.push(
            <React.Fragment key={index}>
              {sentenceContent}
            </React.Fragment>
          );
        }
        
        // Add space after sentence if not last
        if (index < sentences.length - 1) {
          result.push(<span key={`space-${index}`}> </span>);
        }
      } else {
        // No highlight
        result.push(<span key={index}>{sentence}</span>);
        
        // Add space after sentence if not last
        if (index < sentences.length - 1) {
          result.push(<span key={`space-${index}`}> </span>);
        }
      }
    });

    return (
      <div className="highlight-section bg-[#fdfdfd] border border-gray-300 rounded-lg p-6">
        <div className="mb-4">
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-[#ffcdd2] rounded"></span>
              <span>Error</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-[#fef9c3] rounded"></span>
              <span>Improvement</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 bg-[#dcfce7] rounded"></span>
              <span>Suggestion</span>
            </div>
          </div>
        </div>
        <p className="text-base leading-relaxed">
          {result}
        </p>
      </div>
    );
  };

  const getScorePercentage = (score: number) => {
    return (score / 9) * 100;
  };

  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [activeCriterion, setActiveCriterion] = useState<string>('task-response');
  const containerRef = useRef<HTMLDivElement>(null);

  // Criterion-specific highlighting data
  type CriterionHighlight = {
    sentenceId: string;
    text: string;
    feedbackId: string;
    highlightColor: string;
    borderColor: string;
  };

  type CriterionFeedback = {
    id: string;
    sentenceId: string;
    text: string;
  };

  const criterionData: Record<string, {
    highlights: CriterionHighlight[];
    feedbackCards: CriterionFeedback[];
    color: string;
    borderColor: string;
    title: string;
    icon: JSX.Element;
  }> = {
    'task-response': {
      color: '#ccf2ff',
      borderColor: '#00bcd4',
      title: 'Task Response Highlights',
      icon: <ClipboardList className="w-5 h-5" />,
      highlights: [
        {
          sentenceId: 'tr-sent-1',
          text: 'Today, technology is very popular in our life.',
          feedbackId: 'tr-fb-1',
          highlightColor: 'bg-[#ccf2ff]',
          borderColor: 'border-[#00bcd4]'
        },
        {
          sentenceId: 'tr-sent-2',
          text: 'This essay will talk about both sides.',
          feedbackId: 'tr-fb-2',
          highlightColor: 'bg-[#ccf2ff]',
          borderColor: 'border-[#00bcd4]'
        },
        {
          sentenceId: 'tr-sent-3',
          text: 'In my opinion, I think technology can make us less sociable in real life.',
          feedbackId: 'tr-fb-3',
          highlightColor: 'bg-[#ccf2ff]',
          borderColor: 'border-[#00bcd4]'
        }
      ],
      feedbackCards: [
        {
          id: 'tr-fb-1',
          sentenceId: 'tr-sent-1',
          text: 'The sentence is too vague and lacks development; it does not clearly address how technology affects communication, which is the main topic.'
        },
        {
          id: 'tr-fb-2',
          sentenceId: 'tr-sent-2',
          text: 'The essay mentions both views but does not fully develop or compare them in depth, and lacks a clear, balanced discussion.'
        },
        {
          id: 'tr-fb-3',
          sentenceId: 'tr-sent-3',
          text: 'The opinion is expressed, but the explanation is weak and not supported with detailed examples or analysis.'
        }
      ]
    },
    'coherence-cohesion': {
      color: '#dbeafe',
      borderColor: '#3b82f6',
      title: 'Coherence & Cohesion Highlights',
      icon: <Puzzle className="w-5 h-5" />,
      highlights: [
        {
          sentenceId: 'cc-sent-1',
          text: 'On the one hand, technology can help people to be more sociable.',
          feedbackId: 'cc-fb-1',
          highlightColor: 'bg-[#dbeafe]',
          borderColor: 'border-[#3b82f6]'
        },
        {
          sentenceId: 'cc-sent-2',
          text: 'On the other hand, technology can make people less sociable.',
          feedbackId: 'cc-fb-2',
          highlightColor: 'bg-[#dbeafe]',
          borderColor: 'border-[#3b82f6]'
        }
      ],
      feedbackCards: [
        {
          id: 'cc-fb-1',
          sentenceId: 'cc-sent-1',
          text: 'Good use of transitional phrase "On the one hand" to introduce the first viewpoint, but the paragraph lacks clear topic sentences.'
        },
        {
          id: 'cc-fb-2',
          sentenceId: 'cc-sent-2',
          text: 'Effective use of "On the other hand" to contrast ideas, maintaining good coherence between opposing viewpoints.'
        }
      ]
    },
    'lexical-resource': {
      color: '#e9d5ff',
      borderColor: '#a855f7',
      title: 'Lexical Resource Highlights',
      icon: <BookOpen className="w-5 h-5" />,
      highlights: [
        {
          sentenceId: 'lr-sent-1',
          text: 'For example, with social media like Facebook or Instagram, we can talk to friends from many very easy.',
          feedbackId: 'lr-fb-1',
          highlightColor: 'bg-[#e9d5ff]',
          borderColor: 'border-[#a855f7]'
        },
        {
          sentenceId: 'lr-sent-2',
          text: 'Many people, especially young people, spend too much time on their phones.',
          feedbackId: 'lr-fb-2',
          highlightColor: 'bg-[#e9d5ff]',
          borderColor: 'border-[#a855f7]'
        },
        {
          sentenceId: 'lr-sent-3',
          text: 'We should use technology in a smart way and remember to spend time with family and friends in person.',
          feedbackId: 'lr-fb-3',
          highlightColor: 'bg-[#e9d5ff]',
          borderColor: 'border-[#a855f7]'
        }
      ],
      feedbackCards: [
        {
          id: 'lr-fb-1',
          sentenceId: 'lr-sent-1',
          text: 'The phrase "talk to friends from many very easy" is awkward and imprecise. Consider: "communicate with friends from many countries very easily" or "connect with distant friends effortlessly."'
        },
        {
          id: 'lr-fb-2',
          sentenceId: 'lr-sent-2',
          text: 'Good use of "spend too much time" but consider more sophisticated alternatives like "devote excessive time" or "become overly preoccupied with."'
        },
        {
          id: 'lr-fb-3',
          sentenceId: 'lr-sent-3',
          text: 'The phrase "in a smart way" is informal. Consider academic alternatives: "judiciously," "prudently," or "with discretion."'
        }
      ]
    },
    'grammar-accuracy': {
      color: '#fef9c3',
      borderColor: '#eab308',
      title: 'Grammatical Range & Accuracy Highlights',
      icon: <CheckCheck className="w-5 h-5" />,
      highlights: [
        {
          sentenceId: 'ga-sent-1',
          text: 'But people have different ideas about how technology affect our communication.',
          feedbackId: 'ga-fb-1',
          highlightColor: 'bg-[#fef9c3]',
          borderColor: 'border-[#eab308]'
        },
        {
          sentenceId: 'ga-sent-2',
          text: 'For example, with social media like Facebook or Instagram, we can talk to friends from many very easy.',
          feedbackId: 'ga-fb-2',
          highlightColor: 'bg-[#fef9c3]',
          borderColor: 'border-[#eab308]'
        },
        {
          sentenceId: 'ga-sent-3',
          text: 'This can make relationships become weak.',
          feedbackId: 'ga-fb-3',
          highlightColor: 'bg-[#fef9c3]',
          borderColor: 'border-[#eab308]'
        }
      ],
      feedbackCards: [
        {
          id: 'ga-fb-1',
          sentenceId: 'ga-sent-1',
          text: 'Subject-verb agreement error: "technology affect" should be "technology affects" (singular subject requires singular verb).'
        },
        {
          id: 'ga-fb-2',
          sentenceId: 'ga-sent-2',
          text: 'Incomplete sentence structure: "from many very easy" is grammatically incorrect. Should be "from many countries very easily."'
        },
        {
          id: 'ga-fb-3',
          sentenceId: 'ga-sent-3',
          text: 'Consider a more natural structure: "This can weaken relationships" instead of "make relationships become weak."'
        }
      ]
    }
  };

  // Get highlights for current criterion
  const getCurrentHighlights = () => {
    return criterionData[activeCriterion]?.highlights || [];
  };

  // Get feedback cards for current criterion
  const getCurrentFeedbackCards = () => {
    return criterionData[activeCriterion]?.feedbackCards || [];
  };

  // Scroll to feedback item - persistent activation
  const scrollToFeedback = (feedbackId: string, sentenceId: string) => {
    const element = document.getElementById(feedbackId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setActiveHighlightId(sentenceId);
    }
  };

  // Scroll to essay sentence - persistent activation
  const scrollToSentence = (sentenceId: string) => {
    const element = document.getElementById(sentenceId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setActiveHighlightId(sentenceId);
    }
  };

  // Handle clicks outside to deactivate selection
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Check if click is outside the container
      if (containerRef.current && !containerRef.current.contains(target)) {
        setActiveHighlightId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <TooltipProvider>
      <div className="p-6">
      <div className="mb-6 text-center">
        <h2 className="text-xl font-semibold mb-2">Your essay has been evaluated based on the IELTS Task 2 criteria!</h2>
      </div>

      {/* Score Summary Section */}
      <div className="container grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 max-w-[1100px] mx-auto">
        {/* Left Column - Score Breakdown */}
        <div className="column flex flex-col gap-4">
            <div className="box border border-gray-300 rounded-lg p-3 h-full flex flex-col bg-white">
              <h2 className="text-lg font-bold mb-3">Score Breakdown</h2>

              <div className="flex flex-col justify-between flex-1 gap-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">Task Response</span>
                    <span className="text-[#44b9b0] font-bold">7.0</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-[18px]">
                    <div className="bg-[#44b9b0] h-[18px] rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">Coherence & Cohesion</span>
                    <span className="text-[#44b9b0] font-bold">8.0</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-[18px]">
                    <div className="bg-[#44b9b0] h-[18px] rounded-full" style={{ width: '80%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">Lexical Resource</span>
                    <span className="text-[#44b9b0] font-bold">7.0</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-[18px]">
                    <div className="bg-[#44b9b0] h-[18px] rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">Grammatical Range & Accuracy</span>
                    <span className="text-[#44b9b0] font-bold">7.0</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-[18px]">
                    <div className="bg-[#44b9b0] h-[18px] rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold">Overall Band Score</span>
                  <span className="text-[#44b9b0] text-4xl font-extrabold">7.5</span>
                </div>
              </div>
            </div>
        </div>

        {/* Right Column - Overall Assessment */}
        <div className="column flex flex-col gap-4">
            <div className="box border border-gray-300 rounded-lg bg-white p-4 h-auto">
              <h2 className="text-lg font-bold mt-0 mb-2">Overall Assessment:</h2>
              <div className="overflow-y-auto h-64 custom-scrollbar pr-1">
                <Accordion type="single" collapsible className="w-full space-y-1">
                  <AccordionItem value="summary" className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="text-sm font-medium py-2 px-3 hover:no-underline bg-gradient-to-r from-blue-50 to-transparent hover:from-blue-100">
                      <span className="text-gray-800">Summary</span>
                    </AccordionTrigger>
                    <AccordionContent className="p-3 bg-white">
                      <p className="text-gray-700 leading-relaxed text-sm">
                        This essay effectively addresses the prompt, presenting both views and a clear, well-supported opinion. The lexical resource and grammatical range and accuracy are strong, demonstrating good control over language.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="specific-suggestions" className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="text-sm font-medium py-2 px-3 hover:no-underline bg-gradient-to-r from-orange-50 to-transparent hover:from-orange-100">
                      <span className="text-gray-800">Specific Suggestions</span>
                    </AccordionTrigger>
                    <AccordionContent className="p-3 bg-white">
                      <ul className="text-gray-700 leading-relaxed space-y-1 text-sm">
                        <li>• The absolute top priority for improvement is to format the essay into clear, distinct paragraphs. This is fundamental for IELTS writing.</li>
                        <li>• Practice paragraphing: write topic sentences for each body paragraph that clearly state its main idea.</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="next-steps" className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="text-sm font-medium py-2 px-3 hover:no-underline bg-gradient-to-r from-green-50 to-transparent hover:from-green-100">
                      <span className="text-gray-800">Next Steps</span>
                    </AccordionTrigger>
                    <AccordionContent className="p-3 bg-white">
                      <ul className="text-gray-700 leading-relaxed space-y-1 text-sm">
                        <li>• Master Paragraphing: Practice writing essays where you consciously separate your introduction, each body paragraph, and conclusion.</li>
                        <li>• Essay Structure Drills: For future essays, outline your paragraph structure before writing.</li>
                        <li>• Review Band Descriptors: Pay close attention to the Coherence and Cohesion band descriptors.</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>

            <div className="box border border-gray-300 rounded-lg bg-white p-4">
              <h2 className="text-xl font-bold mt-0 mb-2 text-center">Writing Statistic</h2>
              <div className="stat-row flex justify-around mt-2">
                <div className="text-center">
                  <div className="stat-label font-bold">Word Count</div>
                  <div className={`stat-value font-bold text-2xl mt-1 ${feedbackData.stats.totalWords < 250 ? 'text-red-500' : ''}`}>
                    {feedbackData.stats.totalWords}
                  </div>
                </div>
                <div className="text-center">
                  <div className="stat-label font-bold">Completion Time</div>
                  <div className="stat-value font-bold text-2xl mt-1">
                    {feedbackData.stats.completionTime}
                  </div>
                </div>
              </div>
            </div>
        </div>
      </div>

      {/* Question Section - Moved above feedback */}
      <div className="container max-w-[1100px] mx-auto mb-6">
        <div className="p-4 border-2 border-[#1fb2aa] rounded-lg bg-[#c6f1ee]/30">
          <div className="font-bold text-sm mb-3 text-[#0e7490]">IELTS Writing Task 2:</div>
          <div className="text-gray-800 text-sm leading-relaxed">
            Today, technology is very popular in our life. But people have different ideas about how technology affect our communication. Some think it makes us more sociable, others think it makes us less. This essay will talk about both sides.
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout - Essay and Feedback Side by Side */}
      <div ref={containerRef} className="container max-w-[1100px] mx-auto mb-6">
        {/* Headers Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-4">
          <h2 className="text-2xl font-bold">Your Essay</h2>
          <h2 className="text-2xl font-bold">Feedback</h2>
        </div>
        
        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Essay with Interactive Highlights */}
        <div className="border-2 border-gray-300 rounded-lg p-6 bg-white">
          {/* Custom Header */}
          <div className="mb-4 pb-3 border-b border-gray-200">
            <div className="flex items-center gap-2 mb-1">
              <span style={{ color: criterionData[activeCriterion]?.borderColor }}>
                {criterionData[activeCriterion]?.icon}
              </span>
              <h3 
                className="font-bold text-base"
                style={{ color: criterionData[activeCriterion]?.borderColor }}
              >
                {criterionData[activeCriterion]?.title}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              Click on any sentence to view detailed feedback.
            </p>
          </div>

          {/* Essay Content */}
          <div className="text-sm leading-relaxed space-y-3">
            {/* Helper function to check if text should be highlighted */}
            {(() => {
              const highlights = getCurrentHighlights();
              const highlightMap = new Map(highlights.map(h => [h.text, h]));
              
              const renderText = (text: string) => {
                const highlight = highlightMap.get(text);
                if (highlight) {
                  const isActive = activeHighlightId === highlight.sentenceId;
                  return (
                    <span 
                      key={highlight.sentenceId}
                      id={highlight.sentenceId}
                      className={`cursor-pointer transition-all px-1 rounded ${highlight.highlightColor} ${
                        isActive 
                          ? `shadow-md` 
                          : `hover:opacity-80`
                      }`}
                      style={isActive ? { border: `2px solid #1fb2aa` } : {}}
                      onClick={() => scrollToFeedback(highlight.feedbackId, highlight.sentenceId)}
                      data-testid={`essay-sentence-${highlight.sentenceId}`}
                    >
                      {text}
                    </span>
                  );
                }
                return text;
              };

              return (
                <>
                  <p>
                    {renderText('Today, technology is very popular in our life.')}{' '}
                    {renderText('But people have different ideas about how technology affect our communication.')} Some think it makes us more sociable, others think it makes us less.{' '}
                    {renderText('This essay will talk about both sides.')}
                  </p>
                  <p>
                    {renderText('On the one hand, technology can help people to be more sociable.')}{' '}
                    {renderText('For example, with social media like Facebook or Instagram, we can talk to friends from many very easy.')} Also, we can see their photos and know about their life. Also, we can make new friends online from different countries. This is a good way to be more open and connect with many people.
                  </p>
                  <p>
                    {renderText('On the other hand, technology can make people less sociable.')}{' '}
                    {renderText('Many people, especially young people, spend too much time on their phones.')} They always look at their screen and do not talk to people around them. For example, in a family, everyone is on their own device and they don't have real conversation. {renderText('This can make relationships become weak.')}
                  </p>
                  <p>
                    {renderText('In my opinion, I think technology can make us less sociable in real life.')}{' '}
                    Because when we use technology too much, we might forget how to talk to people face-to-face. This is not good for our social skills. {renderText('We should use technology in a smart way and remember to spend time with family and friends in person.')}
                  </p>
                  <p>
                    In conclusion, technology has both good and bad effects on our social life. But I believe we should not let it control our life and remember to communicate in real life.
                  </p>
                </>
              );
            })()}
          </div>
        </div>

        {/* Right Column - Feedback Tabs */}
        <div>
        <Tabs 
          defaultValue="task-response" 
          className="w-full"
          onValueChange={(value) => {
            setActiveCriterion(value);
            setActiveHighlightId(null);
          }}
        >
          <TabsList className="inline-flex w-full mb-4 bg-white border border-gray-300 rounded-lg h-auto p-1 gap-1">
            <TabsTrigger 
              value="task-response" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out text-sm font-extrabold px-4 py-2.5 whitespace-nowrap"
              data-testid="tab-task-response"
            >
              Task Response
            </TabsTrigger>
            <TabsTrigger 
              value="coherence-cohesion" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out font-extrabold text-sm px-4 py-2.5 whitespace-nowrap"
              data-testid="tab-coherence-cohesion"
            >
              Coherence & Cohesion
            </TabsTrigger>
            <TabsTrigger 
              value="lexical-resource" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out font-extrabold text-sm px-4 py-2.5 whitespace-nowrap"
              data-testid="tab-lexical-resource"
            >
              Lexical Resource
            </TabsTrigger>
            <TabsTrigger 
              value="grammar-accuracy" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out font-extrabold text-sm px-4 py-2.5 whitespace-nowrap"
              data-testid="tab-grammar-accuracy"
            >
              Grammar & Accuracy
            </TabsTrigger>
          </TabsList>

          <TabsContent value="task-response" className="space-y-4">
            {/* Detailed Feedback Card */}
            <div className="border-2 border-[#1fb2aa]/30 rounded-lg p-5 bg-white">
              <h3 className="text-[#1fb2aa] font-bold text-base mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Detailed Feedback
              </h3>
              <div className="space-y-3">
                {getCurrentFeedbackCards().map((item) => (
                  <div
                    key={item.id}
                    id={item.id}
                    className={`p-3 border rounded-md cursor-pointer transition-all ${
                      activeHighlightId === item.sentenceId 
                        ? 'border-[#1fb2aa] bg-[#e6f9f7] shadow-lg' 
                        : 'border-gray-200 bg-white hover:border-[#1fb2aa]/50 hover:shadow-md'
                    }`}
                    onClick={() => scrollToSentence(item.sentenceId)}
                    data-testid={`feedback-card-${item.id}`}
                  >
                    <p className="text-sm text-gray-700 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths Card */}
            <div className="border-2 border-green-200 rounded-lg p-5 bg-white">
              <h3 className="text-green-700 font-bold text-base mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Strengths
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• The essay addresses both views of the topic as required.</li>
                <li>• Some examples like Facebook and Instagram are provided to illustrate points, such as connecting with friends and family online.</li>
              </ul>
            </div>

            {/* Areas for Improvement Card */}
            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• The essay lacks detailed development of each view, with explanations that are too brief and superficial.</li>
                <li>• The conclusion does not effectively summarize or synthesize the discussion, and the opinion is not well supported.</li>
                <li>• Main ideas are not clearly presented with topic sentences in well-organized body paragraphs.</li>
              </ul>
            </div>

            {/* Reason for Band Card */}
            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 7.0
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                Main ideas are presented but lack sufficient development, explanation, and supporting evidence, leading to a limited response to the task.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="coherence-cohesion" className="space-y-4">
            <div className="border-2 border-[#1fb2aa]/30 rounded-lg p-5 bg-white">
              <h3 className="text-[#1fb2aa] font-bold text-base mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Detailed Feedback
              </h3>
              <div className="space-y-3">
                {getCurrentFeedbackCards().map((item) => (
                  <div
                    key={item.id}
                    id={item.id}
                    className={`p-3 border rounded-md cursor-pointer transition-all ${
                      activeHighlightId === item.sentenceId 
                        ? 'border-[#1fb2aa] bg-[#e6f9f7] shadow-lg' 
                        : 'border-gray-200 bg-white hover:border-[#1fb2aa]/50 hover:shadow-md'
                    }`}
                    onClick={() => scrollToSentence(item.sentenceId)}
                    data-testid={`feedback-card-${item.id}`}
                  >
                    <p className="text-sm text-gray-700 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-2 border-green-200 rounded-lg p-5 bg-white">
              <h3 className="text-green-700 font-bold text-base mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Strengths
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Uses appropriate transition phrases like "On the one hand" and "On the other hand".</li>
                <li>• Some examples help illustrate points, such as social media and family interactions.</li>
              </ul>
            </div>

            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• The essay does not effectively summarize or synthesize the discussion, and the conclusion is not well supported.</li>
                <li>• Paragraphing could be clearer to better separate ideas.</li>
              </ul>
            </div>

            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 7.0
              </h3>
              <p className="text-sm text-gray-700">The essay presents information with some organization but lacks clear central topics and logical sequencing within paragraphs.</p>
            </div>
          </TabsContent>

          <TabsContent value="lexical-resource" className="space-y-4">
            <div className="border-2 border-[#1fb2aa]/30 rounded-lg p-5 bg-white">
              <h3 className="text-[#1fb2aa] font-bold text-base mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Detailed Feedback
              </h3>
              <div className="space-y-3">
                {getCurrentFeedbackCards().map((item) => (
                  <div
                    key={item.id}
                    id={item.id}
                    className={`p-3 border rounded-md cursor-pointer transition-all ${
                      activeHighlightId === item.sentenceId 
                        ? 'border-[#1fb2aa] bg-[#e6f9f7] shadow-lg' 
                        : 'border-gray-200 bg-white hover:border-[#1fb2aa]/50 hover:shadow-md'
                    }`}
                    onClick={() => scrollToSentence(item.sentenceId)}
                    data-testid={`feedback-card-${item.id}`}
                  >
                    <p className="text-sm text-gray-700 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-2 border-green-200 rounded-lg p-5 bg-white">
              <h3 className="text-green-700 font-bold text-base mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Strengths
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Uses topic-related vocabulary like "sociable," "communication," and "social media."</li>
                <li>• Basic vocabulary is generally used correctly.</li>
              </ul>
            </div>

            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Limited use of less common vocabulary and academic expressions.</li>
                <li>• Some word choices are imprecise (e.g., "very popular" instead of "prevalent" or "widespread").</li>
              </ul>
            </div>

            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 7.0
              </h3>
              <p className="text-sm text-gray-700">The vocabulary range is adequate but limited, with some imprecision in word choice and infrequent use of less common lexical items.</p>
            </div>
          </TabsContent>

          <TabsContent value="grammar-accuracy" className="space-y-4">
            <div className="border-2 border-[#1fb2aa]/30 rounded-lg p-5 bg-white">
              <h3 className="text-[#1fb2aa] font-bold text-base mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Detailed Feedback
              </h3>
              <div className="space-y-3">
                {getCurrentFeedbackCards().map((item) => (
                  <div
                    key={item.id}
                    id={item.id}
                    className={`p-3 border rounded-md cursor-pointer transition-all ${
                      activeHighlightId === item.sentenceId 
                        ? 'border-[#1fb2aa] bg-[#e6f9f7] shadow-lg' 
                        : 'border-gray-200 bg-white hover:border-[#1fb2aa]/50 hover:shadow-md'
                    }`}
                    onClick={() => scrollToSentence(item.sentenceId)}
                    data-testid={`feedback-card-${item.id}`}
                  >
                    <p className="text-sm text-gray-700 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-2 border-green-200 rounded-lg p-5 bg-white">
              <h3 className="text-green-700 font-bold text-base mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Strengths
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Basic sentence structures are generally accurate.</li>
                <li>• Some complex sentences are attempted.</li>
              </ul>
            </div>

            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Several errors in subject-verb agreement (e.g., "technology affect" should be "technology affects").</li>
                <li>• Limited variety in sentence structures; mostly simple sentences.</li>
              </ul>
            </div>

            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 7.0
              </h3>
              <p className="text-sm text-gray-700">The essay uses a mix of simple and complex sentence forms with some grammatical errors that do not significantly impede communication.</p>
            </div>
          </TabsContent>
        </Tabs>
        </div>
        </div>
      </div>

      {/* Side-by-Side Essay Comparison Section */}
      <div className="container max-w-[1100px] mx-auto mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-0 text-left">AI Improvement Version</h2>
        {(() => {
          const userEssayContent = `Today, technology is very popular in our life. But people have different ideas about how technology affect our communication. Some think it makes us more sociable, others think it makes us less. This essay will talk about both sides.

On the one hand, technology can help people to be more sociable. For example, with social media like Facebook or Instagram, we can talk to friends from many countries very easy. Also, we can see their photos and know about their life. Also, we can make new friends online. This is very good for people who are shy or don't have many friends in real life.

On the other hand, some people think technology makes us less sociable. They say that people spend too much time on their phones and don't talk to each other face to face. For example, in restaurants, you can see many families where everyone is looking at their phone and not talking. This is not good for relationships because real communication is important.

In conclusion, I think technology has both good and bad effects on how we communicate. We should use technology wisely and not forget to talk to people in real life. Technology should help us, not replace real human connection.`;

          const aiEssayContent = bandEssays[selectedBand] || "";
          const userWordCount = userEssayContent.trim().split(/\s+/).filter(Boolean).length;
          const aiWordCount = aiEssayContent.trim().split(/\s+/).filter(Boolean).length;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Left Box - User's Original Essay */}
              <div className="border-2 border-gray-300 rounded-lg bg-white overflow-hidden flex flex-col mt-[36.5px] h-[800px]" data-testid="essay-comparison-user">
                <div className="bg-white px-4 py-3 border-b border-gray-200">
                  <h3 className="text-lg font-bold text-gray-800 flex items-center justify-between w-full">
                    <span>Your Essay</span>
                    <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#e5e7eb] text-[#000000]">
                      Band {feedbackData.scores.overall.toFixed(1)}
                    </div>
                  </h3>
                </div>
                {/* Criteria Labels */}
                <div className="px-4 py-2 border-b border-[#1fb2aa]/10 flex flex-wrap gap-x-4 gap-y-1 bg-white">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-[#ccf2ff] rounded-sm"></div>
                    <span className="text-[10px] font-semibold text-gray-600">TR</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 bg-[#ccf2ff] rounded-sm"></div>
                    <span className="text-[10px] font-semibold text-gray-600">CC</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bg-[#e9d5ff]"></div>
                    <span className="text-[10px] font-semibold text-gray-600">LR</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bg-[#fef9c3]"></div>
                    <span className="text-[10px] font-semibold text-gray-600">GRA</span>
                  </div>
                </div>
                <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
                  <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap">
                    {(() => {
                      const target = "This essay will talk about both sides.";
                      if (userEssayContent.includes(target)) {
                        const parts = userEssayContent.split(target);
                        return (
                          <>
                            {parts[0]}
                            <span className="bg-[#ccf2ff] px-1 rounded inline">
                              {target}
                              <sup className="ml-[0.5px] text-[11px] font-bold relative -top-[0.5em] text-[#2563eb]">1</sup>
                            </span>
                            {parts[1]}
                          </>
                        );
                      }
                      return userEssayContent;
                    })()}
                  </p>
                </div>
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
                  Word Count: <span className="font-semibold" data-testid="user-essay-word-count">{userWordCount}</span>
                </div>
              </div>
              {/* Right Box - AI Upgraded Essay & Sample */}
              <div className="flex flex-col h-[800px] w-full mt-[36.5px]" data-testid="essay-comparison-ai">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full flex flex-col flex-1 h-full">
                  <div className="border-2 border-[#1fb2aa] rounded-lg bg-white overflow-hidden flex flex-col flex-1 pt-0 h-full">
                    <div className="flex">
                      <TabsList className="bg-transparent p-0 m-0 h-[32px] min-h-0 w-full border-b border-gray-200 leading-none items-end">
                        <TabsTrigger 
                          value="ai" 
                          className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-[#1fb2aa] data-[state=active]:text-[#1fb2aa] data-[state=inactive]:text-gray-500 rounded-none bg-transparent shadow-none font-extrabold px-1 py-2 text-sm transition-all border-b-2 border-transparent"
                        >
                          AI Essay
                        </TabsTrigger>
                        <TabsTrigger 
                          value="sample" 
                          className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-[#1fb2aa] data-[state=active]:text-[#1fb2aa] data-[state=inactive]:text-gray-500 rounded-none bg-transparent shadow-none font-extrabold px-1 py-2 text-sm transition-all border-b-2 border-transparent"
                        >
                          Essay Sample
                        </TabsTrigger>
                      </TabsList>
                    </div>
                    <TabsContent value="ai" className="m-0 flex-1 flex flex-col">
                      <div className="bg-white px-4 py-1 border-b border-[#1fb2aa]/30">
                        <h3 className="text-lg font-bold text-[#0d7377] flex items-center justify-between w-full">
                          <span>AI Improved Essay</span>
                          <div className="flex items-center">
                            {!showAIUpgrade && !isLoadingUpgrade && (
                              <Select value={selectedBand} onValueChange={handleBandChange}>
                                <SelectTrigger className="w-[110px] h-8 border-[#1fb2aa] font-bold">
                                  <SelectValue placeholder="Band">
                                    {selectedBand ? `Band ${selectedBand}` : "Band"}
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="7.5">7.5</SelectItem>
                                  <SelectItem value="8.0">8.0</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                            {(showAIUpgrade || isLoadingUpgrade) && selectedBand && (
                              <div 
                                className="bg-[#1fb2aa] text-white text-xs font-bold px-3 py-1 rounded-full cursor-pointer hover:bg-[#1fb2aa]/90 transition-colors"
                                onClick={() => setIsEditingBand(true)}
                              >
                                {isEditingBand ? (
                                  <Select value={selectedBand} onValueChange={handleBandChange} open={isEditingBand} onOpenChange={setIsEditingBand}>
                                    <SelectTrigger className="w-[110px] h-6 border-none bg-transparent text-white font-bold p-0 focus:ring-0">
                                      <SelectValue placeholder="Band" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="7.5">7.5</SelectItem>
                                      <SelectItem value="8.0">8.0</SelectItem>
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  `Band ${selectedBand}`
                                )}
                              </div>
                            )}
                          </div>
                        </h3>
                      </div>

                      {/* Criteria Labels */}
                      <div className="px-4 py-2 border-b border-[#1fb2aa]/10 flex flex-wrap gap-x-4 gap-y-1 bg-white">
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 bg-[#ccf2ff] rounded-sm"></div>
                          <span className="text-[10px] font-semibold text-gray-600">TR</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 bg-[#ccf2ff] rounded-sm"></div>
                          <span className="text-[10px] font-semibold text-gray-600">CC</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded-sm bg-[#e9d5ff]"></div>
                          <span className="text-[10px] font-semibold text-gray-600">LR</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-3 h-3 rounded-sm bg-[#fef9c3]"></div>
                          <span className="text-[10px] font-semibold text-gray-600">GRA</span>
                        </div>
                      </div>

                      {!showAIUpgrade && !isLoadingUpgrade ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50/50 min-h-[516px]">
                          <Button 
                            onClick={handleViewUpgrade}
                            className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all transform hover:scale-105"
                            data-testid="button-view-essay-improvement"
                          >
                            Xem bài cải thiện
                          </Button>
                        </div>
                      ) : isLoadingUpgrade ? (
                        <div className="flex-1 p-4 space-y-4 animate-pulse bg-white min-h-[516px]">
                          <div className="space-y-3">
                            <div className="h-4 bg-[#1fb2aa]/10 rounded w-full"></div>
                            <div className="h-4 bg-[#1fb2aa]/10 rounded w-full"></div>
                            <div className="h-4 bg-[#1fb2aa]/10 rounded w-[90%]"></div>
                            <div className="h-4 bg-[#1fb2aa]/10 rounded w-full"></div>
                            <div className="h-4 bg-[#1fb2aa]/10 rounded w-[85%]"></div>
                            <div className="h-4 bg-[#1fb2aa]/10 rounded w-full"></div>
                            <div className="h-4 bg-[#1fb2aa]/10 rounded w-[95%]"></div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col h-full bg-white overflow-hidden">
                          <div className="p-4 flex-1 overflow-y-auto custom-scrollbar h-full">
                            <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap">
                              {renderHighlightedContent(aiEssayContent)}
                            </p>
                          </div>
                          <div className="px-4 py-2 bg-[#e6f9f7] border-t border-[#1fb2aa]/30 text-sm text-[#0d7377]">
                            Word Count: <span className="font-semibold" data-testid="ai-essay-word-count">{aiWordCount}</span>
                          </div>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="sample" className="m-0 flex-1 flex flex-col overflow-hidden">
                      <div className="bg-white px-4 py-1 border-b border-[#1fb2aa]/30">
                        <h3 className="text-lg font-bold text-[#0d7377] flex items-center justify-between w-full">
                          <span>Sample Essay</span>
                          <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#1fb2aa] text-white">
                            Band 8.0
                          </div>
                        </h3>
                      </div>
                      <div className="p-4 flex-1 bg-white overflow-y-auto custom-scrollbar">
                        <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap">
                          {sampleEssay80}
                        </p>
                      </div>
                      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
                        Word Count: <span className="font-semibold">{sampleEssay80.split(/\s+/).filter(Boolean).length}</span>
                      </div>
                    </TabsContent>
                  </div>
                </Tabs>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Band Warning Alert */}
      <AlertDialog open={showBandWarning} onOpenChange={setShowBandWarning}>
        <AlertDialogContent className="max-w-xs">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center text-[#0d7377]">Chọn band điểm</AlertDialogTitle>
            <AlertDialogDescription className="text-center font-medium text-gray-700">
              Xin hãy chọn band điểm cho bài cải thiện
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction 
              onClick={() => setShowBandWarning(false)}
              className="bg-[#1fb2aa] hover:bg-[#0d7377] text-white w-full"
            >
              Đã hiểu
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 justify-center mt-6">
        <Button 
          variant="outline"
          className="border-[#2563EB] text-[#2563EB] hover:bg-[#2563EB] hover:text-white"
          onClick={() => setLocation('/writing-task-2')}
          data-testid="button-next-practice"
        >
          <ChartLine className="mr-2 h-4 w-4" /> 
          Next Practice
        </Button>

        <Button 
          variant="secondary"
          className="bg-primary hover:bg-primary/90 text-white"
          onClick={onTryAgain}
          data-testid="button-try-again"
        >
          <Pen className="mr-2 h-4 w-4" /> 
          Try Again
        </Button>

        <Button 
          className="bg-[#6366F1] hover:bg-[#5558E3] text-white"
          onClick={() => setShowWordListDialog(true)}
          data-testid="button-word-list"
        >
          <Sparkles className="mr-2 h-4 w-4" /> 
          Word list
        </Button>

        <Button 
          variant="outline"
          className="border-[#1fb2aa] text-[#1fb2aa] hover:bg-[#1fb2aa] hover:text-white"
          onClick={() => setLocation('/progress-tracking')}
          data-testid="button-progress-tracking"
        >
          <TrendingUp className="mr-2 h-4 w-4" /> 
          My Progress Tracking
        </Button>
      </div>

      {/* Word List Dialog */}
      <Dialog open={showWordListDialog} onOpenChange={setShowWordListDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">AI suggestion word list</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {wordList.map((word, index) => (
              <div 
                key={index}
                className="border border-[#1fb2aa] rounded-lg p-4 hover:shadow-md transition-all duration-300 bg-[#1fb2aa0d]"
                data-testid={`word-card-${index}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[#1fb2aa] font-semibold">{word.word}</span>
                    <span className="bg-[#1fb2aa] text-white text-xs px-2 py-0.5 rounded">{word.pos}</span>
                    <span className="text-gray-500 text-xs px-2 py-0.5 rounded-full bg-[#ebebeb]">{word.level}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      className="text-blue-500 hover:text-blue-600 transition-colors p-1 rounded hover:bg-gray-100"
                      onClick={() => handleStartEdit(index)}
                      data-testid={`button-edit-word-${index}`}
                      title="Chỉnh sửa"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button 
                      className="text-red-500 hover:text-red-600 transition-colors p-1 rounded hover:bg-gray-100"
                      onClick={() => handleDeleteWord(index)}
                      data-testid={`button-delete-word-${index}`}
                      title="Xóa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-2">
                  <span className="font-medium">Meaning:</span> {word.meaning}
                </p>
                <div className="border-t border-gray-200 my-2"></div>
                <p className="text-sm text-[#374151]">
                  <span className="font-medium text-gray-700">Example:</span> {word.example}
                </p>
                {word.content && (
                  <>
                    <div className="border-t border-gray-200 my-2"></div>
                    <p className="text-sm text-[#374151]">
                      <span className="font-medium text-gray-700">Nội dung:</span> {word.content}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button 
              variant="outline"
              className="border-[#1fb2aa] text-[#1fb2aa] hover:bg-[#1fb2aa] hover:text-white"
              data-testid="button-add-vocabulary"
              onClick={() => {
                resetAddVocabForm();
                setShowAddVocabDialog(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Thêm từ vựng
            </Button>
            <Button 
              className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white"
              data-testid="button-save-vocabulary"
              onClick={handleOpenDeckSelect}
            >
              <Save className="mr-2 h-4 w-4" />
              Lưu từ vựng
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add New Vocabulary Dialog */}
      <Dialog open={showAddVocabDialog} onOpenChange={(open) => {
        if (!generateVocabMutation.isPending && !isSavingVocab) {
          setShowAddVocabDialog(open);
          if (!open) resetAddVocabForm();
        }
      }}>
        <DialogContent className="max-w-lg">
          {generateVocabMutation.isPending ? (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
              <div className="w-10 h-10 border-4 border-[#1fb2aa]/20 border-t-[#1fb2aa] rounded-full animate-spin"></div>
              <p className="text-[#1fb2aa] font-medium">Đang tạo từ vựng...</p>
            </div>
          ) : isSavingVocab ? (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
              <div className="w-10 h-10 border-4 border-[#1fb2aa]/20 border-t-[#1fb2aa] rounded-full animate-spin"></div>
              <p className="text-[#1fb2aa] font-medium">Đang lưu từ vựng...</p>
            </div>
          ) : addVocabStep === "input" ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold">Tạo từ vựng mới mới</DialogTitle>
              </DialogHeader>
              
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <Label className="text-gray-700 mb-2 block">Từ vựng</Label>
                  <Input
                    placeholder="Nhập từ vựng"
                    value={newVocabWord}
                    onChange={(e) => setNewVocabWord(e.target.value)}
                    className="border-gray-300"
                    data-testid="input-new-vocab-word"
                  />
                </div>
                <div>
                  <Label className="text-gray-700 mb-2 block">Loại từ</Label>
                  <Select value={newVocabPartOfSpeech} onValueChange={setNewVocabPartOfSpeech}>
                    <SelectTrigger className="border-gray-300 text-gray-900" data-testid="select-vocab-pos">
                      <SelectValue placeholder="Chọn loại từ" className="text-gray-900">
                        {newVocabPartOfSpeech ? (
                          <span className="text-gray-900">
                            {newVocabPartOfSpeech === "N" && "N (Noun)"}
                            {newVocabPartOfSpeech === "V" && "V (Verb)"}
                            {newVocabPartOfSpeech === "Adj" && "Adj (Adjective)"}
                            {newVocabPartOfSpeech === "Adv" && "Adv (Adverb)"}
                            {newVocabPartOfSpeech === "Prep" && "Prep (Preposition)"}
                            {newVocabPartOfSpeech === "Conj" && "Conj (Conjunction)"}
                            {newVocabPartOfSpeech === "Phrase" && "Phrase"}
                          </span>
                        ) : (
                          <span className="text-gray-500">Chọn loại từ</span>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="N">N (Noun)</SelectItem>
                      <SelectItem value="V">V (Verb)</SelectItem>
                      <SelectItem value="Adj">Adj (Adjective)</SelectItem>
                      <SelectItem value="Adv">Adv (Adverb)</SelectItem>
                      <SelectItem value="Prep">Prep (Preposition)</SelectItem>
                      <SelectItem value="Conj">Conj (Conjunction)</SelectItem>
                      <SelectItem value="Phrase">Phrase</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4">
                <Label className="text-gray-700 mb-2 block">Nội dung</Label>
                <textarea
                  placeholder="Nhập nội dung liên quan đến từ vựng (định nghĩa, ví dụ,...)"
                  value={newVocabContent}
                  onChange={(e) => {
                    const words = e.target.value.trim().split(/\s+/).filter(w => w.length > 0);
                    if (words.length <= 50 || e.target.value.length < newVocabContent.length) {
                      setNewVocabContent(e.target.value);
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
                    }
                  }}
                  className="w-full min-h-[40px] p-3 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#1fb2aa] focus:border-transparent overflow-hidden"
                  data-testid="textarea-vocab-content"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {newVocabContent.trim().split(/\s+/).filter(w => w.length > 0).length}/50 từ
                </p>
              </div>
              
              <div className="flex justify-end gap-3 mt-3">
                <Button 
                  variant="outline"
                  className="border-[#1fb2aa] text-[#1fb2aa] hover:bg-[#1fb2aa] hover:text-white"
                  onClick={handleGenerateNewVocab}
                  disabled={!newVocabWord.trim() || !newVocabPartOfSpeech}
                  data-testid="button-generate-vocab"
                >
                  Tạo từ vựng
                </Button>
                <Button 
                  className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={true}
                  onClick={handleSaveVocabDirect}
                  data-testid="button-save-vocab-direct"
                >
                  Lưu từ vựng
                </Button>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold">Thêm từ vựng mới</DialogTitle>
              </DialogHeader>
              
              {generatedVocabResult && (
                <div className="border border-[#1fb2aa] rounded-lg p-4 mt-4 bg-[#1fb2aa0d]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[#1fb2aa] font-semibold">{generatedVocabResult.word}</span>
                    <span className="bg-[#1fb2aa] text-white text-xs px-2 py-0.5 rounded">{generatedVocabResult.partOfSpeech}</span>
                    <span className="text-gray-500 text-xs px-2 py-0.5 rounded-full bg-[#ebebeb]">{generatedVocabResult.level}</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">
                    <span className="font-medium">Meaning:</span> {generatedVocabResult.meaning}
                  </p>
                  <div className="border-t border-gray-200 my-2"></div>
                  <p className="text-sm text-[#374151]">
                    <span className="font-medium text-gray-700">Example:</span> {generatedVocabResult.example}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <Label className="text-gray-700 mb-2 block">Từ vựng</Label>
                  <Input
                    placeholder="Nhập tên bộ thẻ"
                    value={newVocabWord}
                    className="border-gray-300"
                    disabled
                  />
                </div>
                <div>
                  <Label className="text-gray-700 mb-2 block">Loại từ</Label>
                  <Select value={newVocabPartOfSpeech} disabled>
                    <SelectTrigger className="border-gray-300 text-gray-900">
                      <SelectValue placeholder="Chọn loại từ">
                        {newVocabPartOfSpeech ? (
                          <span className="text-gray-900">
                            {newVocabPartOfSpeech === "N" && "N (Noun)"}
                            {newVocabPartOfSpeech === "V" && "V (Verb)"}
                            {newVocabPartOfSpeech === "Adj" && "Adj (Adjective)"}
                            {newVocabPartOfSpeech === "Adv" && "Adv (Adverb)"}
                            {newVocabPartOfSpeech === "Prep" && "Prep (Preposition)"}
                            {newVocabPartOfSpeech === "Conj" && "Conj (Conjunction)"}
                            {newVocabPartOfSpeech === "Phrase" && "Phrase"}
                          </span>
                        ) : (
                          <span className="text-gray-500">Chọn loại từ</span>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="N">N (Noun)</SelectItem>
                      <SelectItem value="V">V (Verb)</SelectItem>
                      <SelectItem value="Adj">Adj (Adjective)</SelectItem>
                      <SelectItem value="Adv">Adv (Adverb)</SelectItem>
                      <SelectItem value="Prep">Prep (Preposition)</SelectItem>
                      <SelectItem value="Conj">Conj (Conjunction)</SelectItem>
                      <SelectItem value="Phrase">Phrase</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {newVocabContent.trim() && (
                <div className="mt-4">
                  <Label className="text-gray-700 mb-2 block">Nội dung</Label>
                  <textarea
                    value={newVocabContent}
                    className="w-full min-h-[40px] p-3 border border-gray-300 rounded-md resize-none bg-gray-50 text-gray-700"
                    disabled
                    readOnly
                    style={{ height: 'auto' }}
                    ref={(el) => {
                      if (el) {
                        el.style.height = 'auto';
                        el.style.height = Math.min(el.scrollHeight, 200) + 'px';
                      }
                    }}
                  />
                </div>
              )}
              
              <div className="flex justify-between mt-3">
                <Button 
                  variant="outline"
                  className="border-[#1fb2aa] text-[#1fb2aa] hover:bg-[#1fb2aa] hover:text-white"
                  onClick={async () => {
                    if (generatedVocabResult) {
                      const newEntry = {
                        word: generatedVocabResult.word,
                        pos: generatedVocabResult.partOfSpeech,
                        level: generatedVocabResult.level,
                        meaning: generatedVocabResult.meaning,
                        example: generatedVocabResult.example,
                        content: "",
                      };
                      setWordList(prevList => [...prevList, newEntry]);
                      
                      const firstCard = vocabularyCards[0];
                      if (firstCard) {
                        try {
                          await addWordMutation.mutateAsync({
                            cardId: firstCard.id,
                            word: generatedVocabResult.word,
                            pronunciation: "",
                            partOfSpeech: generatedVocabResult.partOfSpeech,
                            definition: generatedVocabResult.meaning,
                            vietnamese: generatedVocabResult.meaning,
                            example: generatedVocabResult.example,
                            exampleVietnamese: "",
                          });
                          queryClient.invalidateQueries({ queryKey: [`/api/vocabulary-cards/${firstCard.id}/words`] });
                          queryClient.invalidateQueries({ queryKey: ["/api/vocabulary-cards"] });
                        } catch (error) {
                          console.error("Error saving vocabulary:", error);
                        }
                      }
                      
                      toast({
                        title: "Thành công!",
                        description: `Đã thêm từ "${generatedVocabResult.word}" vào danh sách.`,
                      });
                    }
                    resetAddVocabForm();
                  }}
                  data-testid="button-add-more-vocab"
                >
                  Thêm từ vựng
                </Button>
                <Button 
                  className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white"
                  onClick={handleSaveNewVocab}
                  data-testid="button-save-generated-vocab"
                >
                  Lưu từ vựng
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Add to Existing Deck Dialog */}
      <Dialog open={showDeckSelectDialog} onOpenChange={setShowDeckSelectDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Thêm từ vào bộ thẻ</DialogTitle>
          </DialogHeader>
          
          <div className="relative mt-4">
            <Input
              placeholder="Tìm kiếm bộ thẻ"
              value={deckSearchQuery}
              onChange={(e) => setDeckSearchQuery(e.target.value)}
              className="border-[#1fb2aa] focus:ring-[#1fb2aa]"
              data-testid="input-search-deck"
            />
          </div>
          
          <div className="border border-gray-200 rounded-lg max-h-80 overflow-y-auto mt-4">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className={`flex items-center gap-4 p-4 border-b border-gray-100 last:border-b-0 cursor-pointer hover:bg-gray-50 transition-colors ${selectedDeckId === card.id ? 'bg-[#e6f9f7]' : ''}`}
                onClick={() => setSelectedDeckId(card.id)}
                data-testid={`deck-item-${card.id}`}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-[#1fb2aa] to-[#0d7377] rounded-lg flex items-center justify-center text-white font-bold text-xl">
                  {card.title.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{card.title}</h4>
                  <p className="text-sm text-gray-500">{card.wordCount} từ</p>
                </div>
              </div>
            ))}
            {filteredCards.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                Không tìm thấy bộ thẻ nào
              </div>
            )}
          </div>
          
          <div className="flex justify-between mt-6">
            <Button 
              variant="outline"
              className="border-[#1fb2aa] text-[#1fb2aa] hover:bg-[#1fb2aa] hover:text-white"
              onClick={() => {
                setShowDeckSelectDialog(false);
                setShowCreateDeckDialog(true);
              }}
              data-testid="button-create-new-deck"
            >
              Tạo bộ thẻ mới
            </Button>
            <Button 
              className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white"
              onClick={handleSaveToExistingDeck}
              disabled={!selectedDeckId || isSavingVocab}
              data-testid="button-save-to-deck"
            >
              {isSavingVocab ? "Đang lưu..." : "Lưu bộ thẻ"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create New Deck Dialog */}
      <Dialog open={showCreateDeckDialog} onOpenChange={setShowCreateDeckDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Tạo bộ thẻ mới</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-gray-700 mb-2 block">Tên bộ thẻ</Label>
              <Input
                placeholder="Nhập tên bộ thẻ"
                value={newDeckName}
                onChange={(e) => setNewDeckName(e.target.value)}
                className="border-gray-300"
                data-testid="input-new-deck-name"
              />
            </div>
            <div>
              <Label className="text-gray-700 mb-2 block">Tên chủ đề</Label>
              <Select value={newDeckCategory} onValueChange={setNewDeckCategory}>
                <SelectTrigger className="border-gray-300 text-gray-900" data-testid="select-deck-category">
                  <SelectValue placeholder="Chọn chủ đề">
                    {newDeckCategory || <span className="text-gray-500">Chọn chủ đề</span>}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Environment">Environment</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Company">Company</SelectItem>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Idioms">Idioms</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex justify-end mt-6">
            <Button 
              className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white"
              onClick={handleCreateNewDeck}
              disabled={!newDeckName.trim() || !newDeckCategory.trim() || isSavingVocab}
              data-testid="button-save-new-deck"
            >
              {isSavingVocab ? "Đang lưu..." : "Lưu bộ thẻ"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Word Dialog */}
      <Dialog open={editingWordIndex !== null} onOpenChange={(open) => !open && handleCancelEdit()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Chỉnh sửa từ vựng</DialogTitle>
          </DialogHeader>
          
          {editingWordIndex !== null && (
            <div className="space-y-4 mt-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-[#1fb2aa] font-bold text-lg">{wordList[editingWordIndex]?.word}</span>
                <span className="text-gray-500 text-sm">{wordList[editingWordIndex]?.level}</span>
              </div>
              
              <div>
                <Label className="text-gray-700 mb-2 block">Loại từ</Label>
                <Select value={editWordData.pos} onValueChange={(value) => setEditWordData(prev => ({ ...prev, pos: value }))}>
                  <SelectTrigger className="border-gray-300 text-gray-900" data-testid="select-edit-pos">
                    <SelectValue placeholder="Chọn loại từ">
                      {editWordData.pos ? (
                        <span className="text-gray-900">
                          {editWordData.pos === "N" && "N (Noun)"}
                          {editWordData.pos === "V" && "V (Verb)"}
                          {editWordData.pos === "Adj" && "Adj (Adjective)"}
                          {editWordData.pos === "Adv" && "Adv (Adverb)"}
                          {editWordData.pos === "Prep" && "Prep (Preposition)"}
                          {editWordData.pos === "Conj" && "Conj (Conjunction)"}
                          {editWordData.pos === "Phrase" && "Phrase"}
                          {!["N", "V", "Adj", "Adv", "Prep", "Conj", "Phrase"].includes(editWordData.pos) && editWordData.pos}
                        </span>
                      ) : (
                        <span className="text-gray-500">Chọn loại từ</span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="N">N (Noun)</SelectItem>
                    <SelectItem value="V">V (Verb)</SelectItem>
                    <SelectItem value="Adj">Adj (Adjective)</SelectItem>
                    <SelectItem value="Adv">Adv (Adverb)</SelectItem>
                    <SelectItem value="Prep">Prep (Preposition)</SelectItem>
                    <SelectItem value="Conj">Conj (Conjunction)</SelectItem>
                    <SelectItem value="Phrase">Phrase</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-gray-700 mb-2 block">Nghĩa</Label>
                <Input
                  placeholder="Nhập nghĩa của từ"
                  value={editWordData.meaning}
                  onChange={(e) => setEditWordData(prev => ({ ...prev, meaning: e.target.value }))}
                  className="border-gray-300"
                  data-testid="input-edit-meaning"
                />
              </div>
              
              <div>
                <Label className="text-gray-700 mb-2 block">Ví dụ</Label>
                <textarea
                  placeholder="Nhập câu ví dụ"
                  value={editWordData.example}
                  onChange={(e) => setEditWordData(prev => ({ ...prev, example: e.target.value }))}
                  className="w-full min-h-[80px] p-3 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-[#1fb2aa] focus:border-transparent"
                  data-testid="textarea-edit-example"
                />
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <Button 
                  variant="outline"
                  className="border-gray-300 text-gray-700 hover:bg-gray-100"
                  onClick={handleCancelEdit}
                  data-testid="button-cancel-edit"
                >
                  Hủy
                </Button>
                <Button 
                  className="bg-[#1fb2aa] hover:bg-[#1fb2aa]/90 text-white"
                  onClick={handleSaveEdit}
                  data-testid="button-save-edit"
                >
                  Lưu thay đổi
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa từ vựng</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa từ "{deleteWordIndex !== null ? wordList[deleteWordIndex]?.word : ''}" khỏi danh sách không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDeleteConfirm(false)}>Hủy</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteWord}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Redo Loading Screen */}
      {isRedoLoading && (
        <div className="fixed inset-0 bg-gradient-to-br from-white to-gray-50 z-50 animate-in fade-in duration-700">
          {/* Drawing Canvas - Behind main content */}
          <DrawingCanvas 
            isActive={isRedoLoading}
            onClear={handleRedoComplete}
          />
          
          {/* Drawing instruction hint */}
          <div className="absolute top-6 right-6 z-20 animate-in fade-in duration-1000 delay-1000 pointer-events-none">
            <div className="bg-white/80 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg border border-gray-200 animate-pulse">
              <p className="text-sm text-gray-600 font-medium">Draw while you wait ✏️</p>
            </div>
          </div>

          {/* Main loading content - Above canvas */}
          <div className="relative z-10 flex items-center justify-center h-full pointer-events-none">
            <div className="text-center animate-in slide-in-from-bottom-4 duration-700 delay-150">
              <h1 className="text-4xl font-bold text-gray-900 mb-12 tracking-tight">
                Chuẩn bị môi trường làm lại bài...
              </h1>
              <ChemicalFlaskLoader 
                isVisible={true}
                onComplete={handleRedoComplete}
                duration={15}
                messages={[
                  "Đang tải lại câu hỏi...",
                  "Thiết lập không giới hạn thời gian...",
                  "Chuẩn bị giao diện viết bài...",
                  "Khởi tạo công cụ hỗ trợ...",
                  "Sắp hoàn tất..."
                ]}
              />
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Dialog */}
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Thoát khỏi phần đánh giá?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn thoát khỏi phần đánh giá bài viết và quay lại trang thiết lập bài tập không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Tiếp tục xem đánh giá</AlertDialogCancel>
            <AlertDialogAction onClick={onTryAgain}>
              Thoát
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </TooltipProvider>
  );
}