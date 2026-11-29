export default function PokemonCard({
  card,
  isFlipped,
  isMatched,
  isMismatched,
  onClick,
  disabled,
}) {
  const showFront = isFlipped || isMatched;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || showFront}
      aria-label={showFront ? `${card.name} (${card.stage})` : 'Face-down Pokémon card'}
      className={`group relative w-full aspect-[3/4] perspective-1000 focus:outline-none ${
        isMismatched ? 'animate-shake' : ''
      } ${!showFront && !disabled ? 'cursor-pointer' : 'cursor-default'}`}
    >
      <div
        className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
          showFront ? 'rotate-y-180' : 'group-hover:-translate-y-1 group-hover:scale-[1.02]'
        }`}
      >
        {/* CARD BACK - Classic Pokémon Card Back */}
        <div
          className="absolute inset-0 backface-hidden rounded-2xl p-1.5 bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 shadow-xl shadow-black/40"
        >
          <div className="relative w-full h-full rounded-xl bg-gradient-to-br from-blue-800 via-indigo-900 to-slate-950 overflow-hidden flex items-center justify-center border border-blue-400/30">
            {/* Subtle radial energy rings */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.22)_0%,transparent_65%)]" />
            <div className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-sky-400/20" />
            <div className="absolute w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-amber-300/25" />

            {/* Corner accents */}
            <div className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-amber-300/40" />
            <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-amber-300/40" />
            <div className="absolute bottom-2 left-2 w-2.5 h-2.5 rounded-full bg-amber-300/40" />
            <div className="absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full bg-amber-300/40" />

            {/* Center Pokéball */}
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[3px] border-slate-950 overflow-hidden shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-1/2 bg-gradient-to-b from-red-500 to-red-600" />
              <div className="w-full h-1/2 bg-gradient-to-b from-slate-100 to-slate-300" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-slate-950" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border-[3px] border-slate-950 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-slate-300" />
              </div>
            </div>
          </div>
        </div>

        {/* CARD FRONT */}
        <div
          className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl p-2.5 sm:p-3 flex flex-col justify-between border backdrop-blur-md transition-all duration-300 bg-gradient-to-br ${
            card.accent
          } bg-slate-900/90 ${
            isMatched
              ? 'ring-2 ring-emerald-400/80 shadow-lg shadow-emerald-500/25 border-emerald-400/60'
              : isMismatched
              ? 'ring-2 ring-rose-500/80 shadow-lg shadow-rose-500/25 border-rose-400/60'
              : 'border-white/15 shadow-xl shadow-black/40'
          }`}
        >
          {/* Top row: Stage badge + Matched check */}
          <div className="flex items-center justify-between gap-1">
            <span
              className={`text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full border ${card.badge}`}
            >
              {card.stage}
            </span>
            {isMatched && (
              <span
                title="Evolution matched!"
                className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center text-xs font-bold"
              >
                ✓
              </span>
            )}
          </div>

          {/* Pokémon Artwork */}
          <div className="relative flex-1 flex items-center justify-center my-1">
            <div className="absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/5 blur-md" />
            <img
              src={card.image}
              alt={card.name}
              loading="eager"
              className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] select-none"
            />
          </div>

          {/* Name */}
          <div className="text-center">
            <p className="font-bold text-xs sm:text-sm md:text-base text-white tracking-wide truncate">
              {card.name}
            </p>
          </div>
        </div>
      </div>
    </button>
  );
}
