import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { TestSetup, WritingTestType, DifficultyLevel } from "@/components/writing-practice/test-setup";
import { WritingInterface } from "@/components/writing-practice/writing-interface";
import { FeedbackInterface } from "@/components/writing-practice/feedback-interface";
import { AIFeedbackButton } from "@/components/AIFeedbackButton";
import { Task2LoadingScreen } from "@/components/ui/task2-loading-screen";
import { ExamLibraryCarousel } from "@/components/ui/exam-library-carousel";
import { useToast } from "@/hooks/use-toast";

export default function WritingPractice() {
  const [currentStage, setCurrentStage] = useState<"setup" | "writing" | "feedback">("setup");
  const [essayConfig, setEssayConfig] = useState<{
    testType: WritingTestType;
    difficulty: DifficultyLevel;
    topic: string;
    timeLimit: number;
  } | null>(null);
  const [essayContent, setEssayContent] = useState("");
  const [isStartWritingLoading, setIsStartWritingLoading] = useState(false);
  const [prefilledConfig, setPrefilledConfig] = useState<{ testType: WritingTestType; topic: string } | null>(null);
  const [shouldScrollToQuestion, setShouldScrollToQuestion] = useState(false);
  const { toast } = useToast();
  const setupCardRef = useRef<HTMLDivElement>(null);

  // Load question from sessionStorage if navigated from exam library
  useEffect(() => {
    const storedConfig = sessionStorage.getItem('writingTask2Config');
    if (storedConfig) {
      try {
        const config = JSON.parse(storedConfig);
        if (config.showPreviewOnLoad) {
          setPrefilledConfig({
            testType: config.questionType as WritingTestType,
            topic: config.question,
          });
          
          if (config.scrollToQuestion) {
            setShouldScrollToQuestion(true);
          }
          
          sessionStorage.removeItem('writingTask2Config');
        }
      } catch (e) {
        console.error('Failed to parse writingTask2Config:', e);
      }
    }
  }, []);

  // Scroll to setup card after prefilledConfig is set
  useEffect(() => {
    if (shouldScrollToQuestion && prefilledConfig) {
      let attempts = 0;
      const maxAttempts = 20;
      
      const tryScroll = () => {
        attempts++;
        if (setupCardRef.current) {
          setupCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setShouldScrollToQuestion(false);
        } else if (attempts < maxAttempts) {
          requestAnimationFrame(tryScroll);
        }
      };
      
      requestAnimationFrame(tryScroll);
    }
  }, [shouldScrollToQuestion, prefilledConfig]);

  const handleExamLibrarySelect = (examId: string, questionText: string, examQuestionType: string) => {
    setPrefilledConfig({
      testType: examQuestionType as WritingTestType,
      topic: questionText,
    });
    toast({
      title: "Question selected",
      description: "Question from exam library has been loaded. You can start writing now!",
    });
    setTimeout(() => {
      setupCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleStartWriting = (config: {
    testType: WritingTestType;
    difficulty: DifficultyLevel;
    topic: string;
    timeLimit: number;
  }) => {
    setEssayConfig(config);
    setIsStartWritingLoading(true);
  };

  const handleStartWritingComplete = () => {
    setIsStartWritingLoading(false);
    setCurrentStage("writing");
  };

  const handleSubmitEssay = (content: string) => {
    setEssayContent(content);
    setCurrentStage("feedback");
  };

  const handleTryAgain = () => {
    // Reset essay content but keep the same configuration
    setEssayContent("");
    setCurrentStage("writing");
  };

  const handleNextPractice = () => {
    // Reset everything for a new practice
    setEssayContent("");
    setEssayConfig(null);
    setPrefilledConfig(null);
    setCurrentStage("setup");
  };

  return (
    <main className="container mx-auto px-4 py-8">
      {currentStage === "setup" && (
        <ExamLibraryCarousel type="task2" onStartPractice={handleExamLibrarySelect} />
      )}
      
      <Card ref={setupCardRef} className="bg-white rounded-lg shadow-md">
        {currentStage === "setup" && (
          <TestSetup onStart={handleStartWriting} prefilledConfig={prefilledConfig} />
        )}
        
        {currentStage === "writing" && essayConfig && (
          <WritingInterface
            testType={essayConfig.testType}
            difficulty={essayConfig.difficulty}
            topic={essayConfig.topic}
            timeLimit={essayConfig.timeLimit}
            onSubmit={handleSubmitEssay}
          />
        )}
        
        {currentStage === "feedback" && (
          <>
            <FeedbackInterface
              essayContent={essayContent}
              onTryAgain={handleTryAgain}
              onNextPractice={handleNextPractice}
              taskType="task2"
              currentConfig={essayConfig ? {
                question: essayConfig.topic,
                questionType: essayConfig.testType,
                bandLevel: essayConfig.difficulty,
                timeLimit: essayConfig.timeLimit.toString()
              } : undefined}
            />
            <AIFeedbackButton />
          </>
        )}
      </Card>

      {/* Task 2 Full-Screen Loading Page */}
      <Task2LoadingScreen 
        isVisible={isStartWritingLoading}
        onComplete={handleStartWritingComplete}
      />
    </main>
  );
}
