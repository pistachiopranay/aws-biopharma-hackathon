// Real ESMO Congress 2026 programme rows, sliced from
// OUTBOX/ESMO_2026_PROGRAM_EXPORT/ESMO_2026_ALL_PROGRAMME_ITEMS.csv (6,804 items).
// Filter: titles matching colorectal/mCRC/EGFR/BRAF/skin-toxicity that have a
// named speaker, room, date and time. Coverage numbers are placeholders until
// the compiler computes them.

export interface ProgrammeItem {
  title: string;
  speaker: string;
  location: string;
  session: string;
  room: string;
  day: string;
  date: string;
  time: string;
  tags: string[];
  covered: number;
  total: number;
}

export const programme: ProgrammeItem[] = [
  {
    title:
      "The efficacy and safety of becotatug vedotin and pucotenlimab in EGFR-positive unrese…",
    speaker: "Yu Wang",
    location: "Shanghai, China",
    session: "Rapid oral: NETs and endocrine tumours",
    room: "Pamplona Auditorium - Hall 5",
    day: "Fri",
    date: "23.10.2026",
    time: "16:15 - 17:45",
    tags: ["EGFR"],
    covered: 5,
    total: 5,
  },
  {
    title:
      "Targeting the RAS/RAF pathway in CRC: Where do we stand and future perspectives",
    speaker: "Elena Elez Fernandez",
    location: "Barcelona, Spain",
    session:
      "Closing the gap: Promising therapeutic modalities in colorectal cancer",
    room: "Barcelona Auditorium - Hall 9",
    day: "Sat",
    date: "24.10.2026",
    time: "08:30 - 10:00",
    tags: ["RAS", "mCRC"],
    covered: 3,
    total: 5,
  },
  {
    title:
      "Safety and efficacy of CS2009, a first-in-class PD-1/VEGF/CTLA-4 trispecific antibody…",
    speaker: "Rui-Hua Xu",
    location: "Guangzhou, China",
    session: "Rapid oral: Investigational immunotherapy",
    room: "Cadiz Auditorium - NCC",
    day: "Sat",
    date: "24.10.2026",
    time: "08:30 - 10:00",
    tags: ["mCRC", "Immunotherapy"],
    covered: 4,
    total: 5,
  },
  {
    title:
      "INCA33890, a TGFβR2xPD-1 Bispecific Antibody, With Standard of Care (SoC) Anticancer …",
    speaker: "Sreenivasa R. Chandana",
    location: "Grand Rapids, United States of America",
    session: "Rapid oral: Investigational immunotherapy",
    room: "Cadiz Auditorium - NCC",
    day: "Sat",
    date: "24.10.2026",
    time: "08:30 - 10:00",
    tags: ["mCRC", "Immunotherapy"],
    covered: 2,
    total: 5,
  },
  {
    title:
      "Dalmelitinib plus Aumolertinib versus platinum-based chemotherapy in advanced NSCLC p…",
    speaker: "Ziming Li",
    location: "Shanghai, China",
    session: "Rapid oral 1: NSCLC, metastatic",
    room: "Almeria Auditorium - Hall 9",
    day: "Sat",
    date: "24.10.2026",
    time: "08:30 - 10:00",
    tags: ["EGFR", "NSCLC"],
    covered: 5,
    total: 5,
  },
  {
    title: "Metastatic colorectal cancer: Case presentation",
    speaker: "Maximilian Kloft",
    location: "Frankfurt am Main, Germany",
    session: "ESMO Clinical Practice Guidelines 1",
    room: "Malaga Auditorium - Hall 3",
    day: "Sat",
    date: "24.10.2026",
    time: "10:15 - 11:45",
    tags: ["mCRC"],
    covered: 3,
    total: 5,
  },
  {
    title:
      "Prolonging survival in 1L RAS wt/BRAF wt mCRC with personalized treatment strategies",
    speaker: "Fortunato Ciardiello",
    location: "Napoli, Italy",
    session:
      "Merck Healthcare KGaA - Striving for more: The cutting edge of therapeutic developments in mCRC",
    room: "Leon Auditorium - Hall 4",
    day: "Sat",
    date: "24.10.2026",
    time: "13:00 - 14:30",
    tags: ["BRAF", "RAS", "mCRC"],
    covered: 1,
    total: 5,
  },
  {
    title:
      "Practical Approach in Treatment Sequencing in Metastatic Colorectal Cancer",
    speaker: "Harpreet S. Wasan",
    location: "London, United Kingdom",
    session:
      "Servier - GI Oncology in Motion : Real-World Cases and Patient Centric Care",
    room: "Madrid Auditorium - Hall 4",
    day: "Sat",
    date: "24.10.2026",
    time: "13:00 - 14:30",
    tags: ["mCRC"],
    covered: 4,
    total: 5,
  },
  {
    title:
      "Anti-EGFR and BRAF inhibitor combinations: The cutting edge of treatment for BRAF mt …",
    speaker: "Elena Elez Fernandez",
    location: "Barcelona, Spain",
    session:
      "Merck Healthcare KGaA - Striving for more: The cutting edge of therapeutic developments in mCRC",
    room: "Leon Auditorium - Hall 4",
    day: "Sat",
    date: "24.10.2026",
    time: "13:00 - 14:30",
    tags: ["EGFR", "BRAF", "RAS", "mCRC"],
    covered: 3,
    total: 5,
  },
  {
    title:
      "Extending the continuum of care: Advances in later line treatment for mCRC",
    speaker: "Chiara Cremolini",
    location: "Pisa, Italy",
    session:
      "Merck Healthcare KGaA - Striving for more: The cutting edge of therapeutic developments in mCRC",
    room: "Leon Auditorium - Hall 4",
    day: "Sat",
    date: "24.10.2026",
    time: "13:00 - 14:30",
    tags: ["mCRC"],
    covered: 5,
    total: 5,
  },
  {
    title: "A new chapter? The evolving role of ADCs in mCRC",
    speaker: "Scott Kopetz",
    location: "Houston, United States of America",
    session:
      "Merck Healthcare KGaA - Striving for more: The cutting edge of therapeutic developments in mCRC",
    room: "Leon Auditorium - Hall 4",
    day: "Sat",
    date: "24.10.2026",
    time: "13:00 - 14:30",
    tags: ["mCRC", "ADC"],
    covered: 2,
    total: 5,
  },
  {
    title:
      "Caring for patients with EGFR-mutated NSCLC: the oncology nurse’s role in monitoring …",
    speaker: "Jennifer Ross",
    location: "London, United Kingdom",
    session:
      "J&J - Collaborative Precision Care in EGFR-mutated NSCLC. A Multidisciplinary Approach",
    room: "Tarragona Auditorium - Palacio Municipal",
    day: "Sat",
    date: "24.10.2026",
    time: "14:00 - 15:30",
    tags: ["EGFR", "NSCLC"],
    covered: 4,
    total: 5,
  },
  {
    title:
      "Dermatological care in EGFR-mutated NSCLC: balancing efficacy and skin tolerabilit",
    speaker: "Malene Missel",
    location: "Copenhagen, Denmark",
    session:
      "J&J - Collaborative Precision Care in EGFR-mutated NSCLC. A Multidisciplinary Approach",
    room: "Tarragona Auditorium - Palacio Municipal",
    day: "Sat",
    date: "24.10.2026",
    time: "14:00 - 15:30",
    tags: ["EGFR", "NSCLC", "Skin tox"],
    covered: 3,
    total: 5,
  },
  {
    title:
      "2700P — Improving prevention of moderate to severe dermatologic adverse events in EGFR-mutant advanced NSCLC treated with first-line subcutaneous amivantamab + lazertinib: First results from a new COCOON cohort",
    speaker: "Byoung Chul Cho",
    location: "Seoul, Republic of Korea",
    session: "Poster session — NSCLC, metastatic",
    room: "Poster area",
    day: "Mon",
    date: "26.10.2026",
    time: "12:00 - 12:45",
    tags: ["EGFR", "NSCLC", "Skin tox", "Prevention"],
    covered: 0,
    total: 0,
  },
  {
    title:
      "Circulating tumor DNA (ctDNA)-guided re-treatment (re-tx) with encorafenib and cetuxi…",
    speaker: "Marco Maria Germani",
    location: "Pisa, Italy",
    session: "Rapid oral: Gastrointestinal tumours, lower digestive",
    room: "Almeria Auditorium - Hall 9",
    day: "Sat",
    date: "24.10.2026",
    time: "14:45 - 16:15",
    tags: ["BRAF", "RAS", "mCRC"],
    covered: 1,
    total: 5,
  },
];
