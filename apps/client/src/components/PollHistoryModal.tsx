import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  pastPollsAtom,
  showPollHistoryModalAtom,
  notificationAtom,
} from '../lib/state';
import PollResultsDisplay from './PollResultsDisplay';
import { X, ListCollapse, Trash2 } from 'lucide-react';
import { socket } from '../socket';

const PollHistoryModal = () => {
  const [showModal, setShowModal] = useAtom(showPollHistoryModalAtom);
  const pastPolls = useAtomValue(pastPollsAtom);
  const setNotification = useSetAtom(notificationAtom);

  if (!showModal) return null;

  const handleClearHistory = () => {
    if (
      window.confirm(
        'Are you sure you want to clear all poll history? This will also clear any active poll.',
      )
    ) {
      socket.emit('teacher:clearPolls');
      setNotification({ type: 'info', message: 'Clearing poll history...' });
      setShowModal(false);
    }
  };

  return (
    // Modal styling using Tailwind utilities
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[1000] p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col p-6">
        <div className="flex justify-between items-center mb-4">
          {/* text-text-dark and text-primary-medium from theme */}
          <h2 className="text-2xl font-semibold text-text-dark flex items-center">
            <ListCollapse size={24} className="mr-2 text-primary-medium" />
            Poll History
          </h2>
          <div className="flex items-center gap-2">
            {pastPolls.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="p-2 text-red-500 hover:text-red-700 rounded-full hover:bg-red-100 transition-colors"
                title="Clear All Poll History"
              >
                <Trash2 size={20} />
              </button>
            )}
            <button
              onClick={() => setShowModal(false)}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
              title="Close history"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        {pastPolls.length > 0 ? (
          // custom-scrollbar from App.css global styles
          <div className="space-y-6 overflow-y-auto custom-scrollbar pr-2 flex-grow">
            {pastPolls
              .slice()
              .reverse()
              .map((poll, index) => (
                <div
                  key={poll.id}
                  className="border border-gray-200 p-4 rounded-lg shadow-sm bg-gray-50"
                >
                  <h3 className="text-sm text-gray-500 mb-2">
                    Poll {pastPolls.length - index} (Created:{' '}
                    {new Date(poll.startTime || Date.now()).toLocaleString()})
                  </h3>
                  <PollResultsDisplay
                    poll={poll}
                    results={poll.results}
                    isTeacherView={true}
                  />
                </div>
              ))}
          </div>
        ) : (
          // text-text-medium from theme
          <p className="text-text-medium py-8 text-center">
            No past polls to display.
          </p>
        )}
      </div>
    </div>
  );
};

export default PollHistoryModal;
