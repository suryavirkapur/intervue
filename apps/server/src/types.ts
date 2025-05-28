export interface Option {
  id: string;
  text: string;
  isCorrect?: boolean;
}

export interface Poll {
  id: string;
  question: string;
  options: Option[];
  results: Record<string, number>; // optionId: count
  isActive: boolean;
  timerDuration: number; // in seconds
  startTime?: number; // timestamp when poll was started
  timeRemaining?: number; // seconds
  creatorId: string; // teacher's socket ID
  answeredStudents: Set<string>; // set of student socket IDs who have answered
  timerId?: NodeJS.Timeout;
}

export interface Student {
  id: string; // socket.id
  name: string;
  uniqueStudentId: string; // persistent id from client sessionStorage
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderId: string;
  senderType: 'teacher' | 'student';
  message: string;
  timestamp: number;
}

export interface ActiveStudentInfo {
  id: string; // socket.id
  name: string;
  uniqueStudentId: string;
}
