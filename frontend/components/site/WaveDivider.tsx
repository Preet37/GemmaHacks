/** A slow drifting sea-wave edge between sections. Purely decorative. */
export default function WaveDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div aria-hidden className={`wave-divider pointer-events-none relative -my-px h-20 w-full overflow-hidden ${flip ? "rotate-180" : ""}`}>
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-0 h-full w-[110%] -left-[5%]">
        <path
          d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z"
          fill="rgba(22,19,16,0.85)"
        />
      </svg>
    </div>
  );
}
