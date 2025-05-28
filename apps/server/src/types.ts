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
  startTime?: number; // timestamp when poll was started/resumed
  timeRemaining?: number; // seconds
  creatorId: string; // teacher's socket ID
  answeredStudents: Set<string>; // Set of student socket IDs who have answered
  timerId?: NodeJS.Timeout;
}

export interface Student {
  id: string; // socket.id
  name: string;
  uniqueStudentId: string; // Persistent ID from client's sessionStorage
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderId: string; // socket.id of sender
  senderType: 'teacher' | 'student';
  message: string;
  timestamp: number;
}

export interface ActiveStudentInfo {
  id: string; // socket.id
  name: string;
  uniqueStudentId: string;
}
