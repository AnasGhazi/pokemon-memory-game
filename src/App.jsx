import { useCallback, useEffect, useRef, useState } from 'react';
import PokemonCard from './components/PokemonCard';
import { buildDeck } from './data/evolutions';

const PREVIEW_SECONDS = 5;
const TOTAL_TREES = 4;

export default function App() {
  const [cards, setCards] = useState(() => buildDeck(TOTAL_TREES));
  const [phase, setPhase] = useState('instructions'); // 'instructions' | 'preview' | 'playing' | 'won'
  const [previewTimeLeft, setPreviewTimeLeft] = useState(PREVIEW_SECONDS);
  const [selectedIds, setSelectedIds] = useState([]);
  const [matchedFamilies, setMatchedFamilies] = useState([]);
  const [mismatchedIds, setMismatchedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState(() => {
    const saved = localStorage.getItem('pokemon-evo-best-moves');
    return saved ? Number(saved) : null;
  });
  const [statusBanner, setStatusBanner] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const timeoutRef = useRef(null);
  const audioContextRef = useRef(null);

  const playSound = useCallback((type) => {
    if (!soundEnabled) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = audioContextRef.current || new AudioContextClass();
    audioContextRef.current = context;

    if (context.state === 'suspended') {
      context.resume();
    }

    const patterns = {
      flip: [{ frequency: 320, delay: 0, duration: 0.07 }],
      start: [
        { frequency: 392, delay: 0, duration: 0.10 },
        { frequency: 523, delay: 0.10, duration: 0.12 },
      ],
      peek: [
        { frequency: 440, delay: 0, duration: 0.08 },
        { frequency: 659, delay: 0.08, duration: 0.10 },
      ],
      mismatch: [
        { frequency: 180, delay: 0, duration: 0.12 },
        { frequency: 130, delay: 0.12, duration: 0.18 },
      ],
      match: [
        { frequency: 523, delay: 0, duration: 0.10 },
        { frequency: 659, delay: 0.10, duration: 0.10 },
        { frequency: 784, delay: 0.20, duration: 0.16 },
      ],
      win: [
        { frequency: 523, delay: 0, duration: 0.12 },
        { frequency: 659, delay: 0.12, duration: 0.12 },
        { frequency: 784, delay: 0.24, duration: 0.12 },
        { frequency: 1047, delay: 0.36, duration: 0.28 },
      ],
    };

    (patterns[type] || patterns.flip).forEach(({ frequency, delay, duration }) => {
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = type === 'mismatch' ? 'sawtooth' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    });
  }, [soundEnabled]);

  // Countdown timer during preview phase
  useEffect(() => {
    if (phase !== 'preview') return;

    if (previewTimeLeft <= 0) {
      setPhase('playing');
      return;
    }

    const timer = setTimeout(() => {
      setPreviewTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, previewTimeLeft]);

  // Cleanup pending mismatch timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const startNewGame = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setCards(buildDeck(TOTAL_TREES));
    setSelectedIds([]);
    setMatchedFamilies([]);
    setMismatchedIds([]);
    setMoves(0);
    setStatusBanner(null);
    setPreviewTimeLeft(PREVIEW_SECONDS);
    setPhase('preview');
    playSound('start');
  };

  const handlePeekRound = () => {
    if (phase !== 'playing' || mismatchedIds.length > 0) return;
    setSelectedIds([]);
    setPreviewTimeLeft(3);
    setPhase('preview');
    playSound('peek');
  };

  const handleCardClick = (card) => {
    if (phase !== 'playing') return;
    if (mismatchedIds.length > 0) return;
    if (selectedIds.includes(card.id) || matchedFamilies.includes(card.family)) return;

    const nextSelected = [...selectedIds, card.id];
    setSelectedIds(nextSelected);
    playSound('flip');

    const selectedCards = nextSelected.map((id) => cards.find((c) => c.id === id));
    const firstFamily = selectedCards[0].family;
    const allSameFamily = selectedCards.every((c) => c.family === firstFamily);

    if (!allSameFamily) {
      // Mismatch: shake and flip back
      setMoves((m) => m + 1);
      setMismatchedIds(nextSelected);
      playSound('mismatch');
      timeoutRef.current = setTimeout(() => {
        setSelectedIds([]);
        setMismatchedIds([]);
      }, 850);
      return;
    }

    if (nextSelected.length === 3) {
      // Completed an evolutionary tree!
      const nextMatched = [...matchedFamilies, firstFamily];
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setMatchedFamilies(nextMatched);
      setSelectedIds([]);
      setStatusBanner(`${card.familyLabel} matched!`);
      playSound(nextMatched.length === TOTAL_TREES ? 'win' : 'match');

      setTimeout(() => {
        setStatusBanner(null);
      }, 1800);

      if (nextMatched.length === TOTAL_TREES) {
        if (bestMoves === null || nextMoves < bestMoves) {
          setBestMoves(nextMoves);
          localStorage.setItem('pokemon-evo-best-moves', String(nextMoves));
        }
        setTimeout(() => setPhase('won'), 600);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#1e293b_0%,#0b1020_60%,#050811_100%)] text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Header & HUD */}
      <header className="w-full max-w-4xl mb-5 sm:mb-7 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl px-5 py-4 shadow-2xl">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-yellow-200 to-sky-300 bg-clip-text text-transparent">
            Pokémon Evolution Memory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Match all 4 three-stage evolutionary trees by memory
          </p>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setSoundEnabled((enabled) => !enabled)}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            title={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            className="w-10 h-10 shrink-0 rounded-xl bg-slate-900/80 border border-white/10 text-lg hover:bg-slate-800 transition-colors"
          >
            {soundEnabled ? '🔊' : '🔇'}
          </button>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Trees</p>
            <p className="text-base sm:text-lg font-bold text-emerald-400">
              {matchedFamilies.length} / {TOTAL_TREES}
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Moves</p>
            <p className="text-base sm:text-lg font-bold text-white">{moves}</p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Best</p>
            <p className="text-base sm:text-lg font-bold text-amber-300">
              {bestMoves ?? '—'}
            </p>
          </div>
        </div>
      </header>

      {/* Status / Preview Bar */}
      <div className="w-full max-w-4xl mb-4 min-h-[44px] flex items-center justify-between gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
        {phase === 'preview' ? (
          <div className="w-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              <span className="text-sm font-medium text-amber-200">
                Memorize the cards! Flipping in <strong>{previewTimeLeft}s</strong>...
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPhase('playing')}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors"
            >
              Flip Now
            </button>
          </div>
        ) : statusBanner ? (
          <div className="w-full text-center text-sm font-semibold text-emerald-300 animate-pop-in">
            ✨ {statusBanner} Matched cards stay face-up!
          </div>
        ) : (
          <div className="w-full flex items-center justify-between gap-2 text-xs sm:text-sm text-slate-300">
            <span>
              {selectedIds.length === 0
                ? 'Select 3 Pokémon from the same evolutionary tree.'
                : `Selected ${selectedIds.length} of 3 — keep going!`}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePeekRound}
                disabled={phase !== 'playing'}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-500/20 text-sky-300 border border-sky-400/30 hover:bg-sky-500/30 disabled:opacity-40 transition-colors"
              >
                Peek Again
              </button>
              <button
                type="button"
                onClick={startNewGame}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/10 text-slate-200 hover:bg-white/20 transition-colors"
              >
                Restart
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Card Grid */}
      <main className="w-full max-w-4xl grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card) => {
          const isMatched = matchedFamilies.includes(card.family);
          const isFlipped = phase === 'preview' || selectedIds.includes(card.id);
          const isMismatched = mismatchedIds.includes(card.id);

          return (
            <PokemonCard
              key={card.id}
              card={card}
              isFlipped={isFlipped}
              isMatched={isMatched}
              isMismatched={isMismatched}
              disabled={phase !== 'playing'}
              onClick={() => handleCardClick(card)}
            />
          );
        })}
      </main>

      {/* Instructions Modal */}
      {phase === 'instructions' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-white/15 p-6 sm:p-8 shadow-2xl animate-pop-in">
            <div className="text-center mb-5">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/15 text-amber-300 border border-amber-400/30 mb-3">
                How to Play
              </span>
              <h2 className="text-2xl font-extrabold text-white">
                Pokémon Evolution Memory
              </h2>
            </div>

            <ul className="space-y-3.5 text-sm text-slate-300 mb-7">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  <strong className="text-white">Memorize:</strong> All 12 cards are shown face-up for {PREVIEW_SECONDS} seconds before flipping over.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  <strong className="text-white">Match Evolutionary Trees:</strong> Flip 3 cards from the same evolution line (e.g., <em>Charmander → Charmeleon → Charizard</em>).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  <strong className="text-white">Locked In:</strong> Any evolutionary tree you match stays face-up and won&apos;t flip in the next round!
                </span>
              </li>
            </ul>

            <button
              type="button"
              onClick={startNewGame}
              className="w-full py-3.5 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-400 hover:brightness-105 active:scale-[0.99] transition-all shadow-lg shadow-amber-500/25"
            >
              Start Game
            </button>
          </div>
        </div>
      )}

      {/* Victory Modal */}
      {phase === 'won' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-emerald-400/30 p-6 sm:p-8 text-center shadow-2xl animate-pop-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-3xl">
              🏆
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
              Evolution Master!
            </h2>
            <p className="text-sm text-slate-300 mb-6">
              You matched all {TOTAL_TREES} evolutionary trees in{' '}
              <strong className="text-emerald-300">{moves} moves</strong>!
            </p>

            <button
              type="button"
              onClick={startNewGame}
              className="w-full py-3.5 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-105 active:scale-[0.99] transition-all shadow-lg shadow-emerald-500/25"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
