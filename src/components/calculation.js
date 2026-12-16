// -----------------------------------------------------------------------------
// QUANTUM-FIRST decision logic for the Universe Splitter.
//
// Rather than trusting a single provider, we query several independent quantum /
// signed-beacon randomness sources IN PARALLEL and hash everything that responds
// — together with 256 bits of fresh local entropy — into one number with SHA-256.
// The output is unpredictable as long as ANY single source is good.
//
//   * quantum vacuum  - qrandom.io            (vacuum fluctuations; keyless)  [FRESH QUANTUM]
//   * ANU             - quantumnumbers.anu...  (vacuum; needs free API key)   [FRESH QUANTUM]
//   * lfdr QRNG       - lfdr.de/qrng_api       (ID Quantique hardware; keyless) [FRESH QUANTUM]
//   * NIST beacon     - beacon.nist.gov        (signed gov beacon; keyless)   [PUBLIC BEACON]
//   * INMETRO beacon  - beacon.inmetro.gov.br  (signed beacon; keyless)       [PUBLIC BEACON]
//   * CURBy           - api.entwine.me          (CU Boulder/NIST classical)   [PUBLIC BEACON]
//   * CURBy-Q         - api.entwine.me          (CU Boulder/NIST Bell-test)   [PUBLIC BEACON]
//
// Only results that include at least one fresh quantum source are labeled
// quantum. Public beacons (including CURBy-Q) publish one pulse per period and
// are treated as public verifiable data, always mixed with local entropy so
// consecutive splits are independent.
//
// If NOT ONE source answers, we do not fake it: we use the device's own secure
// generator and label the result "not quantum" so you always know what you got.
// -----------------------------------------------------------------------------

import { Client as CurbyClient, DIRNGClient } from "@buff-beacon-project/curby-client";

export const MAX_WEIGHT = 1000;

const TIMEOUT_MS = 3500;
const CURBY_TIMEOUT_MS = 4500;
const DEADLINE_MS = 3500;

const PROXY_BASE = {
  qrng: "/qrng",
  lfdr: "/lfdr",
  nist: "/nist",
  inmetro: "/inmetro",
  anu: "/anu",
  curby: "/curby",
};

const DIRECT_BASE = {
  qrng: "https://qrandom.io",
  lfdr: "https://lfdr.de",
  nist: "https://beacon.nist.gov",
  inmetro: "https://beacon.inmetro.gov.br",
  anu: "https://api.quantumnumbers.anu.edu.au",
  curby: "https://api.entwine.me",
};

// In the browser, requests go through same-origin proxies (ORIGIN = "").
// In Node (the MCP server), direct mode calls upstream sources directly without
// needing a proxy; ORIGIN is only needed if you want to reach the site's ANU proxy.
let ORIGIN = "";
let DIRECT = false;
let ANU_API_KEY = "";

export function setOrigin(url) {
  ORIGIN = String(url || "").replace(/\/+$/, "");
}

export function setDirectMode(enabled, { anuApiKey } = {}) {
  DIRECT = Boolean(enabled);
  if (anuApiKey !== undefined) {
    ANU_API_KEY = String(anuApiKey || "");
  }
}

function getBaseUrl(key) {
  if (DIRECT) {
    if (key === "anu") {
      if (ANU_API_KEY) return DIRECT_BASE.anu;
      if (ORIGIN) return `${ORIGIN}${PROXY_BASE.anu}`;
      return null;
    }
    return DIRECT_BASE[key];
  }
  return `${ORIGIN}${PROXY_BASE[key]}`;
}

// fetch with an abort-based timeout so one slow source can't hold up the mix
async function timedFetch(url, headers) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, headers ? { signal: controller.signal, headers } : { signal: controller.signal });
    if (!res.ok) throw new Error("bad status " + res.status);
    return res;
  } finally {
    clearTimeout(t);
  }
}

function withTimeout(promise, ms) {
  let t;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      t = setTimeout(() => reject(new Error("timeout")), ms);
    }),
  ]).finally(() => clearTimeout(t));
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function beaconPulseId(pulse) {
  if (!pulse) return null;
  if (pulse.chainIndex != null && pulse.pulseIndex != null) {
    return `chain ${pulse.chainIndex} / pulse ${pulse.pulseIndex}`;
  }
  return pulse.timeStamp || null;
}

// individual sources: each returns { contribution, source, quantum, fresh, pulseId }

// qrandom.io — real quantum (vacuum fluctuations). Fresh per request
async function srcQuantumVacuum() {
  const res = await timedFetch(`${getBaseUrl("qrng")}/api/random/int?min=0&max=2147483647`);
  const d = await res.json();
  const n = d.number ?? d.value;
  if (typeof n !== "number") throw new Error("unexpected shape");
  return { contribution: "qv:" + n, source: "quantum vacuum", quantum: true, fresh: true, pulseId: null };
}

// ANU Quantum Numbers — real quantum (vacuum). Only works once ANU_API_KEY is set
async function srcAnu() {
  const base = getBaseUrl("anu");
  if (!base) throw new Error("ANU not configured");
  const headers = DIRECT && ANU_API_KEY ? { "x-api-key": ANU_API_KEY } : undefined;
  const res = await timedFetch(`${base}/?length=4&type=uint16`, headers);
  const d = await res.json();
  if (!d || d.success !== true || !Array.isArray(d.data)) throw new Error("unexpected shape");
  return { contribution: "anu:" + d.data.join(","), source: "ANU quantum", quantum: true, fresh: true, pulseId: null };
}

// lfdr QRNG (OTH Regensburg, Laboratory for Digitalisation) — real quantum
async function srcLfdrQrng() {
  const res = await timedFetch(`${getBaseUrl("lfdr")}/qrng_api/qrng?length=32&format=HEX`);
  const d = await res.json();
  const hex = d && d.qrn;
  if (typeof hex !== "string" || hex.length === 0) throw new Error("unexpected shape");
  return { contribution: "lfdr:" + hex, source: "lfdr QRNG", quantum: true, fresh: true, pulseId: null };
}

// NIST randomness beacon — latest signed pulse (512-bit outputValue, hex)
async function srcNistBeacon() {
  const res = await timedFetch(`${getBaseUrl("nist")}/beacon/2.0/pulse/last`);
  const d = await res.json();
  const hex = d && d.pulse && d.pulse.outputValue;
  if (!hex) throw new Error("unexpected shape");
  return {
    contribution: "nist:" + hex,
    source: "NIST beacon",
    quantum: false,
    fresh: false,
    pulseId: beaconPulseId(d.pulse),
  };
}

// Brazilian INMETRO beacon — same Interoperable 2.0 pulse format
async function srcInmetroBeacon() {
  const res = await timedFetch(`${getBaseUrl("inmetro")}/beacon/2.0/pulse/last`);
  const d = await res.json();
  const hex = d && d.pulse && d.pulse.outputValue;
  if (!hex) throw new Error("unexpected shape");
  return {
    contribution: "inmetro:" + hex,
    source: "INMETRO beacon",
    quantum: false,
    fresh: false,
    pulseId: beaconPulseId(d.pulse),
  };
}

// CURBy (CU Boulder / NIST) — public signed classical chain
async function srcCurby() {
  const client = CurbyClient.create({ url: getBaseUrl("curby") });
  const round = await withTimeout(client.latest(), CURBY_TIMEOUT_MS);
  const randomness = round && round.randomness;
  if (!randomness) throw new Error("no curby randomness available yet");
  const hex = bytesToHex(randomness.bytes());
  if (!hex) throw new Error("empty curby bytes");
  const pulseId = round.pulse?.cid ? String(round.pulse.cid) : null;
  return { contribution: "curby:" + hex, source: "CURBy beacon", quantum: false, fresh: false, pulseId };
}

// CURBy-Q (CU Boulder / NIST) — public Bell-test quantum beacon chain (not fresh per split)
async function srcCurbyQ() {
  const client = DIRNGClient.create({ url: getBaseUrl("curby") });
  const round = await withTimeout(client.latest(), CURBY_TIMEOUT_MS);
  if (!round || !round.isComplete || !round.isOk || !round.randomness) {
    throw new Error("no valid curby-q randomness available yet");
  }
  const hex = bytesToHex(round.randomness.bytes());
  if (!hex) throw new Error("empty curby-q bytes");
  const pulseId = round.round != null ? `round ${round.round}` : null;
  return { contribution: "curbyq:" + hex, source: "CURBy-Q beacon", quantum: true, fresh: false, pulseId };
}

const SOURCES = [srcQuantumVacuum, srcAnu, srcLfdrQrng, srcNistBeacon, srcInmetroBeacon, srcCurby, srcCurbyQ];

// SHA-256 a string and fold the first 48 bits into a safe integer
export async function digestToInt(str) {
  const bytes = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  const view = new DataView(buf);
  const value = view.getUint32(0) * 65536 + view.getUint16(4); // up to 2^48
  const hash = bytesToHex(new Uint8Array(buf));
  return { value, hash };
}

function generateLocalSalt() {
  const salt = new Uint8Array(32);
  crypto.getRandomValues(salt);
  return bytesToHex(salt);
}

// Collect whatever sources settle before deadlineMs (resolving early once all settle)
function collectBeforeDeadline(sources, deadlineMs) {
  return new Promise((resolve) => {
    const results = [];
    let pending = sources.length;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(results);
    };

    if (pending === 0) {
      finish();
      return;
    }

    const timer = setTimeout(finish, deadlineMs);

    sources.forEach((s) => {
      Promise.resolve()
        .then(() => s())
        .then((val) => {
          if (!done && val) results.push(val);
        })
        .catch(() => {})
        .finally(() => {
          pending -= 1;
          if (pending === 0) finish();
        });
    });
  });
}

// Query every source in parallel; mix all that respond by the deadline with fresh local entropy
export async function getCombinedRandom({ sources = SOURCES, deadlineMs = DEADLINE_MS } = {}) {
  const ok = await collectBeforeDeadline(sources, deadlineMs);

  if (ok.length === 0) return null;

  // Always add local entropy: strictly adds, never weakens the mix, and ensures
  // beacon-only splits are independent across presses and users.
  const saltHex = generateLocalSalt();
  const combined = ok.map((o) => o.contribution).concat("local:" + saltHex).join("|");
  const { value, hash } = await digestToInt(combined);

  return {
    value,
    hash,
    combined,
    localSalt: saltHex,
    names: ok.map((o) => o.source),
    contributors: ok.map(({ source, contribution, quantum, fresh, pulseId }) => ({
      source,
      contribution,
      quantum: Boolean(quantum),
      fresh: Boolean(fresh),
      pulseId: pulseId || null,
    })),
    // Only label a split quantum when at least one fresh quantum source contributed
    quantum: ok.some((o) => o.quantum && o.fresh),
  };
}

function clampWeight(w) {
  const n = Math.floor(Number(w));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(MAX_WEIGHT, n);
}

// Run one split. Maps the combined integer into the weighted range [1, total]
export async function splitUniverse(weight1, weight2, options) {
  const w1 = clampWeight(weight1);
  const w2 = clampWeight(weight2);
  const total = w1 + w2;

  if (total <= 0) {
    return {
      winner: 1,
      draw: 1,
      total: 1,
      w1: 0,
      w2: 0,
      value: 0,
      hash: null,
      combined: null,
      localSalt: null,
      source: "n/a",
      sources: [],
      contributors: [],
      quantum: false,
      p1: 50,
      p2: 50,
    };
  }

  let value, hash, combinedStr, localSalt, source, names, contributors, quantum;

  const combined = await getCombinedRandom(options);
  if (combined) {
    value = combined.value;
    hash = combined.hash;
    combinedStr = combined.combined;
    localSalt = combined.localSalt;
    names = combined.names;
    contributors = combined.contributors;
    quantum = combined.quantum;
    source = quantum ? "⚛ quantum measurement" : "signed randomness";
  } else {
    localSalt = generateLocalSalt();
    combinedStr = "local:" + localSalt;
    const digest = await digestToInt(combinedStr);
    value = digest.value;
    hash = digest.hash;
    names = [];
    contributors = [];
    quantum = false;
    source = "device RNG (not quantum)";
  }

  const draw = (value % total) + 1;          // uniform-ish integer in [1, total]
  const winner = draw <= w1 ? 1 : 2;
  const p1 = Math.round((w1 / total) * 100);

  return {
    winner,
    draw,
    total,
    w1,
    w2,
    value,
    hash,
    combined: combinedStr,
    localSalt,
    source,
    sources: names,
    contributors,
    quantum,
    p1,
    p2: 100 - p1,
  };
}

export default splitUniverse;
