import { Poll, Student, ChatMessage, ActiveStudentInfo } from './types';
import { v4 as uuidv4 } from 'uuid';

export const store = {
  currentPoll: null as Poll | null,
  students: new Map<string, Student>(),
  pastPolls: [] as Poll[],
  chatMessages: [] as ChatMessage[],
  teacherSocketId: null as string | null,

  addStudent: (socketId: string, name: string, uniqueStudentId: string) => {
    const student: Student = { id: socketId, name, uniqueStudentId };
    store.students.set(socketId, student);
    return student;
  },

  removeStudent: (socketId: string) => {
    store.students.delete(socketId);
    if (store.currentPoll) {
      store.currentPoll.answeredStudents.delete(socketId);
    }
  },

  getStudent: (socketId: string) => store.students.get(socketId),

  getActiveStudentsInfo: (): ActiveStudentInfo[] => {
    return Array.from(store.students.values())
      .filter((s) => s.id !== store.teacherSocketId)
      .map(({ id, name, uniqueStudentId }) => ({ id, name, uniqueStudentId }));
  },

  getStudentCount: () => {
    if (store.teacherSocketId && store.students.has(store.teacherSocketId)) {
    }
    return Array.from(store.students.values()).filter(
      (s) => s.id !== store.teacherSocketId,
    ).length;
  },

  createPoll: (
    question: string,
    options: { text: string; isCorrect?: boolean }[],
    timerDuration: number,
    creatorId: string,
  ): Poll => {
    if (store.currentPoll && store.currentPoll.isActive) {
      store.archiveCurrentPoll();
    }

    const newPoll: Poll = {
      id: uuidv4(),
      question,
      options: options.map((opt) => ({ ...opt, id: uuidv4() })),
      results: {},
      isActive: true,
      timerDuration,
      timeRemaining: timerDuration,
      startTime: Date.now(),
      creatorId,
      answeredStudents: new Set(),
    };
    newPoll.options.forEach((opt) => (newPoll.results[opt.id] = 0));
    store.currentPoll = newPoll;
    return newPoll;
  },

  endCurrentPoll: () => {
    if (store.currentPoll) {
      if (store.currentPoll.timerId) {
        clearTimeout(store.currentPoll.timerId);
        store.currentPoll.timerId = undefined;
      }
      store.currentPoll.isActive = false;
      store.currentPoll.timeRemaining = 0;
    }
  },

  archiveCurrentPoll: () => {
    if (store.currentPoll) {
      store.endCurrentPoll();

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { timerId, ...pollToArchive } = store.currentPoll;
      store.pastPolls.push(pollToArchive as Poll);

      store.currentPoll = null;
    }
  },

  addChatMessage: (
    senderName: string,
    senderId: string,
    senderType: 'teacher' | 'student',
    message: string,
  ): ChatMessage => {
    const chatMessage: ChatMessage = {
      id: uuidv4(),
      senderName,
      senderId,
      senderType,
      message,
      timestamp: Date.now(),
    };
    store.chatMessages.push(chatMessage);
    if (store.chatMessages.length > 100) {
      // keep last 100 messages
      store.chatMessages.shift();
    }
    return chatMessage;
  },
};
