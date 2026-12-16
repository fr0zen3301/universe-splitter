import React, { useEffect, useRef, useState } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const ProofModal = ({ open, result, onClose }) => {
  const dialogRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement;
    const dialog = dialogRef.current;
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

  if (!open || !result) return null;

  const copyInput = async () => {
    if (!result.combined) return;
    try {
      await navigator.clipboard.writeText(result.combined);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 font-frozen"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="proof-modal-title"
        className="relative w-full max-w-[680px] max-h-[85vh] overflow-auto border-2 border-[#D9CFFF] bg-[#0B0914] text-white p-6"
      >
        <button
          onClick={onClose}
          aria-label="Close verification details"
          className="absolute top-2 right-4 text-3xl leading-none text-white/70 hover:text-[#D9CFFF]"
        >
          ×
        </button>

        <h2 id="proof-modal-title" className="text-2xl text-[#D9CFFF] mb-1 pr-8">
          Verify this draw
        </h2>
        <p className="text-base text-white/60 mb-5">
          Every split hashes all responding sources plus a 256-bit local salt with SHA-256.
          Recompute the hash below to confirm the draw.
        </p>

        <div className="space-y-5 font-mono text-sm">
          {/* Draw math */}
          <div className="border border-white/20 bg-white/5 p-3 space-y-1">
            <div>
              <span className="text-white/50">Winner: </span>
              <span className="text-white">{result.label}</span>
              <span className="text-white/50">
                {" "}
                (option {result.winner}; weights {result.w1} vs {result.w2}, {result.p1}% vs {result.p2}%)
              </span>
            </div>
            <div>
              <span className="text-white/50">Draw: </span>
              <span className="text-[#D9CFFF]">
                ({result.value} mod {result.total}) + 1 = {result.draw}
              </span>
              <span className="text-white/50">
                {" "}
                of {result.total} (option 1 wins if draw &le; {result.w1})
              </span>
            </div>
            <div className="break-all">
              <span className="text-white/50">SHA-256: </span>
              <span className="text-white">{result.hash}</span>
            </div>
            <div className="text-xs text-white/50">
              First 48 bits of SHA-256 = {result.value} (0x{result.hash?.slice(0, 12)})
            </div>
          </div>

          {/* Contributors */}
          <div>
            <div className="text-base font-frozen text-white mb-2">
              Contributing sources ({result.contributors?.length || 0} remote + local entropy)
            </div>
            <ul className="space-y-2">
              {(result.contributors || []).map((c, i) => (
                <li
                  key={`${c.source}-${i}`}
                  className="border border-white/15 bg-white/[0.03] p-2.5 space-y-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-semibold">{c.source}</span>
                    <span
                      className={
                        c.quantum && c.fresh
                          ? "text-xs px-1.5 py-0.5 border border-[#CBBFFF]/60 text-[#D9CFFF]"
                          : "text-xs px-1.5 py-0.5 border border-white/25 text-white/60"
                      }
                    >
                      {c.quantum && c.fresh
                        ? "fresh quantum"
                        : c.quantum
                          ? "public quantum beacon"
                          : "public signed beacon"}
                    </span>
                    {c.pulseId && (
                      <span className="text-xs text-white/50 break-all">
                        {c.pulseId}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-white/70 break-all">{c.contribution}</div>
                </li>
              ))}

              {result.localSalt && (
                <li className="border border-white/15 bg-white/[0.03] p-2.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-semibold">local entropy</span>
                    <span className="text-xs px-1.5 py-0.5 border border-white/25 text-white/60">
                      device CSPRNG (256-bit)
                    </span>
                  </div>
                  <div className="text-xs text-white/70 break-all">
                    local:{result.localSalt}
                  </div>
                </li>
              )}
            </ul>
          </div>

          {/* Raw hash input */}
          {result.combined && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-base font-frozen text-white">Exact SHA-256 input</span>
                <button
                  type="button"
                  onClick={copyInput}
                  className="text-xs border border-[#CBBFFF]/60 text-[#D9CFFF] px-2.5 py-1 hover:bg-[#D9CFFF] hover:text-[#0B0914] transition-colors"
                >
                  {copied ? "copied" : "copy input"}
                </button>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all border border-white/20 bg-white/5 p-3 text-xs text-white/85 select-all">
                {result.combined}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProofModal;
