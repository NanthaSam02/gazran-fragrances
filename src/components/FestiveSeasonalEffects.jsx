import { useEffect, useState } from "react";
import { ENABLE_CHRISTMAS_THEME } from "../config/seasonalTheme";
import { christmasChimes } from "../utils/christmasChimes";

const CHIMES_MUTED_KEY = "gazran_xmas_chimes_muted";
const CHIMES_PLAYED_KEY = "gazran_xmas_chimes_played";
const SNOWFLAKE_COUNT = 92;

// Deterministic flake specs (pure at render time, zero randomness in component body)
const SNOWFLAKES = Array.from({ length: SNOWFLAKE_COUNT }, (_, idx) => {
  const left = ((idx * 17.3 + (idx % 5) * 3.7) % 98) + 1;
  const size = 3.2 + ((idx * 13) % 45) / 10; // 3.2px – 7.6px
  const duration = 7.5 + ((idx * 19) % 85) / 10; // 7.5s – 15.9s
  const delay = -(((idx * 11.7) % 160) / 10); // Staggered initial drop positions
  const drift = ((idx % 2 === 0 ? 1 : -1) * (16 + ((idx * 7) % 28))).toFixed(1);
  const opacity = (0.72 + ((idx % 4) * 0.06)).toFixed(2);
  const variant = idx % 7 === 0 ? "crystal" : idx % 3 === 0 ? "gold" : "snow";

  return {
    id: idx,
    variant,
    style: {
      left: `${left.toFixed(1)}%`,
      width: `${size.toFixed(1)}px`,
      height: `${size.toFixed(1)}px`,
      fontSize: `${(size * 2.15).toFixed(1)}px`,
      animationDuration: `${duration.toFixed(1)}s`,
      animationDelay: `${delay.toFixed(1)}s`,
      "--flake-drift": `${drift}px`,
      "--flake-opacity": opacity,
    },
  };
});

function readBoolSession(key) {
  try {
    return sessionStorage.getItem(key) === "true";
  } catch {
    return false;
  }
}

function writeBoolSession(key, value) {
  try {
    sessionStorage.setItem(key, value ? "true" : "false");
  } catch {
    // Ignore storage errors
  }
}

export default function FestiveSeasonalEffects() {
  const [isMuted, setIsMuted] = useState(() => readBoolSession(CHIMES_MUTED_KEY));
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME) return undefined;

    christmasChimes.onStateChange = (playing) => {
      setIsPlaying(playing);
    };

    const alreadyPlayed = readBoolSession(CHIMES_PLAYED_KEY);
    let listenersAttached = false;

    const cleanupListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    const tryStartChimes = async () => {
      if (readBoolSession(CHIMES_MUTED_KEY) || readBoolSession(CHIMES_PLAYED_KEY)) {
        cleanupListeners();
        return;
      }
      const started = await christmasChimes.play({ allowSuspendedResume: true });
      if (started) {
        writeBoolSession(CHIMES_PLAYED_KEY, true);
        cleanupListeners();
      }
    };

    function handleFirstInteraction() {
      void tryStartChimes();
    }

    if (!isMuted && !alreadyPlayed) {
      // Try gentle autoplay immediately; if blocked by browser policy, play cleanly on first interaction
      void christmasChimes.play({ allowSuspendedResume: false }).then((started) => {
        if (started) {
          writeBoolSession(CHIMES_PLAYED_KEY, true);
        } else {
          listenersAttached = true;
          window.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
          window.addEventListener("keydown", handleFirstInteraction, { passive: true });
        }
      });
    }

    return () => {
      cleanupListeners();
      christmasChimes.onStateChange = null;
      christmasChimes.stop();
    };
  }, [isMuted]);

  if (!ENABLE_CHRISTMAS_THEME) return null;

  const handleToggleAudio = async () => {
    if (isPlaying) {
      christmasChimes.stop();
      setIsMuted(true);
      writeBoolSession(CHIMES_MUTED_KEY, true);
      return;
    }

    setIsMuted(false);
    writeBoolSession(CHIMES_MUTED_KEY, false);
    writeBoolSession(CHIMES_PLAYED_KEY, true);
    await christmasChimes.play({ allowSuspendedResume: true });
  };

  return (
    <>
      {/* Viewport-wide non-blocking snowfall overlay */}
      <div className="gz-festive-snow-viewport" aria-hidden="true">
        {SNOWFLAKES.map((flake) => (
          <span
            key={flake.id}
            className={`gz-snow-flake is-${flake.variant}`}
            style={flake.style}
          >
            {flake.variant === "crystal" ? "❄" : null}
          </span>
        ))}
      </div>

      {/* Unobtrusive Festive Chimes Toggle / 10s Replay Pill */}
      <button
        type="button"
        onClick={handleToggleAudio}
        className={`gz-festive-audio-pill ${isPlaying ? "is-playing" : ""}`}
        aria-label={
          isPlaying
            ? "Mute festive Jingle Bells chimes"
            : isMuted
            ? "Unmute and play festive chimes for 10 seconds"
            : "Replay Jingle Bells chimes for 10 seconds"
        }
        title={isPlaying ? "Mute festive chimes" : "Play Jingle Bells chimes (10s)"}
      >
        <span className="gz-audio-note-icon" aria-hidden="true">
          {isPlaying ? "♫" : "♪"}
        </span>
        <span>
          {isPlaying ? "Mute Chimes" : isMuted ? "Chimes Off" : "Jingle Chimes"}
        </span>
      </button>
    </>
  );
}
