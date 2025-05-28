import { Poll, PollResultDisplayItem } from '../types_client';
import { CheckCircle } from 'lucide-react';

interface PollResultsDisplayProps {
  poll: Poll;
  results: Record<string, number>;
  isTeacherView?: boolean;
}

function PollResultsDisplay({
  poll,
  results,
  isTeacherView = false,
}: PollResultsDisplayProps) {
  const totalVotes = Object.values(results).reduce(
    (sum, count) => sum + count,
    0,
  );

  const displayItems: PollResultDisplayItem[] = poll.options.map((opt) => {
    const count = results[opt.id] || 0;
    const percentage =
      totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
    return { ...opt, count, percentage };
  });

  return (
    <div className="space-y-4 my-6">
      {!isTeacherView && (
        <div className="mb-4">
          <h3 className="text-sm text-text-medium mb-1">Question 1</h3>
          <h2 className="text-xl font-semibold text-text-dark">
            {poll.question}
          </h2>
        </div>
      )}

      {displayItems.length > 0 ? (
        displayItems.map((item) => (
          <div key={item.id} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium text-text-dark flex items-center">
                <span className="w-4 h-4 rounded-full bg-primary-medium mr-3"></span>
                {item.text}
                {isTeacherView && item.isCorrect && (
                  <CheckCircle size={16} className="ml-2 text-green-500" />
                )}
              </span>
              <span className="text-sm font-semibold text-text-dark">
                {item.percentage}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-primary-medium h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${item.percentage}%` }}
              ></div>
            </div>
          </div>
        ))
      ) : (
        <p className="text-text-medium">No options available for this poll.</p>
      )}

      {!isTeacherView && (
        <p className="text-center text-text-medium mt-6">
          Wait for the teacher to ask a new question.
        </p>
      )}
    </div>
  );
}

export default PollResultsDisplay;
