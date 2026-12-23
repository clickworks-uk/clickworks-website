/*
  Felix.

  A bear, drawn rather than photographed or generated, so it is ours: no
  licence to track, no file to lose, and it stays sharp at 32px in the
  corner and at 56px in the panel head. Two colours only — the brand ink
  and the paper behind it — so it sits on the dark circle the same way the
  wordmark does.

  His mouth moves only on a call, in time with the recording being played.
*/
/* The face is drawn in the ink colour, on a head drawn in the current one. */
const FEATURE = "var(--color-ink)";

export function FelixBear({
  className,
  /** Shuts the eyes. Used while he is thinking. */
  resting = false,
  mouth = 0,
}: {
  className?: string;
  resting?: boolean;
  /** How far open, 0 to 1. Used while he is talking on a call. */
  mouth?: number;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Felix"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* ears, outer then inner */}
      <circle cx="16" cy="15" r="9" fill="currentColor" />
      <circle cx="48" cy="15" r="9" fill="currentColor" />
      <circle cx="16" cy="15" r="4.2" fill={FEATURE} opacity="0.25" />
      <circle cx="48" cy="15" r="4.2" fill={FEATURE} opacity="0.25" />

      {/* head */}
      <path
        d="M32 10c13.3 0 22 8.8 22 21.5S45.3 56 32 56 10 44.2 10 31.5 18.7 10 32 10Z"
        fill="currentColor"
      />

      {/* muzzle */}
      <ellipse cx="32" cy="40" rx="13" ry="10" fill={FEATURE} opacity="0.12" />

      {/* eyes */}
      {resting ? (
        <>
          <path d="M20 28.5c1.8 1.8 4.6 1.8 6.4 0" stroke={FEATURE} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M37.6 28.5c1.8 1.8 4.6 1.8 6.4 0" stroke={FEATURE} strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="23.2" cy="28.5" r="3.4" fill={FEATURE} />
          <circle cx="40.8" cy="28.5" r="3.4" fill={FEATURE} />
          <circle cx="24.3" cy="27.4" r="1.1" fill="currentColor" />
          <circle cx="41.9" cy="27.4" r="1.1" fill="currentColor" />
        </>
      )}

      {/* nose and mouth */}
      <ellipse cx="32" cy="35.4" rx="3.6" ry="2.7" fill={FEATURE} />
      <path
        d="M32 38.1v2.4M32 40.5c0 2-1.7 3.4-3.6 3.4M32 40.5c0 2 1.7 3.4 3.6 3.4"
        stroke={FEATURE}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {mouth > 0.08 ? (
        <ellipse cx="32" cy={44 + mouth * 1.6} rx={2.4 + mouth * 1.6} ry={0.8 + mouth * 3} fill={FEATURE} />
      ) : null}
    </svg>
  );
}
