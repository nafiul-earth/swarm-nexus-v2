// =============================================================
// Audit-trail translation for the Replay page.
// Mock translation — keyword substitution per locale and a special
// "EU regulation" mode that reformats events into the language of
// the EU AI Act post-market evidence template.
// =============================================================

export type TranslationMode = "en" | "de" | "fr" | "es" | "eu-regulation";

export const TRANSLATION_LABELS: Record<TranslationMode, string> = {
  en: "English (technical)",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  "eu-regulation": "EU regulation format",
};

// Keyword maps. Order matters — apply longest first to avoid clobbers.
const MAPS: Partial<Record<TranslationMode, Array<[RegExp, string]>>> = {
  de: [
    [/Telematics heartbeat lost/g, "Telematik-Heartbeat verloren"],
    [/case opened automatically/g, "Fall automatisch eröffnet"],
    [/Loaded process context/g, "Prozesskontext geladen"],
    [/Generated/g, "Erzeugt"],
    [/candidate tasks/g, "Kandidaten-Aufgaben"],
    [/Driver primary channel/g, "Fahrer Primärkanal"],
    [/calls unanswered/g, "Anrufe unbeantwortet"],
    [/Auto-execution of/g, "Auto-Ausführung von"],
    [/BLOCKED/g, "GESPERRT"],
    [/policy/gi, "Richtlinie"],
    [/approved/g, "genehmigt"],
    [/Override/g, "Außerkraftsetzung"],
    [/Approved/g, "Genehmigt"],
    [/Updated/g, "Aktualisiert"],
    [/Resolved pending action/g, "Ausstehende Aktion gelöst"],
    [/Stage advanced manually/g, "Phase manuell weitergeführt"],
    [/Started stage/g, "Phase gestartet"],
    [/refined/g, "verfeinert"],
    [/skipped this stage/g, "diese Phase übersprungen"],
    [/Inputs edited by human/g, "Eingaben vom Menschen bearbeitet"],
  ],
  fr: [
    [/Telematics heartbeat lost/g, "Battement télématique perdu"],
    [/case opened automatically/g, "dossier ouvert automatiquement"],
    [/Loaded process context/g, "Contexte du processus chargé"],
    [/Generated/g, "Généré"],
    [/candidate tasks/g, "tâches candidates"],
    [/Driver primary channel/g, "Conducteur · canal principal"],
    [/calls unanswered/g, "appels sans réponse"],
    [/Auto-execution of/g, "Exécution automatique de"],
    [/BLOCKED/g, "BLOQUÉ"],
    [/policy/gi, "politique"],
    [/approved/g, "approuvé"],
    [/Override/g, "Substitution"],
    [/Approved/g, "Approuvé"],
    [/Updated/g, "Mis à jour"],
    [/Resolved pending action/g, "Action en attente résolue"],
    [/Stage advanced manually/g, "Étape avancée manuellement"],
    [/Started stage/g, "Étape commencée"],
    [/refined/g, "affiné"],
    [/skipped this stage/g, "étape ignorée"],
    [/Inputs edited by human/g, "Entrées modifiées par un humain"],
  ],
  es: [
    [/Telematics heartbeat lost/g, "Heartbeat telemático perdido"],
    [/case opened automatically/g, "caso abierto automáticamente"],
    [/Loaded process context/g, "Contexto del proceso cargado"],
    [/Generated/g, "Generado"],
    [/candidate tasks/g, "tareas candidatas"],
    [/Driver primary channel/g, "Conductor · canal primario"],
    [/calls unanswered/g, "llamadas sin respuesta"],
    [/Auto-execution of/g, "Ejecución automática de"],
    [/BLOCKED/g, "BLOQUEADO"],
    [/policy/gi, "política"],
    [/approved/g, "aprobado"],
    [/Override/g, "Anulación"],
    [/Approved/g, "Aprobado"],
    [/Updated/g, "Actualizado"],
    [/Resolved pending action/g, "Acción pendiente resuelta"],
    [/Stage advanced manually/g, "Etapa avanzada manualmente"],
    [/Started stage/g, "Etapa iniciada"],
    [/refined/g, "refinado"],
    [/skipped this stage/g, "etapa omitida"],
    [/Inputs edited by human/g, "Entradas editadas por humano"],
  ],
  // EU regulation reformatting — rewrites technical events into
  // post-market evidence terminology. Mock; intentionally formal.
  "eu-regulation": [
    [
      /Telematics heartbeat lost.*case opened automatically\./g,
      "Operational anomaly detected. Article 17 incident record opened automatically with technical context preserved.",
    ],
    [
      /Loaded process context: ([^.]+)\./g,
      "Risk-management system context (Article 9) loaded: $1.",
    ],
    [
      /Generated (\d+) candidate tasks.*goal alignment\./g,
      "Risk-management system generated $1 candidate corrective actions, prioritized against the documented operational outcomes.",
    ],
    [
      /Driver primary channel — (\d+) calls unanswered\./g,
      "Stakeholder-contact attempt logged. $1 attempts on primary channel returned no acknowledgement.",
    ],
    [
      /Auto-execution of (.+) BLOCKED — policy '([^']+)' is hard\..+/g,
      "Article 14 human-oversight gate activated. Automated execution of '$1' withheld pending mandatory human approval. Triggering rule: '$2'. Decision routed to designated reviewers.",
    ],
    [
      /Approved.*: ([^"]+)/g,
      "Designated human reviewer approved corrective action: $1. Approval recorded in evidence ledger (Article 12).",
    ],
    [
      /Override → ([a-z]+): ([^"]+)/g,
      "Human reviewer override recorded: action '$2' → state '$1'. Rationale captured for post-market review (Article 61).",
    ],
    [
      /Updated "([^"]+)" → (.+)/g,
      'Operator amended risk-management input: "$1" → $2. Change logged with operator identity and timestamp.',
    ],
    [
      /Resolved pending action: (.+)/g,
      "Operator resolved pending human-in-the-loop action: $1. Logged per Article 14.",
    ],
    [
      /Stage advanced manually\./g,
      "Operator advanced task to next stage. Manual progression recorded.",
    ],
    [
      /Started stage ([^.]+)\./g,
      "Operational stage commenced: $1. Sub-step initiation logged.",
    ],
    [
      /(.+) approved stage "([^"]+)" on task "([^"]+)"/g,
      "Designated reviewer $1 approved gate at stage '$2' for action '$3'. Article 14 oversight evidence preserved.",
    ],
    [
      /(.+) refined "([^"]+)" on "([^"]+)": (.+)/g,
      "Reviewer $1 issued post-market refinement at stage '$2' for action '$3': $4. Article 61 monitoring update logged.",
    ],
    [
      /(.+) skipped stage "([^"]+)" on task "([^"]+)"/g,
      "Reviewer $1 skipped stage '$2' for action '$3'. Justification captured for non-conformity record.",
    ],
  ],
};

export function translate(message: string, mode: TranslationMode): string {
  if (mode === "en") return message;
  const rules = MAPS[mode];
  if (!rules) return message;
  let out = message;
  for (const [from, to] of rules) {
    out = out.replace(from, to);
  }
  return out;
}

// Mapping from internal actor/kind to the SYS / AGT / POLICY / HUMAN /
// OUTCOME tag set used in the Replay column. Independent of locale.
export type AuditTag = "SYS" | "AGT" | "POLICY" | "HUMAN" | "OUTCOME";

export function tagFor(actor: string, kind?: string): AuditTag {
  if (kind === "policy_violation_prevented") return "POLICY";
  if (actor === "system") return "SYS";
  if (actor === "intelligence") return "AGT";
  if (actor === "human") return "HUMAN";
  return "AGT";
}

export const TAG_TONE: Record<AuditTag, string> = {
  SYS: "text-ink-dim",
  AGT: "text-signal-info",
  POLICY: "text-signal-violet",
  HUMAN: "text-signal-warn",
  OUTCOME: "text-signal-ok",
};
