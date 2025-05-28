import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  currentPollAtom,
  hasAnsweredAtom,
  notificationAtom,
} from '../lib/state';
import { socket } from '../socket';
import PollTimerDisplay from './PollTimerDisplay';

function PollDisplay() {
  const currentPoll = useAtomValue(currentPollAtom);
  const setHasAnswered = useSetAtom(hasAnsweredAtom);
  const setNotification = useSetAtom(notificationAtom);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  if (!currentPoll || !currentPoll.isActive) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-medium mx-auto mb-4"></div>
        <p className="text-text-medium text-lg">
          Wait for the teacher to ask questions..
        </p>
      </div>
    );
  }

  const handleSubmitAnswer = () => {
    if (!selectedOptionId) {
      setNotification({ type: 'error', message: 'Please select an option.' });
      return;
    }
    socket.emit('student:answerPoll', {
      pollId: currentPoll.id,
      optionId: selectedOptionId,
    });
    setHasAnswered(true);
    setNotification({
      type: 'success',
      message: 'Your answer has been submitted!',
    });
  };

  return (
    <div className="card my-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-sm text-text-medium mb-1">Question 1</h3>
          <h2 className="text-xl md:text-2xl font-semibold text-text-dark">
            {currentPoll.question}
          </h2>
        </div>
        <PollTimerDisplay />
      </div>

      <div className="space-y-3 mb-6">
        {currentPoll.options.map((option) => (
          <label
            key={option.id}
            className={`block p-4 border rounded-lg cursor-pointer transition-all flex items-center
                        ${
                          selectedOptionId === option.id
                            ? 'border-primary-medium bg-primary-medium/10 ring-2 ring-primary-medium'
                            : 'border-gray-300 hover:border-primary-light'
                        }`}
          >
            <input
              type="radio"
              name="pollOption"
              value={option.id}
              checked={selectedOptionId === option.id}
              onChange={() => setSelectedOptionId(option.id)}
              className="w-4 h-4 text-primary-medium focus:ring-primary-light border-gray-300 mr-3"
            />
            <span className="text-text-dark font-medium">{option.text}</span>
          </label>
        ))}
      </div>

      <button
        onClick={handleSubmitAnswer}
        disabled={!selectedOptionId}
        className="app-button w-full"
      >
        Submit
      </button>
    </div>
  );
}

export default PollDisplay;
