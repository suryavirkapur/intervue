import { Server, Socket } from 'socket.io';
import { store } from './store';

import { Poll } from './types';

// This type represents what's safe to send to the client
type ClientSafePoll = Omit<Poll, 'timerId'>;

function sanitizePollForClient(
  poll: Poll | null | undefined,
): ClientSafePoll | null {
  if (!poll) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { timerId, ...rest } = poll;
  return rest;
}

export function initializeSocketHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log(`User connected: ${socket.id}`);

    // Emit initial state if needed (e.g. current poll, participants)
    if (store.currentPoll && store.currentPoll.isActive) {
      socket.emit('poll:current', sanitizePollForClient(store.currentPoll)); // MODIFIED
    } else if (store.currentPoll && !store.currentPoll.isActive) {
      // If poll just ended, send results (current structure is fine as it sends selective data)
      // If you were to send the poll object:
      // socket.emit('poll:resultsUpdate', { ...sanitizePollForClient(store.currentPoll), isFinal: true });
      // Current code:
      socket.emit('poll:resultsUpdate', {
        pollId: store.currentPoll.id,
        results: store.currentPoll.results,
        options: store.currentPoll.options,
        question: store.currentPoll.question,
        isFinal: true,
      });
    }
    socket.emit('chat:history', store.chatMessages);

    if (store.teacherSocketId === socket.id) {
      // Reconnecting teacher
      io.emit('participants:update', store.getActiveStudentsInfo());
      socket.emit('poll:history', store.pastPolls);
    }

    socket.on('teacher:register', () => {
      store.teacherSocketId = socket.id;
      console.log(`Teacher registered: ${socket.id}`);
      socket.emit('teacher:registered', { teacherId: socket.id });
      io.emit('participants:update', store.getActiveStudentsInfo()); // Update for all

      const pastPollsToSend = store.pastPolls.map((p) =>
        sanitizePollForClient(p as Poll),
      );
      socket.emit('poll:history', pastPollsToSend);

      // If there's an inactive poll (e.g. server restart then teacher reconnects)
      if (store.currentPoll && !store.currentPoll.isActive) {
        socket.emit('poll:resultsUpdate', {
          pollId: store.currentPoll.id,
          results: store.currentPoll.results,
          options: store.currentPoll.options,
          question: store.currentPoll.question,
          isFinal: true,
        });
      }
    });

    socket.on(
      'teacher:createPoll',
      ({
        question,
        options,
        timer,
      }: {
        question: string;
        options: { text: string; isCorrect?: boolean }[];
        timer: number;
      }) => {
        if (socket.id !== store.teacherSocketId) {
          return socket.emit('error', { message: 'Unauthorized' });
        }

        const canCreatePoll =
          !store.currentPoll ||
          !store.currentPoll.isActive ||
          (store.currentPoll.answeredStudents.size ===
            store.getStudentCount() &&
            store.getStudentCount() > 0) ||
          store.currentPoll.timeRemaining === 0;

        if (!canCreatePoll) {
          return socket.emit('error', {
            message:
              'Cannot create new poll. Current poll active or not all students answered.',
          });
        }

        if (store.currentPoll) {
          // Archive previous poll before creating new one
          store.archiveCurrentPoll();
        }

        const newPollData = store.createPoll(
          question,
          options,
          timer,
          socket.id,
        );
        io.emit('poll:new', sanitizePollForClient(newPollData)); // MODIFIED

        console.log(`New poll created by ${socket.id}: ${newPollData.id}`);

        if (newPollData.timerId) clearTimeout(newPollData.timerId);
        newPollData.timerId = setTimeout(() => {
          if (
            store.currentPoll &&
            store.currentPoll.id === newPollData.id && // newPollData is the poll whose timer this is
            store.currentPoll.isActive
          ) {
            const pollThatEnded = { ...store.currentPoll }; // Capture details before archiving
            store.archiveCurrentPoll(); // Ends, archives, and sets store.currentPoll to null

            io.emit('poll:ended', {
              pollId: pollThatEnded.id,
              results: pollThatEnded.results,
              options: pollThatEnded.options,
              question: pollThatEnded.question,
            });
            console.log(`Poll ${pollThatEnded.id} ended due to timer.`);

            if (store.teacherSocketId) {
              // Send updated history to the teacher
              const pastPollsToSend = store.pastPolls.map((p) =>
                sanitizePollForClient(p as Poll),
              );
              io.to(store.teacherSocketId).emit(
                'poll:history',
                pastPollsToSend,
              );

              // Notify teacher specifically about timer ending
              io.to(store.teacherSocketId).emit(
                'poll:endedByTimer',
                pollThatEnded.id,
              );
            }
          }
        }, timer * 1000);
      },
    );

    socket.on('teacher:endPollEarly', () => {
      if (
        socket.id !== store.teacherSocketId ||
        !store.currentPoll ||
        !store.currentPoll.isActive
      ) {
        return socket.emit('error', {
          message: 'Unauthorized or no active poll',
        });
      }

      const pollThatEnded = { ...store.currentPoll! }; // Capture details, non-null due to isActive check
      store.archiveCurrentPoll(); // Ends, archives, and sets store.currentPoll to null

      io.emit('poll:ended', {
        pollId: pollThatEnded.id,
        results: pollThatEnded.results,
        options: pollThatEnded.options,
        question: pollThatEnded.question,
      });
      console.log(`Poll ${pollThatEnded.id} ended early by teacher.`);

      // Send updated history to the teacher
      if (store.teacherSocketId) {
        const pastPollsToSend = store.pastPolls.map((p) =>
          sanitizePollForClient(p as Poll),
        );
        io.to(store.teacherSocketId).emit('poll:history', pastPollsToSend);
      }
    });

    socket.on(
      'student:join',
      ({
        name,
        uniqueStudentId,
      }: {
        name: string;
        uniqueStudentId: string;
      }) => {
        const existingStudent = Array.from(store.students.values()).find(
          (s) => s.uniqueStudentId === uniqueStudentId,
        );
        if (existingStudent) {
          store.students.delete(existingStudent.id);
        }

        store.addStudent(socket.id, name, uniqueStudentId);
        console.log(
          `Student joined: ${name} (${socket.id}, uniqueId: ${uniqueStudentId})`,
        );
        socket.emit('student:joined', { studentId: socket.id, name });
        io.emit('participants:update', store.getActiveStudentsInfo());

        if (store.currentPoll && store.currentPoll.isActive) {
          socket.emit('poll:current', sanitizePollForClient(store.currentPoll));
        } else if (store.currentPoll && !store.currentPoll.isActive) {
          socket.emit('poll:resultsUpdate', {
            pollId: store.currentPoll.id,
            results: store.currentPoll.results,
            options: store.currentPoll.options,
            question: store.currentPoll.question,
            isFinal: true,
          });
        }
      },
    );

    socket.on(
      'student:answerPoll',
      ({ pollId, optionId }: { pollId: string; optionId: string }) => {
        const student = store.getStudent(socket.id);
        if (
          !student ||
          !store.currentPoll ||
          store.currentPoll.id !== pollId ||
          !store.currentPoll.isActive
        ) {
          return socket.emit('error', {
            message: 'Invalid poll or not active.',
          });
        }

        if (store.currentPoll.answeredStudents.has(socket.id)) {
          return socket.emit('error', { message: 'Already answered.' });
        }

        if (store.currentPoll.options.find((opt) => opt.id === optionId)) {
          store.currentPoll.results[optionId] =
            (store.currentPoll.results[optionId] || 0) + 1;
          store.currentPoll.answeredStudents.add(socket.id);

          io.emit('poll:resultsUpdate', {
            pollId: store.currentPoll.id,
            results: store.currentPoll.results,
            options: store.currentPoll.options,
            question: store.currentPoll.question,
            isFinal: false,
          });
          socket.emit('student:answered', { pollId, optionId });

          // Check if all students answered
          if (
            store.currentPoll.answeredStudents.size ===
              store.getStudentCount() &&
            store.getStudentCount() > 0
          ) {
            const pollThatEnded = { ...store.currentPoll! }; // Capture details
            store.archiveCurrentPoll(); // Ends, archives, and sets store.currentPoll to null

            io.emit('poll:ended', {
              pollId: pollThatEnded.id,
              results: pollThatEnded.results,
              options: pollThatEnded.options,
              question: pollThatEnded.question,
            });
            console.log(
              `Poll ${pollThatEnded.id} ended because all students answered.`,
            );

            // Send updated history to the teacher
            if (store.teacherSocketId) {
              const pastPollsToSend = store.pastPolls.map((p) =>
                sanitizePollForClient(p as Poll),
              );
              io.to(store.teacherSocketId).emit(
                'poll:history',
                pastPollsToSend,
              );
            }
          }
        } else {
          socket.emit('error', { message: 'Invalid option ID.' });
        }
      },
    );

    socket.on(
      'teacher:kickStudent',
      ({ studentIdToKick }: { studentIdToKick: string }) => {
        if (socket.id !== store.teacherSocketId) {
          return socket.emit('error', { message: 'Unauthorized' });
        }
        const studentToKick = store.getStudent(studentIdToKick);
        if (studentToKick) {
          io.to(studentIdToKick).emit('student:kicked');
          io.sockets.sockets.get(studentIdToKick)?.disconnect(true); // Force disconnect
          store.removeStudent(studentIdToKick); // remove from store after disconnect to handle disconnect event properly
          io.emit('participants:update', store.getActiveStudentsInfo());
          console.log(
            `Student ${studentToKick.name} (${studentIdToKick}) kicked by teacher.`,
          );
        }
      },
    );

    socket.on('teacher:requestPastPolls', () => {
      if (socket.id !== store.teacherSocketId) {
        return socket.emit('error', { message: 'Unauthorized' });
      }
      const pastPollsToSend = store.pastPolls.map((p) =>
        sanitizePollForClient(p as Poll),
      );
      socket.emit('poll:history', pastPollsToSend);
    });

    socket.on('teacher:clearPolls', () => {
      if (socket.id !== store.teacherSocketId) {
        return socket.emit('error', { message: 'Unauthorized' });
      }
      if (store.currentPoll) {
        if (store.currentPoll.timerId) clearTimeout(store.currentPoll.timerId);
        store.currentPoll = null;
      }
      store.pastPolls = [];
      io.emit('poll:cleared'); // Notify all clients that polls are cleared
      console.log('All polls cleared by teacher.');
      const pastPollsToSend = store.pastPolls.map((p) =>
        sanitizePollForClient(p as Poll),
      );
      socket.emit('poll:history', pastPollsToSend); // MODIFIED (or just send store.pastPolls if already empty)
    });

    socket.on('chat:sendMessage', ({ message }: { message: string }) => {
      const sender = store.getStudent(socket.id);
      let senderName = 'Anonymous';
      let senderType: 'teacher' | 'student' = 'student';

      if (socket.id === store.teacherSocketId) {
        senderName = 'Teacher';
        senderType = 'teacher';
      } else if (sender) {
        senderName = sender.name;
      } else {
        // Could be a user who hasn't fully joined, or observer. For now, block.
        return socket.emit('error', {
          message: 'Cannot send message, user not fully identified.',
        });
      }

      const chatMessage = store.addChatMessage(
        senderName,
        socket.id,
        senderType,
        message,
      );
      io.emit('chat:newMessage', chatMessage);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      if (socket.id === store.teacherSocketId) {
        store.teacherSocketId = null; // Teacher disconnected
        console.log('Teacher disconnected');
        // Optionally, could end current poll if teacher disconnects.
        // For now, poll continues.
      } else {
        const student = store.getStudent(socket.id);
        if (student) {
          store.removeStudent(socket.id);
          io.emit('participants:update', store.getActiveStudentsInfo());
          console.log(`Student ${student.name} disconnected.`);
          // If this was the last student to answer for poll completion:
          if (
            store.currentPoll &&
            store.currentPoll.isActive &&
            store.currentPoll.answeredStudents.size ===
              store.getStudentCount() &&
            store.getStudentCount() > 0
          ) {
            store.endCurrentPoll();
            io.emit('poll:ended', {
              pollId: store.currentPoll.id,
              results: store.currentPoll.results,
              options: store.currentPoll.options,
              question: store.currentPoll.question,
            });
            console.log(
              `Poll ${store.currentPoll.id} auto-ended after student disconnect made all remaining answered.`,
            );
          }
        }
      }
    });
  });
}
