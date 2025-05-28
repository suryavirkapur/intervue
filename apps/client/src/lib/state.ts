import { atom } from 'jotai';
import {
  Poll,
  ChatMessage,
  ActiveStudentInfo,
  User,
  StudentSessionData,
} from '../types_client';
import { v4 as uuidv4 } from 'uuid';

// User and session
export const userAtom = atom<User | null>(null);
export const studentSessionAtom = atom<StudentSessionData | null>(null);

// pageAtom seems to be for top-level page/role. Renaming for clarity.
export const currentViewAtom = atom<string>('welcome'); // 'welcome', 'studentNameEntry', 'teacherDashboard', 'studentDashboard', 'kicked'

// Poll state
export const currentPollAtom = atom<Poll | null>(null);
export const pollResultsAtom = atom<Record<string, number> | null>(null);
export const hasAnsweredAtom = atom<boolean>(false);
export const pollTimerAtom = atom<number | null>(null); // To display timer countdown

// Teacher specific
export const participantsAtom = atom<ActiveStudentInfo[]>([]);
export const pastPollsAtom = atom<Poll[]>([]);

// Chat
export const chatMessagesAtom = atom<ChatMessage[]>([]);
export const isChatOpenAtom = atom<boolean>(false);

// UI states
export const showPollHistoryModalAtom = atom<boolean>(false);
export const notificationAtom = atom<{
  type: 'success' | 'error' | 'info';
  message: string;
} | null>(null);

// Derived atoms
export const isTeacherAtom = atom((get) => get(userAtom)?.role === 'teacher');
export const isStudentAtom = atom((get) => get(userAtom)?.role === 'student');

// Helper to initialize student session
export const initializeStudentSession = (name: string): StudentSessionData => {
  const newSessionData = { uniqueStudentId: uuidv4(), name };
  sessionStorage.setItem('studentSessionData', JSON.stringify(newSessionData));
  return newSessionData;
};
