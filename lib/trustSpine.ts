import type { ActivityEntry, Case } from "./types";

// =============================================================
// Trust & Evidence Spine — mocked content-hash chain.
// Each activity entry is anchored to the previous one with a
// deterministic 64-bit hash (FNV-1a), formatted as 0x… for the UI.
// Real Continuum signs at the runtime; this is a visual stand-in.
// =============================================================

function fnv1a(input: string): string {
  // FNV-1a 64-bit hash (BigInt) — purely deterministic, no crypto strength.
  let hash = 0xcbf29ce484222325n;
  for (let i = 0; i < input.length; i++) {
    hash ^= BigInt(input.charCodeAt(i));
    hash = (hash * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  // 16-hex-char string, no leading 0x; UI adds prefix + truncation.
  return hash.toString(16).padStart(16, "0");
}

function shortHash(h: string): string {
  return `0x${h.slice(0, 4)}…${h.slice(-4)}`;
}

const KEY_ID = "continuum-runtime-key-04";

function hashEntry(prev: string, e: ActivityEntry): string {
  const payload = [
    prev,
    e.id,
    e.ts,
    e.actor,
    e.kind ?? "info",
    e.taskId ?? "",
    e.message,
  ].join("|");
  return fnv1a(payload);
}

export function attachHashChain(cases: Case[]): Case[] {
  return cases.map((c) => {
    const sorted = [...c.activity].sort(
      (a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime()
    );
    let prev = "0000000000000000";
    const indexed: Record<string, ActivityEntry> = {};
    for (const e of sorted) {
      const h = hashEntry(prev, e);
      indexed[e.id] = {
        ...e,
        hash: shortHash(h),
        prevHash: shortHash(prev),
        signedBy: KEY_ID,
      };
      prev = h;
    }
    // Preserve original ordering of c.activity; replace with indexed.
    return {
      ...c,
      activity: c.activity.map((e) => indexed[e.id] ?? e),
    };
  });
}

// Helper used when appending a new activity entry at runtime: extends the
// chain forward from the most-recent previously-hashed entry in the case.
export function chainAppend(
  prevEntries: ActivityEntry[],
  next: ActivityEntry
): ActivityEntry {
  const last = [...prevEntries]
    .filter((e) => e.hash)
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())[0];
  const prevHash = last?.hash ?? "0x0000…0000";
  // pull just the hex from the previous "0xAAAA…BBBB" — we only need consistency
  const prevRaw = prevHash.replace(/0x|…/g, "");
  const h = hashEntry(prevRaw.padEnd(16, "0").slice(0, 16), next);
  return {
    ...next,
    hash: shortHash(h),
    prevHash,
    signedBy: KEY_ID,
  };
}
