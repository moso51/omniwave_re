
import React, { useCallback, useEffect, useRef, useState } from 'react';

interface IntroScreenProps {
  onFinish: () => void;
}

const INTRO_DURATION_MS = 3200;
const OUTRO_DURATION_MS = 650;

const IntroScreen: React.FC<IntroScreenProps> = ({ onFinish }) => {
  const hasFinishedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const finish = useCallback(() => {
    if (hasFinishedRef.current) {
      return;
    }

    hasFinishedRef.current = true;
    setIsClosing(true);
    exitTimerRef.current = window.setTimeout(() => {
      onFinish();
    }, OUTRO_DURATION_MS);
  }, [onFinish]);

  useEffect(() => {
    const introTimer = window.setTimeout(finish, INTRO_DURATION_MS);

    return () => {
      window.clearTimeout(introTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [finish]);

  const screenClassName = `intro-screen${isClosing ? ' intro-screen--closing' : ''}`;

  return (
    <div className={screenClassName} role="presentation">

      <div className="intro-wave-surface" aria-hidden="true">
        <svg className="intro-wave-layer intro-wave-layer-1" viewBox="0 0 1440 480" preserveAspectRatio="none">
          <defs>
            <linearGradient id="introWaveGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.6)" />
              <stop offset="100%" stopColor="rgba(14, 165, 233, 0.0)" />
            </linearGradient>
          </defs>
          <path d="M0 320Q180 260 360 320T720 300T1080 330T1440 290V480H0Z" fill="url(#introWaveGradient1)" />
        </svg>
        <svg className="intro-wave-layer intro-wave-layer-2" viewBox="0 0 1440 480" preserveAspectRatio="none">
          <defs>
            <linearGradient id="introWaveGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.5)" />
              <stop offset="100%" stopColor="rgba(14, 165, 233, 0.0)" />
            </linearGradient>
          </defs>
          <path d="M0 340Q210 280 420 340T840 310T1260 350T1440 320V480H0Z" fill="url(#introWaveGradient2)" />
        </svg>
        <svg className="intro-wave-layer intro-wave-layer-3" viewBox="0 0 1440 480" preserveAspectRatio="none">
          <defs>
            <linearGradient id="introWaveGradient3" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(244, 114, 182, 0.35)" />
              <stop offset="100%" stopColor="rgba(14, 165, 233, 0.0)" />
            </linearGradient>
          </defs>
          <path d="M0 360Q240 310 480 360T960 330T1440 360V480H0Z" fill="url(#introWaveGradient3)" />
        </svg>
      </div>
      <div className="intro-wave-ripple intro-wave-ripple-1" aria-hidden="true" />
      <div className="intro-wave-ripple intro-wave-ripple-2" aria-hidden="true" />
      <div className="intro-wave-ripple intro-wave-ripple-3" aria-hidden="true" />
      <div className="intro-content">
        <div className="intro-crest-badge">
          Wave Sequencer <span>v3</span>
        </div>
        <div className="intro-wordmark">
          Omni<span>Wave</span>
        </div>
        <p className="intro-tagline">
          Wave-driven workspaces for evolving musicianship
        </p>
        <div className="intro-points" aria-hidden="true">
          <span className="intro-point">Dynamic Tide Layouts</span>
          <span className="intro-point">Fluid Practice Trails</span>
          <span className="intro-point">AI Resonance Engine</span>
        </div>
        <div className="intro-progress" aria-hidden="true">
          <span className="intro-progress-pool">
            <span className="intro-progress-wave" />
          </span>
        </div>
      </div>
    </div>
  );
};

export default IntroScreen;



