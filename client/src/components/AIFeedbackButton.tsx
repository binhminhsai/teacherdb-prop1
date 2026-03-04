
import { useState, useEffect, useRef } from "react";
import { MessageSquare, Check, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function AIFeedbackButton() {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timerProgress, setTimerProgress] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const { toast } = useToast();
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const autoPopupDone = useRef(false);

  useEffect(() => {
    if (isSubmitted) {
      setTimerProgress(100);
      return;
    }

    const startTime = Date.now();
    const duration = 60000; // 60 seconds

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / duration) * 100, 100);
      setTimerProgress(progress);

      if (progress >= 100 && !autoPopupDone.current && !isSubmitted) {
        autoPopupDone.current = true;
        setOpen(true);
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSubmitted]);

  const handleOpen = () => {
    if (isSubmitted) {
      setConfirmOpen(true);
    } else {
      setOpen(true);
      setShowTooltip(false);
    }
  };

  const handleSubmit = () => {
    if (score === 0) {
      setShowWarning(true);
      return;
    }
    
    // Simulate API call
    setIsSubmitted(true);
    setTimerProgress(100);
    setOpen(false);
    setShowWarning(false);
    toast({
      title: "✅ Đã gửi đánh giá thành công!",
      variant: "default",
      className: "fixed bottom-4 right-4 w-auto",
    });
  };

  const handleSkip = () => {
    setOpen(false);
    setShowTooltip(true);
  };

  const handleReEvaluate = () => {
    setConfirmOpen(false);
    setOpen(true);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <TooltipProvider>
        <Tooltip open={showTooltip || (!isSubmitted && timerProgress >= 100 && !open)}>
          <TooltipTrigger asChild>
            <button
              onClick={handleOpen}
              className="relative w-[60px] h-[60px] rounded-full bg-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 group overflow-hidden p-1.5"
              style={{
                backgroundImage: `conic-gradient(#00B6AD ${timerProgress}%, #00897B ${timerProgress}%, #e5e7eb ${timerProgress}%)`,
              }}
            >
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                {isSubmitted ? (
                  <Check className="h-6 w-6 text-[#00B6AD]" />
                ) : (
                  <MessageSquare className="h-6 w-6 text-gray-500 group-hover:text-[#00B6AD] transition-colors" />
                )}
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent 
            side="top" 
            align="center"
            className="bg-gradient-to-r from-[#00B6AD] to-[#00897B] text-white border-none p-3 mb-2"
          >
            <div className="text-center font-bold leading-tight">
              Bạn có muốn<br />đánh giá AI?
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Main Feedback Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-center text-3xl font-extrabold text-[#0d7377]">Đánh giá AI</DialogTitle>
          </DialogHeader>
          <div className="px-6 pb-6 space-y-5">
            <p className="text-center text-sm text-gray-600 leading-relaxed">
              Hãy cho biết đánh giá của bạn về nội dung AI chấm điểm và nhận xét để chúng tôi cải thiện nhé!
            </p>
            
            <div className="h-[1px] bg-[#00B6AD]/20 w-full" />

            <div className="space-y-4">
              <label className="text-sm font-bold block text-left">
                Bạn cho AI bao nhiêu điểm trên thang điểm 100? <span className="text-red-500">*</span>
              </label>
              
              <div className="flex flex-col items-center gap-6">
                <div 
                  className="w-[120px] h-[120px] rounded-full flex items-center justify-center text-5xl font-black text-[#00B6AD] p-2 shadow-inner"
                  style={{
                    backgroundImage: `conic-gradient(#00B6AD ${score}%, #00897B ${score}%, #e5e7eb ${score}%)`,
                  }}
                >
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center shadow-sm">
                    {score}
                  </div>
                </div>
                <Slider
                  value={[score]}
                  onValueChange={(val) => {
                    setScore(val[0]);
                    if (val[0] > 0) setShowWarning(false);
                  }}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between w-full text-xs text-[#00B6AD] font-bold">
                  <span>0</span>
                  <span>100</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold block text-left">
                Bạn có nhận xét gì về AI của chúng tôi không?
              </label>
              <Textarea 
                placeholder="Nhận xét của bạn"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="min-h-[100px] border-gray-200 focus:border-[#00B6AD] focus:ring-[#00B6AD]"
              />
            </div>

            {showWarning && (
              <p className="text-red-500 text-xs text-center font-medium animate-bounce">
                Xin hãy cho điểm AI trước khi gửi.
              </p>
            )}

            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={handleSkip} className="px-8 border-gray-300 hover:bg-gray-50">
                Bỏ qua
              </Button>
              <Button onClick={handleSubmit} className="px-8 bg-[#00B6AD] hover:bg-[#00897B] text-white font-bold">
                Gửi
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Modal */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Thông báo</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn đã đánh giá AI, bạn có muốn đánh giá lại không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmOpen(false)}>Không</AlertDialogCancel>
            <AlertDialogAction onClick={handleReEvaluate} className="bg-[#00B6AD] hover:bg-[#00897B]">
              Có
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
