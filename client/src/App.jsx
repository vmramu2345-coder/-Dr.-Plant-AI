import { useEffect, useRef, useState } from 'react';
import ExpoDashboard from './ExpoDashboard';
import { LanguageProvider } from './context/LanguageContext';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const introVideoRef = useRef(null);

  useEffect(() => {
    if (!showIntro || !introVideoRef.current) return;
    const video = introVideoRef.current;
    video.muted = false;
    video.play().catch((audioError) => {
      console.warn('Browser blocked intro autoplay with sound; continuing muted.', audioError);
      video.muted = true;
      video.play().catch((playbackError) => {
        console.error('Intro video playback failed:', playbackError);
      });
    });
  }, [showIntro]);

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
            className="h-full w-full object-contain"
          />
        </div>
      ) : (
        <ExpoDashboard />
      )}
    </LanguageProvider>
  );
}
