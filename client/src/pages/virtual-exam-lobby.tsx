import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, RotateCcw, AlertTriangle, ArrowLeft } from "lucide-react";
import { ChemicalFlaskLoader } from "@/components/ui/chemical-flask-loader";

// Sample task data pools for the gacha system
const TASK_POOLS = {
  task1: [
    {
      title: "Task 1:",
      description: "The table below shows the percentage of students attending four different types of schools in 2000, 2005, and 2010.",
      instruction: "Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
      hasChart: true
    },
    {
      title: "Task 1:",
      description: "The graph below shows the consumption of fish and some different kinds of meat in a European country between 1979 and 2004.",
      instruction: "Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
      hasChart: true
    },
    {
      title: "Task 1:",
      description: "The charts below show the average percentages in typical meals of three types of nutrients, all of which may be unhealthy if eaten too much.",
      instruction: "Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
      hasChart: true
    },
    {
      title: "Task 1:",
      description: "The diagram below shows the process of producing electricity in a hydroelectric power station.",
      instruction: "Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
      hasChart: true
    }
  ],
  task2: [
    {
      title: "Task 2:",
      description: "Some people believe that governments should invest more in public transportation to reduce traffic congestion and pollution. Others argue that individuals should take responsibility for their own transportation choices (e.g., using bicycles or electric cars).",
      instruction: "Discuss both views and give your own opinion."
    },
    {
      title: "Task 2:",
      description: "Some people think that parents should teach children how to be good members of society. Others, however, believe that school is the place to learn this.",
      instruction: "Discuss both views and give your own opinion."
    },
    {
      title: "Task 2:",
      description: "In some countries, young people are encouraged to work or travel for a year between finishing high school and starting university studies.",
      instruction: "Discuss the advantages and disadvantages for young people who decide to do this."
    },
    {
      title: "Task 2:",
      description: "Some experts believe that it is better for children to begin learning a foreign language at primary school rather than secondary school.",
      instruction: "Do the advantages of this outweigh the disadvantages?"
    },
    {
      title: "Task 2:",
      description: "Many museums charge for admission while others are free. Do you think the advantages of charging people for admission to museums outweigh the disadvantages?",
      instruction: "Give reasons for your answer and include any relevant examples from your own knowledge or experience."
    }
  ]
};

export default function VirtualExamTestRoom() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<"skeletonLoading" | "initial" | "viewing">("skeletonLoading");
  const [isLoadingGacha, setIsLoadingGacha] = useState(false);
  const [showBrowserExtensionModal, setShowBrowserExtensionModal] = useState(false);
  const [currentTasks, setCurrentTasks] = useState(() => ({
    task1: TASK_POOLS.task1[0],
    task2: TASK_POOLS.task2[0]
  }));

  // Check for exam config from session storage (passed from exam library cards)
  useEffect(() => {
    const storedConfig = sessionStorage.getItem('virtualExamConfig');
    if (storedConfig) {
      try {
        const config = JSON.parse(storedConfig);
        if (config.skipToViewing) {
          setCurrentTasks({
            task1: {
              title: "Task 1:",
              description: config.task1.question,
              instruction: "Summarize the information by selecting and reporting the main features, and make comparisons where relevant.",
              hasChart: true
            },
            task2: {
              title: "Task 2:",
              description: config.task2.question,
              instruction: "Write at least 250 words."
            }
          });
          setCurrentStep("viewing");
          sessionStorage.removeItem('virtualExamConfig');
        }
      } catch (e) {
        console.error('Error parsing virtual exam config:', e);
      }
    }
  }, []);

  // Auto-complete skeleton loading after 15 seconds
  useEffect(() => {
    if (currentStep === "skeletonLoading") {
      const timer = setTimeout(() => {
        setCurrentStep("initial");
      }, 15000);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  const handleGacha = () => {
    setIsLoadingGacha(true);
    
    // After 15 seconds, update tasks and hide loading
    setTimeout(() => {
      const randomTask1 = TASK_POOLS.task1[Math.floor(Math.random() * TASK_POOLS.task1.length)];
      const randomTask2 = TASK_POOLS.task2[Math.floor(Math.random() * TASK_POOLS.task2.length)];
      
      setCurrentTasks({
        task1: randomTask1,
        task2: randomTask2
      });
      
      setIsLoadingGacha(false);
    }, 15000);
  };

  const handleStartTesting = () => {
    setShowBrowserExtensionModal(true);
  };

  const handleModalConfirm = () => {
    setShowBrowserExtensionModal(false);
    setLocation("/virtual-exam");
  };

  const handleViewTasks = () => {
    setCurrentStep("viewing");
  };

  const handleBack = () => {
    setLocation("/onboarding");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <div className="mb-4">
          <Button
            onClick={handleBack}
            variant="outline"
            className="mb-4 border-gray-300 hover:bg-gray-100"
            data-testid="button-back-onboarding"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Exam Lobby</h1>
          </div>
        </div>

        {/* Skeleton Loading - Two-box layout with loading animations */}
        {currentStep === "skeletonLoading" && (
          <>
            {/* Loading Animation - Right under the title */}
            <div className="flex justify-center mb-6">
              <ChemicalFlaskLoader 
                isVisible={true}
                onComplete={() => {}} // Empty function since we handle completion with setTimeout
                duration={15}
                showTimer={false} // Hide timer as requested
                messages={[
                  "Preparing your exam environment...",
                  "Loading writing tasks...",
                  "Setting up assessment tools...",
                  "Almost ready to begin..."
                ]}
              />
            </div>

            <div className="space-y-4 mb-3">
              {/* Task 1 Skeleton */}
              <Card className="gradient-border-cyan">
                <CardContent className="p-2">
                  <div>
                    <div className="h-6 skeleton-shimmer rounded mb-2 w-24"></div>
                    <div className="space-y-2 mb-3">
                      <div className="h-4 skeleton-shimmer rounded w-full"></div>
                      <div className="h-4 skeleton-shimmer rounded w-3/4"></div>
                    </div>
                    <div className="h-4 skeleton-shimmer rounded w-5/6 mb-3"></div>
                    
                    {/* Skeleton Table */}
                    <div className="border-2 border-gray-300 rounded-lg p-2 bg-white">
                      <div className="h-5 skeleton-shimmer rounded mb-2 w-48 mx-auto"></div>
                      <div className="space-y-1">
                        <div className="flex gap-1">
                          <div className="h-8 skeleton-shimmer rounded flex-1"></div>
                          <div className="h-8 skeleton-shimmer rounded w-16"></div>
                          <div className="h-8 skeleton-shimmer rounded w-16"></div>
                          <div className="h-8 skeleton-shimmer rounded w-16"></div>
                        </div>
                        {[1,2,3,4,5,6].map(i => (
                          <div key={i} className="flex gap-1">
                            <div className="h-6 skeleton-shimmer rounded flex-1"></div>
                            <div className="h-6 skeleton-shimmer rounded w-16"></div>
                            <div className="h-6 skeleton-shimmer rounded w-16"></div>
                            <div className="h-6 skeleton-shimmer rounded w-16"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Task 2 Skeleton */}
              <Card className="gradient-border-cyan">
                <CardContent className="p-2">
                  <div>
                    <div className="h-6 skeleton-shimmer rounded mb-2 w-24"></div>
                    <div className="space-y-2 mb-3">
                      <div className="h-4 skeleton-shimmer rounded w-full"></div>
                      <div className="h-4 skeleton-shimmer rounded w-5/6"></div>
                      <div className="h-4 skeleton-shimmer rounded w-4/5"></div>
                    </div>
                    <div className="h-4 skeleton-shimmer rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {currentStep === "initial" && (
          <Card className="gradient-border mb-8 max-w-3xl mx-auto">
            <CardContent className="p-12 text-center h-[500px] flex flex-col justify-center">
              <p className="text-xl text-gray-800 mb-8">
                Your test has been generated. Would you like to view your writing tasks now?
              </p>
              
              <div className="flex justify-center mb-6">
                <Button
                  onClick={handleViewTasks}
                  size="lg"
                  className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-3 text-lg"
                  data-testid="button-view-tasks"
                >
                  <Eye className="h-5 w-5 mr-2" />
                  View my writing tasks
                </Button>
              </div>
              
              <p className="text-gray-600 italic text-base">
                If you prefer a different set, click the Gacha button to receive new tasks.
              </p>
            </CardContent>
          </Card>
        )}

        {currentStep === "viewing" && (
          <>
            {/* Step 2: Show Full Tasks */}
            <div className="space-y-4 mb-3">
              {/* Task 1 */}
              <Card className={`gradient-border-cyan ${isLoadingGacha ? 'opacity-50 pointer-events-none' : ''}`}>
                <CardContent className="p-2">
                  <h3 className="text-xl font-bold mb-0" style={{ color: '#1FB2AA' }}>{currentTasks.task1.title}</h3>
                  <p className="text-gray-700 mb-0 leading-tight">
                    {currentTasks.task1.description}
                  </p>
                  <p className="text-gray-700 font-medium mb-1">
                    {currentTasks.task1.instruction}
                  </p>
                  
                  {currentTasks.task1.hasChart && (
                    <div className="border-2 border-gray-300 rounded-lg p-2 bg-white">
                      <h3 className="text-center font-semibold text-gray-800 mb-1">
                        School Attendance Percentages by Year
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-300" data-testid="table-school-attendance">
                          <thead>
                            <tr className="bg-gray-100">
                              <th className="border border-gray-300 px-1.5 py-0.5 text-left font-semibold">School</th>
                              <th className="border border-gray-300 px-1.5 py-0.5 text-center font-semibold">2019</th>
                              <th className="border border-gray-300 px-1.5 py-0.5 text-center font-semibold">2020</th>
                              <th className="border border-gray-300 px-1.5 py-0.5 text-center font-semibold">2021</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="border border-gray-300 px-1.5 py-0.5 font-medium">Riverside Primary</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">94.2%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">91.8%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">89.5%</td>
                            </tr>
                            <tr className="bg-gray-50">
                              <td className="border border-gray-300 px-1.5 py-0.5 font-medium">Oak Hill Secondary</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">87.6%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">85.3%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">88.1%</td>
                            </tr>
                            <tr>
                              <td className="border border-gray-300 px-1.5 py-0.5 font-medium">Greenfield Academy</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">92.1%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">90.4%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">93.7%</td>
                            </tr>
                            <tr className="bg-gray-50">
                              <td className="border border-gray-300 px-1.5 py-0.5 font-medium">Metro High School</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">89.8%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">87.2%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">85.9%</td>
                            </tr>
                            <tr>
                              <td className="border border-gray-300 px-1.5 py-0.5 font-medium">Valley Elementary</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">96.3%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">95.1%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">94.8%</td>
                            </tr>
                            <tr className="bg-gray-50">
                              <td className="border border-gray-300 px-1.5 py-0.5 font-medium">Central College</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">91.4%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">89.9%</td>
                              <td className="border border-gray-300 px-1.5 py-0.5 text-center">92.3%</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Task 2 */}
              <Card className={`gradient-border-cyan ${isLoadingGacha ? 'opacity-50 pointer-events-none' : ''}`}>
                <CardContent className="p-2">
                  <h3 className="text-xl font-bold mb-0" style={{ color: '#1FB2AA' }}>{currentTasks.task2.title}</h3>
                  <p className="text-gray-700 mb-0 leading-tight">
                    {currentTasks.task2.description}
                  </p>
                  <p className="text-gray-700 font-medium">
                    {currentTasks.task2.instruction}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Loading Animation - Appears beneath Task 2 during gacha */}
            {isLoadingGacha && (
              <div className="mb-6 flex justify-center">
                <ChemicalFlaskLoader 
                  isVisible={true}
                  onComplete={() => {}} // Empty function since we handle completion in handleGacha
                  duration={15}
                  messages={[
                    "Rolling new tasks...",
                    "Selecting fresh challenges...",
                    "Preparing your new writing prompts...",
                    "Almost ready with your new tasks..."
                  ]}
                />
              </div>
            )}
          </>
        )}

        {/* Bottom Buttons - Only visible after skeleton loading complete */}
        {currentStep !== "skeletonLoading" && (
          <div className="flex justify-center gap-4">
            <Button
              onClick={handleGacha}
              disabled={isLoadingGacha}
              size="lg"
              className="text-white px-6 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              style={{
                background: 'linear-gradient(to right, #5EEAD4, #14B8A6)',
                filter: isLoadingGacha ? 'brightness(0.8)' : 'brightness(1)'
              }}
              onMouseEnter={(e) => {
                if (!isLoadingGacha) {
                  e.currentTarget.style.filter = 'brightness(1.05)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoadingGacha) {
                  e.currentTarget.style.filter = 'brightness(1)';
                }
              }}
              data-testid="button-gacha"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              Gacha
            </Button>
            
            <Button
              onClick={handleStartTesting}
              disabled={isLoadingGacha}
              size="lg"
              className="bg-[#4F46E5] hover:bg-[#4338CA] text-white px-6 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="button-start-testing"
            >
              Start Testing →
            </Button>
          </div>
        )}
      </div>

      {/* Browser Extension Reminder Modal */}
      <Dialog open={showBrowserExtensionModal} onOpenChange={setShowBrowserExtensionModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
              <AlertTriangle className="h-6 w-6 text-orange-500" />
              Browser Extension Reminder
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-lg text-gray-700 leading-relaxed">
              For the most authentic exam experience, please disable any browser extensions that automatically correct grammar, paraphrase, or translate text.
            </p>
          </div>
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleModalConfirm}
              className="bg-[#1fb2aae6] hover:bg-[#1fb2aa] text-white px-8 py-2 text-lg font-semibold"
              data-testid="button-modal-got-it"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
