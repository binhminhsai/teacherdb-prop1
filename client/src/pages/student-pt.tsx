import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown, ChevronUp, Star, Target, Trophy, Calendar as CalendarIcon, Clock, Search, Filter, Settings, FileText, BarChart3, Award } from "lucide-react";
import React, { useState, useMemo } from "react";
import { useLocation } from "wouter";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Chart } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  ChartTooltip,
  Legend
);

interface EssayData {
  id: string;
  time: string;
  date: string;
  topic: string;
  score: number;
  isMarked: boolean;
  isNewGrading?: boolean;
  essayType: string;
  taskType: "Task 1" | "Task 2" | "Virtual Exam";
  timeInMinutes: number;
}

interface VirtualExamData {
  id: string;
  examNumber: number;
  task1Score: number;
  task2Score: number;
  overallScore: number;
  date: string;
}

const sampleEssays: EssayData[] = [
  // Task 1 Essays - Line Graph
  {
    id: "essay-1",
    time: "22 min",
    timeInMinutes: 22,
    date: "17/06/25",
    topic: "The line graph shows population growth in three cities over a 20-year period",
    score: 6.5,
    isMarked: false,
    essayType: "Line Graph",
    taskType: "Task 1"
  },
  {
    id: "essay-2",
    time: "18 min",
    timeInMinutes: 18,
    date: "23/06/25",
    topic: "The line graph illustrates changes in air quality in major cities from 2000 to 2020",
    score: 7.0,
    isMarked: true,
    essayType: "Line Graph",
    taskType: "Task 1"
  },

  // Task 1 Essays - Bar Chart
  {
    id: "essay-3",
    time: "20 min",
    timeInMinutes: 20,
    date: "04/06/25",
    topic: "The bar chart shows the percentage of households with different types of technology",
    score: 5.5,
    isMarked: false,
    essayType: "Bar Chart",
    taskType: "Task 1"
  },
  {
    id: "essay-4",
    time: "21 min",
    timeInMinutes: 21,
    date: "15/06/25",
    topic: "The bar chart compares energy consumption by different sectors in 2023",
    score: 6.0,
    isMarked: true,
    essayType: "Bar Chart",
    taskType: "Task 1"
  },

  // Task 1 Essays - Table
  {
    id: "essay-5",
    time: "19 min",
    timeInMinutes: 19,
    date: "19/06/25",
    topic: "The table compares energy consumption in different countries",
    score: 6.0,
    isMarked: false,
    essayType: "Table",
    taskType: "Task 1"
  },
  {
    id: "essay-6",
    time: "20 min",
    timeInMinutes: 20,
    date: "26/06/25",
    topic: "The table shows information about the underground railway systems in six cities",
    score: 6.5,
    isMarked: true,
    essayType: "Table",
    taskType: "Task 1"
  },

  // Task 1 Essays - Process Diagram
  {
    id: "essay-7",
    time: "18 min",
    timeInMinutes: 18,
    date: "12/06/25",
    topic: "The process of making chocolate from cocoa beans",
    score: 6.0,
    isMarked: false,
    essayType: "Process Diagram",
    taskType: "Task 1"
  },
  {
    id: "essay-8",
    time: "19 min",
    timeInMinutes: 19,
    date: "28/06/25",
    topic: "The diagram shows the process of recycling plastic bottles",
    score: 7.0,
    isMarked: false,
    essayType: "Process Diagram",
    taskType: "Task 1"
  },

  // Task 1 Essays - Pie Chart
  {
    id: "essay-9",
    time: "17 min",
    timeInMinutes: 17,
    date: "08/06/25",
    topic: "The pie charts show the proportion of carbohydrates, protein and fat in three different diets",
    score: 6.0,
    isMarked: true,
    essayType: "Pie Chart",
    taskType: "Task 1"
  },
  {
    id: "essay-10",
    time: "20 min",
    timeInMinutes: 20,
    date: "30/06/25",
    topic: "The pie charts compare the reasons why people travel to work by bicycle in two cities",
    score: 7.5,
    isMarked: false,
    essayType: "Pie Chart",
    taskType: "Task 1"
  },

  // Task 1 Essays - Map
  {
    id: "essay-11",
    time: "21 min",
    timeInMinutes: 21,
    date: "11/06/25",
    topic: "The maps show changes to a town center between 1990 and 2010",
    score: 6.5,
    isMarked: false,
    essayType: "Map",
    taskType: "Task 1"
  },
  {
    id: "essay-12",
    time: "19 min",
    timeInMinutes: 19,
    date: "29/06/25",
    topic: "The maps show the development of a college campus from 1975 to present day",
    score: 7.0,
    isMarked: true,
    essayType: "Map",
    taskType: "Task 1"
  },

  // Task 2 Essays - Opinion
  {
    id: "essay-13",
    time: "45 min",
    timeInMinutes: 45,
    date: "02/06/25",
    topic: "The impact of technology on employment",
    score: 5.0,
    isMarked: true,
    essayType: "Opinion",
    taskType: "Task 2"
  },
  {
    id: "essay-14",
    time: "44 min",
    timeInMinutes: 44,
    date: "18/06/25",
    topic: "Job satisfaction or salary – which matters more?",
    score: 7.0,
    isMarked: true,
    essayType: "Opinion",
    taskType: "Task 2"
  },
  {
    id: "money-management-essay",
    time: "43 min",
    timeInMinutes: 43,
    date: "25/06/25",
    topic: "Some people believe that students should be taught how to manage money at school",
    score: 8.0,
    isMarked: false,
    essayType: "Opinion",
    taskType: "Task 2"
  },

  // Task 2 Essays - Discussion
  {
    id: "essay-15",
    time: "40 min",
    timeInMinutes: 40,
    date: "04/06/25",
    topic: "The role of government in environmental protection",
    score: 5.0,
    isMarked: true,
    essayType: "Discussion",
    taskType: "Task 2"
  },
  {
    id: "essay-16",
    time: "42 min",
    timeInMinutes: 42,
    date: "20/06/25",
    topic: "Some people think that university education should be free for all students",
    score: 6.5,
    isMarked: false,
    essayType: "Discussion",
    taskType: "Task 2"
  },
  {
    id: "essay-17",
    time: "41 min",
    timeInMinutes: 41,
    date: "27/06/25",
    topic: "The debate about whether celebrities have a responsibility to be role models",
    score: 7.5,
    isMarked: true,
    essayType: "Discussion",
    taskType: "Task 2"
  },

  // Task 2 Essays - Advantage/Disadvantage
  {
    id: "essay-18",
    time: "38 min",
    timeInMinutes: 38,
    date: "14/06/25",
    topic: "Advantages and disadvantages of online education",
    score: 5.5,
    isMarked: true,
    essayType: "Advantage/Disadvantage",
    taskType: "Task 2"
  },
  {
    id: "essay-19",
    time: "46 min",
    timeInMinutes: 46,
    date: "21/06/25",
    topic: "Is it better to study abroad or locally?",
    score: 7.5,
    isMarked: true,
    essayType: "Advantage/Disadvantage",
    taskType: "Task 2"
  },
  {
    id: "essay-20",
    time: "39 min",
    timeInMinutes: 39,
    date: "24/06/25",
    topic: "The advantages and disadvantages of living in a large city",
    score: 6.0,
    isMarked: false,
    essayType: "Advantage/Disadvantage",
    taskType: "Task 2"
  },

  // Task 2 Essays - Problem/Solution
  {
    id: "essay-21",
    time: "44 min",
    timeInMinutes: 44,
    date: "09/06/25",
    topic: "Traffic congestion in cities and potential solutions",
    score: 6.5,
    isMarked: false,
    essayType: "Problem/Solution",
    taskType: "Task 2"
  },
  {
    id: "essay-22",
    time: "45 min",
    timeInMinutes: 45,
    date: "22/06/25",
    topic: "The problem of plastic pollution and how to address it",
    score: 7.0,
    isMarked: true,
    essayType: "Problem/Solution",
    taskType: "Task 2"
  },

  // Task 2 Essays - Cause & Solution
  {
    id: "essay-23",
    time: "42 min",
    timeInMinutes: 42,
    date: "10/06/25",
    topic: "The importance of university education for career success",
    score: 5.5,
    isMarked: true,
    essayType: "Cause & Solution",
    taskType: "Task 2"
  },
  {
    id: "essay-24",
    time: "41 min",
    timeInMinutes: 41,
    date: "16/06/25",
    topic: "Causes of youth unemployment and possible solutions",
    score: 6.5,
    isMarked: false,
    essayType: "Cause & Solution",
    taskType: "Task 2"
  },

  // Task 2 Essays - Two-part Question
  {
    id: "essay-25",
    time: "43 min",
    timeInMinutes: 43,
    date: "07/06/25",
    topic: "Why do people choose to live in cities? What problems might this cause?",
    score: 6.0,
    isMarked: false,
    essayType: "Two-part Question",
    taskType: "Task 2"
  },
  {
    id: "essay-26",
    time: "44 min",
    timeInMinutes: 44,
    date: "13/06/25",
    topic: "What are the benefits of reading books? How can we encourage more people to read?",
    score: 7.5,
    isMarked: true,
    essayType: "Two-part Question",
    taskType: "Task 2"
  },

  // Virtual Exam Essays
  {
    id: "virtual-exam-1",
    time: "120 min",
    timeInMinutes: 120,
    date: "05/06/25",
    topic: "Virtual Exam #1 - Complete IELTS Writing Test",
    score: 5.5,
    isMarked: true,
    essayType: "Full Exam",
    taskType: "Virtual Exam"
  },
  {
    id: "virtual-exam-2",
    time: "120 min",
    timeInMinutes: 120,
    date: "12/06/25",
    topic: "Virtual Exam #2 - Complete IELTS Writing Test",
    score: 6.0,
    isMarked: true,
    essayType: "Full Exam",
    taskType: "Virtual Exam"
  },
  {
    id: "virtual-exam-3",
    time: "120 min",
    timeInMinutes: 120,
    date: "19/06/25",
    topic: "Virtual Exam #3 - Complete IELTS Writing Test",
    score: 6.5,
    isMarked: false,
    essayType: "Full Exam",
    taskType: "Virtual Exam"
  },
  {
    id: "virtual-exam-4",
    time: "120 min",
    timeInMinutes: 120,
    date: "26/06/25",
    topic: "Virtual Exam #4 - Complete IELTS Writing Test",
    score: 7.0,
    isMarked: true,
    essayType: "Full Exam",
    taskType: "Virtual Exam"
  }
];

// Virtual Exam Data
const virtualExams: VirtualExamData[] = [
  {
    id: "exam-1",
    examNumber: 1,
    task1Score: 6.0,
    task2Score: 5.5,
    overallScore: 5.5,
    date: "05/06/25"
  },
  {
    id: "exam-2", 
    examNumber: 2,
    task1Score: 6.5,
    task2Score: 6.0,
    overallScore: 6.0,
    date: "12/06/25"
  },
  {
    id: "exam-3",
    examNumber: 3,
    task1Score: 7.0,
    task2Score: 6.5,
    overallScore: 6.5,
    date: "19/06/25"
  },
  {
    id: "exam-4",
    examNumber: 4,
    task1Score: 7.0,
    task2Score: 7.0,
    overallScore: 7.0,
    date: "26/06/25"
  },
  {
    id: "exam-5",
    examNumber: 5,
    task1Score: 7.5,
    task2Score: 7.0,
    overallScore: 7.0,
    date: "03/07/25"
  },
  {
    id: "exam-6",
    examNumber: 6,
    task1Score: 7.5,
    task2Score: 7.5,
    overallScore: 7.5,
    date: "10/07/25"
  }
];

const basicMistakes = [
  {
    id: 1,
    title: "Underdeveloped Ideas",
    description: "You state a point but don't explain it or give a concrete example.",
    tip: "Use the PEEL structure — Point → Explain → Example → Link — to develop each argument clearly."
  },
  {
    id: 2,
    title: "Overused Linking Devices",
    description: "Repeating the same connectors like \"moreover\" or \"on the other hand\" makes writing sound mechanical.",
    tip: "Vary your transitions with synonyms or embed them naturally into your sentences."
  },
  {
    id: 3,
    title: "Basic Vocabulary",
    description: "Using simple words like \"good\" or \"bad\" limits your lexical score.",
    tip: "Replace them with more precise, academic alternatives to show range and control."
  }
];

// Format IELTS score to proper display format
const formatIELTSScore = (score: number): string => {
  // Round to nearest 0.5
  const rounded = Math.round(score * 2) / 2;
  
  // For whole numbers, show one decimal place (6.0)
  // For half numbers, show one decimal place (6.5)
  return rounded.toFixed(1);
};

// Task 1 Combined Chart Component
const Task1CombinedChart = ({ essays }: { essays: EssayData[] }) => {
  const task1Essays = essays.filter(essay => essay.taskType === 'Task 1')
    .sort((a, b) => {
      const dateA = new Date('20' + a.date.split('/').reverse().join('-'));
      const dateB = new Date('20' + b.date.split('/').reverse().join('-'));
      return dateA.getTime() - dateB.getTime();
    });

  const labels = task1Essays.map((_, index) => `Bài ${index + 1}`);
  const scores = task1Essays.map(essay => essay.score);
  const times = task1Essays.map(essay => essay.timeInMinutes);

  const data = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Điểm số',
        data: scores,
        borderColor: '#1fb2aa',
        backgroundColor: 'rgba(31, 178, 170, 0.1)',
        yAxisID: 'y',
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 8,
        pointBackgroundColor: '#1fb2aa',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#0d9488',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 3,
      },
      {
        type: 'bar' as const,
        label: 'Thời gian (phút)',
        data: times,
        backgroundColor: 'rgba(31, 178, 170, 0.3)',
        borderColor: '#1fb2aa',
        borderWidth: 1,
        yAxisID: 'y1',
        hoverBackgroundColor: 'rgba(31, 178, 170, 0.8)',
        hoverBorderColor: '#0d9488',
        hoverBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          font: { size: 12 }
        }
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Số bài làm',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
        grid: {
          display: true,
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        beginAtZero: false,
        min: 4.0,
        max: 9.0,
        ticks: {
          stepSize: 0.5,
          min: 4.0,
          max: 9.0,
          callback: function(value: any) {
            const numValue = Number(value);
            if (numValue >= 4.0 && numValue <= 9.0 && numValue % 0.5 === 0) {
              return numValue.toFixed(1);
            }
            return null;
          },
        },
        title: {
          display: true,
          text: 'Band Score IELTS',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
        grid: {
          display: true,
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        beginAtZero: false,
        min: 10,
        max: 60,
        ticks: {
          stepSize: 10,
          min: 10,
          max: 60,
          precision: 0,
          autoSkip: false,
          callback: function(value: any) {
            const numValue = Number(value);
            if (numValue >= 10 && numValue <= 60 && numValue % 10 === 0) {
              return Math.round(numValue);
            }
            return null;
          },
        },
        title: {
          display: true,
          text: 'Thời gian (phút)',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  if (task1Essays.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <div className="text-4xl mb-2">📝</div>
          <div>Chưa có bài Task 1 nào</div>
        </div>
      </div>
    );
  }

  return <Chart type='line' data={data} options={options} />;
};

// Task 2 Combined Chart Component
const Task2CombinedChart = ({ essays }: { essays: EssayData[] }) => {
  const task2Essays = essays.filter(essay => essay.taskType === 'Task 2')
    .sort((a, b) => {
      const dateA = new Date('20' + a.date.split('/').reverse().join('-'));
      const dateB = new Date('20' + b.date.split('/').reverse().join('-'));
      return dateA.getTime() - dateB.getTime();
    });

  const labels = task2Essays.map((_, index) => `Bài ${index + 1}`);
  const scores = task2Essays.map(essay => essay.score);
  const times = task2Essays.map(essay => essay.timeInMinutes);

  const data = {
    labels,
    datasets: [
      {
        type: 'line' as const,
        label: 'Điểm số',
        data: scores,
        borderColor: '#1fb2aa',
        backgroundColor: 'rgba(31, 178, 170, 0.1)',
        yAxisID: 'y',
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 8,
        pointBackgroundColor: '#1fb2aa',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#0d9488',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 3,
      },
      {
        type: 'bar' as const,
        label: 'Thời gian (phút)',
        data: times,
        backgroundColor: 'rgba(31, 178, 170, 0.3)',
        borderColor: '#1fb2aa',
        borderWidth: 1,
        yAxisID: 'y1',
        hoverBackgroundColor: 'rgba(31, 178, 170, 0.8)',
        hoverBorderColor: '#0d9488',
        hoverBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          font: { size: 12 }
        }
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Số bài làm',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
        grid: {
          display: true,
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        beginAtZero: false,
        min: 4.0,
        max: 9.0,
        ticks: {
          stepSize: 0.5,
          min: 4.0,
          max: 9.0,
          callback: function(value: any) {
            const numValue = Number(value);
            if (numValue >= 4.0 && numValue <= 9.0 && numValue % 0.5 === 0) {
              return numValue.toFixed(1);
            }
            return null;
          },
        },
        title: {
          display: true,
          text: 'Band Score IELTS',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
        grid: {
          display: true,
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        beginAtZero: false,
        min: 10,
        max: 60,
        ticks: {
          stepSize: 10,
          min: 10,
          max: 60,
          precision: 0,
          autoSkip: false,
          callback: function(value: any) {
            const numValue = Number(value);
            if (numValue >= 10 && numValue <= 60 && numValue % 10 === 0) {
              return Math.round(numValue);
            }
            return null;
          },
        },
        title: {
          display: true,
          text: 'Thời gian (phút)',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  if (task2Essays.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <div className="text-4xl mb-2">📝</div>
          <div>Chưa có bài Task 2 nào</div>
        </div>
      </div>
    );
  }

  return <Chart type='line' data={data} options={options} />;
};

// Virtual Exam Chart Component
const VirtualExamChart = ({ virtualExams }: { virtualExams: VirtualExamData[] }) => {
  const examData = virtualExams.sort((a, b) => a.examNumber - b.examNumber);
  const labels = examData.map(exam => `Đề ${exam.examNumber}`);

  const data = {
    labels,
    datasets: [
      {
        label: 'Task 1',
        data: examData.map(exam => exam.task1Score),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 8,
        pointBackgroundColor: '#ef4444',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#dc2626',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 3,
      },
      {
        label: 'Task 2',
        data: examData.map(exam => exam.task2Score),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 8,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#2563eb',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 3,
      },
      {
        label: 'IELTS Writing',
        data: examData.map(exam => exam.overallScore),
        borderColor: '#1fb2aa',
        backgroundColor: 'rgba(31, 178, 170, 0.1)',
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 9,
        borderWidth: 3,
        pointBackgroundColor: '#1fb2aa',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#0d9488',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          font: { size: 12 }
        }
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Số bài thi thử',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
      },
      y: {
        display: true,
        min: 5.0,
        max: 9.0,
        ticks: {
          stepSize: 0.5,
          callback: function(value: any) {
            return value.toFixed(1);
          }
        },
        title: {
          display: true,
          text: 'Điểm IELTS',
          color: '#1fb2aa',
          font: { size: 12, weight: 'bold' as const }
        },
      },
    },
  };

  if (examData.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <div className="text-4xl mb-2">🎯</div>
          <div>Chưa có bài thi thử nào</div>
        </div>
      </div>
    );
  }

  return <Line data={data} options={options} />;
};

export default function ProgressTracking() {
  const [location, navigate] = useLocation();
  const [sortBy, setSortBy] = useState("date");
  const [filterBy, setFilterBy] = useState("all");
  const [sortByScore, setSortByScore] = useState("score");
  const [sortByMark, setSortByMark] = useState("mark");
  const [essayType, setEssayType] = useState("all");
  const [showChart, setShowChart] = useState("Essay");
  const [activeTab, setActiveTab] = useState("task1");
  const [showBasicMistakes, setShowBasicMistakes] = useState(false);
  const [essays, setEssays] = useState<EssayData[]>(() => {
    const newlyGraded = JSON.parse(localStorage.getItem("newlyGradedEssays") || "[]");
    return sampleEssays.map(essay => ({
      ...essay,
      isMarked: newlyGraded.includes(essay.id) ? true : essay.isMarked,
      isNewGrading: newlyGraded.includes(essay.id)
    }));
  });
  
  // Filter states
  const [searchInput, setSearchInput] = useState(""); // What user types in search box
  const [searchTerm, setSearchTerm] = useState(""); // Actual search term used for filtering

  // Calculate chart data from essays
  const chartData = useMemo(() => {
    if (essays.length === 0) return { task1Scores: [], task2Scores: [], labels: [] };

    // Sort essays by date (ascending)
    const sortedEssays = [...essays].sort((a, b) => {
      const dateA = new Date('20' + a.date.split('/').reverse().join('-'));
      const dateB = new Date('20' + b.date.split('/').reverse().join('-'));
      return dateA.getTime() - dateB.getTime();
    });

    // Separate Task 1 and Task 2 essays
    const task1Essays = sortedEssays.filter(essay => essay.taskType === 'Task 1');
    const task2Essays = sortedEssays.filter(essay => essay.taskType === 'Task 2');

    // Get scores for each task
    const task1Scores = task1Essays.map(essay => essay.score);
    const task2Scores = task2Essays.map(essay => essay.score);

    // Create labels based on showChart mode
    const maxLength = Math.max(task1Essays.length, task2Essays.length, 1);
    const labels = Array.from({ length: maxLength }, (_, i) => {
      if (showChart === 'Essay') {
        return `Bài ${i + 1}`;
      } else {
        // Use dates from the earliest essays
        const allEssaysSorted = sortedEssays.slice(0, maxLength);
        return allEssaysSorted[i]?.date || `${15 + i}/08`;
      }
    });

    return { task1Scores, task2Scores, labels };
  }, [essays, showChart]);

  // Helper function to convert score to SVG Y coordinate
  const scoreToY = (score: number) => {
    return 112 - (score * 12.4); // Scale score 0-9 to Y position 112-0 (adjusted for better visibility)
  };

  // Helper function to generate SVG points string
  const generateSVGPoints = (scores: number[], isArea = false) => {
    if (scores.length === 0) return "";
    
    const points = scores.map((score, i) => {
      const x = scores.length === 1 ? 225 : (i * 450) / Math.max(scores.length - 1, 1); // Improved spacing
      const y = scoreToY(score);
      return `${x},${y}`;
    }).join(' ');
    
    if (isArea) {
      // Add points to close the area
      const lastX = scores.length === 1 ? 225 : (450 * (scores.length - 1)) / Math.max(scores.length - 1, 1);
      return `0,112 ${points} ${lastX},112`;
    }
    
    return points;
  };

  // Calculate current stats
  const currentStats = useMemo(() => {
    const task1Latest = chartData.task1Scores[chartData.task1Scores.length - 1] || 0;
    const task2Latest = chartData.task2Scores[chartData.task2Scores.length - 1] || 0;
    const task1First = chartData.task1Scores[0] || 0;
    const task2First = chartData.task2Scores[0] || 0;
    const improvement = Math.max(task1Latest - task1First, task2Latest - task2First);
    
    return {
      task1Current: task1Latest,
      task2Current: task2Latest,
      improvement: improvement
    };
  }, [chartData]);
  const [sortOrder, setSortOrder] = useState("Mới nhất");
  const [scoreSort, setScoreSort] = useState("Điểm số");
  const [selectedTask, setSelectedTask] = useState("Tất cả");
  const [selectedEssayType, setSelectedEssayType] = useState("Loại bài viết");
  const [showStarredOnly, setShowStarredOnly] = useState(false);

  // Date filter states
  const [dateFilterMode, setDateFilterMode] = useState<"all" | "week" | "month">("all");
  const [dateFilterFromDate, setDateFilterFromDate] = useState<Date | null>(null);
  const [dateFilterToDate, setDateFilterToDate] = useState<Date | null>(null);
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);
  
  // Goals popup states
  const [showGoalsDialog, setShowGoalsDialog] = useState(false);
  const [targetScore, setTargetScore] = useState("8.0");
  const [examDate, setExamDate] = useState("");
  
  // Track original values to detect changes
  const [originalTargetScore, setOriginalTargetScore] = useState("8.0");
  const [originalExamDate, setOriginalExamDate] = useState("");
  
  // Date validation state
  const [dateError, setDateError] = useState("");

  // Date utility functions
  const parseEssayDate = (dateStr: string): Date => {
    // Convert DD/MM/YY format to Date object
    const parts = dateStr.split('/');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
    const year = parseInt(parts[2], 10);
    const fullYear = year < 50 ? 2000 + year : 1900 + year; // Assume 20xx for years < 50
    return new Date(fullYear, month, day);
  };

  const formatDateForFilter = (date: Date): string => {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getFirstEssayDate = (): Date | null => {
    if (essays.length === 0) return null;
    const dates = essays.map(essay => parseEssayDate(essay.date));
    return new Date(Math.min(...dates.map(d => d.getTime())));
  };

  const getCurrentWeekRange = (): { from: Date; to: Date } => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1)); // Monday
    monday.setHours(0, 0, 0, 0);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6); // Sunday
    sunday.setHours(23, 59, 59, 999);
    
    return { from: monday, to: sunday };
  };

  const getCurrentMonthRange = (): { from: Date; to: Date } => {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    from.setHours(0, 0, 0, 0);
    
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    to.setHours(23, 59, 59, 999);
    
    return { from, to };
  };

  const getWeekRangeFromDate = (date: Date): { from: Date; to: Date } => {
    const dayOfWeek = date.getDay();
    const monday = new Date(date);
    monday.setDate(date.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    
    return { from: monday, to: sunday };
  };

  const getMonthRangeFromDate = (date: Date): { from: Date; to: Date } => {
    const from = new Date(date.getFullYear(), date.getMonth(), 1);
    from.setHours(0, 0, 0, 0);
    
    const to = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    to.setHours(23, 59, 59, 999);
    
    return { from, to };
  };

  // Initialize default date ranges based on filter mode
  const initializeDateRange = (mode: "all" | "week" | "month") => {
    switch (mode) {
      case "all":
        const firstEssayDate = getFirstEssayDate();
        const now = new Date();
        now.setHours(23, 59, 59, 999);
        setDateFilterFromDate(firstEssayDate);
        setDateFilterToDate(now);
        break;
      case "week":
        const weekRange = getCurrentWeekRange();
        setDateFilterFromDate(weekRange.from);
        setDateFilterToDate(weekRange.to);
        break;
      case "month":
        const monthRange = getCurrentMonthRange();
        setDateFilterFromDate(monthRange.from);
        setDateFilterToDate(monthRange.to);
        break;
      default:
        setDateFilterFromDate(null);
        setDateFilterToDate(null);
    }
  };

  // Handle filter mode change
  const handleDateFilterModeChange = (mode: "all" | "week" | "month") => {
    setDateFilterMode(mode);
    initializeDateRange(mode);
  };

  // Handle manual date selection
  const handleFromDateChange = (date: Date | undefined) => {
    if (date) {
      date.setHours(0, 0, 0, 0);
      setDateFilterFromDate(date);
      
      // Update date range based on current mode
      if (dateFilterMode === "week") {
        const weekRange = getWeekRangeFromDate(date);
        setDateFilterToDate(weekRange.to);
      } else if (dateFilterMode === "month") {
        const monthRange = getMonthRangeFromDate(date);
        setDateFilterToDate(monthRange.to);
      }
    }
    setShowFromDatePicker(false);
  };

  const handleToDateChange = (date: Date | undefined) => {
    if (date) {
      date.setHours(23, 59, 59, 999);
      setDateFilterToDate(date);
      
      // Update date range based on current mode
      if (dateFilterMode === "week") {
        const weekRange = getWeekRangeFromDate(date);
        setDateFilterFromDate(weekRange.from);
      } else if (dateFilterMode === "month") {
        const monthRange = getMonthRangeFromDate(date);
        setDateFilterFromDate(monthRange.from);
      }
    }
    setShowToDatePicker(false);
  };

  // Initialize default date range on component mount
  React.useEffect(() => {
    if (dateFilterFromDate === null && dateFilterToDate === null) {
      initializeDateRange(dateFilterMode);
    }
  }, [essays]);

  // DateFilterComponent
  const DateFilterComponent = () => {
    const getDateRangeDisplay = () => {
      if (!dateFilterFromDate || !dateFilterToDate) return "Chọn khoảng thời gian";
      
      const fromDisplay = formatDateForFilter(dateFilterFromDate);
      const toDisplay = formatDateForFilter(dateFilterToDate);
      
      if (dateFilterMode === "all") {
        return `Từ ngày ${fromDisplay} đến Hiện tại`;
      }
      
      return `Từ ngày ${fromDisplay} đến ngày ${toDisplay}`;
    };

    return (
        <div className="flex items-center gap-2 p-3" data-testid="date-filter-component">
          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-gray-700 whitespace-nowrap">Từ:</span>
            <Popover open={showFromDatePicker} onOpenChange={setShowFromDatePicker}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-28 justify-start text-left font-normal hover:border-[#1fb2aa] text-xs px-2"
                  data-testid="button-from-date"
                >
                  <CalendarIcon className="mr-1 h-3 w-3" />
                  {dateFilterFromDate ? formatDateForFilter(dateFilterFromDate) : "DD/MM/YY"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateFilterFromDate || undefined}
                  onSelect={handleFromDateChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-gray-700 whitespace-nowrap">đến:</span>
            <Popover open={showToDatePicker} onOpenChange={setShowToDatePicker}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-28 justify-start text-left font-normal hover:border-[#1fb2aa] text-xs px-2"
                  data-testid="button-to-date"
                >
                  <CalendarIcon className="mr-1 h-3 w-3" />
                  {dateFilterToDate ? formatDateForFilter(dateFilterToDate) : "DD/MM/YY"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateFilterToDate || undefined}
                  onSelect={handleToDateChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <Button
            size="sm"
            className="bg-[#1fb2aa] hover:bg-[#0d9488] text-white text-xs px-4 whitespace-nowrap ml-1"
            onClick={() => {
              // The filtering is applied automatically through the filteredEssays useMemo
              // This button serves as a visual confirmation
            }}
            data-testid="button-filter-data"
          >
            Lọc dữ liệu
          </Button>
        </div>
    );
  };
  
  // Check if data has changed and is valid
  const hasDataChanged = () => {
    return (targetScore !== originalTargetScore || examDate !== originalExamDate) && !dateError;
  };

  // Validate if date is in the future and is a valid calendar date
  const validateDate = (dateStr: string) => {
    if (!dateStr) {
      setDateError("");
      return;
    }

    const parts = dateStr.split('/');
    if (parts.length !== 3) {
      setDateError("Định dạng ngày không hợp lệ");
      return;
    }

    const [day, month, year] = parts;
    if (!day || !month || !year || day.length !== 2 || month.length !== 2 || year.length !== 4) {
      setDateError("Định dạng ngày không hợp lệ");
      return;
    }

    const dayNum = parseInt(day);
    const monthNum = parseInt(month);
    const yearNum = parseInt(year);

    // Check basic ranges
    if (dayNum < 1 || dayNum > 31) {
      setDateError("Ngày không hợp lệ (01-31)");
      return;
    }
    
    if (monthNum < 1 || monthNum > 12) {
      setDateError("Tháng không hợp lệ (01-12)");
      return;
    }

    if (yearNum < 1900 || yearNum > 2100) {
      setDateError("Năm không hợp lệ");
      return;
    }

    // Create date and check if it's valid (handles leap years and month-specific day limits)
    const examDate = new Date(yearNum, monthNum - 1, dayNum);
    
    // Check if the date created matches what we input (prevents invalid dates like 31/02)
    if (examDate.getDate() !== dayNum || 
        examDate.getMonth() !== monthNum - 1 || 
        examDate.getFullYear() !== yearNum) {
      setDateError("Ngày không tồn tại trong lịch");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to compare dates only
    
    if (examDate < today) {
      setDateError("Ngày thi phải là ngày trong tương lai");
      return;
    }

    setDateError("");
  };

  // Open dialog and set original values
  const handleOpenDialog = () => {
    setOriginalTargetScore(targetScore);
    setOriginalExamDate(examDate);
    setDateError(""); // Clear any existing errors
    setShowGoalsDialog(true);
  };

  // Save goals function
  const handleSaveGoals = () => {
    // Update original values to current values
    setOriginalTargetScore(targetScore);
    setOriginalExamDate(examDate);
    setShowGoalsDialog(false);
  };

  // Cancel changes function
  const handleCancelGoals = () => {
    // Revert to original values
    setTargetScore(originalTargetScore);
    setExamDate(originalExamDate);
    setShowGoalsDialog(false);
  };
  
  // Handle target score change - allow free input but format on blur
  const handleTargetScoreChange = (value: string) => {
    setTargetScore(value);
  };

  // Format target score on blur
  const handleTargetScoreBlur = () => {
    const numValue = parseFloat(targetScore);
    if (isNaN(numValue)) {
      setTargetScore("");
      return;
    }
    
    // Round to nearest 0.5
    const rounded = Math.round(numValue * 2) / 2;
    
    // Clamp between 0 and 9
    const clamped = Math.max(0, Math.min(9, rounded));
    
    // Format to always show 1 decimal place
    setTargetScore(clamped.toFixed(1));
  };
  
  // Calculate exam countdown
  const calculateCountdown = (examDateStr: string) => {
    try {
      if (!examDateStr) return 'Chưa có ngày thi';
      
      const parts = examDateStr.split('/');
      if (parts.length !== 3) return 'Ngày không hợp lệ';
      
      const [day, month, year] = parts;
      if (!day || !month || !year) return 'Ngày không hợp lệ';
      
      // Handle both 2-digit and 4-digit years
      const fullYear = year.length === 2 ? 2000 + parseInt(year) : parseInt(year);
      const examDate = new Date(fullYear, parseInt(month) - 1, parseInt(day));
      
      // Check if date is valid
      if (isNaN(examDate.getTime())) return 'Ngày không hợp lệ';
      
      const today = new Date();
      const diffTime = examDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? `${diffDays} ngày` : 'Đã qua ngày thi';
    } catch {
      return 'Ngày không hợp lệ';
    }
  };
  
  // Format date for display (YYYY-MM-DD to DD/MM/YYYY)
  const formatExamDateForDisplay = (dateStr: string) => {
    if (dateStr.includes('/')) return dateStr;
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString();
    return `${day}/${month}/${year}`;
  };
  
  // Format date for input (DD/MM/YYYY to YYYY-MM-DD)
  const formatDateForInput = (dateStr: string) => {
    if (!dateStr || dateStr.includes('-')) return dateStr;
    const parts = dateStr.split('/');
    if (parts.length !== 3) return '';
    
    const [day, month, year] = parts;
    if (!day || !month || !year) return '';
    
    // Handle both 2-digit and 4-digit years
    const fullYear = year.length === 2 ? `20${year}` : year;
    return `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };
  
  // Handle date input with seamless typing like credit card expiry
  const handleDateInputChange = (value: string) => {
    // Extract only digits from the input
    const digitsOnly = value.replace(/\D/g, '');
    
    // If empty, show placeholder
    if (digitsOnly.length === 0) {
      setExamDate('');
      setDateError("");
      return;
    }
    
    // Format as DD/MM/YYYY with automatic slash insertion
    let formatted = '';
    
    if (digitsOnly.length <= 2) {
      // Just day: "01" or "1"
      formatted = digitsOnly;
    } else if (digitsOnly.length <= 4) {
      // Day + month: "01/02" or "01/2"
      formatted = digitsOnly.slice(0, 2) + '/' + digitsOnly.slice(2);
    } else {
      // Day + month + year: "01/02/2025"
      formatted = digitsOnly.slice(0, 2) + '/' + digitsOnly.slice(2, 4) + '/' + digitsOnly.slice(4, 8);
    }
    
    setExamDate(formatted);
    
    // Only validate if we have a complete date (8 digits)
    if (digitsOnly.length === 8) {
      validateDate(formatted);
    } else {
      setDateError(""); // Clear errors for incomplete dates
    }
  };

  // Handle date change from calendar picker
  const handleDateChange = (value: string) => {
    const formattedDate = formatExamDateForDisplay(value);
    setExamDate(formattedDate);
    validateDate(formattedDate);
  };

  // Get display value for the exam date (show actual date or placeholder)
  const getDisplayDate = () => {
    if (examDate === "DD/MM/YYYY" || !examDate || examDate.includes('D') || examDate.includes('M') || examDate.includes('Y')) {
      return examDate;
    }
    return examDate;
  };

  // Get essay types based on selected task
  const getEssayTypesForTask = (taskType: string) => {
    if (taskType === "Task 1") {
      return ["Loại bài viết", "Line Graph", "Bar Chart", "Table", "Process Diagram", "Pie Chart", "Map"];
    } else if (taskType === "Task 2") {
      return ["Loại bài viết", "Opinion", "Discussion", "Advantage/Disadvantage", "Problem/Solution", "Cause & Solution", "Two-part Question"];
    } else if (taskType === "Virtual Exam") {
      return ["Loại bài viết", "Full Exam"];
    }
    return ["Loại bài viết"];
  };

  // Handle task selection change
  const handleTaskChange = (newTask: string) => {
    setSelectedTask(newTask);
    setSelectedEssayType("Loại bài viết"); // Reset essay type when task changes
  };

  const toggleEssayMarked = (index: number) => {
    setEssays(prev => prev.map((essay, i) => 
      i === index ? { ...essay, isMarked: !essay.isMarked } : essay
    ));
  };

  // Handle search button click
  const handleSearch = () => {
    setSearchTerm(searchInput);
  };

  // Handle Enter key in search input
  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchInput("");
    setSearchTerm("");
  };

  // Chart filtered essays (only for charts - includes date filtering)
  const chartFilteredEssays = useMemo(() => {
    let filtered = essays;
    
    // Apply date range filter only for charts
    if (dateFilterFromDate && dateFilterToDate) {
      filtered = essays.filter(essay => {
        try {
          const essayDate = parseEssayDate(essay.date);
          return essayDate >= dateFilterFromDate && essayDate <= dateFilterToDate;
        } catch (error) {
          // If essay date is invalid, exclude from results
          return false;
        }
      });
    }
    
    return filtered;
  }, [essays, dateFilterFromDate, dateFilterToDate]);

  // Filtered and sorted essays (for essay history list - NO date filtering)
  const filteredEssays = useMemo(() => {
    let filtered = essays.filter(essay => {
      // Search filter
      const matchesSearch = essay.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           essay.essayType.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Task type filter logic
      let matchesType = true;
      
      // If no task is selected or "Tất cả" is selected, show all essays
      if (selectedTask === "Tất cả") {
        matchesType = true;
      }
      // If a specific task is selected
      else if (selectedTask === "Task 1" || selectedTask === "Task 2" || selectedTask === "Virtual Exam") {
        // First filter by task type
        if (essay.taskType !== selectedTask) {
          matchesType = false;
        }
        // Then filter by essay type if a specific type is selected
        else if (selectedEssayType !== "Loại bài viết") {
          matchesType = essay.essayType === selectedEssayType;
        }
      }
      
      // Starred filter
      const matchesStarred = !showStarredOnly || essay.isMarked;
      
      return matchesSearch && matchesType && matchesStarred;
    });

    // Sort the filtered essays - prioritize score sort over date sort
    if (scoreSort === "Điểm cao đến thấp") {
      filtered.sort((a, b) => b.score - a.score);
    } else if (scoreSort === "Điểm thấp đến cao") {
      filtered.sort((a, b) => a.score - b.score);
    } else {
      // Only sort by date if no score sorting is selected
      if (sortOrder === "Cũ nhất") {
        // Old first: ascending order (earliest dates first)
        filtered.sort((a, b) => {
          const dateA = new Date('20' + a.date.split('/').reverse().join('-')); // Convert DD/MM/YY to YYYY-MM-DD
          const dateB = new Date('20' + b.date.split('/').reverse().join('-'));
          return dateA.getTime() - dateB.getTime();
        });
      } else {
        // New first: descending order (latest dates first) 
        filtered.sort((a, b) => {
          const dateA = new Date('20' + a.date.split('/').reverse().join('-')); // Convert DD/MM/YY to YYYY-MM-DD
          const dateB = new Date('20' + b.date.split('/').reverse().join('-'));
          return dateB.getTime() - dateA.getTime();
        });
      }
    }

    return filtered;
  }, [essays, searchTerm, sortOrder, scoreSort, selectedTask, selectedEssayType, showStarredOnly]);

  // Task 1 scores
  const task1Average = 7.0;
  const taskAchievement = 7.0;
  const task1LexicalResource = 7.0;
  const task1CoherenceCohesion = 7.0;
  const task1GrammarAccuracy = 7.0;

  // Task 2 scores  
  const task2Average = 7.5;
  const taskResponse = 7.5;
  const task2LexicalResource = 7.0;
  const task2CoherenceCohesion = 7.0;
  const task2GrammarAccuracy = 8.0;

  // Overall average for display purposes
  const overallAverage = (task1Average + task2Average) / 2;

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-4 sm:mb-6">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-8 h-8 bg-[#1fb2aa] rounded-xl flex items-center justify-center shadow-lg">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-lg sm:text-xl font-semibold text-gray-800">Progress Tracking</h1>
        </div>
        <p className="text-sm sm:text-base text-gray-600 px-2 sm:px-0">Theo dõi tiến trình học tập và cải thiện kỹ năng Writing một cách có hệ thống</p>
      </div>

      {/* Priority 1: Goals and Targets */}
      <div className="mb-6 sm:mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {/* Target Score Card */}
          <Card className="group relative overflow-hidden bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-[#1fb2aa]/5 opacity-80"></div>
            <div className="absolute top-0 left-0 w-full h-1 bg-[#1fb2aa]"></div>
            
            <CardHeader className="relative pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#1fb2aa] rounded-xl flex items-center justify-center shadow-lg">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <CardTitle className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    Mục tiêu của bạn
                  </CardTitle>
                </div>
                <Dialog open={showGoalsDialog} onOpenChange={setShowGoalsDialog}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-[#1fb2aa]/20 rounded-lg transition-all duration-200" onClick={handleOpenDialog} data-testid="button-edit-goals">
                      <Settings className="w-4 h-4 text-gray-500 hover:text-[#1fb2aa]" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Chỉnh sửa mục tiêu của bạn</DialogTitle>
                      <DialogDescription>
                        Cập nhật điểm mục tiêu và ngày thi IELTS của bạn
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="target-score" className="text-right">
                          Mục tiêu
                        </Label>
                        <Input
                          id="target-score"
                          type="text"
                          placeholder="8.0"
                          value={targetScore}
                          onChange={(e) => handleTargetScoreChange(e.target.value)}
                          onBlur={handleTargetScoreBlur}
                          className="col-span-3"
                          data-testid="input-target-score"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="exam-date" className="text-right">
                          Ngày thi
                        </Label>
                        <div className="col-span-3">
                          <div className="flex items-center gap-2">
                            <Input
                              type="text"
                              placeholder="DD/MM/YYYY"
                              value={examDate}
                              onChange={(e) => handleDateInputChange(e.target.value)}
                              maxLength={10}
                              className={`flex-1 ${dateError ? 'border-red-500' : ''}`}
                              data-testid="input-exam-date"
                            />
                            <div className="relative">
                              <input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                value={formatDateForInput(examDate)}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              />
                              <div className="flex items-center justify-center w-10 h-10 rounded-md border border-gray-300 bg-white hover:bg-gray-50 hover:border-[#1fb2aa] active:bg-gray-100 transition-all duration-150 cursor-pointer">
                                <CalendarIcon className="w-5 h-5 text-gray-600 hover:text-[#1fb2aa] transition-colors duration-150" />
                              </div>
                            </div>
                          </div>
                          {dateError && (
                            <p className="text-red-500 text-sm mt-1">{dateError}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={handleCancelGoals} data-testid="button-cancel-goals">
                        Huỷ
                      </Button>
                      <Button 
                        type="submit" 
                        onClick={handleSaveGoals}
                        disabled={!hasDataChanged()}
                        data-testid="button-save-goals"
                      >
                        Lưu thay đổi
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="relative pt-0">
              <div className="space-y-4">
                <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/50 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Điểm mục tiêu</span>
                    <div>
                      <span className="text-3xl font-bold text-[#1fb2aa]" data-testid="text-target-score">{targetScore}</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-[#1fb2aa] h-2 rounded-full" style={{ width: `${(parseFloat(targetScore) / 9) * 100}%` }}></div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 border border-white/30 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.05]">
                    <div className="text-xs text-gray-500 mb-1">Ngày thi</div>
                    <div className="font-bold text-[#1fb2aa] text-sm" data-testid="text-exam-date">
                      {!examDate ? "Chưa thiết lập" : examDate}
                    </div>
                  </div>
                  <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 border border-white/30 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.05]">
                    <div className="text-xs text-gray-500 mb-1">Còn lại</div>
                    <div className="font-bold text-[#1fb2aa] text-sm" data-testid="text-countdown">
                      {!examDate ? "Chưa có ngày thi" : calculateCountdown(examDate)}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Streak */}
          <Card className="group relative overflow-hidden bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-[#1fb2aa]/5 opacity-80"></div>
            <div className="absolute top-0 left-0 w-full h-1 bg-[#1fb2aa]"></div>
            
            <CardHeader className="relative pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#1fb2aa] rounded-xl flex items-center justify-center shadow-lg">
                  <Trophy className="w-5 h-5 text-white" />
                </div>
                <CardTitle className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Chuỗi ngày luyện tập
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="relative pt-0">
              <div className="space-y-4">
                <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/50 text-center shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]">
                  <div className="text-4xl font-bold text-[#1fb2aa] mb-1" data-testid="text-current-streak">
                    13
                  </div>
                  <div className="text-sm font-medium text-gray-600">ngày liên tiếp</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 border border-white/30 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.05]">
                    <div className="text-xs text-gray-500 mb-1">Kỷ lục</div>
                    <div className="font-bold text-[#1fb2aa] text-sm" data-testid="text-highest-streak">15 ngày</div>
                  </div>
                  <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 border border-white/30 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.05]">
                    <div className="text-xs text-gray-500 mb-1">Tổng thời gian</div>
                    <div className="font-bold text-[#1fb2aa] text-sm" data-testid="text-total-hours">40 giờ</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Essays */}
          <Card className="group relative overflow-hidden bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="absolute inset-0 bg-[#1fb2aa]/5 opacity-80"></div>
            <div className="absolute top-0 left-0 w-full h-1 bg-[#1fb2aa]"></div>
            
            <CardHeader className="relative pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#1fb2aa] rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <CardTitle className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Số bài đã viết
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="relative pt-0">
              <div className="space-y-4">
                <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/50 text-center shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]">
                  <div className="text-4xl font-bold text-[#1fb2aa] mb-1" data-testid="text-total-essays">
                    26
                  </div>
                  <div className="text-sm font-medium text-gray-600">bài hoàn thành</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 border border-white/30 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.05]">
                    <div className="text-xs text-gray-500 mb-1">Task 1</div>
                    <div className="font-bold text-[#1fb2aa] text-sm">12 bài</div>
                  </div>
                  <div className="bg-white/50 backdrop-blur-sm rounded-lg p-3 border border-white/30 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.05]">
                    <div className="text-xs text-gray-500 mb-1">Task 2</div>
                    <div className="font-bold text-[#1fb2aa] text-sm">14 bài</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Priority 2: Quantitative Statistics */}
      <div className="mb-4 sm:mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-3 sm:gap-4">
          {/* Multi-Chart System */}
          <div className="lg:col-span-6 h-full">
            <Card className="h-[520px] bg-white border-2 border-gray-200/60 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-3 bg-gray-50 border-b border-gray-100">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                  <CardTitle className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-[#1fb2aa] rounded-lg flex items-center justify-center shadow-sm">
                      <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    Progress Analytics
                  </CardTitle>
                  
                  {/* Filter Mode Selection */}
                  <div className="flex gap-1 sm:gap-2 self-start sm:self-auto">
                    <Button
                      variant={dateFilterMode === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleDateFilterModeChange("all")}
                      className={`text-xs sm:text-sm px-4 sm:px-3 h-11 sm:h-9 min-w-[44px] sm:min-w-auto ${dateFilterMode === "all" ? "bg-[#1fb2aa] hover:bg-[#0d9488]" : "hover:border-[#1fb2aa] hover:text-[#1fb2aa]"}`}
                      data-testid="button-filter-all"
                    >
                      Tất cả
                    </Button>
                    <Button
                      variant={dateFilterMode === "week" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleDateFilterModeChange("week")}
                      className={`text-xs sm:text-sm px-4 sm:px-3 h-11 sm:h-9 min-w-[44px] sm:min-w-auto ${dateFilterMode === "week" ? "bg-[#1fb2aa] hover:bg-[#0d9488]" : "hover:border-[#1fb2aa] hover:text-[#1fb2aa]"}`}
                      data-testid="button-filter-week"
                    >
                      Theo Tuần
                    </Button>
                    <Button
                      variant={dateFilterMode === "month" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleDateFilterModeChange("month")}
                      className={`text-xs sm:text-sm px-4 sm:px-3 h-11 sm:h-9 min-w-[44px] sm:min-w-auto ${dateFilterMode === "month" ? "bg-[#1fb2aa] hover:bg-[#0d9488]" : "hover:border-[#1fb2aa] hover:text-[#1fb2aa]"}`}
                      data-testid="button-filter-month"
                    >
                      Theo tháng
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 h-full flex flex-col">
                {/* Date Filter Component */}
                <DateFilterComponent />
                
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                  <div className="relative mb-2">
                    <TabsList className="grid w-full grid-cols-3 bg-gray-50/80 border-[3px] border-gray-300/80 p-1 rounded-xl shadow-inner backdrop-blur-sm">
                      <TabsTrigger 
                        value="task1"
                        className="relative rounded-lg font-semibold text-sm transition-all duration-300 data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-[#1fb2aa]/20 text-gray-600 hover:text-gray-800 hover:bg-white/50"
                      >
                        <span className="relative z-10">Task 1</span>
                      </TabsTrigger>
                      <TabsTrigger 
                        value="task2"
                        className="relative rounded-lg font-semibold text-sm transition-all duration-300 data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-[#1fb2aa]/20 text-gray-600 hover:text-gray-800 hover:bg-white/50"
                      >
                        <span className="relative z-10">Task 2</span>
                      </TabsTrigger>
                      <TabsTrigger 
                        value="virtual"
                        className="relative rounded-lg font-semibold text-sm transition-all duration-300 data-[state=active]:bg-[#1fb2aa] data-[state=active]:text-white data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-[#1fb2aa]/20 text-gray-600 hover:text-gray-800 hover:bg-white/50"
                      >
                        <span className="relative z-10">Virtual Exam</span>
                      </TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <TabsContent value="task1" className="flex-1 min-h-0 mt-0">
                    <div className="h-[280px] bg-gray-50 rounded-xl border border-gray-100/80 shadow-sm p-3">
                      <Task1CombinedChart essays={chartFilteredEssays} />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="task2" className="flex-1 min-h-0 mt-0">
                    <div className="h-[280px] bg-gray-50 rounded-xl border border-gray-100/80 shadow-sm p-3">
                      <Task2CombinedChart essays={chartFilteredEssays} />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="virtual" className="flex-1 min-h-0 mt-0">
                    <div className="h-[280px] bg-gray-50 rounded-xl border border-gray-100/80 shadow-sm p-3">
                      <VirtualExamChart virtualExams={virtualExams} />
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* IELTS Writing Band Score */}
          <div className="lg:col-span-4 h-full">
            <Card className="h-[520px] bg-white border-2 border-gray-200/60 shadow-lg hover:shadow-xl transition-all duration-300" data-testid="card-ielts-score">
              <CardHeader className="pb-2 bg-gray-50 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-[#1fb2aa] rounded-lg flex items-center justify-center shadow-sm">
                      <Award className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    Writing Band Score
                  </CardTitle>
                  <span className="text-xs font-bold text-[#1fb2aa] bg-white px-3 py-1 rounded-full border-2 border-[#1fb2aa] shadow-sm">
                    Target: {targetScore}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="py-3 space-y-3">
                {/* Main Score Display */}
                <div className="text-center pt-[10px] pb-[10px]">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl border-[3px] border-[#1fb2aa] mx-auto">
                    <span className="text-2xl font-bold text-[#1fb2aa]">{formatIELTSScore(overallAverage)}</span>
                  </div>
                  <div className="mt-2">
                    <div className="bg-[#1fb2aa] text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg inline-block">
                      IELTS Writing
                    </div>
                  </div>
                </div>

                {/* Task Breakdown Cards */}
                <div className="space-y-2">
                  {/* Writing Task 1 */}
                  <div className="bg-white/50 border border-gray-200 rounded-lg px-6 py-2 shadow-sm" data-testid="card-task1-scores">
                    {/* Task 1 - Two Row Format */}
                    <div className="space-y-1">
                      {/* Row 1: Task Name and Main Score */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-800">Writing Task 1</span>
                        <span className="text-lg font-bold text-[#1fb2aa]">{formatIELTSScore(task1Average)}</span>
                      </div>
                      
                      {/* Row 2: Component Scores */}
                      <div className="text-xs text-gray-600 flex items-center gap-1">
                        <span className="font-medium">TA:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(taskAchievement)}</span>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="font-medium">CC:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(task1CoherenceCohesion)}</span>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="font-medium">LR:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(task1LexicalResource)}</span>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="font-medium">GA:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(task1GrammarAccuracy)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Writing Task 2 */}
                  <div className="bg-white/50 border border-gray-200 rounded-lg px-6 py-2 shadow-sm" data-testid="card-task2-scores">
                    {/* Task 2 - Two Row Format */}
                    <div className="space-y-1">
                      {/* Row 1: Task Name and Main Score */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-800">Writing Task 2</span>
                        <span className="text-lg font-bold text-[#1fb2aa]">{formatIELTSScore(task2Average)}</span>
                      </div>
                      
                      {/* Row 2: Component Scores */}
                      <div className="text-xs text-gray-600 flex items-center gap-1">
                        <span className="font-medium">TR:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(taskResponse)}</span>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="font-medium">CC:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(task2CoherenceCohesion)}</span>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="font-medium">LR:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(task2LexicalResource)}</span>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="font-medium">GA:</span>
                        <span className="font-bold text-[#1fb2aa]">{formatIELTSScore(task2GrammarAccuracy)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Priority 3: Action Functions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-[#1fb2aa] bg-[#1fb2aa]/5" data-testid="card-skill-assessment">
          <CardContent className="p-2">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold text-gray-900 text-sm">Bài đánh giá năng lực</h3>
              <Button size="sm" className="h-8 px-3 text-xs bg-[#1fb2aa] hover:bg-[#0d9488]" data-testid="button-skill-assessment">
                Bắt đầu
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-[#1fb2aa] bg-[#1fb2aa]/5" data-testid="card-action-plan">
          <CardContent className="p-2">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold text-gray-900 text-sm">Kế hoạch hành động</h3>
              <Button size="sm" className="h-8 px-3 text-xs bg-[#1fb2aa] hover:bg-[#0d9488]" data-testid="button-action-plan">
                Tạo kế hoạch
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-[#1fb2aa] bg-[#1fb2aa]/5" data-testid="card-advice">
          <CardContent className="p-2">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold text-gray-900 text-sm">Lời khuyên cho bạn</h3>
              <Button size="sm" className="h-8 px-3 text-xs bg-[#1fb2aa] hover:bg-[#0d9488]" data-testid="button-advice">
                Xem lời khuyên
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Priority 4: Essay History Table */}
      <div className="mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Lịch sử bài viết IELTS Writing</CardTitle>
              
            {/* Search Bar */}
            <div className="mt-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Tìm kiếm theo chủ đề hoặc dạng bài viết..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyPress={handleSearchKeyPress}
                    className="pl-10"
                  />
                </div>
                <Button
                  variant="default"
                  className="flex items-center gap-2"
                  onClick={handleSearch}
                >
                  <Search className="w-4 h-4" />
                  Tìm kiếm
                </Button>
                {searchTerm && (
                  <Button
                    variant="outline"
                    className="flex items-center gap-2"
                    onClick={handleClearSearch}
                  >
                    Xóa
                  </Button>
                )}
              </div>
            </div>

            {/* Filter Section */}
            <div className="flex flex-wrap gap-3 mt-4">
              {/* Sort Order */}
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="w-auto min-w-[120px]">
                  <span className="flex-1 text-left">{sortOrder}</span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mới nhất">Mới nhất</SelectItem>
                  <SelectItem value="Cũ nhất">Cũ nhất</SelectItem>
                </SelectContent>
              </Select>

              {/* Score Sort */}
              <Select value={scoreSort} onValueChange={setScoreSort}>
                <SelectTrigger className="w-auto min-w-[140px]">
                  <span className="flex-1 text-left">{scoreSort}</span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Điểm số">Điểm số</SelectItem>
                  <SelectItem value="Điểm cao đến thấp">Điểm cao đến thấp</SelectItem>
                  <SelectItem value="Điểm thấp đến cao">Điểm thấp đến cao</SelectItem>
                </SelectContent>
              </Select>

              {/* Task Filter */}
              <Select value={selectedTask} onValueChange={handleTaskChange}>
                <SelectTrigger className="w-auto min-w-[120px]">
                  <span className="flex-1 text-left">{selectedTask}</span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Tất cả">Tất cả</SelectItem>
                  <SelectItem value="Task 1">Task 1</SelectItem>
                  <SelectItem value="Task 2">Task 2</SelectItem>
                  <SelectItem value="Virtual Exam">Virtual Exam</SelectItem>
                </SelectContent>
              </Select>

              {/* Essay Type Filter - Disabled if no task selected */}
              <Select 
                value={selectedEssayType} 
                onValueChange={setSelectedEssayType}
                disabled={selectedTask === "Tất cả"}
              >
                <SelectTrigger className={`w-auto min-w-[180px] ${selectedTask === "Tất cả" ? "opacity-50 cursor-not-allowed" : ""}`}>
                  <span className="flex-1 text-left">{selectedEssayType}</span>
                </SelectTrigger>
                <SelectContent>
                  {getEssayTypesForTask(selectedTask).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Starred Filter Button */}
              <Button
                variant={showStarredOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowStarredOnly(!showStarredOnly)}
                className="flex items-center gap-2"
              >
                <Star className={`w-4 h-4 ${showStarredOnly ? 'fill-current' : ''}`} />
                Đã đánh dấu
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-grow overflow-hidden p-0">
              <div className="relative">
                <div className="overflow-y-auto progress-table-scroll max-h-[450px] pr-2">
                  <div className="px-6 pb-6">
                    <table className="w-full border-collapse table-fixed">
                      <thead className="sticky top-0 bg-white z-10">
                        <tr className="border-b">
                          <th className="py-3 px-4 font-medium w-24 text-left">Date</th>
                          <th className="py-3 px-4 font-medium text-left">Topic</th>
                          <th className="py-3 px-4 font-medium w-20 text-center">Time</th>
                          <th className="py-3 px-4 font-medium w-16 text-center">Score</th>
                          <th className="py-3 px-4 font-medium w-16 text-center">
                            <Star className="w-4 h-4 mx-auto" />
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEssays.map((essay, filteredIndex) => {
                          const originalIndex = essays.findIndex(e => 
                            e.date === essay.date && 
                            e.topic === essay.topic && 
                            e.score === essay.score &&
                            e.time === essay.time
                          );
                          
                          return (
                            <TooltipProvider key={filteredIndex}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <tr 
                                    className={`border-b transition-colors cursor-pointer ${
                                      essay.isMarked ? "bg-yellow-50 hover:bg-yellow-100" : "hover:bg-gray-50 bg-white"
                                    }`} 
                                    onClick={() => navigate(`/essay/${essay.id}/feedback`)}
                                  >
                                    <td className="py-4 px-4">
                                      <div className="flex items-center gap-2">
                                        {essay.isMarked && essay.isNewGrading && (
                                          <div className="w-2 h-2 rounded-full bg-red-500 shrink-0 animate-pulse" title="Mới chấm" />
                                        )}
                                        {essay.date}
                                      </div>
                                    </td>
                                    <td className="py-4 px-4">
                                      <div>
                                        <div className="text-sm truncate font-medium">{essay.topic}</div>
                                        <div className="text-xs text-gray-500 mt-1">
                                          {essay.taskType} - {essay.essayType}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="py-4 px-4 text-center text-sm pt-[15.2px] pb-[15.2px] pl-[10px] pr-[10px]">{essay.time}</td>
                                    <td className="py-4 px-4 text-center">
                                      <Badge 
                                        variant="default"
                                        className="font-medium"
                                      >
                                        {formatIELTSScore(essay.score)}
                                      </Badge>
                                    </td>
                                    <td className="py-4 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                                      <button 
                                        onClick={() => toggleStarred(originalIndex)}
                                        className="focus:outline-none"
                                      >
                                        <Star 
                                          className={`w-4 h-4 transition-colors ${
                                            essay.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-gray-400'
                                          }`} 
                                        />
                                      </button>
                                    </td>
                                  </tr>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                  <p>
                                    {essay.isMarked
                                      ? "Giáo viên đã chấm"
                                      : "Giáo viên chưa chấm"}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          );
                        })}
                      </tbody>
                    </table>
                    
                    {filteredEssays.length === 0 && (
                      <div className="text-center text-gray-500 py-8">
                        Không tìm thấy bài viết nào phù hợp với bộ lọc
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}