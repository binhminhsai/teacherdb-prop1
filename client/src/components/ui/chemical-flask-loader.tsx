import { useState, useEffect } from 'react';
import { Clock, Sparkles } from 'lucide-react';

interface ChemicalFlaskLoaderProps {
  isVisible: boolean;
  onComplete: () => void;
  duration?: number; // Duration in seconds, defaults to 15
  messages?: string[]; // Custom messages, defaults to feedback analysis messages
  showTimer?: boolean; // Whether to show the timer, defaults to true
}

export function ChemicalFlaskLoader({ isVisible, onComplete, duration = 15, messages, showTimer = true }: ChemicalFlaskLoaderProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);

  const defaultMessages = [
    "Preparing detailed insights for you...",
    "Analyzing your writing level...",
    "Generating a personalized Task 1 prompt...",
    "Calibrating chart details and band level..."
  ];

  const loadingMessages = messages || defaultMessages;

  useEffect(() => {
    if (!isVisible) {
      setMessageIndex(0);
      setProgress(0);
      setTimeElapsed(0);
      return;
    }

    const startTime = performance.now();
    const totalDuration = duration * 1000; // Convert to milliseconds

    // Master animation loop using requestAnimationFrame for precise timing
    const updateAnimation = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progressPercent = Math.min((elapsed / totalDuration) * 100, 100);
      const elapsedSeconds = elapsed / 1000;
      
      // Update progress bar
      setProgress(progressPercent);
      
      // Update time elapsed
      setTimeElapsed(elapsedSeconds);

      // Update message index based on progress
      const messageProgress = Math.floor((progressPercent / 100) * loadingMessages.length);
      setMessageIndex(Math.min(messageProgress, loadingMessages.length - 1));

      if (elapsed >= totalDuration) {
        setTimeout(() => onComplete(), 0);
      } else {
        requestAnimationFrame(updateAnimation);
      }
    };

    const animationFrame = requestAnimationFrame(updateAnimation);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [isVisible, onComplete, duration, loadingMessages.length]);

  if (!isVisible) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center py-8 my-8" data-testid="modern-loader">
      {/* Main Loading Icon */}
      <div className="relative mb-8">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#1fb2aa] to-[#0d9488] flex items-center justify-center shadow-lg animate-pulse">
          <Sparkles className="w-8 h-8 text-white animate-spin" style={{
            animationDuration: '3s'
          }} />
        </div>
        
        {/* Floating animation rings */}
        <div className="absolute inset-0 rounded-full border-2 border-[#1fb2aa] opacity-20 animate-ping"></div>
        <div className="absolute inset-0 rounded-full border border-[#1fb2aa] opacity-30 animate-ping" style={{
          animationDelay: '1s'
        }}></div>
      </div>

      {/* Progress Section */}
      <div className="w-80 max-w-full mb-6">
        {/* Progress Bar */}
        <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden mb-4 shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-[#1fb2aa] to-[#0d9488] rounded-full transition-all duration-300 ease-out relative overflow-hidden"
            style={{ width: `${progress}%` }}
            data-testid="progress-bar-modern"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 animate-pulse"></div>
          </div>
        </div>
        
        {/* Stats Row */}
        <div className="flex justify-between items-center text-sm">
          {/* Progress Percentage */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#1fb2aa] animate-pulse"></div>
            <span className="font-bold text-[#1fb2aa] text-lg">
              {Math.round(progress)}%
            </span>
          </div>
          
          {/* Time Elapsed */}
          {showTimer && (
            <div className="flex items-center gap-2 text-gray-600">
              <Clock className="w-4 h-4" />
              <span className="font-medium">
                {formatTime(timeElapsed)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Loading Message */}
      <div className="text-center max-w-md">
        <p className="text-gray-800 text-lg font-medium leading-relaxed transition-all duration-500 mb-2">
          {loadingMessages[messageIndex]}
        </p>
        
        {/* Animated dots */}
        <div className="flex justify-center gap-1">
          <div className="w-2 h-2 rounded-full bg-[#1fb2aa] animate-bounce"></div>
          <div className="w-2 h-2 rounded-full bg-[#1fb2aa] animate-bounce" style={{
            animationDelay: '0.2s'
          }}></div>
          <div className="w-2 h-2 rounded-full bg-[#1fb2aa] animate-bounce" style={{
            animationDelay: '0.4s'
          }}></div>
        </div>
      </div>
    </div>
  );
}