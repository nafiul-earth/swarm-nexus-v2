// Persona definitions for the Today screen. Pure UI concept — these
// are display identities, not auth principals.

export type PersonaRole =
  | "ops-vp"
  | "logistics-vp"
  | "ciso"
  | "claims-manager"
  | "ip-vp"
  | "process-author";

export interface Persona {
  id: PersonaRole;
  name: string;
  role: string;
  greeting: string;
  /**
   * Strings used to match against approver names, assignedTo strings,
   * and version authors so we can surface "their" work without a real
   * principal model.
   */
  matchTokens: string[];
}

export const PERSONAS: Persona[] = [
  {
    id: "ops-vp",
    name: "Marcus Reyes",
    role: "VP Global Operations",
    greeting: "Today across global operations",
    matchTokens: [
      "Marcus Reyes",
      "VP Global Operations",
      "VP Logistics",
      "VP IP",
      "CISO",
      "Claims Manager",
    ],
  },
  {
    id: "logistics-vp",
    name: "Saoirse Ó Conchúir",
    role: "VP Logistics",
    greeting: "Today across supply chain",
    matchTokens: ["Saoirse Ó Conchúir", "VP Logistics"],
  },
  {
    id: "ciso",
    name: "Aoife de Búrca",
    role: "CISO",
    greeting: "Today across security",
    matchTokens: ["Aoife de Búrca", "CISO"],
  },
  {
    id: "claims-manager",
    name: "Aoife Ní Shúilleabháin",
    role: "Claims Manager",
    greeting: "Today across claims",
    matchTokens: ["Aoife Ní Shúilleabháin", "Claims Manager"],
  },
  {
    id: "ip-vp",
    name: "Cathal Ó Cinnéide",
    role: "VP IP",
    greeting: "Today across IP",
    matchTokens: ["Cathal Ó Cinnéide", "VP IP"],
  },
  {
    id: "process-author",
    name: "Caoimhe Ní Mhaoileoin",
    role: "Process designer",
    greeting: "Today across the org",
    matchTokens: ["Caoimhe Ní Mhaoileoin"],
  },
];
