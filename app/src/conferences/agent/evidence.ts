export interface EvidenceRecord {
  title: string;
  sourceId: string;
  provenance: "europepmc";
  approved: false;
  sourceUrl: string;
  finding: string;
}

/**
 * Verified public-literature fallback for the hackathon demo.
 *
 * Convoke contributes live program and catalyst context through its public
 * Knowledge Graph. Publication evidence remains a separate source, so this
 * bounded primary-source set keeps that provenance explicit. Every item was
 * rechecked in PubMed on 2026-08-13; none is treated as approved field content.
 */
export const VERIFIED_EGFR_PUBLICATIONS: EvidenceRecord[] = [
  {
    title:
      "STEPP: pre-emptive skin treatment with panitumumab in metastatic colorectal cancer",
    sourceId: "PMID:20142600",
    provenance: "europepmc",
    approved: false,
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/20142600/",
    finding:
      "In a randomized phase II study, protocol-specified grade 2 or higher skin toxicities occurred in 29% of the pre-emptive group and 62% of the reactive group. The study evaluated a regimen that included moisturizer, sunscreen, topical steroid, and doxycycline.",
  },
  {
    title:
      "Clinical practice guidelines for EGFR inhibitor-associated dermatologic toxicities",
    sourceId: "PMID:21630130",
    provenance: "europepmc",
    approved: false,
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/21630130/",
    finding:
      "A multinational MASCC panel described EGFR-inhibitor dermatologic effects as affecting the majority of patients and published prophylactic and reactive recommendations across acneiform rash, xerosis, fissures, pruritus, paronychia, and related toxicities.",
  },
  {
    title:
      "Management of skin toxicities during panitumumab treatment in metastatic colorectal cancer",
    sourceId: "PMID:31413534",
    provenance: "europepmc",
    approved: false,
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/31413534/",
    finding:
      "In a prospective multicenter observational study of 229 patients, dermatologic toxicity was reported in 59.3% by day 15 and peaked at 74.7% at month 2. The authors concluded that routine management could be improved through better adherence to recommendations.",
  },
];
