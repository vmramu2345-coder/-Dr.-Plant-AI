import { useEffect, useRef, useState } from 'react';
import ExpoDashboard from './ExpoDashboard';
import { LanguageProvider } from './context/LanguageContext';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);
  const introVideoRef = useRef(null);

  useEffect(() => {
    if (!showIntro || !introVideoRef.current) return;
    introVideoRef.current.play().catch(() => setNeedsTap(true));
  }, [showIntro]);

  const playIntroWithSound = () => {
    if (!introVideoRef.current) return;
    introVideoRef.current.play()
      .then(() => setNeedsTap(false))
      .catch((error) => console.error('Intro video playback failed:', error));
  };

  return (
    <LanguageProvider>
      {showIntro ? (
        <div className="fixed inset-0 z-[100] flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#148e78]">
          <video
            ref={introVideoRef}
            src="/app-intro.mp4"
            autoPlay
            playsInline
            preload="auto"
            onEnded={() => setShowIntro(false)}
            onError={() => setShowIntro(false)}
            className="h-full w-full object-cover"
          />
          {needsTap && (
            <button
              type="button"
              onClick={playIntroWithSound}
              className="absolute rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-lg"
            >
              Tap to play intro with sound
            </button>
          )}
        </div>
      ) : (
        <ExpoDashboard />
      )}
    </LanguageProvider>
  );
}
