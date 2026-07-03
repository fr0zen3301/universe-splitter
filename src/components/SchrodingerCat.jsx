import React from "react";

/**
 * SchrodingerCat
 * -----------------------------------------------------------------------------
 * Easter egg for the "dead" / "alive" split
 *
 *   <SchrodingerCat state="alive" />   sitting cat, happy eyes
 *   <SchrodingerCat state="dead"  />   on its back, X eyes, legs up, halo
 * -----------------------------------------------------------------------------
 */

const AliveCat = (props) => (
  <svg
    viewBox="0 0 120 130"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-label="alive cat"
    role="img"
    {...props}
  >
    {/* head with ears */}
    <path d="M32 48 C30 36 32 26 36 18 L48 28 C56 24 64 24 72 28 L84 18 C88 26 90 36 88 48 C90 58 84 66 72 70 C64 73 56 73 48 70 C36 66 30 58 32 48 Z" />
    {/* happy eyes */}
    <path d="M48 46 Q52 41 56 45" />
    <path d="M64 45 Q68 41 72 46" />
    {/* nose */}
    <path d="M58 54 L62 54 L60 57 Z" fill="currentColor" strokeWidth="1.5" />
    {/* mouth */}
    <path d="M60 57 Q56 62 51 60 M60 57 Q64 62 69 60" strokeWidth="2" />
    {/* whiskers */}
    <path d="M42 52 L26 49 M42 58 L27 61 M78 52 L94 49 M78 58 L93 61" strokeWidth="2" />
    {/* body */}
    <path d="M46 72 C38 84 36 98 42 112 L78 112 C84 98 82 84 74 72" />
    {/* front legs */}
    <path d="M54 112 L54 94 M66 112 L66 94" strokeWidth="2.5" />
    {/* tail, curled up */}
    <path d="M78 108 C98 106 100 88 92 78" />
  </svg>
);

const DeadCat = (props) => (
  <svg
    viewBox="0 0 150 115"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-label="dead cat"
    role="img"
    {...props}
  >
    {/* halo */}
    <ellipse cx="36" cy="28" rx="13" ry="4" strokeWidth="2" opacity="0.75" />
    {/* head (ears up, next to the body) */}
    <path d="M16 66 C14 57 16 49 20 43 L30 51 C36 48 42 48 48 51 L58 43 C62 49 64 57 62 66 C63 74 58 80 50 83 C42 86 32 86 24 83 C17 80 15 74 16 66 Z" />
    {/* X eyes */}
    <path d="M27 62 L35 70 M35 62 L27 70" strokeWidth="2.5" />
    <path d="M43 62 L51 70 M51 62 L43 70" strokeWidth="2.5" />
    {/* mouth + tongue out */}
    <path d="M35 77 L43 77" strokeWidth="2" />
    <path d="M39 77 Q42 85 37 88" strokeWidth="2" />
    {/* whiskers (left side only, the right is against the body) */}
    <path d="M15 68 L4 66 M15 74 L5 77" strokeWidth="2" />
    {/* body lying on its back */}
    <path d="M60 96 C56 78 68 68 84 68 L114 68 C130 68 140 80 136 96" />
    {/* four legs sticking up, little paw ticks */}
    <path d="M78 68 L78 46 M78 46 L84 44" strokeWidth="2.5" />
    <path d="M92 68 L92 44 M92 44 L98 42" strokeWidth="2.5" />
    <path d="M106 68 L106 45 M106 45 L112 43" strokeWidth="2.5" />
    <path d="M120 69 L120 47 M120 47 L126 45" strokeWidth="2.5" />
    {/* tail flat on the ground */}
    <path d="M136 92 Q150 90 147 78" strokeWidth="2.5" />
    {/* ground line */}
    <path d="M8 96 L142 96" strokeWidth="2" opacity="0.4" />
  </svg>
);

const SchrodingerCat = ({ state = "alive", ...props }) =>
  state === "dead" ? <DeadCat {...props} /> : <AliveCat {...props} />;

export default SchrodingerCat;
