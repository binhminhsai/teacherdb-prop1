import { DrawingCanvas } from './drawing-canvas';
import { ChemicalFlaskLoader } from './chemical-flask-loader';

interface Task2LoadingScreenProps {
  isVisible: boolean;
  onComplete: () => void;
}

export function Task2LoadingScreen({ isVisible, onComplete }: Task2LoadingScreenProps) {
  const loadingMessages = [
    "Preparing Task 2 analysis tools...",
    "Analyzing essay requirements...", 
    "Setting up writing interface...",
    "Calibrating essay assessment tools...",
    "Optimizing your practice environment...",
    "Almost ready to begin writing..."
  ];

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-white to-gray-50 z-50 animate-in fade-in duration-700">
      {/* Drawing Canvas - Behind main content */}
      <DrawingCanvas 
        isActive={isVisible}
        onClear={onComplete}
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
            Preparing your writing environment...
          </h1>
          <ChemicalFlaskLoader 
            isVisible={true}
            onComplete={onComplete}
            duration={40}
            messages={loadingMessages}
          />
        </div>
      </div>
    </div>
  );
}