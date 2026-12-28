/** Tuşun yüzü: ok, Enter ve boşluk çizgiyle; harf ve rakam yazıyla. */
const PATHS: Record<string, string> = {
  Space: 'M8 42v16h84V42',
  Enter: 'M78 22v34H24M44 36 24 56l20 20',
  NumpadEnter: 'M78 22v34H24M44 36 24 56l20 20',
  ArrowLeft: 'M82 50H18M44 24 18 50l26 26',
  ArrowRight: 'M18 50h64M56 24l26 26-26 26',
  ArrowUp: 'M50 82V18M24 44l26-26 26 26',
  ArrowDown: 'M50 18v64M24 56l26 26 26-26',
};

export function KeyFace({ code, label }: { code: string; label: string }) {
  const path = PATHS[code];
  return path ? (
    <svg className="face" viewBox="0 0 100 100" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <span className="face">{label}</span>
  );
}
