export function AuroraBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F6F3EC]">
      {/* Architectural Swiss drafting grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(17, 17, 17, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(17, 17, 17, 0.055) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Subtle warm editorial corner accents */}
      <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border-2 border-[#111111]/10 bg-[#D4FF38]/25" />
      <div className="absolute -left-24 bottom-12 h-64 w-64 rotate-12 border-2 border-[#111111]/10 bg-[#FF4D2E]/10" />
    </div>
  );
}
