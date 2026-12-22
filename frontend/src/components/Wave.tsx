// A curved wave between two sections, so colours flow into each other
// top = colour of the section above, bottom = colour of the section below
export default function Wave({ top, bottom, flip = false }: { top: string; bottom: string; flip?: boolean }) {
  return (
    <div aria-hidden className="relative -my-px leading-none" style={{ background: bottom }}>
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className={`block h-12 w-full md:h-20 ${flip ? "-scale-x-100" : ""}`}
      >
        <path fill={top} d="M0,0 L0,46 C180,86 360,92 600,62 C840,32 1080,8 1260,24 C1350,32 1400,44 1440,54 L1440,0 Z" />
        <path
          fill={top}
          opacity="0.35"
          d="M0,0 L0,62 C220,96 460,96 700,72 C940,48 1160,30 1440,70 L1440,0 Z"
        />
      </svg>
    </div>
  );
}