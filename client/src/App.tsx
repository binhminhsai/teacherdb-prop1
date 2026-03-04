import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import WritingPractice from "@/pages/writing-practice";
import WritingTask1 from "@/pages/writing-task-1";
import WritingTask1Practice from "@/pages/writing-task-1-practice";
import WritingTask2 from "@/pages/writing-task-2";
import WritingTask2Practice from "@/pages/writing-task-2-practice";
import Teacher from "@/pages/teacher";
import TeacherDashboard from "@/pages/teacher-dashboard";
import Login from "@/pages/login";
import Blog from "@/pages/blog";
import WordPressDemo from "@/pages/wordpress-demo";
import VirtualExam from "@/pages/virtual-exam";
import ProgressTracking from "@/pages/progress-tracking";
import StudentPt from "@/pages/student-pt";
import EssayGrading from "@/pages/essay-grading";
import GradingCenter from "@/pages/grading-center";
import EssayDetail from "@/pages/essay-detail";
import EssayFeedback from "@/pages/essay-feedback";
import FeedbackImprove from "@/pages/feedback-improve";
import Admin from "@/pages/admin";
import ExamLibrary from "@/pages/exam-library";
import Onboarding from "@/pages/onboarding";
import VirtualExamLobby from "@/pages/virtual-exam-lobby";

import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

function Router() {
  const [location] = useLocation();
  const isAdminRoute = location.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <Switch>
        <Route path="/admin" component={Admin} />
      </Switch>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow pt-0">
        <Switch>
          <Route path="/" component={Teacher} />
          <Route path="/writing-practice" component={WritingPractice} />
          <Route path="/writing-task-1" component={WritingTask1} />
          <Route
            path="/writing-task-1/practice"
            component={WritingTask1Practice}
          />
          <Route path="/writing-task-2" component={WritingTask2} />
          <Route
            path="/writing-task-2/practice"
            component={WritingTask2Practice}
          />
          <Route path="/blog" component={Blog} />
          <Route path="/wordpress-demo" component={WordPressDemo} />
          <Route path="/login" component={Login} />
          <Route path="/virtual-exam" component={VirtualExam} />
          <Route path="/progress-tracking" component={ProgressTracking} />
          <Route path="/student-pt" component={StudentPt} />
          <Route path="/essay-grading" component={EssayGrading} />
          <Route path="/teacher-dashboard" component={TeacherDashboard} />
          <Route path="/teacher" component={Teacher} />
          <Route path="/grading-center" component={GradingCenter} />
          <Route path="/essay/:id" component={EssayDetail} />
          <Route path="/essay/:id/feedback" component={EssayFeedback} />
          <Route path="/feedback-improve" component={FeedbackImprove} />
          <Route path="/exam-library" component={ExamLibrary} />
          <Route path="/onboarding" component={Onboarding} />
          <Route path="/virtual-exam-lobby" component={VirtualExamLobby} />
          <Route path="/about" component={NotFound} />
          <Route path="/vocabulary" component={NotFound} />
          <Route path="/progress" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </div>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
