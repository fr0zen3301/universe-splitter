import React, { useState, useRef, useEffect } from "react";
import "./GlitchEffect.css";
import FuzzyText from "./components/FuzzyText";
import OptionInput from "./components/OptionInput";
import InfoButton from "./components/InfoButton";
import WeightInput from "./components/WeightInput";
import WaveBackground from "./components/WaveBackground";
import Snowfall from "./components/Snowfall";
import { isWinter } from "./components/season";
import InfoModal from "./components/InfoModal";
import ProofModal from "./components/ProofModal";
import SchrodingerCat from "./components/SchrodingerCat";
import { splitUniverse } from "./components/calculation";

// glitch glyphs used by the scramble animation
const GLYPHS = "01ψΔΣ|/\\<>=+*xλφ";
function randGlyphs(len) {
  let s = "";
  for (let i = 0; i < len; i++) s += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  return s;
}

// Schrödinger's cat easter egg: fires when the two options are "dead" and "alive"
const normOpt = (s) => (s || "").trim().toLowerCase();
const isCatEgg = (a, b) => [normOpt(a), normOpt(b)].sort().join("|") === "alive|dead";

const App = () => {
  const [option1, setOption1] = useState("Take a chance");
  const [option2, setOption2] = useState("Do not take a chance");

  const [weight1, setWeight1] = useState(1);
  const [weight2, setWeight2] = useState(1);

  const [showInfo, setShowInfo] = useState(false);
  const [showProof, setShowProof] = useState(false);
  const winter = isWinter();
  const [snowOn, setSnowOn] = useState(() => {
    if (!winter) return false;
    if (typeof window !== "undefined" && window.matchMedia) {
      return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return true;
  });
  const [busy, setBusy] = useState(false);
  const [scramble, setScramble] = useState("");
  const [glitch, setGlitch] = useState(false);
  const [result, setResult] = useState(null);
  const [catFlip, setCatFlip] = useState(false);
  // Snapshotted when SPLIT is pressed so editing inputs mid-animation
  // neither restarts the scramble nor rewrites a past measurement
  const [catRun, setCatRun] = useState(false);
  const scrambleOptsRef = useRef(["Take a chance", "Do not take a chance"]);

  const handleSplit = async () => {
    if (busy) return;
    const snap1 = option1;
    const snap2 = option2;
    const cat = isCatEgg(snap1, snap2);
    scrambleOptsRef.current = [snap1 || "Option A", snap2 || "Option B"];
    setCatRun(cat);
    setBusy(true);
    setShowProof(false);
    setResult(null);

    try {
      const [r] = await Promise.all([
        splitUniverse(weight1, weight2),
        new Promise((res) => setTimeout(res, 1700)),
      ]);
      setResult({
        ...r,
        label: r.winner === 1 ? snap1 : snap2,
        cat,
      });
    } finally {
      setBusy(false);
    }
  };

  // Scramble animation while measuring
  useEffect(() => {
    if (!busy) return;
    const opts = scrambleOptsRef.current;
    let alive = true;
    let timer;
    const start = performance.now();
    const tick = () => {
      if (!alive) return;
      const elapsed = performance.now() - start;
      setCatFlip((f) => !f); // superposition flicker for the cat easter egg
      if (Math.random() < 0.55) {
        setScramble(opts[Math.floor(Math.random() * opts.length)]);
        setGlitch(false);
      } else {
        setScramble(randGlyphs(6 + Math.floor(Math.random() * 8)));
        setGlitch(true);
      }
      const delay = 45 + Math.min(elapsed / 2000, 1) * 150; // slow down
      timer = setTimeout(tick, delay);
    };
    tick();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [busy]);

  return (
    <>
      <div className="w-full min-h-dvh flex flex-col items-center justify-center bg-[#0B0914] py-6">
        <WaveBackground />
        {winter && <Snowfall enabled={snowOn} />}

        {winter && (
          <button
            type="button"
            onClick={() => setSnowOn((on) => !on)}
            aria-pressed={snowOn}
            aria-label={snowOn ? "Pause snowfall" : "Enable snowfall"}
            title={snowOn ? "Pause snow" : "Let it snow"}
            className={`fixed top-4 right-4 z-30 flex items-center justify-center w-9 h-9 border transition-colors bg-[#0B0914]/70 ${
              snowOn
                ? "border-[#D9CFFF]/70 text-[#D9CFFF] hover:bg-[#D9CFFF]/15"
                : "border-white/25 text-white/40 hover:border-white/60 hover:text-white/80"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="3.34" y1="7" x2="20.66" y2="17" />
              <line x1="20.66" y1="7" x2="3.34" y2="17" />
              <polyline points="9.5 4.5 12 7 14.5 4.5" />
              <polyline points="9.5 19.5 12 17 14.5 19.5" />
              <polyline points="4.5 10.5 7.5 9.5 6.5 6.5" />
              <polyline points="19.5 13.5 16.5 14.5 17.5 17.5" />
              <polyline points="17.5 6.5 16.5 9.5 19.5 10.5" />
              <polyline points="6.5 17.5 7.5 14.5 4.5 13.5" />
            </svg>
          </button>
        )}

        <main className="relative z-10 flex flex-col items-center">
          <div className="glitch-box relative">
            {/* Main box */}
            <div className="relative z-10 flex flex-col items-center justify-center h-full pt-[25px]">
              <h1 className="font-frozen text-5xl text-white">
                <span className="sr-only">ψ(x) UNIVERSE SPLITTER</span>
                <FuzzyText
                  aria-hidden="true"
                  fontSize="clamp(1.3rem, 6.5vw, 3.3rem)"
                  baseIntensity={0.15}
                  hoverIntensity={0.25}
                  enableHover={true}
                >
                  ψ(x) UNIVERSE SPLITTER
                </FuzzyText>
              </h1>

              {/* Body box */}
              <div className="glitch-box relative flex flex-col">
                {/* Inputs — each option lines up with its own weight */}
                <div className="px-[25px] pt-[28px] text-white font-frozen">
                  <p className="text-base text-white/65 leading-relaxed mb-6">
                    Enter two alternatives below (e.g. &apos;dead&apos; and &apos;alive&apos;). A quantum draw
                    reveals which branch you find yourself in, weighted by the numbers you set.
                  </p>
                  <div className="flex flex-row items-end gap-6 mb-3">
                    <div className="flex-1"></div>
                    <div className="w-[70px] text-center text-lg sm:text-2xl text-[#D9CFFF]">
                      Weight
                    </div>
                  </div>

                  <div className="flex flex-row items-end gap-6 mb-6 text-xl sm:text-3xl">
                    <div className="flex-1 min-w-0">
                      <label htmlFor="option-1" className="sr-only">
                        Option 1
                      </label>
                      <OptionInput
                        id="option-1"
                        value={option1}
                        onChange={(e) => setOption1(e.target.value)}
                        placeholder="Take a chance"
                      />
                    </div>
                    <div className="w-[70px] text-2xl">
                      <label htmlFor="weight-1" className="sr-only">
                        Option 1 weight (1 to 1000)
                      </label>
                      <WeightInput id="weight-1" value={weight1} onChange={setWeight1} />
                    </div>
                  </div>

                  <div className="flex flex-row items-end gap-6 text-xl sm:text-3xl">
                    <div className="flex-1 min-w-0">
                      <label htmlFor="option-2" className="sr-only">
                        Option 2
                      </label>
                      <OptionInput
                        id="option-2"
                        value={option2}
                        onChange={(e) => setOption2(e.target.value)}
                        placeholder="Do not take a chance"
                      />
                    </div>
                    <div className="w-[70px] text-2xl">
                      <label htmlFor="weight-2" className="sr-only">
                        Option 2 weight (1 to 1000)
                      </label>
                      <WeightInput id="weight-2" value={weight2} onChange={setWeight2} />
                    </div>
                  </div>
                </div>

                {/* Middle, measurement animation, then the result */}
                <div
                  aria-live="polite"
                  aria-atomic="true"
                  className="flex-1 flex items-center justify-center text-center px-[20px] text-white font-frozen"
                >
                  {busy ? (
                    <div>
                      <div className="text-xl text-[#D9CFFF]/75 mb-3 tracking-[0.15em]">
                        {catRun ? "the cat is both and neither" : "reading the branch"}
                      </div>
                      {catRun ? (
                        <SchrodingerCat
                          state={catFlip ? "dead" : "alive"}
                          className={`w-24 h-24 mx-auto text-white ${glitch ? "q-glitch-svg" : ""}`}
                        />
                      ) : (
                        <div className={`text-4xl break-words ${glitch ? "q-glitch" : ""}`}>
                          {scramble || "\u00A0"}
                        </div>
                      )}
                    </div>
                  ) : result ? (
                    <div className="q-rise leading-snug">
                      <div className="text-xl text-white/60 mb-1">you are in the branch</div>
                      <div className="text-4xl break-words q-pop">
                        {result.cat ? (
                          <div className="flex flex-col items-center gap-1">
                            <SchrodingerCat
                              state={normOpt(result.label)}
                              className="w-24 h-24 text-white"
                            />
                            <span>{result.label}</span>
                          </div>
                        ) : (
                          result.label
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-base text-white/60">
                        <span>{result.source}</span>
                        {result.hash && (
                          <button
                            type="button"
                            onClick={() => setShowProof(true)}
                            className="font-mono text-xs text-[#D9CFFF] underline decoration-[#CBBFFF]/50 hover:decoration-[#D9CFFF] underline-offset-4"
                          >
                            verify · {result.hash.slice(0, 8)}
                          </button>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* SPLIT button */}
                <div className="font-frozen text-white p-[10px] flex justify-center">
                  <button
                    type="button"
                    onClick={handleSplit}
                    disabled={busy}
                    className="border-2 border-[#D9CFFF]/80 px-6 py-2.5 text-lg sm:px-12 sm:py-3 sm:text-2xl tracking-wide hover:bg-[#D9CFFF] hover:text-[#0B0914] transition-colors disabled:opacity-50"
                  >
                    {busy ? "SPLITTING..." : "SPLIT THE UNIVERSE"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* More Info */}
          <div className="font-frozen text-white mt-6 flex justify-center">
            <InfoButton onClick={() => setShowInfo(true)} />
          </div>
        </main>
      </div>

      <InfoModal open={showInfo} onClose={() => setShowInfo(false)} />
      <ProofModal open={showProof} result={result} onClose={() => setShowProof(false)} />
    </>
  );
};

export default App;
