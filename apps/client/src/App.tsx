import './App.css';
import { useAtom, useSetAtom } from 'jotai';
import {
  currentViewAtom,
  userAtom,
  currentPollAtom,
  pollResultsAtom,
  participantsAtom,
  chatMessagesAtom,
  pastPollsAtom,
  notificationAtom,
  hasAnsweredAtom,
  studentSessionAtom,
} from './lib/state';
import WelcomeScreen from './pages/Welcome';
import StudentNameEntry from './pages/StudentNameEntry';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import KickedPage from './pages/KickedPage';
import { socket } from './socket';
import { useEffect } from 'react';
import { ChatMessage, Poll, ActiveStudentInfo } from './types_client';
import NotificationBar from './components/NotificationBar';
import ChatPopup from './components/ChatPopup';

const App = () => {
  const [currentView, setCurrentView] = useAtom(currentViewAtom);
  const [user, setUser] = useAtom(userAtom);
  const studentSession = useAtom(studentSessionAtom)[0];

  const setCurrentPoll = useSetAtom(currentPollAtom);
  const setPollResults = useSetAtom(pollResultsAtom);
  const setParticipants = useSetAtom(participantsAtom);
  const setChatMessages = useSetAtom(chatMessagesAtom);
  const setPastPolls = useSetAtom(pastPollsAtom);
  const setNotification = useSetAtom(notificationAtom);
  const setHasAnswered = useSetAtom(hasAnsweredAtom);

  useEffect(() => {
    // Socket event listeners
    function onConnect() {
      console.log('App connected to socket');
      if (user?.role === 'teacher' && user.id) {
        socket.emit('teacher:register');
      } else if (
        user?.role === 'student' &&
        user.name &&
        user.uniqueStudentId
      ) {
        socket.emit('student:join', {
          name: user.name,
          uniqueStudentId: user.uniqueStudentId,
        });
      }
    }

    function onPollNew(poll: Poll) {
      setCurrentPoll(poll);
      setPollResults(poll.results);
      setHasAnswered(false);
      setCurrentView(
        user?.role === 'teacher' ? 'teacherDashboard' : 'studentDashboard',
      );
      setNotification({ type: 'info', message: 'New poll started!' });
    }

    function onPollCurrent(poll: Poll) {
      setCurrentPoll(poll);
      setPollResults(poll.results);
    }

    function onPollResultsUpdate(data: {
      pollId: string;
      results: Record<string, number>;
      options: Poll['options'];
      question: string;
      isFinal: boolean;
    }) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (currentPollAtom && data.pollId === (currentPollAtom as any)?.id) {
        setPollResults(data.results);
        if (data.isFinal) {
          setCurrentPoll((prev) =>
            prev ? { ...prev, isActive: false, results: data.results } : null,
          );
        }
      } else if (data.isFinal && !currentPollAtom) {
        setCurrentPoll({
          id: data.pollId,
          question: data.question,
          options: data.options,
          results: data.results,
          isActive: false,
          timerDuration: 0,
          answeredStudents: new Set(),
          creatorId: '',
        });
        setPollResults(data.results);
      }
    }

    function onPollEnded(data: {
      pollId: string;
      results: Record<string, number>;
      options: Poll['options'];
      question: string;
    }) {
      setNotification({ type: 'info', message: 'Poll has ended.' });
      setCurrentPoll((prev) => {
        if (prev && prev.id === data.pollId) {
          return { ...prev, isActive: false, results: data.results };
        }
        return {
          id: data.pollId,
          question: data.question,
          options: data.options,
          results: data.results,
          isActive: false,
          timerDuration: 0,
          answeredStudents: new Set(),
          creatorId: '',
        };
      });
      setPollResults(data.results);
    }

    function onPollEndedByTimer(pollId: string) {
      setCurrentPoll((prev) =>
        prev && prev.id === pollId ? { ...prev, isActive: false } : prev,
      );
    }

    function onParticipantsUpdate(participants: ActiveStudentInfo[]) {
      setParticipants(participants);
    }

    function onChatNewMessage(message: ChatMessage) {
      setChatMessages((prev) => [...prev, message]);
    }

    function onChatHistory(messages: ChatMessage[]) {
      setChatMessages(messages);
    }

    function onStudentKicked() {
      setNotification({
        type: 'error',
        message: 'You have been kicked from the poll.',
      });
      setCurrentPoll(null);
      setPollResults(null);
      setUser(null);
      sessionStorage.removeItem('studentSessionData');
      socket.disconnect();
      setCurrentView('kicked');
    }

    function onTeacherRegistered({ teacherId }: { teacherId: string }) {
      setUser((prev) =>
        prev
          ? { ...prev, id: teacherId }
          : { id: teacherId, name: 'Teacher', role: 'teacher' },
      );
    }

    function onStudentJoined({
      studentId,
      name,
    }: {
      studentId: string;
      name: string;
    }) {
      if (
        user &&
        user.role === 'student' &&
        user.name === name &&
        studentSession?.uniqueStudentId === user.uniqueStudentId
      ) {
        setUser((prev) => (prev ? { ...prev, id: studentId } : null));
      }
    }

    function onPollHistory(polls: Poll[]) {
      setPastPolls(polls);
    }

    function onPollCleared() {
      setCurrentPoll(null);
      setPollResults(null);
      setPastPolls([]);
      setNotification({
        type: 'info',
        message: 'All polls have been cleared by the teacher.',
      });
      if (user?.role === 'student') {
        setCurrentView('studentDashboard');
      }
    }

    function onError(error: { message: string }) {
      setNotification({ type: 'error', message: error.message });
    }

    socket.on('connect', onConnect);
    socket.on('poll:new', onPollNew);
    socket.on('poll:current', onPollCurrent);
    socket.on('poll:resultsUpdate', onPollResultsUpdate);
    socket.on('poll:ended', onPollEnded);
    socket.on('poll:endedByTimer', onPollEndedByTimer);
    socket.on('participants:update', onParticipantsUpdate);
    socket.on('chat:newMessage', onChatNewMessage);
    socket.on('chat:history', onChatHistory);
    socket.on('student:kicked', onStudentKicked);
    socket.on('teacher:registered', onTeacherRegistered);
    socket.on('student:joined', onStudentJoined);
    socket.on('poll:history', onPollHistory);
    socket.on('poll:cleared', onPollCleared);
    socket.on('error', onError);

    if (
      (user?.role === 'teacher' ||
        (user?.role === 'student' && user.name && user.uniqueStudentId)) &&
      !socket.connected
    ) {
      socket.connect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('poll:current', onPollCurrent);
      socket.off('poll:resultsUpdate', onPollResultsUpdate);
      socket.off('poll:ended', onPollEnded);
      socket.off('poll:endedByTimer', onPollEndedByTimer);
      socket.off('participants:update', onParticipantsUpdate);
      socket.off('chat:newMessage', onChatNewMessage);
      socket.off('chat:history', onChatHistory);
      socket.off('student:kicked', onStudentKicked);
      socket.off('teacher:registered', onTeacherRegistered);
      socket.off('student:joined', onStudentJoined);
      socket.off('poll:history', onPollHistory);
      socket.off('poll:cleared', onPollCleared);
      socket.off('error', onError);
    };
  }, [
    user,
    setUser,
    setCurrentPoll,
    setPollResults,
    setParticipants,
    setChatMessages,
    setPastPolls,
    setNotification,
    setCurrentView,
    setHasAnswered,
    studentSession,
  ]);

  const renderView = () => {
    switch (currentView) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'studentNameEntry':
        return <StudentNameEntry />;
      case 'teacherDashboard':
        return <TeacherDashboard />;
      case 'studentDashboard':
        return <StudentDashboard />;
      case 'kicked':
        return <KickedPage />;
      default:
        return <WelcomeScreen />;
    }
  };

  return (
    <div className="container mx-auto p-4 font-sora">
      <NotificationBar />
      {renderView()}
      {(user?.role === 'teacher' || user?.role === 'student') &&
        currentView !== 'kicked' &&
        currentView !== 'welcome' &&
        currentView !== 'studentNameEntry' && <ChatPopup />}
    </div>
  );
};

export default App;
