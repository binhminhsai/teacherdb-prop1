export type Task1QuestionType = "bar-chart" | "line-graph" | "pie-chart" | "table" | "process-diagram" | "map" | "multiple-graphs";
export type Task2QuestionType = "opinion" | "discussion" | "problem-solution" | "advantage-disadvantage" | "two-part-question";
export type ExamSource = "cambridge" | "actual-test";

export interface Task1Exam {
  id: string;
  testName: string;
  questionType: Task1QuestionType;
  question: string;
  imageUrl?: string;
  fullExamId: string;
}

export interface Task2Exam {
  id: string;
  testName: string;
  questionType: Task2QuestionType;
  question: string;
  fullExamId: string;
}

export interface FullExam {
  id: string;
  testName: string;
  displayName?: string;
  source: ExamSource;
  task1: {
    id: string;
    questionType: Task1QuestionType;
    question: string;
    imageUrl?: string;
  };
  task2: {
    id: string;
    questionType: Task2QuestionType;
    question: string;
  };
}

export const fullExams: FullExam[] = [
  {
    id: "fe-1",
    testName: "CAMBRIDGE 18 - TEST 1",
    displayName: "CAM 18 - TEST 1",
    source: "cambridge",
    task1: {
      id: "t1-1",
      questionType: "multiple-graphs",
      question: "The tables give information about the average hours work by part-time and full-time men and women in three countries in Europe in 2002 and compare them with the European countries. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      imageUrl: "/exam-images/cam18-t1-task1.png"
    },
    task2: {
      id: "t2-1",
      questionType: "discussion",
      question: "Some people believe that technology has made our lives more complicated, while others disagree. Discuss both views and give your own opinion."
    }
  },
  {
    id: "fe-2",
    testName: "CAMBRIDGE 18 - TEST 2",
    displayName: "CAM 18 - TEST 2",
    source: "cambridge",
    task1: {
      id: "t1-2",
      questionType: "bar-chart",
      question: "The bar chart below shows the percentage of adults in five different countries who used their mobile phones to access the internet.",
      imageUrl: "/exam-images/cam18-t2-task1.png"
    },
    task2: {
      id: "t2-2",
      questionType: "opinion",
      question: "Some people think that parents should teach children how to be good members of society. Others, however, believe that school is the place to learn this. Discuss both views and give your opinion."
    }
  },
  {
    id: "fe-3",
    testName: "CAMBRIDGE 18 - TEST 3",
    displayName: "CAM 18 - TEST 3",
    source: "cambridge",
    task1: {
      id: "t1-3",
      questionType: "line-graph",
      question: "The line graph shows the number of visitors to three London museums between 2007 and 2012.",
      imageUrl: "/exam-images/cam18-t3-task1.png"
    },
    task2: {
      id: "t2-3",
      questionType: "problem-solution",
      question: "Many cities around the world are facing problems related to pollution and traffic. What are the problems caused by this? What solutions can you suggest?"
    }
  },
  {
    id: "fe-4",
    testName: "CAMBRIDGE 18 - TEST 4",
    displayName: "CAM 18 - TEST 4",
    source: "cambridge",
    task1: {
      id: "t1-4",
      questionType: "pie-chart",
      question: "The pie charts below show the comparison of household expenditure in a country in 1950 and 2010.",
      imageUrl: "/exam-images/cam18-t4-task1.png"
    },
    task2: {
      id: "t2-4",
      questionType: "advantage-disadvantage",
      question: "In the modern world, it is possible to shop, work and communicate online without any face-to-face contact. Is this a positive or negative development?"
    }
  },
  {
    id: "fe-5",
    testName: "CAMBRIDGE 17 - TEST 1",
    displayName: "CAM 17 - TEST 1",
    source: "cambridge",
    task1: {
      id: "t1-5",
      questionType: "pie-chart",
      question: "The pie charts below compare the proportion of energy capacity and electricity output by power source in Australia in 2018.",
      imageUrl: "/exam-images/cam17-t1-task1.png"
    },
    task2: {
      id: "t2-5",
      questionType: "advantage-disadvantage",
      question: "More and more people are working from home rather than in an office. What are the advantages and disadvantages of this development?"
    }
  },
  {
    id: "fe-6",
    testName: "CAMBRIDGE 17 - TEST 2",
    displayName: "CAM 17 - TEST 2",
    source: "cambridge",
    task1: {
      id: "t1-6",
      questionType: "process-diagram",
      question: "The diagram below shows the process of making carbonated drinks.",
      imageUrl: "/exam-images/cam17-t2-task1.png"
    },
    task2: {
      id: "t2-6",
      questionType: "two-part-question",
      question: "In some countries, more and more people are becoming interested in finding out about the history of the house or building they live in. What are the reasons for this? How can people research this?"
    }
  },
  {
    id: "fe-7",
    testName: "CAMBRIDGE 17 - TEST 3",
    displayName: "CAM 17 - TEST 3",
    source: "cambridge",
    task1: {
      id: "t1-7",
      questionType: "table",
      question: "The table below shows the percentage of the population by age group in three different countries.",
      imageUrl: "/exam-images/cam17-t3-task1.png"
    },
    task2: {
      id: "t2-7",
      questionType: "discussion",
      question: "Some people say that it is better to work for a large company than a small one. Do you agree or disagree?"
    }
  },
  {
    id: "fe-8",
    testName: "CAMBRIDGE 17 - TEST 4",
    displayName: "CAM 17 - TEST 4",
    source: "cambridge",
    task1: {
      id: "t1-8",
      questionType: "bar-chart",
      question: "The bar chart below shows the number of households in the US by their annual income in 2007, 2011 and 2015.",
      imageUrl: "/exam-images/cam17-t4-task1.png"
    },
    task2: {
      id: "t2-8",
      questionType: "opinion",
      question: "Some people believe that crime is a result of social problems and poverty, others think that crime is a result of bad character. Discuss both views and give your opinion."
    }
  },
  {
    id: "fe-9",
    testName: "CAMBRIDGE 16 - TEST 1",
    displayName: "CAM 16 - TEST 1",
    source: "cambridge",
    task1: {
      id: "t1-9",
      questionType: "map",
      question: "The maps below show the changes that have taken place at Queen Mary Hospital since its construction in 1960.",
      imageUrl: "/exam-images/cam16-t1-task1.png"
    },
    task2: {
      id: "t2-9",
      questionType: "opinion",
      question: "Some people think that all university students should study whatever they like. Others believe that they should only be allowed to study subjects that will be useful in the future. Discuss both views and give your opinion."
    }
  },
  {
    id: "fe-10",
    testName: "CAMBRIDGE 16 - TEST 2",
    displayName: "CAM 16 - TEST 2",
    source: "cambridge",
    task1: {
      id: "t1-10",
      questionType: "multiple-graphs",
      question: "The charts below show the number of working hours per week in manufacturing industries and service industries in four selected European countries.",
      imageUrl: "/exam-images/cam16-t2-task1.png"
    },
    task2: {
      id: "t2-10",
      questionType: "problem-solution",
      question: "In many countries, the amount of household waste is increasing. What are the reasons for this? What solutions can be suggested?"
    }
  },
  {
    id: "fe-11",
    testName: "CAMBRIDGE 16 - TEST 3",
    displayName: "CAM 16 - TEST 3",
    source: "cambridge",
    task1: {
      id: "t1-11",
      questionType: "line-graph",
      question: "The graph below shows the average carbon dioxide emissions per person in four European countries between 1967 and 2007.",
      imageUrl: "/exam-images/cam16-t3-task1.png"
    },
    task2: {
      id: "t2-11",
      questionType: "discussion",
      question: "Some people believe that it is best to accept a bad situation, such as an unsatisfactory job or shortage of money. Others argue that it is better to try and improve such situations. Discuss both views and give your own opinion."
    }
  },
  {
    id: "fe-12",
    testName: "CAMBRIDGE 16 - TEST 4",
    displayName: "CAM 16 - TEST 4",
    source: "cambridge",
    task1: {
      id: "t1-12",
      questionType: "process-diagram",
      question: "The diagram below shows the process by which bricks are manufactured for the building industry.",
      imageUrl: "/exam-images/cam16-t4-task1.png"
    },
    task2: {
      id: "t2-12",
      questionType: "two-part-question",
      question: "Many manufactured food and drink products contain high levels of sugar, which causes many health problems. Sugary products should be made more expensive to encourage people to consume less sugar. Do you agree or disagree?"
    }
  },
  {
    id: "fe-13",
    testName: "CAMBRIDGE 15 - TEST 1",
    displayName: "CAM 15 - TEST 1",
    source: "cambridge",
    task1: {
      id: "t1-13",
      questionType: "bar-chart",
      question: "The bar chart below shows the percentage of Australian men and women in different age groups who did regular physical activity in 2010.",
      imageUrl: "/exam-images/cam15-t1-task1.png"
    },
    task2: {
      id: "t2-13",
      questionType: "opinion",
      question: "Some people say that advertising is extremely successful at persuading us to buy things. Other people think that advertising is so common that we no longer pay attention to it. Discuss both views and give your own opinion."
    }
  },
  {
    id: "fe-14",
    testName: "CAMBRIDGE 15 - TEST 2",
    displayName: "CAM 15 - TEST 2",
    source: "cambridge",
    task1: {
      id: "t1-14",
      questionType: "table",
      question: "The table below shows the sales at a small restaurant in a downtown business district.",
      imageUrl: "/exam-images/cam15-t2-task1.png"
    },
    task2: {
      id: "t2-14",
      questionType: "advantage-disadvantage",
      question: "In some countries, young people are encouraged to work or travel for a year between finishing high school and starting university studies. Discuss the advantages and disadvantages for young people who decide to do this."
    }
  },
  {
    id: "fe-15",
    testName: "Actual Test 15/11/2024",
    source: "actual-test",
    task1: {
      id: "t1-15",
      questionType: "bar-chart",
      question: "The bar chart shows the percentage of Australian men and women in different age groups who did regular physical activity."
    },
    task2: {
      id: "t2-15",
      questionType: "opinion",
      question: "Some people say that advertising is extremely successful at persuading us to buy things."
    }
  },
  {
    id: "fe-16",
    testName: "Actual Test 22/11/2024",
    source: "actual-test",
    task1: {
      id: "t1-16",
      questionType: "table",
      question: "The table below shows the sales at a small restaurant in a downtown business district."
    },
    task2: {
      id: "t2-16",
      questionType: "advantage-disadvantage",
      question: "In some countries, young people are encouraged to work or travel for a year between finishing high school."
    }
  },
];

export const task1Exams: Task1Exam[] = fullExams.map((exam) => ({
  id: exam.task1.id,
  testName: exam.displayName || exam.testName,
  questionType: exam.task1.questionType,
  question: exam.task1.question,
  imageUrl: exam.task1.imageUrl,
  fullExamId: exam.id,
}));

export const task2Exams: Task2Exam[] = fullExams.map((exam) => ({
  id: exam.task2.id,
  testName: exam.displayName || exam.testName,
  questionType: exam.task2.questionType,
  question: exam.task2.question,
  fullExamId: exam.id,
}));

export const task1QuestionTypes = [
  { value: "all", label: "Tất cả chủ đề" },
  { value: "bar-chart", label: "Bar Chart" },
  { value: "line-graph", label: "Line Graph" },
  { value: "pie-chart", label: "Pie Chart" },
  { value: "table", label: "Table" },
  { value: "process-diagram", label: "Process Diagram" },
  { value: "map", label: "Map" },
  { value: "multiple-graphs", label: "Multiple Graphs" },
];

export const task2QuestionTypes = [
  { value: "all", label: "Tất cả chủ đề" },
  { value: "opinion", label: "Opinion" },
  { value: "discussion", label: "Discussion" },
  { value: "problem-solution", label: "Problem-Solution" },
  { value: "advantage-disadvantage", label: "Advantage-Disadvantage" },
  { value: "two-part-question", label: "Two-Part Question" },
];

export const examSourceOptions = [
  { value: "all", label: "Tất cả chủ đề" },
  { value: "cambridge", label: "Cambridge" },
  { value: "actual-test", label: "Actual Test" },
];

export const questionTypeLabels: Record<string, string> = {
  "bar-chart": "Bar Chart",
  "line-graph": "Line Graph",
  "pie-chart": "Pie Chart",
  "table": "Table",
  "process-diagram": "Process Diagram",
  "map": "Map",
  "multiple-graphs": "Multiple Charts",
  "opinion": "Opinion",
  "discussion": "Discussion",
  "problem-solution": "Problem-Solution",
  "advantage-disadvantage": "Advantage-Disadvantage",
  "two-part-question": "Two-Part Question",
};
