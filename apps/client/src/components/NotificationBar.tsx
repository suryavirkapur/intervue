import { useAtom } from 'jotai';
import { notificationAtom } from '../lib/state';
import { useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

function NotificationBar() {
  const [notification, setNotification] = useAtom(notificationAtom);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000); // Auto-dismiss after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [notification, setNotification]);

  if (!notification) return null;

  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  }[notification.type];

  const Icon = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  }[notification.type];

  return (
    <div
      className={`fixed top-5 right-5 ${bgColor} text-white p-4 rounded-lg shadow-lg flex items-center space-x-3 z-[2000]`}
    >
      <Icon size={24} />
      <span>{notification.message}</span>
      <button onClick={() => setNotification(null)} className="ml-auto">
        <X size={20} />
      </button>
    </div>
  );
}

export default NotificationBar;
