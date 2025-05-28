import { useState, useEffect } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import {
  currentViewAtom,
  userAtom,
  studentSessionAtom,
  initializeStudentSession,
  notificationAtom,
} from '../lib/state';
import { socket } from '../socket';
import IntervuePollTag from '../components/tags/IntervuePollTag';

function StudentNameEntry() {
  const [name, setName] = useState('');
  const setCurrentView = useSetAtom(currentViewAtom);
  const setUser = useSetAtom(userAtom);
  const [studentSession, setStudentSession] = useAtom(studentSessionAtom);
  const setNotification = useSetAtom(notificationAtom);

  useEffect(() => {
    if (!studentSession) {
      const storedDataString = sessionStorage.getItem('studentSessionData');
      if (storedDataString) {
        try {
          const storedData = JSON.parse(storedDataString);
          setStudentSession(storedData);
        } catch (e) {
          console.error('Error parsing sessionStorage data on mount:', e);
          sessionStorage.removeItem('studentSessionData');
        }
      }
    }
  }, [studentSession, setStudentSession]);

  useEffect(() => {
    if (studentSession) {
      setUser({
        id: socket.id || '',
        name: studentSession.name,
        role: 'student',
        uniqueStudentId: studentSession.uniqueStudentId,
      });

      if (socket.connected) {
        socket.emit('student:join', {
          name: studentSession.name,
          uniqueStudentId: studentSession.uniqueStudentId,
        });
      }
      setCurrentView('studentDashboard');
    }
  }, [studentSession, setUser, setCurrentView]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() === '') {
      setNotification({ type: 'error', message: 'Please enter your name.' });
      return;
    }

    const newSession = initializeStudentSession(name.trim());
    setStudentSession(newSession);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8 text-center flex flex-col items-center min-h-screen justify-center">
      <IntervuePollTag />
      <h2 className="text-2xl font-semibold text-text-dark mb-2">
        Let&apos;s Get Started
      </h2>
      <p className="text-text-medium mb-8">
        If you&apos;re a student, you&apos;ll be able to{' '}
        <strong>submit your answers</strong>, participate in live polls, and see
        how your responses compare with your classmates
      </p>
      <form onSubmit={handleSubmit} className="w-full space-y-6">
        <div>
          <label
            htmlFor="name"
            className="block text-left text-sm font-medium text-text-dark mb-2"
          >
            Enter your Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rahul Bajaj"
            className="app-input"
            required
            autoFocus
          />
        </div>
        <button type="submit" className="app-button w-full">
          Continue
        </button>
      </form>
    </div>
  );
}

export default StudentNameEntry;
