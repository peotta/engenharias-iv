/** Símbolo do site: metade engrenagem com um raio, metade circuito. A miniatura usa o mesmo desenho, e public/icone.svg, uma versão simplificada. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M31.0 62.8L28.8 62.8L28.0 56.7L23.2 55.4L19.4 60.3L13.8 57.1L16.2 51.4L12.6 47.8L6.9 50.2L3.7 44.6L8.6 40.8L7.3 36.0L1.2 35.2L1.2 28.8L7.3 28.0L8.6 23.2L3.7 19.4L6.9 13.8L12.6 16.2L16.2 12.6L13.8 6.9L19.4 3.7L23.2 8.6L28.0 7.3L28.8 1.2L31.0 1.2V13.4A18.6 18.6 0 0 0 31 50.6Z" />
      <path stroke="currentColor" strokeWidth="3" strokeLinecap="round" d="M36 6V58" />
      <path fill="#5ecb8c" d="M27.7 18.3L17.8 33.9L23.9 33.9L22.0 45.7L32.2 29.3L25.9 29.3Z" />
      <g fill="none" stroke="#5ecb8c" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M36 9.5H43L49 15.5M36 21H43L48 26H54.5M36 43H43L48 38H54.5M36 54.5H43L49 48.5" />
        <circle cx="51.2" cy="17.7" r="3.1" />
        <circle cx="57.5" cy="26" r="3.1" />
        <circle cx="57.5" cy="38" r="3.1" />
        <circle cx="51.2" cy="46.3" r="3.1" />
      </g>
    </svg>
  );
}
