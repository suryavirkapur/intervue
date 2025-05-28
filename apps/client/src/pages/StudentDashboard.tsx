import { useAtomValue } from 'jotai';
import {
  currentPollAtom,
  userAtom,
  hasAnsweredAtom,
  pollResultsAtom,
} from '../lib/state';
import PollDisplay from '../components/PollDisplay';
import PollResultsDisplay from '../components/PollResultsDisplay';
import IntervuePollTag from '../components/tags/IntervuePollTag';

function StudentDashboard() {
  const currentUser = useAtomValue(userAtom);
  const currentPoll = useAtomValue(currentPollAtom);
  const hasAnswered = useAtomValue(hasAnsweredAtom);
  const pollResults = useAtomValue(pollResultsAtom);

  return (
    <div className="container mx-auto p-4">
      <header className="mb-8 text-center">
        <IntervuePollTag />
        <h1 className="text-3xl font-bold text-text-dark">
          Welcome, {currentUser?.name || 'Student'}!
        </h1>
        <p className="text-text-medium">
          You are now connected to the live polling session.
        </p>
      </header>

      {/* Active Poll Display */}
      {currentPoll && currentPoll.isActive && !hasAnswered && <PollDisplay />}

      {/* Poll Results Display */}
      {((currentPoll && !currentPoll.isActive) ||
        (currentPoll && hasAnswered)) &&
        pollResults && (
          <>
            <PollResultsDisplay poll={currentPoll} results={pollResults} />
            {!currentPoll.isActive && (
              <p className="text-text-medium text-center py-4">
                The poll has ended. Waiting for the next question.
              </p>
            )}
          </>
        )}

      {/* Waiting State */}
      {!currentPoll && (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-medium mx-auto mb-4"></div>
          <p className="text-text-medium text-lg">
            Wait for the teacher to ask questions..
          </p>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
