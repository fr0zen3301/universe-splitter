import React, { useState, useRef, useEffect } from "react";

const SITE_URL = "https://universesplitter.pages.dev";
const REPO_URL = "https://github.com/fr0zen3301/universe-splitter";
const REPO_GIT = `${REPO_URL}.git`;
const SERVER_PATH = "/path/to/universe-splitter/mcp/server.js";

const INSTALL = `git clone ${REPO_GIT}
cd universe-splitter
npm install
cd mcp && npm install`;

const CLAUDE_CODE = `claude mcp add universe-splitter -- node ${SERVER_PATH}`;

const DESKTOP_CONFIG = `{
  "mcpServers": {
    "universe-splitter": {
      "command": "node",
      "args": ["${SERVER_PATH}"]
    }
  }
}`;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// commands and config shown in the MCP tab; monospace so they copy cleanly
const Code = ({ children }) => (
  <pre className="mt-3 overflow-x-auto whitespace-pre border border-white/20 bg-white/5 p-3 font-mono text-sm leading-relaxed text-white select-all">
    {children}
  </pre>
);

const Inline = ({ children }) => (
  <code className="font-mono text-base text-[#D9CFFF] bg-white/10 px-1">{children}</code>
);

// when "More Info" is pressed
const InfoModal = ({ open, onClose }) => {
  const [tab, setTab] = useState("about");
  const scrollRef = useRef(null);

  // jump back to the top whenever the tab changes
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [tab]);

  // Escape to close, focus trap, and focus restoration
  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement;
    const dialog = scrollRef.current;
    if (dialog) {
      const first = dialog.querySelector(FOCUSABLE);
      if (first) first.focus();
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialog) {
        const items = Array.from(dialog.querySelectorAll(FOCUSABLE));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (prevFocus && typeof prevFocus.focus === "function") {
        prevFocus.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const linkClass =
    "underline decoration-[#CBBFFF]/60 hover:decoration-[#D9CFFF] text-[#D9CFFF]";

  const tabClass = (name) =>
    tab === name
      ? "text-[#D9CFFF] underline decoration-[#D9CFFF]/70 underline-offset-4"
      : "text-white/50 hover:text-white";

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-frozen"
    >
      <div
        ref={scrollRef}
        role="dialog"
        aria-modal="true"
        aria-label="Universe Splitter information"
        className="relative w-full max-w-[660px] max-h-[85vh] overflow-auto border-2 border-[#D9CFFF] bg-[#0B0914] text-white p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close information dialog"
          className="absolute top-2 right-4 text-3xl leading-none text-white/70 hover:text-[#D9CFFF]"
        >
          ×
        </button>

        {/* Top navigation */}
        <nav aria-label="Information sections" className="flex items-center gap-3 text-base mb-6 pr-8">
          <button type="button" onClick={() => setTab("about")} className={tabClass("about")}>
            How it works
          </button>
          <span aria-hidden="true" className="text-white/25">|</span>
          <button type="button" onClick={() => setTab("privacy")} className={tabClass("privacy")}>
            Privacy Policy
          </button>
          <span aria-hidden="true" className="text-white/25">|</span>
          <button type="button" onClick={() => setTab("mcp")} className={tabClass("mcp")}>
            MCP
          </button>
        </nav>

        {tab === "about" ? (
          <div className="space-y-6 text-xl leading-relaxed text-white/85">
            <section>
              <p className="text-2xl text-white mb-2">How does it work?</p>
              <p>
                You type in two options and give each a weight (1 to 1000). When you
                draw, the app pulls fresh quantum numbers and public beacon pulses,
                mixes in 256 bits of local entropy, and hashes everything with SHA-256
                to pick one. An option&apos;s chance is its weight divided by the total of
                both. Equal weights give a clean fifty-fifty.
              </p>
              <p className="mt-3">
                The name comes from the Everett, or Many-Worlds, picture of quantum
                mechanics. In Sean Carroll&apos;s self-locating uncertainty view, the
                branching has already happened in the underlying quantum measurements —
                pressing the button does not create a new split on the spot, it reveals
                which branch you find yourself in.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Where the number comes from</p>
              <p>
                Each draw asks several independent sources at once and hashes whatever
                responds by the deadline — together with fresh local entropy from your
                device — into a single SHA-256 digest, so the result stays unpredictable
                and independent across presses as long as any one source is honest:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-3 marker:text-[#CBBFFF]/60">
                <li>
                  <span className="text-white">Quantum vacuum</span>
                  <span className="text-white/60"> · qrandom.io.</span> Fresh vacuum
                  fluctuations measured on quantum hardware.
                </li>
                <li>
                  <span className="text-white">ANU</span>
                  <span className="text-white/60"> · quantumnumbers.anu.edu.au.</span> A
                  fresh vacuum-fluctuation quantum generator, active once a key is set.
                </li>
                <li>
                  <span className="text-white">lfdr QRNG</span>
                  <span className="text-white/60"> · lfdr.de.</span> A fresh hardware
                  quantum generator (ID Quantique chip) at OTH Regensburg.
                </li>
                <li>
                  <span className="text-white">NIST beacon</span>
                  <span className="text-white/60"> · beacon.nist.gov.</span> Public,
                  cryptographically signed randomness pulses.
                </li>
                <li>
                  <span className="text-white">INMETRO beacon</span>
                  <span className="text-white/60"> · beacon.inmetro.gov.br.</span>{" "}
                  Brazil&apos;s public signed randomness beacon.
                </li>
                <li>
                  <span className="text-white">CURBy</span>
                  <span className="text-white/60"> · random.colorado.edu.</span> CU
                  Boulder / NIST&apos;s public verifiable classical randomness chain.
                </li>
                <li>
                  <span className="text-white">CURBy-Q</span>
                  <span className="text-white/60"> · random.colorado.edu.</span> CU
                  Boulder / NIST&apos;s public Bell-test quantum chain. Treated as public
                  verifiable beacon data rather than per-split fresh quantum entropy.
                </li>
              </ul>
              <p className="mt-3">
                A result is labeled quantum only when at least one fresh quantum source
                (qrandom, ANU, or lfdr) contributed. Public beacons add independent
                verifiable data, and local entropy is always mixed in. After any draw,
                click <span className="text-[#D9CFFF]">verify</span> under the result to
                inspect every source value, pulse ID, local salt, and the SHA-256 hash
                yourself. If no remote source can be reached, the app falls back to your
                device&apos;s secure generator and labels the result &quot;not quantum.&quot;
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">But what is really going on?</p>
              <p>
                Words like universe and split are friendly stand-ins for a description
                that is really mathematical. It is a little like picturing several
                ordinary universes that branch apart, where the weights are your chances
                of waking up in each branch. That image helps, but it is not literally
                what exists. Underneath there are no separate universes and no separate
                copies of you. There is only the wave function, evolving smoothly. The
                branches, and the people inside them, are patterns that emerge from it
                rather than extra pieces bolted on.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Why did you make this?</p>
              <p>
                A few reasons. I believe parallel universes are real and that the
                choices we make matter. Quantum physics and astrophysics have pulled at
                me for years, and I tend to pour everything I have into whatever I take
                on. Plenty of paths tempted me first. For a while I wanted to fly planes,
                then I wanted to play football. I came to quantum mechanics partly
                because I love the thought that somewhere there is a branch where each of
                those other choices worked out too.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Do I have to do whatever it says?</p>
              <p>
                No. Treat it like a magic eight ball. The draw only tells you which
                branch you landed in, whether or not you actually go and do the thing
                you typed in. The answer is a nudge, not an order.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Books and suggestions</p>
              <p>
                My own way into this was Sean Carroll&apos;s book{" "}
                <a
                  href="https://en.wikipedia.org/wiki/Something_Deeply_Hidden"
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  Something Deeply Hidden
                </a>
                , which I recommend without reservation. If you want the careful argument
                for where the probabilities come from in Many-Worlds, his paper{" "}
                <a
                  href="https://arxiv.org/abs/1405.7907"
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  Many Worlds, the Born Rule, and Self-Locating Uncertainty
                </a>{" "}
                is well worth your time.
              </p>
            </section>
          </div>
        ) : tab === "privacy" ? (
          <div className="space-y-6 text-xl leading-relaxed text-white/85">
            <section>
              <p className="text-3xl text-white mb-1">Privacy Policy</p>
              <p className="text-base text-white/50">Last updated: December 17, 2026</p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">No data collection</p>
              <p>
                This Universe Splitter is built privacy first. It does not collect,
                store, or transmit any personal information or anything about the
                decisions you make.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">What it never stores</p>
              <ul className="list-disc pl-6 space-y-2 marker:text-[#CBBFFF]/60">
                <li>The options or outcomes you enter</li>
                <li>Personal information</li>
                <li>Usage analytics</li>
                <li>Cookies or browser storage</li>
              </ul>
              <p className="mt-3">
                This app doesn&apos;t log or store IPs; the hosting provider may keep
                standard request logs.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">How it works</p>
              <p>
                Your options and outcomes never leave your browser. Every draw is
                processed locally, using quantum randomness fetched from public research
                sources. The only network requests fetch random numbers, and they carry
                nothing about you. The sources are:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-3 marker:text-[#CBBFFF]/60">
                <li>
                  <span className="text-white">Quantum vacuum</span>
                  <span className="text-white/60"> · qrandom.io.</span> Vacuum
                  fluctuations measured on quantum hardware.
                </li>
                <li>
                  <span className="text-white">ANU</span>
                  <span className="text-white/60"> · quantumnumbers.anu.edu.au.</span> A
                  vacuum-fluctuation quantum generator.
                </li>
                <li>
                  <span className="text-white">lfdr QRNG</span>
                  <span className="text-white/60"> · lfdr.de.</span> A hardware quantum
                  generator at OTH Regensburg.
                </li>
                <li>
                  <span className="text-white">NIST beacon</span>
                  <span className="text-white/60"> · beacon.nist.gov.</span> Signed
                  randomness pulses.
                </li>
                <li>
                  <span className="text-white">INMETRO beacon</span>
                  <span className="text-white/60"> · beacon.inmetro.gov.br.</span>{" "}
                  Brazil&apos;s signed randomness beacon.
                </li>
                <li>
                  <span className="text-white">CURBy / CURBy-Q</span>
                  <span className="text-white/60"> · random.colorado.edu.</span> CU
                  Boulder / NIST&apos;s classical and quantum (Bell-test) randomness chains.
                </li>
              </ul>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Third-party services</p>
              <p>
                The randomness comes from the institutions listed above. Those requests
                include no personal information, only a plain ask for random numbers.
                Each provider runs its own service and may have its own privacy policy
                covering its endpoint.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Using it from an AI assistant</p>
              <p>
                If you add the Universe Splitter to an AI assistant through MCP (see the
                MCP tab), its server runs on your own computer and queries the public
                randomness sources directly, sending only plain requests for random
                numbers. The options you type into the assistant are handled by that
                assistant&apos;s provider, under its own privacy policy, not by this site.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Open source</p>
              <p>
                The code is MIT licensed and open for you to read, so you can verify
                every claim on this page yourself, available{" "}
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  on GitHub
                </a>
                .
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-6 text-xl leading-relaxed text-white/85">
            <section>
              <p className="text-3xl text-white mb-2">Split from your AI assistant</p>
              <p>
                The Universe Splitter is also an MCP server. MCP, the Model Context
                Protocol, is an open standard that lets AI assistants such as Claude use
                outside tools. Once you add it, you can ask your assistant to split the
                universe, and it draws directly from the same quantum and beacon sources
                as this page instead of choosing for you.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">What you get</p>
              <ul className="list-disc pl-6 space-y-2 marker:text-[#CBBFFF]/60">
                <li>
                  <span className="text-white">split_universe</span>
                  <span className="text-white/60"> · tool.</span> Your assistant calls it
                  when you ask it to choose between two options, with optional weights.
                </li>
                <li>
                  <span className="text-white">split-universe</span>
                  <span className="text-white/60"> · prompt.</span> A ready-made request,
                  shown as a slash command in apps that support MCP prompts.
                </li>
              </ul>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">1. Install</p>
              <p>You need Node.js 20 or newer and git. Then run:</p>
              <Code>{INSTALL}</Code>
              <p className="mt-3">
                Still inside the mcp folder, run <Inline>pwd</Inline> and keep the path
                it prints. The next step needs the full path to server.js.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">2. Add it to your assistant</p>
              <p className="text-white">Claude Code</p>
              <Code>{CLAUDE_CODE}</Code>
              <p className="mt-3">
                Replace the path with yours. <Inline>claude mcp list</Inline> shows it once
                it is added.
              </p>
              <p className="mt-5 text-white">Claude Desktop</p>
              <p>
                Open Settings → Developer → Edit Config, add this to
                claude_desktop_config.json with your path, then restart the app:
              </p>
              <Code>{DESKTOP_CONFIG}</Code>
              <p className="mt-5 text-white">Other MCP apps &amp; optional ANU</p>
              <p>
                Any app that runs local MCP servers works the same way: the command is{" "}
                <Inline>node</Inline> and the argument is the path to{" "}
                <Inline>mcp/server.js</Inline>. The server queries qrandom, lfdr, NIST,
                INMETRO, and CURBy directly with no proxy needed. To also include ANU,
                optionally set <Inline>ANU_API_KEY</Inline> or{" "}
                <Inline>SPLITTER_ORIGIN={SITE_URL}</Inline>.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">3. Split</p>
              <p>
                Ask in plain words: &quot;Split the universe: burger or pizza.&quot; Add weights if
                you like: &quot;pizza 3, burger 1.&quot; In Claude Code you can also type{" "}
                <Inline>/mcp__universe-splitter__split-universe</Inline>. Your assistant
                reports the winner, the odds, the sources, and the SHA-256 hash.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Privacy</p>
              <p>
                The server runs on your own computer and queries the public randomness
                sources directly, never sending your options. Your options do reach the
                assistant you typed them into, under that assistant&apos;s own privacy
                policy.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoModal;
