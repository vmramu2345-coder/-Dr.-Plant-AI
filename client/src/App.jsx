import { useEffect, useRef, useState } from 'react';
import ExpoDashboard from './ExpoDashboard';
import { LanguageProvider } from './context/LanguageContext';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const introVideoRef = useRef(null);

  useEffect(() => {
    if (!showIntro || !introVideoRef.current) return;
    introVideoRef.current.play().catch(() => setShowIntro(false));
  }, [showIntro]);

  return (
    <LanguageProvider>
      {showIntro ? (
        <div className="fixed inset-0 z-[100] flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#12ad93]">
          <video
            ref={introVideoRef}
            src="/app-intro.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => setShowIntro(false)}
            onError={() => setShowIntro(false)}
            className="h-full w-full object-contain"
          />
        </div>
      ) : (
        <ExpoDashboard />
      )}
    </LanguageProvider>
  );
}
