import { useAtomValue, useSetAtom } from 'jotai';
import {
  currentPollAtom,
  userAtom,
  pollResultsAtom,
  showPollHistoryModalAtom,
  notificationAtom,
} from '../lib/state';
import PollForm from '../components/PollForm';
import PollResultsDisplay from '../components/PollResultsDisplay';
import IntervuePollTag from '../components/tags/IntervuePollTag';
import PollHistoryModal from '../components/PollHistoryModal';
import { socket } from '../socket';
import { History, PauseCircle } from 'lucide-react';
import PollTimerDisplay from '../components/PollTimerDisplay';

function TeacherDashboard() {
  const currentUser = useAtomValue(userAtom);
  const currentPoll = useAtomValue(currentPollAtom);
  const pollResults = useAtomValue(pollResultsAtom);
  const setShowPollHistoryModal = useSetAtom(showPollHistoryModalAtom);
  const setNotification = useSetAtom(notificationAtom);

  const handleEndPollEarly = () => {
    if (currentPoll && currentPoll.isActive) {
      if (window.confirm('Are you sure you want to end this poll early?')) {
        socket.emit('teacher:endPollEarly');
        setNotification({ type: 'info', message: 'Ending poll...' });
      }
    }
  };

  return (
    <div className="container mx-auto p-4">
      <header className="mb-8 flex flex-col items-center">
        <IntervuePollTag />
        <div className="w-full flex justify-between items-center mt-4">
          <h1 className="text-3xl font-bold text-text-dark">
            Teacher Dashboard
          </h1>
          <div>
            <button
              onClick={() => setShowPollHistoryModal(true)}
              className="px-6 py-3 rounded-full font-semibold bg-slate-600 hover:bg-slate-700 text-white focus:ring-2 focus:ring-slate-500 focus:ring-opacity-50 flex items-center transition-colors"
              title="View Poll History"
            >
              <History size={18} className="mr-2" /> History
            </button>
          </div>
        </div>
        <p className="text-text-medium self-start mt-1">
          Welcome, {currentUser?.name || 'Teacher'}! Manage your live polls
          here.
        </p>
      </header>

      {/* Main Content - Full Width */}
      <div className="max-w-4xl mx-auto">
        {!currentPoll ||
        !currentPoll.isActive ||
        (currentPoll.timeRemaining !== undefined &&
          currentPoll.timeRemaining <= 0) ? (
          <PollForm />
        ) : (
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-text-dark">
                Live Poll Results
              </h2>
              <PollTimerDisplay />
            </div>
            {pollResults && (
              <PollResultsDisplay
                poll={currentPoll}
                results={pollResults}
                isTeacherView={true}
              />
            )}
            {currentPoll.isActive && (
              <button
                onClick={handleEndPollEarly}
                className="app-button !bg-red-600 hover:!bg-red-700 focus:!ring-red-500 mt-4 w-full flex items-center justify-center"
              >
                <PauseCircle size={18} className="mr-2" /> End Poll Early
              </button>
            )}
          </div>
        )}

        {currentPoll && !currentPoll.isActive && pollResults && (
          <div className="mt-6 text-center card py-6 bg-green-50">
            <p className="text-lg text-green-700 font-semibold">
              Poll has ended. Results are final.
            </p>
            <p className="text-text-medium mt-1">
              You can now create a new poll.
            </p>
          </div>
        )}
      </div>

      <PollHistoryModal />
    </div>
  );
}

export default TeacherDashboard;
