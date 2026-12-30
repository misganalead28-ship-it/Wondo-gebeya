import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[#093A44]/95 border border-[#F3D680]/60 px-3.5 py-1.5 text-[11px] font-bold text-[#FAF6EC] shadow-lg backdrop-blur-md whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#F3D680]" />
      <span>ኢንተርኔት የለም — የተቀመጠ መረጃ እየታየ ነው</span>
    </div>
  );
}
