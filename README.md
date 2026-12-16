# Universe Splitter

A verifiable quantum decision maker. You enter two options, give each a weight
(1 to 1000), and the app combines fresh quantum randomness, public signed
beacons, and local entropy to reveal which branch you are in. It is themed around
the Everett (Many-Worlds) interpretation of quantum mechanics and Sean Carroll's
self-locating uncertainty view: the branching happens in the underlying quantum
measurements, and the draw simply tells you which branch you find yourself in.

## How it works

Each draw asks several independent randomness sources in parallel and hashes
everything that responds before the deadline — together with 256 bits of fresh
local entropy (`crypto.getRandomValues`) — into a single SHA-256 digest. The
first 48 bits are mapped into the weighted range `[1, total]`, so an option's
chance is its weight divided by the total.

After every draw, click **verify** under the result to inspect every contributing
source, its raw value, pulse ID (for signed beacons), the local salt, and the
exact SHA-256 input and hash so you can recompute the draw yourself.

Sources (reached through a same-origin proxy in the browser, or directly in Node
from the MCP server):

- Quantum vacuum, qrandom.io. Vacuum fluctuations measured on quantum hardware. Keyless. [FRESH QUANTUM]
- ANU, quantumnumbers.anu.edu.au. Vacuum-fluctuation quantum generator. Needs a free key. [FRESH QUANTUM]
- lfdr QRNG, lfdr.de. Hardware quantum generator (ID Quantique chip) at OTH Regensburg. Keyless. [FRESH QUANTUM]
- NIST beacon, beacon.nist.gov. Independent, cryptographically signed randomness pulses. [PUBLIC BEACON]
- INMETRO beacon, beacon.inmetro.gov.br. Brazil's signed randomness beacon. [PUBLIC BEACON]
- CURBy, random.colorado.edu (api.entwine.me). CU Boulder / NIST signed classical randomness chain. Keyless. [PUBLIC BEACON]
- CURBy-Q, random.colorado.edu (api.entwine.me). CU Boulder / NIST public Bell-test quantum chain. Keyless. [PUBLIC BEACON]

A result is labeled quantum only when at least one fresh quantum source (qrandom,
ANU, or lfdr) contributed. Public beacons (including CURBy-Q) publish one pulse
per period and are treated as public verifiable data, always mixed with local
entropy so consecutive draws are independent. If no remote source can be reached,
the app falls back to the device's own secure generator and labels the result
"not quantum."

## Tech

- React 19 + Vite
- Tailwind CSS v3
- Custom "Frozen" pixel font and a canvas glitch title
- Cloudflare Pages + Pages Functions for hosting and the production proxy
- Node.js 20+ MCP server (`mcp/server.js`)

## Running locally
```
npm install
npm run dev
```

`npm run dev` runs the Vite dev server with the proxy, so the quantum sources
work locally. Open the URL it prints.

Run the test suite with:
```
npm test
```

Note: `npm run preview` serves the production build but has no proxy, so it falls
back to the non-quantum generator. That is only a local quirk. The deployed site
has the proxy functions and works fully.

## Privacy

Nothing you type leaves your browser. The only network requests fetch random
numbers from the sources above and carry no personal information. This app
doesn't log or store IPs; the hosting provider may keep standard request logs.
It has no analytics, cookies, or browser storage. See the Privacy Policy tab in
the app's More Info popup.

## License

MIT — see [LICENSE](./LICENSE).
