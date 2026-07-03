import React, { useState, useRef, useEffect } from "react";
import '../src/GlitchEffect.css'
import FuzzyText from './components/FuzzyText';
import OptionInput from "./components/OptionInput";
import InfoButton from "./components/InfoButton";
import EditableOption from "./components/EditableOption";
import WeightInput from "./components/WeightInput";
import WaveBackground from "./components/WaveBackground";
import InfoModal from "./components/InfoModal";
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
  const [busy, setBusy] = useState(false);
  const [scramble, setScramble] = useState("");
  const [glitch, setGlitch] = useState(false);
  const [result, setResult] = useState(null);
  const [catFlip, setCatFlip] = useState(false);
  // whether the CURRENT run is a cat run — snapshotted when SPLIT is pressed,
  // so editing the inputs mid-animation or after a result can't change it
  const [catRun, setCatRun] = useState(false);

  const handleSplit = async () => {
    if (busy) return;
    const cat = isCatEgg(option1, option2); // snapshot at split time
    setCatRun(cat);
    setBusy(true);
    setResult(null);

    try {
      const [r] = await Promise.all([
        splitUniverse(weight1, weight2),
        new Promise((res) => setTimeout(res, 1700)),
      ]);
      // freeze the winning label and cat-ness into the result itself,
      // so later edits to the inputs can't rewrite a past measurement
      setResult({
        ...r,
        label: r.winner === 1 ? option1 : option2,
        cat,
      });
    } finally {
      setBusy(false);
    }
  };

  // Scramble animation while measuring
  useEffect(() => {
    if (!busy) return;
    const opts = [option1 || "Option A", option2 || "Option B"];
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
  }, [busy, option1, option2]);

  return (<>
    <div className="w-full min-h-dvh flex flex-col items-center justify-center bg-black py-6">
      <WaveBackground />

      <div className="relative z-10 flex flex-col items-center">
        <div className="glitch-box relative">
          {/* Main box */}
          <div className="relative z-10 flex flex-col items-center justify-center h-full pt-[25px]">
            <div className="font-frozen text-5xl text-white p-[px]">
              <FuzzyText
                fontSize="clamp(1.3rem, 6.5vw, 3.3rem)"
                baseIntensity={0.15}
                hoverIntensity={0.25}
                enableHover={true}
              >
                ψ(x)
                UNIVERSE SPLITTER
              </FuzzyText>
            </div>

            {/* Body box */}
            <div className="glitch-box relative flex flex-col">
              {/* Inputs — each option lines up with its own weight */}
              <div className="px-[25px] pt-[28px] text-white font-frozen">
                <p className="text-base text-white/60 leading-relaxed mb-6">
                  Enter two alternatives below (e.g 'dead' and 'alive'). The universe will split. Which one you
                  find yourself in is random, weighted by the numbers you set.
                </p>
                <div className="flex flex-row items-end gap-6 mb-3">
                  <div className="flex-1"></div>
                  <div className="w-[70px] text-center text-lg sm:text-2xl">Weight</div>
                </div>

                <div className="flex flex-row items-end gap-6 mb-6 text-xl sm:text-3xl">
                  <div className="flex-1 min-w-0">
                    <OptionInput
                      value={option1}
                      onChange={(e) => setOption1(e.target.value)}
                      placeholder="Take a chance"
                    />
                  </div>
                  <div className="w-[70px] text-2xl">
                    <WeightInput value={weight1} onChange={setWeight1} />
                  </div>
                </div>

                <div className="flex flex-row items-end gap-6 text-xl sm:text-3xl">
                  <div className="flex-1 min-w-0">
                    <OptionInput
                      value={option2}
                      onChange={(e) => setOption2(e.target.value)}
                      placeholder="Do not take a chance"
                    />
                  </div>
                  <div className="w-[70px] text-2xl">
                    <WeightInput value={weight2} onChange={setWeight2} />
                  </div>
                </div>
              </div>

              {/* Middle, measurement animation, then the result */}
              <div className="flex-1 flex items-center justify-center text-center px-[20px] text-white font-frozen">
                {busy ? (
                  <div>
                    <div className="text-xl text-white/60 mb-3 tracking-[0.15em]">
                      {catRun ? "the cat is both and neither" : "collapsing the wavefunction"}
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
                    <div className="text-xl text-white/60 mb-1">the universe chose</div>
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
                    <div className="mt-3 text-base text-white/50">
                      {result.source}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* SPLIT button */}
              <div className="font-frozen text-white p-[10px] flex justify-center">
                <button
                  onClick={handleSplit}
                  disabled={busy}
                  className="border-2 border-white/70 px-6 py-2.5 text-lg sm:px-12 sm:py-3 sm:text-2xl tracking-wide hover:bg-white hover:text-black transition-colors disabled:opacity-50"
                >
                  {busy ? "SPLITTING..." : "SPLIT THE UNIVERSE"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* More Info*/}
        <div className="font-frozen text-white mt-6 flex justify-center">
          <InfoButton onClick={() => setShowInfo(true)} />
        </div>
      </div>
    </div>

    <InfoModal open={showInfo} onClose={() => setShowInfo(false)} />
  </>)
}

export default App;
