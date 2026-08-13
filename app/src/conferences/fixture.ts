/**
 * Demo fixture for ESMO Congress 2026, transcribed from docs/DEMO_FIXTURE.md.
 *
 * Two kinds of thing live in here and they are labelled as such:
 *  - VERIFIED: quoted from a primary source (openFDA label records, the ESMO
 *    2026 programme export). Do not edit without re-running the checks in §5
 *    of the fixture doc.
 *  - INPUT: leadership objectives and the team roster. These are user input in
 *    the real product, not derived data — they are stand-ins, not claims.
 *
 * Nothing here is a computed coverage number. The compiler does not exist yet,
 * so triple statuses are hand-derived from evidence availability alone.
 */

export type TripleStatus = "covered" | "at-risk" | "blocked";

export interface Triple {
  /** Who we need to reach. Real people from the ESMO 2026 people export. */
  target: string;
  targetLocation: string;
  /** The approved evidence block this conversation requires. */
  evidence: string;
  status: TripleStatus;
  /** Why it is in that state, in one line. */
  note: string;
}

export interface Objective {
  id: string;
  title: string;
  owner: string;
  rationale: string;
  triples: Triple[];
}

/** INPUT — leadership objectives, the source the plan compiles from. */
export const objectives: Objective[] = [
  {
    id: "obj-1",
    title:
      "Land the prophylactic derm-toxicity regimen in 1L EGFR-mutant NSCLC",
    owner: "Medical Affairs — Lung",
    rationale:
      "The regimen is fully specified on the Rybrevant label, so every conversation here is quotable without MLR risk. Highest-confidence objective at this congress.",
    triples: [
      {
        target: "Byoung Chul Cho",
        targetLocation: "Seoul, Republic of Korea",
        evidence: "Rybrevant — prophylactic antibiotic regimen (Dosage & Admin)",
        status: "covered",
        note: "Presenting 2700P Mon 26.10 12:00. Approved block exists verbatim.",
      },
      {
        target: "Malene Missel",
        targetLocation: "Copenhagen, Denmark",
        evidence: "Rybrevant — scalp lotion and hand/foot wash guidance",
        status: "covered",
        note: "Speaking Sat 24.10 14:00, Tarragona Auditorium — Palacio Municipal.",
      },
    ],
  },
  {
    id: "obj-2",
    title: "Answer the acneiform-rash prophylaxis question on the mCRC asset",
    owner: "Medical Affairs — GI",
    rationale:
      "Same drug class, same toxicity, and the field will ask. The Vectibix label is silent on prophylaxis — this objective is content-blocked, not headcount-blocked.",
    triples: [
      {
        target: "GI investigators, anti-EGFR sessions",
        targetLocation: "46 colorectal ∩ EGFR/RAS items on the programme",
        evidence: "Vectibix — prophylactic regimen for acneiform rash",
        status: "blocked",
        note: "No approved block exists. Label's entire preventive guidance is 'Limit sun exposure.' See Gaps.",
      },
      {
        target: "GI investigators, supportive-care sessions",
        targetLocation: "253 supportive-care items on the programme",
        evidence: "Vectibix — dermatologic toxicity management (post-onset)",
        status: "at-risk",
        note: "Approved management content exists; prevention does not. Scope the conversation to management only.",
      },
    ],
  },
  {
    id: "obj-3",
    title: "Map how investigators sequence therapy in BRAF-mutant mCRC",
    owner: "Medical Affairs — GI",
    rationale:
      "Listening objective, not a telling objective. Output is competitive and scientific intelligence, so no approved block is required to satisfy it.",
    triples: [
      {
        target: "Colorectal session chairs",
        targetLocation: "265 colorectal items on the programme",
        evidence: "None required — inbound listening",
        status: "at-risk",
        note: "Feasible at current headcount only if it does not collide with objective 1 on Saturday.",
      },
    ],
  },
];

export interface EvidenceBlock {
  id: string;
  asset: string;
  claim: string;
  quote: string;
  anchor: string;
  effective: string;
  status: "Approved" | "No approved block";
}

/** VERIFIED — openFDA label records, pulled 2026-08-13. */
export const library: EvidenceBlock[] = [
  {
    id: "blk-1",
    asset: "RYBREVANT (amivantamab-vmjw)",
    claim: "Prophylactic oral antibiotic regimen",
    quote:
      "Administer an oral antibiotic (doxycycline or minocycline, 100 mg orally twice daily) starting on Day 1 for the first 12 weeks of treatment.",
    anchor: "FDA label · Dosage & Administration",
    effective: "Effective 2025-11-11",
    status: "Approved",
  },
  {
    id: "blk-2",
    asset: "RYBREVANT (amivantamab-vmjw)",
    claim: "Post-antibiotic scalp care",
    quote:
      "After completion of oral antibiotic treatment, administer antibiotic lotion to the scalp (clindamycin 1% topical once daily) for the next 9 months of treatment.",
    anchor: "FDA label · Dosage & Administration",
    effective: "Effective 2025-11-11",
    status: "Approved",
  },
  {
    id: "blk-3",
    asset: "RYBREVANT (amivantamab-vmjw)",
    claim: "Hand and foot hygiene",
    quote: "Wash hands and feet with 4% chlorhexidine solution once daily.",
    anchor: "FDA label · Dosage & Administration",
    effective: "Effective 2025-11-11",
    status: "Approved",
  },
  {
    id: "blk-4",
    asset: "VECTIBIX (panitumumab)",
    claim: "Prophylaxis for dermatologic toxicity",
    quote: "Limit sun exposure.",
    anchor: "FDA label · Warnings & Precautions — the entire preventive guidance",
    effective: "Effective 2026-06-23",
    status: "No approved block",
  },
];

export interface Gap {
  id: string;
  question: string;
  asset: string;
  why: string;
  /** Terms verified absent from the label record. */
  absent: string[];
  adjacentEvidence: {
    reference: string;
    title: string;
    presenter: string;
    when: string;
    caveat: string;
  };
  action: string;
}

/** VERIFIED — absence counts confirmed against the Vectibix label record. */
export const gaps: Gap[] = [
  {
    id: "gap-1",
    question: "What is the prophylactic regimen for the acneiform rash?",
    asset: "VECTIBIX (panitumumab)",
    why: "The label carries a boxed warning and abundant dermatologic content — rash ×35, acneiform ×11 — but zero prophylaxis content. The system refuses to answer.",
    absent: [
      "doxycycline",
      "minocycline",
      "tetracycline",
      "clindamycin",
      "prophylax*",
      "antibiotic",
      "emollient",
      "topical steroid",
      "pre-emptive",
    ],
    adjacentEvidence: {
      reference: "2700P",
      title:
        "Improving prevention of moderate to severe dermatologic adverse events in EGFR-mutant advanced NSCLC treated with first-line subcutaneous amivantamab + lazertinib: First results from a new COCOON cohort",
      presenter: "Byoung Chul Cho · Seoul, Republic of Korea",
      when: "Poster · Mon 26.10.2026 · 12:00–12:45",
      caveat:
        "Different agent and different indication — evidence to assess, not to cite. The Rybrevant regimen does not transfer to panitumumab.",
    },
    action:
      "Route one MSL to 2700P and open a content brief to the writer who owns the derm asset.",
  },
];

export interface Assignment {
  person: string;
  session: string;
  room: string;
  when: string;
  objective: string;
  rationale: string;
}

/**
 * INPUT + VERIFIED mix — the sessions, rooms and times are from the programme
 * export; the people and the pairing are hand-derived. The compiler will
 * replace this whole list once it computes feasible assignments.
 */
export const assignments: Assignment[] = [
  {
    person: "MSL 1 — Lung",
    session:
      "J&J — Collaborative Precision Care in EGFR-mutated NSCLC (EONS Satellite Symposium)",
    room: "Tarragona Auditorium — Palacio Municipal",
    when: "Sat 24.10 · 14:00–15:30",
    objective: "Land the prophylactic derm-toxicity regimen",
    rationale: "Malene Missel is speaking on dermatological care. Approved block exists.",
  },
  {
    person: "MSL 1 — Lung",
    session: "2700P — COCOON cohort, prevention of dermatologic AEs",
    room: "Poster area",
    when: "Mon 26.10 · 12:00–12:45",
    objective: "Close the panitumumab prophylaxis gap",
    rationale: "Reroute from the GI listening track. Trade recorded in Gaps.",
  },
  {
    person: "MSL 2 — GI",
    session: "Supportive care — dermatologic toxicity management",
    room: "TBC from export",
    when: "TBC from export",
    objective: "Answer the acneiform-rash question (management only)",
    rationale: "Scoped to post-onset management; prevention is content-blocked.",
  },
];
