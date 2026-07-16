export default function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="case-card max-w-md w-full p-6 space-y-3 text-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display font-bold text-gold text-lg tracking-wide">HOW TO PLAY</h2>
        <p>
          Each day you inspect <b>5 real ranked games</b>. Names are stripped — only the
          evidence remains.
        </p>
        <p>
          For each game, guess the <b className="text-teal">rank tier</b> (Iron → Challenger) and
          the <b className="text-teal">region</b>, then lock in.
        </p>
        <ul className="text-dim space-y-1">
          <li>🟩 Exact tier — 100 pts</li>
          <li>🟨 1 tier off — 70 pts</li>
          <li>🟧 2 tiers off — 40 pts</li>
          <li>🟥 3 tiers off — 15 pts</li>
          <li>🌍 Correct region — +25 pts</li>
        </ul>
        <p className="text-dim">Max 625 per day. Beware: the games are chosen to deceive.</p>
        <button
          onClick={onClose}
          className="w-full mt-2 py-2 font-display font-semibold border border-gold text-gold rounded hover:bg-gold hover:text-bg transition-colors"
        >
          BEGIN INSPECTION
        </button>
      </div>
    </div>
  )
}
