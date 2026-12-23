import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowDown,
  Expand,
  Gift,
  GraduationCap,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  GIFT_WISH_HIGHLIGHTS,
  LETTER_CLOSING,
  LETTER_PARAGRAPHS,
  LETTER_SALUTATION,
  MEMORY_PHOTOS,
  SCENES,
} from './data/birthdayData';
import { ambientAudio } from './utils/ambientAudio';
import { FloatingPetalsCanvas } from './components/FloatingPetalsCanvas';
import { FloatingNav } from './components/FloatingNav';
import { ConfettiBurstCanvas } from './components/ConfettiBurstCanvas';
import { PhotoLightbox } from './components/PhotoLightbox';
import {
  ChapterDivider,
  CornerSprig,
  EndingGardenHorizon,
  PastelBlossom,
  PastelButterfly,
} from './components/Botanicals';
import { ErrorBoundary } from './components/ErrorBoundary';

// Code-split Three.js 3D scenes so Scene 1 renders instantaneously on slow networks
const FloralScene3D = lazy(() => import('./components/FloralScene3D'));
const GiftBox3D = lazy(() => import('./components/GiftBox3D'));

const easeDreamy: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function App() {
  const [activeSceneId, setActiveSceneId] = useState('welcome');
  const [musicOn, setMusicOn] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const motionActive = !motionPaused && !systemReducedMotion;

  // Smooth GPU-composited scroll progress hairline
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setSystemReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Track active scene for navigation dots
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSceneId(visible.target.id);
        }
      },
      { threshold: [0.25, 0.5, 0.75] },
    );

    SCENES.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleNavigate = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: systemReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [systemReducedMotion],
  );

  const handleToggleMusic = useCallback(async () => {
    const playing = await ambientAudio.toggle();
    setMusicOn(playing);
  }, []);

  const handleToggleGift = useCallback(() => {
    setGiftOpen((prev) => {
      const next = !prev;
      if (next) {
        setConfettiKey((k) => k + 1);
        ambientAudio.playGiftChime();
      }
      return next;
    });
  }, []);

  const handleReplay = useCallback(() => {
    setGiftOpen(false);
    handleNavigate('welcome');
  }, [handleNavigate]);

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-clip ${
        motionActive ? 'motion-active' : ''
      }`}
    >
      {/* Keyboard accessibility skip link */}
      <a href="#intro" className="skip-link">
        Skip to birthday story
      </a>

      {/* Tactile fine stationery grain overlay */}
      <div aria-hidden="true" className="paper-grain pointer-events-none fixed inset-0 z-30" />

      {/* Ultra-fine GPU scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-blush-300 via-rose-accent to-lavender-deep"
      />

      {/* Two-layer drifting pastel petals & four-point star sparkles */}
      <FloatingPetalsCanvas active={motionActive} />

      {/* Minimal floating glass navigation, motion pause control, and optional music toggle */}
      <FloatingNav
        activeSceneId={activeSceneId}
        musicOn={musicOn}
        motionPaused={motionPaused}
        systemReducedMotion={systemReducedMotion}
        onToggleMusic={handleToggleMusic}
        onToggleMotion={() => setMotionPaused((p) => !p)}
        onNavigate={handleNavigate}
      />

      <main className="relative z-20">
        {/* ================================================================
            SCENE 1 — MAGICAL WELCOME
            ================================================================ */}
        <section
          id="welcome"
          aria-labelledby="welcome-heading"
          className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip px-5 py-24 text-center"
        >
          {/* Ambient pastel aurora orbs */}
          <div
            aria-hidden="true"
            className="anim-orb pointer-events-none absolute left-[-10%] top-[12%] h-72 w-72 rounded-full bg-blush-200/55 blur-3xl sm:h-[26rem] sm:w-[26rem]"
          />
          <div
            aria-hidden="true"
            className="anim-orb pointer-events-none absolute right-[-8%] top-[20%] h-72 w-72 rounded-full bg-lavender-200/55 blur-3xl sm:h-[24rem] sm:w-[24rem]"
            style={{ animationDelay: '-6s' }}
          />
          <div
            aria-hidden="true"
            className="anim-orb pointer-events-none absolute bottom-[8%] left-[32%] h-64 w-64 rounded-full bg-[#ffe6d8]/60 blur-3xl sm:h-80 sm:w-80"
            style={{ animationDelay: '-11s' }}
          />

          {/* Soft luminous spotlight halo behind title */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45 blur-3xl sm:h-[28rem] sm:w-[34rem]"
          />

          {/* Floating botanical blossoms framing the hero */}
          <div className="anim-float pointer-events-none absolute left-4 top-24 opacity-85 sm:left-14 sm:top-28">
            <PastelBlossom className="h-14 w-14 sm:h-24 sm:w-24" color="#f5bdd1" />
          </div>
          <div
            className="anim-float-slow pointer-events-none absolute right-6 top-28 opacity-80 sm:right-16 sm:top-32"
            style={{ animationDelay: '-2.5s' }}
          >
            <PastelBlossom
              className="h-12 w-12 sm:h-20 sm:w-20"
              color="#ddd0f5"
              centerColor="#f7dfa4"
            />
          </div>
          <div
            className="anim-float pointer-events-none absolute bottom-24 left-8 hidden opacity-75 sm:block sm:left-24"
            style={{ animationDelay: '-4s' }}
          >
            <PastelBlossom className="h-16 w-16" color="#ffe0ea" />
          </div>
          <div
            className="anim-float-slow pointer-events-none absolute bottom-24 right-8 opacity-75 sm:right-24"
            style={{ animationDelay: '-1.5s' }}
          >
            <PastelBlossom className="h-14 w-14 sm:h-20 sm:w-20" color="#f7c8d9" />
          </div>

          <div className="relative z-10 mx-auto max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: easeDreamy }}
              className="glass-pill mx-auto mb-7 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium tracking-[0.16em] text-rose-deep uppercase sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-rose-accent" aria-hidden="true" />
              <span>A Little World Made for You</span>
            </motion.div>

            <motion.h1
              id="welcome-heading"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.12, ease: easeDreamy }}
              className="type-hero font-serif font-medium text-ink"
            >
              Happy Birthday,{' '}
              <span className="bg-gradient-to-r from-rose-deep via-rose-accent to-lavender-deep bg-clip-text italic text-transparent">
                Anshika!
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.28, ease: easeDreamy }}
              className="text-lead-balance mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg"
            >
              A quiet, dreamy corner filled with soft light, favourite memories, a little 3D
              surprise, and warm wishes for the year ahead.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.44, ease: easeDreamy }}
              className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <button
                type="button"
                onClick={() => handleNavigate('intro')}
                className="btn-dreamy inline-flex min-h-[3.25rem] items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-medium tracking-wide sm:text-base"
              >
                <span>Enter Your World</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.95, delay: 0.82 }}
              className="mt-6 text-xs text-ink-muted/85"
            >
              Tip: tap <strong className="font-medium text-rose-deep">Music</strong> at the top
              anytime for a gentle melody.
            </motion.p>
          </div>

          {/* Minimal animated scroll cue hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
          >
            <span className="h-10 w-[1.5px] overflow-hidden rounded-full bg-rose-accent/20">
              <span className="anim-scroll-line block h-full w-full bg-gradient-to-b from-rose-accent/80 to-lavender-deep/80" />
            </span>
          </div>
        </section>

        <ChapterDivider />

        {/* ================================================================
            SCENE 2 — BIRTHDAY INTRODUCTION (lazy-loaded 3D floral scene)
            ================================================================ */}
        <section
          id="intro"
          aria-labelledby="intro-heading"
          className="relative flex min-h-[88svh] items-center justify-center overflow-x-clip px-5 py-24 sm:py-32"
        >
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <FloralScene3D active={motionActive} />
            </Suspense>
          </ErrorBoundary>

          <motion.div
            initial={{ opacity: 0, y: 34 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.88, ease: easeDreamy }}
            className="glass-card relative z-10 mx-auto w-full max-w-2xl rounded-[32px] px-6 py-11 text-center sm:px-12 sm:py-16"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blush-200/80 bg-white/80 px-4 py-1.5 text-xs font-medium tracking-wider text-lavender-deep uppercase">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>B.Tech CSE</span>
            </div>

            <motion.h2
              id="intro-heading"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, delay: 0.1, ease: easeDreamy }}
              className="type-scene-title font-serif font-medium text-ink"
            >
              Celebrating{' '}
              <span className="italic text-rose-deep">Anshika Pandey</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.82, delay: 0.2, ease: easeDreamy }}
              className="text-lead-balance mx-auto mt-6 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg"
            >
              Today is a gentle pause to celebrate who you are — thoughtful, bright, and steadily
              building your path in{' '}
              <strong className="font-medium text-ink">Computer Science &amp; Engineering</strong>.
              May this birthday feel soft, unhurried, and genuinely happy.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.78, delay: 0.34, ease: easeDreamy }}
              className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
            >
              {['Curious Mind', 'Warm Presence', 'Bright Chapters Ahead'].map((trait) => (
                <span
                  key={trait}
                  className="rounded-full border border-white/90 bg-white/80 px-4 py-1.5 text-sm text-ink-muted shadow-sm"
                >
                  {trait}
                </span>
              ))}
            </motion.div>

            <div className="mt-9">
              <button
                type="button"
                onClick={() => handleNavigate('memories')}
                className="inline-flex min-h-[2.95rem] items-center gap-2 rounded-full border border-blush-200 bg-white/85 px-6 py-2.5 text-sm font-medium text-rose-deep transition-colors hover:bg-blush-50"
              >
                <span>Walk Through Memories</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </section>

        <ChapterDivider />

        {/* ================================================================
            SCENE 3 — MEMORIES GALLERY (All 4 Original Photographs)
            ================================================================ */}
        <section
          id="memories"
          aria-labelledby="memories-heading"
          className="relative px-5 py-24 sm:px-8 sm:py-32"
        >
          <div className="mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: easeDreamy }}
              className="mx-auto mb-14 max-w-2xl text-center sm:mb-20"
            >
              <span className="text-xs font-medium tracking-[0.2em] text-rose-deep uppercase">
                Chapter Three • Snapshots
              </span>
              <h2
                id="memories-heading"
                className="type-scene-title mt-3 font-serif font-medium text-ink"
              >
                Little Moments,{' '}
                <span className="italic text-lavender-deep">Warmly Kept</span>
              </h2>
              <p className="text-lead-balance mx-auto mt-4 max-w-lg text-base text-ink-muted sm:text-lg">
                Tap any photograph to open it in full detail. Every frame stays just as it was
                captured — real smiles, real memories.
              </p>
            </motion.div>

            {/* Staggered Polaroid grid preserving all original aspect ratios */}
            <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-11">
              {MEMORY_PHOTOS.map((photo, index) => {
                const tapePosition =
                  photo.tapeSide === 'left'
                    ? 'left-7 -rotate-6'
                    : photo.tapeSide === 'right'
                      ? 'right-7 rotate-6'
                      : 'left-1/2 -translate-x-1/2 -rotate-1';

                const printNumber = String(index + 1).padStart(2, '0');

                return (
                  <motion.figure
                    key={photo.id}
                    initial={{ opacity: 0, y: 34, rotate: photo.rotation * 1.35 }}
                    whileInView={{ opacity: 1, y: 0, rotate: photo.rotation }}
                    viewport={{ once: true, amount: 0.16 }}
                    transition={{
                      duration: 0.78,
                      delay: index * 0.08,
                      ease: easeDreamy,
                    }}
                    whileHover={{
                      y: -8,
                      rotate: 0,
                      scale: 1.018,
                      transition: { duration: 0.3, ease: easeDreamy },
                    }}
                    className={`group relative mx-auto w-full ${
                      photo.isWide ? 'md:col-span-2 lg:col-span-3 lg:max-w-3xl' : 'max-w-md'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`washi-tape pointer-events-none absolute -top-3 z-20 h-6 w-24 rounded-[2px] ${tapePosition}`}
                    />

                    <button
                      type="button"
                      onClick={() => setSelectedPhotoIndex(index)}
                      aria-label={`Open full view of memory ${printNumber}: ${photo.caption}`}
                      className="polaroid-frame block w-full rounded-[6px] p-3 pb-6 text-left transition-shadow duration-300 group-hover:shadow-[0_32px_60px_-20px_rgba(120,56,82,0.3)] sm:p-4 sm:pb-7"
                    >
                      <div className="relative overflow-hidden rounded-[3px] bg-[#f4ebe5]">
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          width={photo.width}
                          height={photo.height}
                          loading="lazy"
                          decoding="async"
                          style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                          className="h-auto w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                        />
                      </div>

                      <figcaption className="mt-4 flex items-end justify-between gap-3 px-1">
                        <div className="min-w-0">
                          <span className="mb-0.5 block font-serif text-xs italic tracking-wider text-rose-accent/90">
                            No. {printNumber}
                          </span>
                          <span className="block font-serif text-lg font-medium text-ink sm:text-xl">
                            {photo.caption}
                          </span>
                          <span className="mt-0.5 block text-xs text-ink-muted sm:text-sm">
                            {photo.subtitle}
                          </span>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blush-50 px-2.5 py-1 text-[11px] font-medium text-rose-deep transition-colors group-hover:bg-blush-100">
                          <Expand className="h-3 w-3" aria-hidden="true" />
                          <span>View</span>
                        </span>
                      </figcaption>
                    </button>
                  </motion.figure>
                );
              })}
            </div>
          </div>
        </section>

        <ChapterDivider />

        {/* ================================================================
            SCENE 4 — INTERACTIVE 3D GIFT BOX (lazy-loaded Three.js centerpiece)
            ================================================================ */}
        <section
          id="gift"
          aria-labelledby="gift-heading"
          className="relative overflow-x-clip px-5 py-24 sm:px-8 sm:py-32"
        >
          <ConfettiBurstCanvas triggerKey={confettiKey} active={motionActive} />

          <div className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: easeDreamy }}
            >
              <span className="text-xs font-medium tracking-[0.2em] text-rose-deep uppercase">
                Chapter Four • A Little Surprise
              </span>
              <h2
                id="gift-heading"
                className="type-scene-title mt-3 font-serif font-medium text-ink"
              >
                Unwrap Your{' '}
                <span className="italic text-rose-deep">Birthday Gift</span>
              </h2>
              <p className="text-lead-balance mx-auto mt-3 max-w-lg text-base text-ink-muted">
                {giftOpen
                  ? 'A gentle wish floated up just for you. You can close and re-open it anytime.'
                  : 'Tap the 3D gift box or press the button below to lift the satin ribbon lid.'}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: easeDreamy }}
              className="relative mx-auto mt-5"
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-700 sm:h-96 sm:w-96 ${
                  giftOpen ? 'scale-110 bg-[#ffe8bf]/80' : 'scale-100 bg-blush-200/55'
                }`}
              />

              <ErrorBoundary
                fallback={
                  <button
                    type="button"
                    onClick={handleToggleGift}
                    className="glass-card mx-auto flex h-64 w-64 flex-col items-center justify-center gap-3 rounded-3xl p-6"
                  >
                    <Gift className="h-12 w-12 text-rose-deep" />
                    <span className="font-serif text-lg text-ink">
                      {giftOpen ? 'Wish Revealed' : 'Tap to Open Gift'}
                    </span>
                  </button>
                }
              >
                <Suspense
                  fallback={
                    <div
                      aria-hidden="true"
                      className="mx-auto flex h-[340px] w-full max-w-[480px] items-center justify-center sm:h-[420px]"
                    >
                      <div className="glass-card flex h-44 w-44 items-center justify-center rounded-3xl">
                        <Gift className="h-12 w-12 text-rose-accent/70" />
                      </div>
                    </div>
                  }
                >
                  <GiftBox3D
                    isOpen={giftOpen}
                    onToggleOpen={handleToggleGift}
                    motionActive={motionActive}
                  />
                </Suspense>
              </ErrorBoundary>
            </motion.div>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={handleToggleGift}
                aria-expanded={giftOpen}
                className={
                  giftOpen
                    ? 'glass-pill inline-flex min-h-[3rem] items-center gap-2 rounded-full px-7 py-3 text-sm font-medium text-rose-deep transition-colors hover:bg-white/95'
                    : 'btn-dreamy inline-flex min-h-[3.1rem] items-center gap-2 rounded-full px-8 py-3 text-sm font-medium sm:text-base'
                }
              >
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>{giftOpen ? 'Close & Re-wrap Gift' : 'Tap to Open Gift'}</span>
              </button>
            </div>

            <AnimatePresence>
              {giftOpen && (
                <motion.div
                  key="gift-wish-card"
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.3 } }}
                  transition={{ duration: 0.6, ease: easeDreamy }}
                  className="glass-card mx-auto mt-10 max-w-2xl rounded-[28px] p-6 text-center sm:p-10"
                >
                  <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blush-100 to-lavender-100 text-rose-deep">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-ink sm:text-3xl">
                    A Little Wish Wrapped for You
                  </h3>
                  <p className="text-lead-balance mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
                    May your days ahead stay filled with peace of mind, proud milestones, genuine
                    laughter, and people who always cheer for you.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {GIFT_WISH_HIGHLIGHTS.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-white/85 bg-white/70 px-4 py-3.5 text-center"
                      >
                        <span className="block font-serif text-lg font-medium text-rose-deep">
                          {item.label}
                        </span>
                        <span className="mt-1 block text-xs leading-snug text-ink-muted">
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        <ChapterDivider />

        {/* ================================================================
            SCENE 5 — BIRTHDAY LETTER
            ================================================================ */}
        <section
          id="letter"
          aria-labelledby="letter-heading"
          className="relative px-5 py-24 sm:px-8 sm:py-32"
        >
          <div className="mx-auto max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: easeDreamy }}
              className="mb-10 text-center"
            >
              <span className="text-xs font-medium tracking-[0.2em] text-rose-deep uppercase">
                Chapter Five • A Note
              </span>
              <h2
                id="letter-heading"
                className="type-scene-title mt-3 font-serif font-medium text-ink"
              >
                Words for Your{' '}
                <span className="italic text-lavender-deep">New Chapter</span>
              </h2>
            </motion.div>

            <motion.article
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.9, ease: easeDreamy }}
              className="letter-paper relative overflow-hidden rounded-[28px] px-6 pb-16 pt-10 sm:px-14 sm:pb-20 sm:pt-16"
            >
              <CornerSprig className="pointer-events-none absolute -right-2 -top-2 h-24 w-24 opacity-75 sm:h-32 sm:w-32" />
              <CornerSprig className="pointer-events-none absolute -bottom-4 -left-4 h-20 w-20 rotate-180 opacity-55 sm:h-28 sm:w-28" />

              {/* Monogram wax-style seal */}
              <div className="relative z-10 mb-8 flex items-center justify-between border-b border-blush-200/70 pb-6">
                <div className="flex items-center gap-3.5">
                  <div
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d9849f] via-[#b85a79] to-[#8765a8] font-serif text-base font-medium italic text-white shadow-md ring-4 ring-blush-100/80"
                  >
                    AP
                  </div>
                  <div>
                    <span className="block font-serif text-base font-medium leading-snug text-ink">
                      Birthday Note
                    </span>
                    <span className="block text-xs text-ink-muted">
                      For Anshika Pandey • B.Tech CSE
                    </span>
                  </div>
                </div>
                <PastelBlossom className="h-10 w-10 shrink-0 opacity-80" color="#f5c6d6" />
              </div>

              {/* Exact requested birthday message */}
              <div className="relative z-10 mx-auto max-w-[60ch] space-y-5 text-[1.04rem] leading-[1.82] text-ink sm:text-[1.14rem]">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.7, ease: easeDreamy }}
                  className="font-serif text-2xl italic text-rose-deep sm:text-[1.75rem]"
                >
                  {LETTER_SALUTATION}
                </motion.p>

                {LETTER_PARAGRAPHS.map((paragraph, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{
                      duration: 0.72,
                      delay: 0.08 * (i + 1),
                      ease: easeDreamy,
                    }}
                    className={
                      i === 0
                        ? 'font-serif text-xl font-medium text-ink sm:text-2xl'
                        : 'text-ink/90'
                    }
                  >
                    {paragraph}
                  </motion.p>
                ))}

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.75, delay: 0.48, ease: easeDreamy }}
                  className="pt-4 font-serif text-xl italic text-rose-deep sm:text-2xl"
                >
                  {LETTER_CLOSING}
                </motion.p>
              </div>
            </motion.article>
          </div>
        </section>

        {/* ================================================================
            SCENE 6 — MAGICAL ENDING (Garden horizon, butterflies & fireflies)
            ================================================================ */}
        <section
          id="ending"
          aria-labelledby="ending-heading"
          className="relative flex min-h-[92svh] flex-col items-center justify-center overflow-hidden px-5 pb-52 pt-24 text-center sm:pb-64 sm:pt-28"
        >
          {/* Soft dawn-lavender luminous gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#f6e8f4]/52 to-[#e7dbf6]/82"
          />

          {/* Glowing stars scattered across the upper sky */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {[
              { left: '12%', top: '16%', size: 8, delay: '0s' },
              { left: '24%', top: '28%', size: 6, delay: '0.8s' },
              { left: '38%', top: '12%', size: 7, delay: '1.5s' },
              { left: '54%', top: '18%', size: 9, delay: '0.4s' },
              { left: '70%', top: '14%', size: 6, delay: '1.9s' },
              { left: '84%', top: '24%', size: 8, delay: '1.1s' },
              { left: '18%', top: '46%', size: 6, delay: '2.2s' },
              { left: '80%', top: '48%', size: 7, delay: '0.6s' },
            ].map((star, idx) => (
              <span
                key={idx}
                className="anim-twinkle absolute rounded-full bg-[#fff9e8] shadow-[0_0_12px_4px_rgba(255,232,175,0.75)]"
                style={{
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  animationDelay: star.delay,
                }}
              />
            ))}
          </div>

          {/* Three graceful pastel butterflies hovering above the meadow clear of the headline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[9%] h-24 overflow-hidden"
          >
            <div className="anim-butterfly-a absolute left-0 top-4">
              <PastelButterfly
                className="h-9 w-11 sm:h-11 sm:w-14"
                primary="#f2b2ca"
                secondary="#d6c2f2"
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[21%] h-36 overflow-hidden"
          >
            <div
              className="anim-butterfly-b absolute left-0 top-4"
              style={{ animationDelay: '-10s' }}
            >
              <PastelButterfly
                className="h-8 w-10 sm:h-10 sm:w-12"
                primary="#e0cff7"
                secondary="#f9cbd9"
              />
            </div>
            <div
              className="anim-butterfly-c absolute left-0 top-16"
              style={{ animationDelay: '-16s' }}
            >
              <PastelButterfly
                className="h-7 w-9 sm:h-9 sm:w-11"
                primary="#fce0ea"
                secondary="#dfd0f5"
              />
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.95, ease: easeDreamy }}
            className="relative z-10 mx-auto max-w-2xl"
          >
            <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/75 px-4 py-1.5 text-xs font-medium tracking-[0.18em] text-lavender-deep uppercase">
              <Sparkles className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
              <span>Always Wishing You Well</span>
            </div>

            <h2
              id="ending-heading"
              className="type-hero font-serif font-medium text-ink"
            >
              Keep Shining,{' '}
              <span className="bg-gradient-to-r from-rose-deep via-rose-accent to-lavender-deep bg-clip-text italic text-transparent">
                Anshika!
              </span>
            </h2>

            <p className="type-subheading mx-auto mt-5 max-w-lg font-serif italic text-ink-muted">
              May your year be as lovely as your smile.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleReplay}
                className="btn-dreamy inline-flex min-h-[3.2rem] items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-medium sm:text-base"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Replay Experience</span>
              </button>
            </div>

            <footer className="mt-12 text-xs text-ink-muted/85">
              Crafted with care for Anshika Pandey • B.Tech Computer Science Engineering
            </footer>
          </motion.div>

          <EndingGardenHorizon />
        </section>
      </main>

      <PhotoLightbox
        photos={MEMORY_PHOTOS}
        selectedIndex={selectedPhotoIndex}
        onClose={() => setSelectedPhotoIndex(null)}
        onNavigate={(nextIdx) => setSelectedPhotoIndex(nextIdx)}
      />
    </div>
  );
}
