export type {
  Poll,
  ChatMessage,
  ActiveStudentInfo,
  Student, // This is server's view of Student, client might have its own
} from '../../server/src/types'; // Adjust path based on actual structure

// Client-specific types
export interface User {
  id: string; // socket.id for student, or teacherId
  name: string;
  role: 'student' | 'teacher' | null;
  uniqueStudentId?: string; // For student, from sessionStorage
}

export interface StudentSessionData {
  uniqueStudentId: string;
  name: string;
}

export interface PollOption {
  id: string;
  text: string;
  isCorrect?: boolean;
}

export interface PollResultDisplayItem extends PollOption {
  percentage: number;
  count: number;
}
