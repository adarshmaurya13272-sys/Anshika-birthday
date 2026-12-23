import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SCENES } from '../data/birthdayData';

interface FloatingNavProps {
  activeSceneId: string;
  musicOn: boolean;
  motionPaused: boolean;
  systemReducedMotion: boolean;
  onToggleMusic: () => void;
  onToggleMotion: () => void;
  onNavigate: (id: string) => void;
}

export function FloatingNav({
  activeSceneId,
  musicOn,
  motionPaused,
  systemReducedMotion,
  onToggleMusic,
  onToggleMotion,
  onNavigate,
}: FloatingNavProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-3 pt-3 sm:px-6 sm:pt-5">
      {/* Subtle brand monogram pill */}
      <button
        type="button"
        onClick={() => onNavigate('welcome')}
        className="glass-pill pointer-events-auto flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-ink transition-colors hover:text-rose-deep"
        aria-label="Return to top — A Little World for Anshika"
      >
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 rounded-full bg-gradient-to-br from-blush-300 to-lavender-200"
        />
        <span className="font-serif italic tracking-wide">For Anshika</span>
      </button>

      {/* Scene navigation dots — hidden on tiny screens to keep layout airy */}
      <nav
        aria-label="Birthday story scenes"
        className="glass-pill pointer-events-auto hidden items-center gap-1.5 rounded-full px-3 py-2 md:flex"
      >
        {SCENES.map((scene) => {
          const isCurrent = activeSceneId === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onNavigate(scene.id)}
              aria-label={`Go to ${scene.label} scene`}
              aria-current={isCurrent ? 'step' : undefined}
              title={scene.label}
              className="group flex h-6 w-6 items-center justify-center rounded-full"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'h-2.5 w-6 bg-gradient-to-r from-rose-accent to-lavender-deep'
                    : 'h-2 w-2 bg-blush-300/80 group-hover:scale-125 group-hover:bg-rose-accent'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Accessibility motion toggle + optional Web Audio music toggle */}
      <div className="pointer-events-auto flex items-center gap-2">
        {!systemReducedMotion && (
          <button
            type="button"
            onClick={onToggleMotion}
            aria-label={motionPaused ? 'Play ambient petal animations' : 'Pause ambient petal animations'}
            title={motionPaused ? 'Play animations' : 'Pause animations'}
            className="glass-pill flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-ink transition-colors hover:text-rose-deep"
          >
            {motionPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{motionPaused ? 'Play' : 'Pause'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMusic}
          aria-pressed={musicOn}
          aria-label={musicOn ? 'Mute ambient birthday melody' : 'Play gentle ambient birthday melody'}
          title={musicOn ? 'Mute music' : 'Play gentle music'}
          className={`glass-pill flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors ${
            musicOn ? 'text-rose-deep ring-1 ring-blush-300/70' : 'text-ink hover:text-rose-deep'
          }`}
        >
          {musicOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          <span className="hidden sm:inline">{musicOn ? 'Music On' : 'Music'}</span>
        </button>
      </div>
    </header>
  );
}
