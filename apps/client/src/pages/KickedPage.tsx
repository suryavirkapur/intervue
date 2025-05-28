import IntervuePollTag from '../components/tags/IntervuePollTag';
import { ShieldAlert } from 'lucide-react';

function KickedPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-8 text-center flex flex-col items-center min-h-screen justify-center">
      <IntervuePollTag />
      <ShieldAlert size={64} className="text-red-500 mb-6" />
      <h1 className="text-3xl font-bold text-red-600 mb-4">
        You&apos;ve been Kicked out!
      </h1>
      <p className="text-text-medium mb-8">
        Looks like the teacher has removed you from the poll system.
        <br />
        Please close this tab or try joining a different session if applicable.
      </p>
      {/* Optionally, a button to go back to welcome, but session is cleared */}
    </div>
  );
}

export default KickedPage;
