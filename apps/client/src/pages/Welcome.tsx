import { useState } from 'react';
import IntervuePollTag from '../components/tags/IntervuePollTag';
import { useSetAtom } from 'jotai';
import { currentViewAtom, userAtom } from '../lib/state';
import { socket } from '../socket';

function WelcomeScreen() {
  const [selectedRole, setSelectedRole] = useState<
    'student' | 'teacher' | null
  >(null);
  const setCurrentView = useSetAtom(currentViewAtom);
  const setUser = useSetAtom(userAtom);

  const handleContinue = () => {
    if (!selectedRole) return;

    setUser({
      id: '',
      name: selectedRole === 'teacher' ? 'Teacher' : '',
      role: selectedRole,
    });

    if (!socket.connected) {
      socket.connect();
    }

    if (selectedRole === 'teacher') {
      socket.emit('teacher:register');
      setCurrentView('teacherDashboard');
    } else {
      setCurrentView('studentNameEntry');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 text-center flex flex-col items-center min-h-screen justify-center">
      <IntervuePollTag />
      <h1 className="text-3xl md:text-4xl font-bold text-text-dark mb-4">
        Welcome to the <span className="font-black">Live Polling System</span>
      </h1>
      <p className="text-text-medium mb-8 max-w-lg mx-auto">
        Please select the role that best describes you to begin using the live
        polling system.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 w-full max-w-2xl">
        <div
          className={`role-card ${selectedRole === 'student' ? 'selected' : ''}`}
          onClick={() => setSelectedRole('student')}
          tabIndex={0}
          onKeyPress={(e) => e.key === 'Enter' && setSelectedRole('student')}
        >
          <h3 className="text-xl font-semibold text-text-dark mb-2">
            I&apos;m a Student
          </h3>
          <p className="text-text-medium text-sm">
            Lorem Ipsum is simply dummy text of the printing and typesetting
            industry.
          </p>
        </div>
        <div
          className={`role-card ${selectedRole === 'teacher' ? 'selected' : ''}`}
          onClick={() => setSelectedRole('teacher')}
          tabIndex={0}
          onKeyPress={(e) => e.key === 'Enter' && setSelectedRole('teacher')}
        >
          <h3 className="text-xl font-semibold text-text-dark mb-2">
            I&apos;m a Teacher
          </h3>
          <p className="text-text-medium text-sm">
            Submit answers and view live poll results in real-time.
          </p>
        </div>
      </div>
      <button
        className="app-button mt-8"
        disabled={!selectedRole}
        onClick={handleContinue}
      >
        Continue
      </button>
    </div>
  );
}

export default WelcomeScreen;
