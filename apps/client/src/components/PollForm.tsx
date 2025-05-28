import React, { useState } from 'react';
import { useSetAtom, useAtomValue } from 'jotai';
import { notificationAtom, currentPollAtom } from '../lib/state';
import { socket } from '../socket';
import { PollOption } from '../types_client';
import { PlusCircle, Trash2, Send } from 'lucide-react';

interface NewOption extends Omit<PollOption, 'id'> {
  tempId: string;
}

const PollForm = () => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<NewOption[]>([
    { tempId: '1', text: '', isCorrect: false },
    { tempId: '2', text: '', isCorrect: false },
  ]);
  const [timer, setTimer] = useState(60);
  const setNotification = useSetAtom(notificationAtom);
  const currentPoll = useAtomValue(currentPollAtom);

  const handleAddOption = () => {
    if (options.length >= 10) {
      setNotification({
        type: 'error',
        message: 'Maximum of 10 options allowed.',
      });
      return;
    }
    setOptions([
      ...options,
      { tempId: Date.now().toString(), text: '', isCorrect: false },
    ]);
  };

  const handleRemoveOption = (tempId: string) => {
    if (options.length <= 2) {
      setNotification({
        type: 'error',
        message: 'Minimum of 2 options required.',
      });
      return;
    }
    setOptions(options.filter((opt) => opt.tempId !== tempId));
  };

  const handleOptionChange = (
    tempId: string,
    field: 'text' | 'isCorrect',
    value: string | boolean,
  ) => {
    setOptions(
      options.map((opt) =>
        opt.tempId === tempId ? { ...opt, [field]: value } : opt,
      ),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) {
      setNotification({ type: 'error', message: 'Question cannot be empty.' });
      return;
    }
    if (options.some((opt) => !opt.text.trim())) {
      setNotification({
        type: 'error',
        message: 'All options must have text.',
      });
      return;
    }
    if (timer < 10 || timer > 300) {
      setNotification({
        type: 'error',
        message: 'Timer must be between 10 and 300 seconds.',
      });
      return;
    }

    const pollData = {
      question,
      options: options.map(({ text, isCorrect }) => ({ text, isCorrect })),
      timer,
    };
    socket.emit('teacher:createPoll', pollData);
    setNotification({ type: 'success', message: 'Poll created successfully!' });
    setQuestion('');
    setOptions([
      { tempId: '1', text: '', isCorrect: false },
      { tempId: '2', text: '', isCorrect: false },
    ]);
    setTimer(60);
  };

  const canCreatePoll =
    !currentPoll ||
    !currentPoll.isActive ||
    (currentPoll.timeRemaining !== undefined && currentPoll.timeRemaining <= 0);

  return (
    <form onSubmit={handleSubmit} className="card space-y-6">
      <h2 className="text-xl font-semibold text-text-dark mb-4">
        Let&apos;s Get Started
      </h2>
      <p className="text-text-medium text-sm mb-6">
        You&apos;ll have the ability to create and manage polls, ask questions, and
        monitor your students&apos; responses in real-time.
      </p>

      <div>
        <label
          htmlFor="question"
          className="block text-sm font-medium text-text-dark mb-2"
        >
          Enter your question
        </label>
        <input
          id="question"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Rahul Bajaj"
          className="app-input"
          maxLength={100}
        />
        <p className="text-xs text-gray-500 mt-1 text-right">
          {question.length}/100
        </p>
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="block text-sm font-medium text-text-dark">
            Edit Options
          </label>
          <label className="block text-sm font-medium text-text-dark">
            Is it Correct?
          </label>
        </div>
        {options.map((opt) => (
          <div key={opt.tempId} className="flex items-center space-x-2 mb-3">
            <span className="w-4 h-4 rounded-full bg-primary-medium flex-shrink-0"></span>
            <input
              type="text"
              value={opt.text}
              onChange={(e) =>
                handleOptionChange(opt.tempId, 'text', e.target.value)
              }
              placeholder={`Rahul Bajaj`}
              className="app-input flex-grow"
            />
            <div className="flex items-center">
              <input
                type="radio"
                id={`isCorrect-${opt.tempId}`}
                name="correctOption"
                checked={!!opt.isCorrect}
                onChange={(e) =>
                  handleOptionChange(opt.tempId, 'isCorrect', e.target.checked)
                }
                className="h-4 w-4 text-primary-medium focus:ring-primary-light border-gray-300 accent-primary-medium"
              />
              <label
                htmlFor={`isCorrect-${opt.tempId}`}
                className="ml-2 text-xs text-text-medium"
              >
                {opt.isCorrect ? 'Yes' : 'No'}
              </label>
            </div>
            {options.length > 2 && (
              <button
                type="button"
                onClick={() => handleRemoveOption(opt.tempId)}
                className="p-2 text-red-500 hover:text-red-700"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={handleAddOption}
          className="mt-2 text-sm text-primary-medium hover:text-primary-deep font-medium flex items-center"
          disabled={options.length >= 10}
        >
          <PlusCircle size={16} className="mr-1" /> Add More option
        </button>
      </div>

      <div>
        <label
          htmlFor="timer"
          className="block text-sm font-medium text-text-dark mb-2"
        >
          {timer} seconds ▼
        </label>
        <input
          type="range"
          min="10"
          max="300"
          step="5"
          value={timer}
          onChange={(e) => setTimer(parseInt(e.target.value, 10))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-medium"
        />
        <p className="text-xs text-gray-500 mt-1">
          Min: 10s, Max: 300s (5 mins)
        </p>
      </div>

      <button
        type="submit"
        className="app-button w-full flex items-center justify-center"
        disabled={!canCreatePoll}
      >
        <Send size={18} className="mr-2" /> Ask Question
      </button>
      {!canCreatePoll && (
        <p className="text-xs text-red-500 text-center mt-2">
          A poll is currently active. Please wait for it to end.
        </p>
      )}
    </form>
  );
};

export default PollForm;
