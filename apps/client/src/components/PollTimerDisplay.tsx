import { useEffect, useState } from 'react';
import { useAtomValue } from 'jotai';
import { currentPollAtom } from '../lib/state';

const PollTimerDisplay = () => {
  const currentPoll = useAtomValue(currentPollAtom);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (
      currentPoll &&
      currentPoll.isActive &&
      currentPoll.startTime &&
      currentPoll.timerDuration
    ) {
      const calculateTimeLeft = () => {
        const elapsed = Math.floor(
          (Date.now() - currentPoll.startTime!) / 1000,
        );
        const remaining = currentPoll.timerDuration! - elapsed;
        setTimeLeft(Math.max(0, remaining));
      };

      calculateTimeLeft();
      const intervalId = setInterval(calculateTimeLeft, 1000);
      return () => clearInterval(intervalId);
    } else if (currentPoll && !currentPoll.isActive) {
      setTimeLeft(0);
    } else {
      setTimeLeft(null);
    }
  }, [currentPoll]);

  if (timeLeft === null || !currentPoll || !currentPoll.isActive) {
    return null;
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div
      className={`flex items-center space-x-2 font-semibold px-3 py-1 rounded-full ${
        timeLeft <= 10 && timeLeft > 0
          ? 'text-red-500 bg-red-50 animate-pulse'
          : 'text-text-medium bg-gray-100'
      }`}
    >
      <span className="text-sm">
        ⏱ {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
};

export default PollTimerDisplay;
