import React, { useState, useRef, useEffect } from "react";

const SITE_URL = "https://universesplitter.pages.dev";
const REPO_GIT = "https://github.com/fr0zen3301/universe-splitter.git";
const SERVER_PATH = "/path/to/universe-splitter/mcp/server.js";

const INSTALL = `git clone ${REPO_GIT}
cd universe-splitter
npm install
cd mcp && npm install`;

const CLAUDE_CODE = `claude mcp add universe-splitter \\
  -e SPLITTER_ORIGIN=${SITE_URL} \\
  -- node ${SERVER_PATH}`;

const DESKTOP_CONFIG = `{
  "mcpServers": {
    "universe-splitter": {
      "command": "node",
      "args": ["${SERVER_PATH}"],
      "env": { "SPLITTER_ORIGIN": "${SITE_URL}" }
    }
  }
}`;

// commands and config shown in the MCP tab; monospace so they copy cleanly
const Code = ({ children }) => (
  <pre className="mt-3 overflow-x-auto whitespace-pre border border-white/20 bg-white/5 p-3 font-mono text-sm leading-relaxed text-white select-all">
    {children}
  </pre>
);

const Inline = ({ children }) => (
  <code className="font-mono text-base text-white bg-white/10 px-1">{children}</code>
);

// when "More Info" is pressed
const InfoModal = ({ open, onClose }) => {
  const [tab, setTab] = useState("about");
  const scrollRef = useRef(null);

  // jump back to the top whenever the tab changes
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [tab]);

  if (!open) return null;

  const linkClass =
    "underline decoration-white/40 hover:decoration-white text-white";
  const REPO_URL = "https://github.com/fr0zen3301";

  const tabClass = (name) =>
    tab === name
      ? "text-white underline decoration-white/60"
      : "text-white/50 hover:text-white";

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-frozen"
    >
      <div
        ref={scrollRef}
        className="relative w-full max-w-[660px] max-h-[85vh] overflow-auto border-2 border-white bg-[#02030A] text-white p-6"
      >
        <button
          onClick={onClose}
          aria-label="close"
          className="absolute top-2 right-4 text-3xl leading-none text-white/70 hover:text-white"
        >
          ×
        </button>

        {/* Top navigation */}
        <nav className="flex items-center gap-3 text-base mb-6 pr-8">
          <button onClick={() => setTab("about")} className={tabClass("about")}>
            How it works
          </button>
          <span className="text-white/25">|</span>
          <button onClick={() => setTab("privacy")} className={tabClass("privacy")}>
            Privacy Policy
          </button>
          <span className="text-white/25">|</span>
          <button onClick={() => setTab("mcp")} className={tabClass("mcp")}>
            MCP
          </button>
        </nav>

        {tab === "about" ? (
          <div className="space-y-6 text-xl leading-relaxed text-white/85">
            <section>
              <p className="text-2xl text-white mb-2">How does it work?</p>
              <p>
                You type in two options and give each a weight. When you split, the
                app pulls a genuinely random number from a quantum source and uses it
                to choose one. The weights set the odds, since an option's chance is
                its weight divided by the total of both. Equal weights give a clean
                fifty-fifty.
              </p>
              <p className="mt-3">
                The name comes from the Everett, or Many-Worlds, picture of quantum
                mechanics. In that view a quantum measurement does not select one
                outcome and throw the others away. Every outcome happens, and the world
                branches so there is a version of events for each one. Here, the quantum
                number is that measurement, and the result simply tells you which branch
                you are reading this in.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Where the number comes from</p>
              <p>
                Each split asks several independent sources at once and mixes whatever
                answers into a single number by hashing them together, so the result
                stays unpredictable as long as any one source is honest:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-3 marker:text-white/40">
                <li>
                  <span className="text-white">Quantum vacuum</span>
                  <span className="text-white/60"> · qrandom.io.</span> Vacuum
                  fluctuations measured on quantum hardware.
                </li>
                <li>
                  <span className="text-white">ANU</span>
                  <span className="text-white/60"> · quantumnumbers.anu.edu.au.</span> A
                  vacuum-fluctuation quantum generator, active once a key is set.
                </li>
                <li>
                  <span className="text-white">lfdr QRNG</span>
                  <span className="text-white/60"> · lfdr.de.</span> A hardware quantum
                  generator (ID Quantique chip) at OTH Regensburg.
                </li>
                <li>
                  <span className="text-white">NIST beacon</span>
                  <span className="text-white/60"> · beacon.nist.gov.</span> Independent,
                  cryptographically signed randomness pulses.
                </li>
                <li>
                  <span className="text-white">INMETRO beacon</span>
                  <span className="text-white/60"> · beacon.inmetro.gov.br.</span>
                  Brazil's signed randomness beacon.
                </li>
                <li>
                  <span className="text-white">CURBy</span>
                  <span className="text-white/60"> · random.colorado.edu.</span> CU
                  Boulder / NIST's signed classical randomness chain.
                </li>
                <li>
                  <span className="text-white">CURBy-Q</span>
                  <span className="text-white/60"> · random.colorado.edu.</span> CU
                  Boulder / NIST's quantum chain, from a loophole-free Bell test.
                  Active only while their quantum service is broadcasting.
                </li>
              </ul>
              <p className="mt-3">
                The genuinely quantum sources, the vacuum, ANU, lfdr, and CURBy-Q,
                carry the quantum promise. The signed beacons add extra independent
                entropy. If nothing can be
                reached, the app uses your device's own secure generator and labels that
                result "not quantum," so you always know what produced your answer.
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
                No. Treat it like a magic eight ball. The universe branches the moment
                you split, whether or not you actually go and do the thing you typed in.
                The answer is a nudge, not an order.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Books and suggestions</p>
              <p>
                My own way into this was Sean Carroll's book{" "}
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
              <p className="text-base text-white/50">Last updated: December 4, 2026</p>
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
              <ul className="list-disc pl-6 space-y-2 marker:text-white/40">
                <li>The options or outcomes you enter</li>
                <li>Personal information</li>
                <li>Usage analytics</li>
                <li>Cookies or browser storage</li>
                <li>IP addresses or device identifiers</li>
              </ul>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">How it works</p>
              <p>
                Your options and outcomes never leave your browser. Every split is
                processed locally, using quantum randomness fetched from public research
                sources. The only network requests fetch random numbers, and they carry
                nothing about you. The sources are:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-3 marker:text-white/40">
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
                  <span className="text-white/60"> · beacon.inmetro.gov.br.</span>
                  Brazil's signed randomness beacon.
                </li>
                <li>
                  <span className="text-white">CURBy / CURBy-Q</span>
                  <span className="text-white/60"> · random.colorado.edu.</span> CU
                  Boulder / NIST's classical and quantum (Bell-test) randomness chains.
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
                MCP tab), its server runs on your own computer and still sends this site
                nothing but plain requests for random numbers. The options you type into
                the assistant are handled by that assistant's provider, under its own
                privacy policy, not by this site.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Open source</p>
              <p>
                The code is open for you to read, so you can verify every claim on this
                page yourself, available{" "}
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
                universe, and it draws from the same quantum sources as this page instead
                of choosing for you.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">What you get</p>
              <ul className="list-disc pl-6 space-y-2 marker:text-white/40">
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
              <p>You need Node.js 18 or newer and git. Then run:</p>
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
              <p className="mt-5 text-white">Other MCP apps</p>
              <p>
                Any app that runs local MCP servers works the same way: the command is
                node, the argument is the path to mcp/server.js, and the environment
                variable SPLITTER_ORIGIN is set to {SITE_URL}. Without it the server
                still answers, but from your device's generator, labeled "not quantum."
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">3. Split</p>
              <p>
                Ask in plain words: "Split the universe: burger or pizza." Add weights if
                you like: "pizza 3, burger 1." In Claude Code you can also type{" "}
                <Inline>/mcp__universe-splitter__split-universe</Inline>. Your assistant
                reports the winner, the odds, and which sources answered.
              </p>
            </section>

            <section>
              <p className="text-2xl text-white mb-2">Privacy</p>
              <p>
                The server runs on your own computer and sends this site only plain
                requests for random numbers, never your options. Your options do reach
                the assistant you typed them into, under that assistant's own privacy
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
