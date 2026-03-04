import { Pen, Target, FileText, CheckCircle, AlertCircle, ClipboardList, Puzzle, BookOpen, CheckCheck, ChartLine, TrendingUp, List, Plus, Save, Search, CheckCircle2, Pencil, Trash2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ChemicalFlaskLoader } from "@/components/ui/chemical-flask-loader";
import { DrawingCanvas } from "@/components/ui/drawing-canvas";
import type { VocabularyCard } from "@shared/schema";

// Task 1 feedback data interface
interface Task1FeedbackData {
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
}

interface Task1FeedbackInterfaceProps {
  essayContent: string;
  onTryAgain: () => void;
  onNextPractice: () => void;
  currentConfig?: {
    question: string;
    questionType: string;
    bandLevel: string;
    timeLimit: string;
    questionImage?: string;
  };
}

export function Task1FeedbackInterface({
  essayContent,
  onTryAgain,
  onNextPractice,
  currentConfig,
}: Task1FeedbackInterfaceProps) {
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [isRedoLoading, setIsRedoLoading] = useState(false);
  const [showAIUpgrade, setShowAIUpgrade] = useState(false);
  const [isLoadingUpgrade, setIsLoadingUpgrade] = useState(false);
  const [selectedBand, setSelectedBand] = useState<string>("");
  const [showBandWarning, setShowBandWarning] = useState(false);
  const [activeTab, setActiveTab] = useState<'ai' | 'sample'>('ai');
  const [isEditingBand, setIsEditingBand] = useState(false);

  const handleBandChange = (val: string) => {
    setSelectedBand(val);
    setShowAIUpgrade(false);
  };

  const handleViewUpgrade = () => {
    if (!selectedBand) {
      setShowBandWarning(true);
      return;
    }
    setIsLoadingUpgrade(true);
    setTimeout(() => {
      setIsLoadingUpgrade(false);
      setShowAIUpgrade(true);
    }, 5000);
  };
  const [showWordListDialog, setShowWordListDialog] = useState(false);
  const [showDeckSelectDialog, setShowDeckSelectDialog] = useState(false);
  const [showCreateDeckDialog, setShowCreateDeckDialog] = useState(false);
  const [deckSearchQuery, setDeckSearchQuery] = useState("");
  const [selectedDeckId, setSelectedDeckId] = useState<number | null>(null);
  const [newDeckName, setNewDeckName] = useState("");
  const [newDeckCategory, setNewDeckCategory] = useState("");
  const [isSavingVocab, setIsSavingVocab] = useState(false);
  const [, setLocation] = useLocation();
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [activeCriterion, setActiveCriterion] = useState<string>('task-achievement');
  const containerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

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
  
  const [editingWordIndex, setEditingWordIndex] = useState<number | null>(null);
  const [editWordData, setEditWordData] = useState<{ meaning: string; example: string; pos: string }>({ meaning: "", example: "", pos: "" });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteWordIndex, setDeleteWordIndex] = useState<number | null>(null);
  const [recentlyUpdatedIndex, setRecentlyUpdatedIndex] = useState<number | null>(null);

  // AI suggested words for the word list - now as state so it can be updated
  const [wordList, setWordList] = useState([
    { word: "Fluctuate", pos: "V", level: "B2", meaning: "Dao động, biến đổi", example: "Energy consumption tends to fluctuate based on seasonal demands.", content: "" },
    { word: "Projection", pos: "N", level: "B2", meaning: "Dự đoán, dự báo", example: "The projection shows a steady increase in renewable energy usage.", content: "" },
    { word: "Consumption", pos: "N", level: "B2", meaning: "Sự tiêu thụ", example: "Petroleum consumption remains the highest among all energy sources.", content: "" },
    { word: "Substantial", pos: "Adj", level: "B2", meaning: "Đáng kể, quan trọng", example: "There was a substantial growth in natural gas consumption after 2008.", content: "" },
    { word: "Dominant", pos: "Adj", level: "B2", meaning: "Chiếm ưu thế", example: "Petroleum remains the dominant energy source throughout the period.", content: "" },
    { word: "Renewable", pos: "Adj", level: "B2", meaning: "Có thể tái tạo", example: "Renewable energy sources are projected to grow significantly by 2030.", content: "" },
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
        description: `Từ vựng từ bài Writing Task 1`,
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

  // Handle "Làm lại bài" functionality for Task 1
  const handleRedoEssay = () => {
    if (!currentConfig) {
      console.error('Task 1 configuration not provided');
      return;
    }

    const redoConfig = {
      ...currentConfig,
      timeLimit: 'no-limit',
      timestamp: Date.now()
    };

    sessionStorage.setItem('task1WritingConfig', JSON.stringify(redoConfig));
    setIsRedoLoading(true);
  };

  const handleRedoComplete = () => {
    setLocation('/writing-task-1/practice');
  };

  // Render highlighted content with tooltips
  const renderHighlightedContent = (content: string) => {
    // For Task 1, we can add simple highlights or just return the content
    // since the task specifically requested porting the UI structure
    return content;
  };

  // Sample Task 1 essay about energy consumption
  const sampleEssay = `The line graph illustrates the consumption of energy by source in the USA from 1980 to 2030, with projections for the future period.
Overall, petroleum remains the dominant energy source throughout the entire period, while natural gas shows significant growth, especially after 2008.
Renewables demonstrate the most dramatic increase in the projected period, while nuclear energy remains relatively stable.
Looking at the details, petroleum consumption started at approximately 35 quadrillion BTU in 1980 and maintains its position as the largest energy source.
Although it experiences some fluctuations, particularly a decline around 2008, it is projected to return to around 37 quadrillion BTU by 2030.
Natural gas consumption shows steady growth from about 20 quadrillion BTU in 1980 to 24 quadrillion BTU in 2008.
The most significant change occur in the projected period, where natural gas consumption is expected to rise sharply to 32 quadrillion BTU by 2030.
Coal demonstrates gradual increase from 15 quadrillion BTU in 1980 to 22 quadrillion BTU in 2008, with projections showing continued growth to the same level by 2030.
Nuclear energy consumption remains relatively stable throughout the period, fluctuating around 8 quadrillion BTU with minimal variation.
The most notable trend is seen in renewables, which start at just 3 quadrillion BTU in 1980 and remain low until 2008 at 7 quadrillion BTU.
However, renewable energy sources is projected to experience substantial growth, reaching 12 quadrillion BTU by 2030, making it the third-largest energy source.`;

  const feedbackData: Task1FeedbackData = {
    scores: {
      taskAchievement: 7.0,
      coherenceCohesion: 8.0,
      lexicalResource: 7.0,
      grammar: 7.0,
      overall: 7.5,
    },
    stats: {
      totalWords: 307,
      completionTime: "35:22",
      vocabularyRange: "Good",
      grammarAccuracy: "Good",
    }
  };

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
    'task-achievement': {
      color: '#ccf2ff',
      borderColor: '#00bcd4',
      title: 'Task Achievement Highlights',
      icon: <ClipboardList className="w-5 h-5" />,
      highlights: [
        {
          sentenceId: 'ta-sent-1',
          text: 'The line graph illustrates the consumption of energy by source in the USA from 1980 to 2030, with projections for the future period.',
          feedbackId: 'ta-fb-1',
          highlightColor: 'bg-[#ccf2ff]',
          borderColor: 'border-[#00bcd4]'
        },
        {
          sentenceId: 'ta-sent-2',
          text: 'Overall, petroleum remains the dominant energy source throughout the entire period, while natural gas shows significant growth, especially after 2008.',
          feedbackId: 'ta-fb-2',
          highlightColor: 'bg-[#ccf2ff]',
          borderColor: 'border-[#00bcd4]'
        },
        {
          sentenceId: 'ta-sent-3',
          text: 'Renewables demonstrate the most dramatic increase in the projected period, while nuclear energy remains relatively stable.',
          feedbackId: 'ta-fb-3',
          highlightColor: 'bg-[#ccf2ff]',
          borderColor: 'border-[#00bcd4]'
        }
      ],
      feedbackCards: [
        {
          id: 'ta-fb-1',
          sentenceId: 'ta-sent-1',
          text: 'Good paraphrasing of the question and clear introduction of the chart, which helps establish context for the reader.'
        },
        {
          id: 'ta-fb-2',
          sentenceId: 'ta-sent-2',
          text: 'Excellent overview statement that identifies the main trends clearly. This contributes to strong Task Achievement.'
        },
        {
          id: 'ta-fb-3',
          sentenceId: 'ta-sent-3',
          text: 'Effective continuation of the overview with additional key trends, showing good understanding of Task 1 requirements.'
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
          text: 'Looking at the details, petroleum consumption started at approximately 35 quadrillion BTU in 1980 and maintains its position as the largest energy source.',
          feedbackId: 'cc-fb-1',
          highlightColor: 'bg-[#dbeafe]',
          borderColor: 'border-[#3b82f6]'
        },
        {
          sentenceId: 'cc-sent-2',
          text: 'Although it experiences some fluctuations, particularly a decline around 2008, it is projected to return to around 37 quadrillion BTU by 2030.',
          feedbackId: 'cc-fb-2',
          highlightColor: 'bg-[#dbeafe]',
          borderColor: 'border-[#3b82f6]'
        }
      ],
      feedbackCards: [
        {
          id: 'cc-fb-1',
          sentenceId: 'cc-sent-1',
          text: 'Good transition phrase "Looking at the details" helps to signal the shift from overview to specific data analysis.'
        },
        {
          id: 'cc-fb-2',
          sentenceId: 'cc-sent-2',
          text: 'Effective use of "Although" to show contrast and maintain logical flow between ideas about petroleum trends.'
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
          text: 'Natural gas consumption shows steady growth from about 20 quadrillion BTU in 1980 to 24 quadrillion BTU in 2008.',
          feedbackId: 'lr-fb-1',
          highlightColor: 'bg-[#e9d5ff]',
          borderColor: 'border-[#a855f7]'
        },
        {
          sentenceId: 'lr-sent-2',
          text: 'Coal demonstrates gradual increase from 15 quadrillion BTU in 1980 to 22 quadrillion BTU in 2008, with projections showing continued growth to the same level by 2030.',
          feedbackId: 'lr-fb-2',
          highlightColor: 'bg-[#e9d5ff]',
          borderColor: 'border-[#a855f7]'
        },
        {
          sentenceId: 'lr-sent-3',
          text: 'Nuclear energy consumption remains relatively stable throughout the period, fluctuating around 8 quadrillion BTU with minimal variation.',
          feedbackId: 'lr-fb-3',
          highlightColor: 'bg-[#e9d5ff]',
          borderColor: 'border-[#a855f7]'
        }
      ],
      feedbackCards: [
        {
          id: 'lr-fb-1',
          sentenceId: 'lr-sent-1',
          text: 'Good use of "steady growth" but consider more sophisticated alternatives like "consistent upward trend" for higher band scores.'
        },
        {
          id: 'lr-fb-2',
          sentenceId: 'lr-sent-2',
          text: 'The phrase "gradual increase" is appropriate. Vary vocabulary by using alternatives like "steady upward trajectory" in future descriptions.'
        },
        {
          id: 'lr-sent-3',
          sentenceId: 'lr-sent-3',
          text: 'Excellent use of "remains relatively stable" and "fluctuating" to describe the nuclear energy trend with precision.'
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
          text: 'The most significant change occur in the projected period, where natural gas consumption is expected to rise sharply to 32 quadrillion BTU by 2030.',
          feedbackId: 'ga-fb-1',
          highlightColor: 'bg-[#fef9c3]',
          borderColor: 'border-[#eab308]'
        },
        {
          sentenceId: 'ga-sent-2',
          text: 'However, renewable energy sources is projected to experience substantial growth, reaching 12 quadrillion BTU by 2030, making it the third-largest energy source.',
          feedbackId: 'ga-fb-2',
          highlightColor: 'bg-[#fef9c3]',
          borderColor: 'border-[#eab308]'
        }
      ],
      feedbackCards: [
        {
          id: 'ga-fb-1',
          sentenceId: 'ga-sent-1',
          text: 'Subject-verb agreement error: "change occur" should be "change occurs" (singular subject requires singular verb).'
        },
        {
          id: 'ga-fb-2',
          sentenceId: 'ga-sent-2',
          text: 'Plural subject error: "renewable energy sources is" should be "renewable energy sources are" (plural subject requires plural verb).'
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
        <h2 className="text-xl font-semibold mb-2">Your essay has been evaluated based on the IELTS Task 1 criteria!</h2>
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
                    <span className="font-bold">Task Achievement</span>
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
              <h2 className="text-xl font-bold mt-0 mb-2">Overall Assessment:</h2>
              <div className="overflow-y-auto h-64 custom-scrollbar pr-1">
                <Accordion type="single" collapsible className="w-full space-y-1">
                  <AccordionItem value="summary" className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="text-sm font-medium py-2 px-3 hover:no-underline bg-gradient-to-r from-blue-50 to-transparent hover:from-blue-100">
                      <span className="text-gray-800">Summary</span>
                    </AccordionTrigger>
                    <AccordionContent className="p-3 bg-white">
                      <p className="text-gray-700 leading-relaxed text-sm">
                        This essay effectively addresses the Task 1 requirements, presenting a clear overview and supporting details with specific data. The coherence and organization are strong, demonstrating good control over language.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="specific-suggestions" className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="text-sm font-medium py-2 px-3 hover:no-underline bg-gradient-to-r from-orange-50 to-transparent hover:from-orange-100">
                      <span className="text-gray-800">Specific Suggestions</span>
                    </AccordionTrigger>
                    <AccordionContent className="p-3 bg-white">
                      <ul className="text-gray-700 leading-relaxed space-y-1 text-sm">
                        <li>• Fix subject-verb agreement errors to improve grammatical accuracy.</li>
                        <li>• Expand vocabulary range with more sophisticated trend-describing phrases.</li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="next-steps" className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="text-sm font-medium py-2 px-3 hover:no-underline bg-gradient-to-r from-green-50 to-transparent hover:from-green-100">
                      <span className="text-gray-800">Next Steps</span>
                    </AccordionTrigger>
                    <AccordionContent className="p-3 bg-white">
                      <ul className="text-gray-700 leading-relaxed space-y-1 text-sm">
                        <li>• Practice analyzing a variety of charts and graphs.</li>
                        <li>• Review grammar rules for subject-verb agreement.</li>
                        <li>• Build vocabulary for describing trends and changes.</li>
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
                  <div className={`stat-value font-bold text-2xl mt-1 ${feedbackData.stats.totalWords < 150 ? 'text-red-500' : ''}`}>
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

      {/* Question Section */}
      <div className="container max-w-[1100px] mx-auto mb-6">
        <div className="p-4 border-2 border-[#00bcd4] rounded-lg bg-[#ccf2ff]/30">
          <div className="font-bold text-sm mb-3 text-[#0e7490]">IELTS Writing Task 1:</div>
          <div className="text-gray-800 text-sm leading-relaxed mb-4">
            {currentConfig?.question || 'The line graph illustrates the consumption of energy by source in the USA from 1980 to 2030, with projections for the future period.'}
          </div>
          
          {/* Show the diagram from the original question */}
          {currentConfig?.questionImage && (
            <div className="mt-4">
              <img 
                src={currentConfig.questionImage} 
                alt="Task 1 Question Chart" 
                className="max-w-full h-auto rounded-lg border border-gray-300"
                data-testid="question-image"
              />
            </div>
          )}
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
                    {renderText('The line graph illustrates the consumption of energy by source in the USA from 1980 to 2030, with projections for the future period.')}{' '}
                    {renderText('Overall, petroleum remains the dominant energy source throughout the entire period, while natural gas shows significant growth, especially after 2008.')}{' '}
                    {renderText('Renewables demonstrate the most dramatic increase in the projected period, while nuclear energy remains relatively stable.')}
                  </p>
                  <p>
                    {renderText('Looking at the details, petroleum consumption started at approximately 35 quadrillion BTU in 1980 and maintains its position as the largest energy source.')}{' '}
                    {renderText('Although it experiences some fluctuations, particularly a decline around 2008, it is projected to return to around 37 quadrillion BTU by 2030.')}{' '}
                    {renderText('Natural gas consumption shows steady growth from about 20 quadrillion BTU in 1980 to 24 quadrillion BTU in 2008.')}{' '}
                    {renderText('The most significant change occur in the projected period, where natural gas consumption is expected to rise sharply to 32 quadrillion BTU by 2030.')}
                  </p>
                  <p>
                    {renderText('Coal demonstrates gradual increase from 15 quadrillion BTU in 1980 to 22 quadrillion BTU in 2008, with projections showing continued growth to the same level by 2030.')}{' '}
                    {renderText('Nuclear energy consumption remains relatively stable throughout the period, fluctuating around 8 quadrillion BTU with minimal variation.')}
                  </p>
                  <p>
                    The most notable trend is seen in renewables, which start at just 3 quadrillion BTU in 1980 and remain low until 2008 at 7 quadrillion BTU.{' '}
                    {renderText('However, renewable energy sources is projected to experience substantial growth, reaching 12 quadrillion BTU by 2030, making it the third-largest energy source.')}
                  </p>
                </>
              );
            })()}
          </div>
        </div>

        {/* Right Column - Feedback Tabs */}
        <div>
        <Tabs 
          defaultValue="task-achievement" 
          className="w-full"
          onValueChange={(value) => {
            setActiveCriterion(value);
            setActiveHighlightId(null);
          }}
        >
          <TabsList className="inline-flex w-full mb-4 bg-white border border-gray-300 rounded-lg h-auto p-1 gap-0.5">
            <TabsTrigger 
              value="task-achievement" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out text-xs font-extrabold px-3 py-2.5 whitespace-nowrap flex-1"
              data-testid="tab-task-achievement"
            >
              Task Achievement
            </TabsTrigger>
            <TabsTrigger 
              value="coherence-cohesion" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out font-extrabold text-xs px-3 py-2.5 whitespace-nowrap flex-1"
              data-testid="tab-coherence-cohesion"
            >
              Coherence & Cohesion
            </TabsTrigger>
            <TabsTrigger 
              value="lexical-resource" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out font-extrabold text-xs px-3 py-2.5 whitespace-nowrap flex-1"
              data-testid="tab-lexical-resource"
            >
              Lexical Resource
            </TabsTrigger>
            <TabsTrigger 
              value="grammar-accuracy" 
              className="data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm bg-transparent text-gray-700 hover:bg-gray-100 rounded-md transition-all duration-300 ease-in-out font-extrabold text-xs px-3 py-2.5 whitespace-nowrap flex-1"
              data-testid="tab-grammar-accuracy"
            >
              Grammar & Accuracy
            </TabsTrigger>
          </TabsList>

          <TabsContent value="task-achievement" className="space-y-4">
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
                <li>• Clear overview paragraph identifying main trends.</li>
                <li>• Good use of data and specific figures from the graph.</li>
                <li>• Effective paraphrasing of the question.</li>
              </ul>
            </div>

            {/* Areas for Improvement Card */}
            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Could provide more precise comparisons between energy sources.</li>
                <li>• Consider adding more specific data points to support trends.</li>
              </ul>
            </div>

            {/* Reason for Band Card */}
            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 7.0
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                The response adequately covers task requirements with a clear overview and supporting details, though some comparisons could be more developed.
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
                <li>• Clear paragraph structure with distinct sections.</li>
                <li>• Effective use of linking words and phrases.</li>
                <li>• Logical progression from overview to specific details.</li>
              </ul>
            </div>

            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Some transitions between energy sources could be smoother.</li>
                <li>• Consider grouping related information more effectively.</li>
              </ul>
            </div>

            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 8.0
              </h3>
              <p className="text-sm text-gray-700">Strong coherence with logical organization and effective use of cohesive devices throughout the response.</p>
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
                <li>• Appropriate use of Task 1 vocabulary for describing trends.</li>
                <li>• Accurate technical terminology related to energy.</li>
                <li>• Good variety in trend-describing phrases.</li>
              </ul>
            </div>

            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Limited variety in vocabulary for describing trends.</li>
                <li>• Some repetition of basic terms could be replaced with sophisticated alternatives.</li>
              </ul>
            </div>

            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 7.0
              </h3>
              <p className="text-sm text-gray-700">Good vocabulary range with appropriate Task 1 language, though more sophisticated expressions would enhance the lexical score.</p>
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
                <li>• Good use of complex sentence structures.</li>
                <li>• Appropriate use of tenses for describing data.</li>
                <li>• Correct use of passive voice in appropriate contexts.</li>
              </ul>
            </div>

            <div className="border-2 border-amber-200 rounded-lg p-5 bg-white">
              <h3 className="text-amber-700 font-bold text-base mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Areas for Improvement
              </h3>
              <ul className="space-y-2 text-sm">
                <li>• Subject-verb agreement errors: "change occur" should be "change occurs."</li>
                <li>• Plural subject errors: "renewable energy sources is" should be "are."</li>
              </ul>
            </div>

            <div className="border-2 border-blue-200 rounded-lg p-5 bg-white">
              <h3 className="text-blue-700 font-bold text-base mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Reason for Band 7.0
              </h3>
              <p className="text-sm text-gray-700">Generally good grammatical control with varied structures, though subject-verb agreement errors affect overall accuracy.</p>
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
          const userEssayContent = `The chart shows the number of students who graduated from three universities in the UK from 2010 to 2020.
It is clear that University A had the highest number of graduates in most years. University B and C had lower numbers. The number of graduates in University A increased gradually. In 2010, it was around 15,000 and rose to about 20,000 in 2020.
University B stayed around the same level, between 10,000 to 12,000 graduates. University C started with around 10,000 graduates, dropped slightly in 2012, but then went up again in later years and reached 13,000 in 2020.
In conclusion, University A had the highest and most stable growth.`;

          const aiEssayContent = `The bar chart compares the number of graduates from three different universities in the UK—University A, B, and C—over the period from 2010 to 2020.
Overall, University A consistently produced the highest number of graduates, showing a steady upward trend throughout the decade. In contrast, the numbers for Universities B and C were lower and more fluctuating, although both experienced modest growth by the end of the period.
Specifically, University A started with around 15,000 graduates in 2010 and gradually increased to approximately 20,000 by 2020. University B remained relatively stable, fluctuating between 10,000 and 12,000 graduates. University C began at about 10,000, saw a slight dip in 2012, but then recovered steadily, reaching roughly 13,000 in 2020.
In summary, University A showed the most significant and consistent growth, while Universities B and C experienced smaller but positive changes.`;

          const userWordCount = userEssayContent.trim().split(/\s+/).filter(Boolean).length;
          const aiWordCount = aiEssayContent.trim().split(/\s+/).filter(Boolean).length;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Left Box - User's Original Essay */}
              <div className="border-2 border-gray-300 rounded-lg bg-white overflow-hidden flex flex-col mt-[36.5px]" data-testid="essay-comparison-user">
                <div className="bg-white px-4 py-3 border-b border-gray-200">
                  <h3 className="text-lg font-bold text-gray-800 flex items-center justify-between w-full">
                    <span>Your Essay</span>
                    <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#e5e7eb] text-[#000000]">
                      Band {feedbackData.scores.overall.toFixed(1)}
                    </div>
                  </h3>
                </div>
                <div className="p-4 flex-1">
                  <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap">
                    {userEssayContent}
                  </p>
                </div>
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
                  Word Count: <span className="font-semibold" data-testid="user-essay-word-count">{userWordCount}</span>
                </div>
              </div>
              {/* Right Box - AI Upgraded Essay & Sample */}
              <div className="flex flex-col min-h-[400px] w-full mt-[36.5px]" data-testid="essay-comparison-ai">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full flex flex-col flex-1">
                  <div className="border-2 border-[#1fb2aa] rounded-lg bg-white overflow-hidden flex flex-col flex-1 pt-0">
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
                      <div className="bg-white px-4 py-3 border-b border-[#1fb2aa]/30">
                        <h3 className="text-lg font-bold text-[#0d7377] flex items-center justify-between w-full">
                          <span>AI Improved Essay</span>
                          <div className="flex items-center">
                            {!showAIUpgrade && !isLoadingUpgrade && (
                              <Select value={selectedBand} onValueChange={setSelectedBand}>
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
                          <span className="text-[10px] font-semibold text-gray-600">TA</span>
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
                        <div className="flex-1 flex flex-col h-full bg-white">
                          <div className="p-4 flex-1">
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

                    <TabsContent value="sample" className="m-0 flex-1 flex flex-col">
                      <div className="bg-white px-4 py-3 border-b border-[#1fb2aa]/30">
                        <h3 className="text-lg font-bold text-[#0d7377] flex items-center justify-between w-full">
                          <span>Sample Essay</span>
                          <div className="text-xs font-bold px-3 py-1 rounded-full bg-[#1fb2aa] text-white">
                            Band 8.0
                          </div>
                        </h3>
                      </div>
                      <div className="p-4 flex-1 bg-white">
                        <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-wrap">
                          {sampleEssay}
                        </p>
                      </div>
                      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
                        Word Count: <span className="font-semibold">{sampleEssay.split(/\s+/).filter(Boolean).length}</span>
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
            <AlertDialogTitle className="text-center text-[#0d7377]">👉 Thông báo</AlertDialogTitle>
            <AlertDialogDescription className="text-center font-medium text-gray-700">
              Xin hãy chọn band điểm cho bài cải thiện
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction 
              onClick={() => setShowBandWarning(false)}
              className="bg-[#1fb2aa] hover:bg-[#0d7377] text-white w-full"
            >
              Đồng ý
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 justify-center mt-6">
        <Button 
          variant="outline"
          className="border-[#2563EB] text-[#2563EB] hover:bg-[#2563EB] hover:text-white"
          onClick={() => setLocation('/writing-task-1')}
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
          className="bg-[#6366F1] hover:bg-[#6366F1]/90 text-white"
          onClick={() => setShowWordListDialog(true)}
          data-testid="button-word-list"
        >
          <Sparkles className="mr-2 h-4 w-4" /> 
          Word List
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
          <DrawingCanvas 
            isActive={isRedoLoading}
            onClear={handleRedoComplete}
          />
          
          <div className="absolute top-6 right-6 z-20 animate-in fade-in duration-1000 delay-1000 pointer-events-none">
            <div className="bg-white/80 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg border border-gray-200 animate-pulse">
              <p className="text-sm text-gray-600 font-medium">Draw while you wait ✏️</p>
            </div>
          </div>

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
