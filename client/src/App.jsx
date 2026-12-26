import { useEffect, useRef, useState } from 'react';
import ExpoDashboard from './ExpoDashboard';
import { LanguageProvider } from './context/LanguageContext';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [isIntroMuted, setIsIntroMuted] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);
  const introVideoRef = useRef(null);

  useEffect(() => {
    if (!showIntro || !introVideoRef.current) return;
    introVideoRef.current.muted = true;
    introVideoRef.current.play()
      .then(() => setNeedsTap(false))
      .catch((error) => {
        console.error('Intro video playback failed:', error);
        setNeedsTap(true);
      });
  }, [showIntro]);

  const toggleIntroSound = () => {
    if (!introVideoRef.current) return;
    const nextMuted = !isIntroMuted;
    introVideoRef.current.muted = nextMuted;
    setIsIntroMuted(nextMuted);
    if (!nextMuted) {
      introVideoRef.current.play().catch((error) => {
        introVideoRef.current.muted = true;
        setIsIntroMuted(true);
        console.error('Intro video sound could not be enabled:', error);
      });
    }
  };

  const playIntro = () => {
    const video = introVideoRef.current;
    if (!video) return;
    video.play()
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
            muted
            playsInline
            preload="auto"
            onEnded={() => setShowIntro(false)}
            onError={() => setShowIntro(false)}
            className="h-full w-full object-contain"
          />
          {needsTap && (
            <button
              type="button"
              onClick={playIntro}
              className="absolute rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-lg"
            >
              Play intro
            </button>
          )}
          {!needsTap && (
            <button
              type="button"
              onClick={toggleIntroSound}
              className="absolute bottom-4 right-4 rounded-full bg-slate-950/60 px-4 py-2 text-xs font-bold text-white shadow-lg"
            >
              {isIntroMuted ? 'Enable sound' : 'Mute sound'}
            </button>
          )}
        </div>
      ) : (
        <ExpoDashboard />
      )}
    </LanguageProvider>
  );
}
