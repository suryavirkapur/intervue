import { useState, useEffect, useRef } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  chatMessagesAtom,
  isChatOpenAtom,
  userAtom,
  notificationAtom,
  participantsAtom,
} from '../lib/state';
import { socket } from '../socket';
import {
  MessageSquare,
  Send,
  X,
  Minimize2,
  Maximize2,
  Users,
  UserX,
} from 'lucide-react';

function ChatPopup() {
  const [isChatOpen, setIsChatOpen] = useAtom(isChatOpenAtom);
  const messages = useAtomValue(chatMessagesAtom);
  const participants = useAtomValue(participantsAtom);
  const currentUser = useAtomValue(userAtom);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'participants'>('chat');
  const setNotification = useSetAtom(notificationAtom);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isChatOpen, isMinimized]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !currentUser) return;

    if (newMessage.length > 200) {
      setNotification({
        type: 'error',
        message: 'Message too long (max 200 chars).',
      });
      return;
    }

    socket.emit('chat:sendMessage', { message: newMessage.trim() });
    setNewMessage('');
  };

  const handleKickStudent = (studentId: string, studentName: string) => {
    if (window.confirm(`Are you sure you want to kick ${studentName}?`)) {
      socket.emit('teacher:kickStudent', { studentIdToKick: studentId });
      setNotification({
        type: 'info',
        message: `Attempting to kick ${studentName}...`,
      });
    }
  };

  if (!isChatOpen) {
    return (
      <button
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-5 right-5 app-button rounded-full !p-4 shadow-lg z-[100]"
        title="Open Chat"
      >
        <MessageSquare size={24} />
      </button>
    );
  }

  return (
    <div
      className={`fixed bottom-5 right-5 w-80 sm:w-96 bg-white rounded-lg shadow-xl border border-gray-300 flex flex-col z-[100] transition-all duration-300 ${
        isMinimized ? 'h-12 overflow-hidden' : 'h-[32rem] sm:h-[36rem]'
      }`}
    >
      {/* Header */}
      <div
        className="bg-primary-medium text-text-light p-3 flex justify-between items-center rounded-t-lg cursor-pointer"
        onClick={() => setIsMinimized(!isMinimized)}
      >
        <h3 className="font-semibold text-lg flex items-center">
          <MessageSquare size={20} className="mr-2" />
          {activeTab === 'chat'
            ? 'Live Chat'
            : `Participants (${participants.length})`}
        </h3>
        <div className="flex items-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMinimized(!isMinimized);
            }}
            className="text-inherit hover:bg-white/20 p-1 rounded"
            title={isMinimized ? 'Maximize' : 'Minimize'}
          >
            {isMinimized ? <Maximize2 size={18} /> : <Minimize2 size={18} />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsChatOpen(false);
            }}
            className="text-inherit hover:bg-white/20 p-1 rounded ml-1"
            title="Close Chat"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-2 px-4 text-sm font-medium ${
                activeTab === 'chat'
                  ? 'text-primary-medium border-b-2 border-primary-medium'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Chat
            </button>
            {currentUser?.role === 'teacher' && (
              <button
                onClick={() => setActiveTab('participants')}
                className={`flex-1 py-2 px-4 text-sm font-medium ${
                  activeTab === 'participants'
                    ? 'text-primary-medium border-b-2 border-primary-medium'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Users size={16} className="inline mr-1" />
                Participants
              </button>
            )}
          </div>

          {/* Content Area */}
          <div className="flex-grow overflow-hidden">
            {activeTab === 'chat' ? (
              <>
                {/* Chat Messages */}
                <div className="h-full p-3 space-y-3 overflow-y-auto custom-scrollbar">
                  {messages.length === 0 && (
                    <p className="text-center text-sm text-gray-500 py-4">
                      No messages yet. Start a conversation!
                    </p>
                  )}
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.senderId === socket.id
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] p-2.5 rounded-lg shadow-sm text-sm ${
                          msg.senderId === socket.id
                            ? 'bg-primary-light text-text-light rounded-br-none'
                            : 'bg-gray-200 text-text-dark rounded-bl-none'
                        }`}
                      >
                        <p className="text-xs font-semibold mb-0.5 opacity-90">
                          {msg.senderName}{' '}
                          {msg.senderType === 'teacher' && (
                            <span className="text-xs opacity-80">
                              (Teacher)
                            </span>
                          )}
                        </p>
                        <p className="break-words">{msg.message}</p>
                        <p className="text-xs opacity-70 mt-1 text-right">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </>
            ) : (
              <>
                {/* Participants List */}
                <div className="h-full p-3 overflow-y-auto custom-scrollbar">
                  {participants.length > 0 ? (
                    <ul className="space-y-2">
                      {participants.map((student) => (
                        <li
                          key={student.uniqueStudentId}
                          className="flex justify-between items-center p-2 bg-gray-50 rounded-md hover:bg-gray-100"
                        >
                          <span className="text-text-medium text-sm">
                            {student.name}
                          </span>
                          {currentUser?.role === 'teacher' && (
                            <button
                              onClick={() =>
                                handleKickStudent(student.id, student.name)
                              }
                              className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition-colors"
                              title={`Kick ${student.name}`}
                            >
                              <UserX size={14} />
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-text-medium text-sm text-center py-4">
                      No students have joined yet.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Message Input (only show for chat tab) */}
          {activeTab === 'chat' && (
            <form
              onSubmit={handleSendMessage}
              className="p-3 border-t border-gray-200 flex items-center"
            >
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="app-input flex-grow !rounded-r-none !py-2 text-sm"
                maxLength={200}
              />
              <button
                type="submit"
                className="app-button !rounded-l-none !px-3 !py-2"
                title="Send Message"
              >
                <Send size={20} />
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}

export default ChatPopup;
