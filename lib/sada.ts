// Scripted "Sada" agent. No backend: answers are deterministic and only ever point at
// records in lib/data.ts, so every finding has a real source.

import { CONSULTATIONS, Consultation, daysLeft, getConsultation, paraRef } from "./data";

export type Persona =
  | "food"
  | "smallbiz"
  | "transport"
  | "parent"
  | "driver"
  | "student"
  | "healthcare"
  | "renter"
  | "closing";

export type Detail = "staff20" | "cardpay" | "rents";

export const DETAILS: { id: Detail; label: string }[] = [
  { id: "staff20", label: "Fewer than 20 staff" },
  { id: "cardpay", label: "Takes card payments" },
  { id: "rents", label: "Rents its premises" },
];

export type Chip = { id: Persona; label: string };

export const PERSONA_LABEL: Record<Persona, string> = {
  food: "Food & drink service",
  smallbiz: "Small business",
  transport: "Public transport user",
  parent: "Parent",
  driver: "Driver",
  student: "Student",
  healthcare: "Healthcare worker",
  renter: "Renter",
  closing: "Closing this week",
};

const PATTERNS: [Persona, RegExp][] = [
  ["food", /caf[eé]|coffee|restaurant|bakery|food|kitchen|catering|diner|food truck/],
  ["smallbiz", /small business|my business|\bshop\b|store|retail|\bsme\b|business|caf[eé]|restaurant|bakery/],
  ["transport", /transport|\bbus\b|metro|commut|train/],
  ["parent", /parent|child|\bkids?\b|school|\bson\b|daughter/],
  ["driver", /driver|driving|\bcar\b|taxi|ride/],
  ["student", /student|university|college/],
  ["healthcare", /nurse|doctor|hospital|healthcare|clinic/],
  ["renter", /\brent|landlord|tenant|apartment|\bflat\b/],
  ["closing", /closing|clos(e|es) (this|soon)|this week|deadline/],
];

export type Interpretation = { chips: Chip[]; subject: string };

export function interpret(q: string): Interpretation {
  const s = q.toLowerCase();
  const chips: Chip[] = [];
  for (const [id, re] of PATTERNS) if (re.test(s)) chips.push({ id, label: PERSONA_LABEL[id] });
  return { chips, subject: subjectFor(s, chips.map((c) => c.id)) };
}

function subjectFor(s: string, personas: Persona[]) {
  if (/caf[eé]|coffee shop/.test(s)) return "your café";
  if (/restaurant/.test(s)) return "your restaurant";
  if (/bakery/.test(s)) return "your bakery";
  if (personas.includes("food") || personas.includes("smallbiz")) return "your business";
  if (personas.includes("parent")) return "your family";
  return "you";
}

export type Relevance = "Likely affects you" | "May affect you" | "Worth knowing";
const RANK: Record<Relevance, number> = { "Likely affects you": 0, "May affect you": 1, "Worth knowing": 2 };

export type Finding = {
  id: string;
  relevance: Relevance;
  basis: string;
  quoteRefs: string[];
  reading: string;
};

type Reader = (d: Set<Detail>, subject: string) => Omit<Finding, "id"> | null;

// Sada's reading per consultation per persona.
const READINGS: Record<string, Partial<Record<Persona, Reader>>> = {
  "SC-2048": {
    food: (d, subj) => ({
      relevance: "Likely affects you",
      basis: d.has("staff20") ? "food service, fewer than 20 staff (you told me)" : "food service, small business",
      quoteRefs: ["1.1", "3.1"],
      reading: d.has("staff20")
        ? `Because ${subj} has fewer than 20 staff, you'd likely renew your licence every 3 years instead of every year, but you'd need to pass a new online compliance check. The fee for that check isn't set yet.`
        : `If ${subj} has fewer than 20 staff, you'd likely renew your licence every 3 years instead of every year, but you'd need to pass a new online compliance check. The fee for that check isn't set yet.`,
    }),
    smallbiz: () => ({
      relevance: "Likely affects you",
      basis: "small business",
      quoteRefs: ["1.1", "3.2"],
      reading:
        "If you run a food or retail business with fewer than 20 staff, licence renewal would move from yearly to every 3 years, with one online check instead of a paper file.",
    }),
  },
  "FS-0311": {
    food: () => ({
      relevance: "Likely affects you",
      basis: "food service",
      quoteRefs: ["1.1", "1.2"],
      reading:
        "If you sell pastries, sandwiches or anything else made on site, you may need allergen labels, menu notes or a notice by the counter. The Ministry plans free templates.",
    }),
    smallbiz: () => ({
      relevance: "Worth knowing",
      basis: "only if you sell food made on site",
      quoteRefs: ["1.1"],
      reading: "This only applies if your business sells unpackaged food prepared on the premises.",
    }),
    healthcare: () => ({
      relevance: "Worth knowing",
      basis: "public health",
      quoteRefs: ["2.1"],
      reading: "The proposal is driven by a rise in allergy-related hospital admissions.",
    }),
  },
  "DP-0187": {
    food: (d, subj) =>
      d.has("cardpay")
        ? {
            relevance: "Likely affects you",
            basis: "card payments (you told me)",
            quoteRefs: ["1.1", "1.2"],
            reading: `Because ${subj} takes card payments, you'd need to offer at least one zero-fee option, such as the national QR code, within 12 months of adoption.`,
          }
        : {
            relevance: "May affect you",
            basis: "card payments (common in cafés, not confirmed for yours)",
            quoteRefs: ["1.1"],
            reading: `This could matter if ${subj} takes card or mobile payments: you'd need to offer one zero-fee option, such as the national QR code. Add this detail to check.`,
          },
    smallbiz: (d) => ({
      relevance: d.has("cardpay") ? "Likely affects you" : "May affect you",
      basis: d.has("cardpay") ? "card payments (you told me)" : "businesses that take card payments",
      quoteRefs: ["1.1"],
      reading: "If your business accepts cards, you'd need to add one zero-fee way to pay, such as the national QR code.",
    }),
  },
  "FN-0145": {
    smallbiz: () => ({
      relevance: "Worth knowing",
      basis: "small business, only if you export goods",
      quoteRefs: ["1.1"],
      reading: "Only relevant if your business sells goods abroad.",
    }),
  },
  "PT-2030": {
    transport: () => ({
      relevance: "Likely affects you",
      basis: "public transport user",
      quoteRefs: ["1.1", "1.2"],
      reading: "Your bus route may change, and one fare would cover a bus-to-metro transfer within 90 minutes.",
    }),
    driver: () => ({
      relevance: "May affect you",
      basis: "driver, if you use the 6 roads getting bus lanes",
      quoteRefs: ["4.1"],
      reading: "New bus lanes on 6 main roads could change journey times for drivers on those roads.",
    }),
    student: () => ({
      relevance: "May affect you",
      basis: "student travel",
      quoteRefs: ["1.3", "4.2"],
      reading: "Later evening services and an unchanged student discount may matter if you travel by bus or metro.",
    }),
  },
  "TR-0904": {
    driver: () => ({
      relevance: "May affect you",
      basis: "driver, applies to ride-hailing drivers",
      quoteRefs: ["1.1", "1.2"],
      reading: "If you drive for a ride-hailing app, you'd need one national licence and a vehicle under 8 years old.",
    }),
    transport: () => ({
      relevance: "Worth knowing",
      basis: "transport, applies to ride-hailing",
      quoteRefs: ["1.1"],
      reading: "Mainly affects ride-hailing drivers; passengers may see more consistent standards.",
    }),
  },
  "ED-0412": {
    parent: () => ({
      relevance: "Likely affects you",
      basis: "parent of a primary school child",
      quoteRefs: ["1.1", "1.2"],
      reading: "If you have a child in primary school, the school day could start 45 minutes later, with a free supervised hour after school.",
    }),
  },
  "DG-0233": {
    parent: () => ({
      relevance: "May affect you",
      basis: "parent, only for children aged 12 to 17",
      quoteRefs: ["1.1"],
      reading: "If you have a child aged 12 to 17, you could apply for an optional digital ID that you manage.",
    }),
    student: () => ({
      relevance: "Worth knowing",
      basis: "only if you are 12 to 17",
      quoteRefs: ["1.1"],
      reading: "Only applies to students under 18.",
    }),
  },
  "HC-0108": {
    healthcare: () => ({
      relevance: "Likely affects you",
      basis: "healthcare worker",
      quoteRefs: ["1.1"],
      reading: "If you work on a general ward, minimum staffing ratios would apply to your shifts.",
    }),
  },
  "HS-0301": {
    renter: () => ({
      relevance: "Likely affects you",
      basis: "renter",
      quoteRefs: ["1.1"],
      reading: "If you rent your home, your landlord would need to give you 90 days' notice of any increase.",
    }),
  },
  "HS-0219": {
    renter: () => ({
      relevance: "Likely affects you",
      basis: "renter",
      quoteRefs: ["1.1"],
      reading: "When you look for a new home, adverts would show what the previous tenant paid.",
    }),
  },
};

// Consultations Sada looks at but rules out, with a reason, so omissions can be inspected.
const RULED_OUT: Partial<Record<Persona, { id: string; reason: (d: Set<Detail>) => string | null }[]>> = {
  food: [
    { id: "FN-0145", reason: () => "Applies to businesses that export goods." },
    { id: "EN-0077", reason: () => "Applies to manufacturing sites with more than 50 employees." },
    { id: "HS-0219", reason: (d) => (d.has("rents") ? "Covers homes, not commercial premises." : null) },
  ],
  smallbiz: [{ id: "EN-0077", reason: () => "Applies to manufacturing sites with more than 50 employees." }],
  transport: [],
  parent: [{ id: "ED-0412", reason: () => null }],
};

export type Briefing = {
  query: string;
  subject: string;
  chips: Chip[];
  details: Detail[];
  findings: Finding[];
  alsoChecked: { id: string; reason: string }[];
  steps: string[];
  sources: string[];
  openCount: number;
  updatesChecked: number;
  mode: "persona" | "keyword" | "none";
};

const STOP = new Set(
  "the a an is are be being been what whats what's which who how when where why does do my me i we our any anything something there this that for to of in on about with and or new changes changing being decided affect affects affecting relevant show consultations consultation policies policy proposals proposal".split(
    " "
  )
);

export function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9éè\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

export function runBriefing(query: string, chips: Chip[], details: Detail[]): Briefing {
  const d = new Set(details);
  const subject = subjectFor(query.toLowerCase(), chips.map((c) => c.id));
  const open = CONSULTATIONS.filter((c) => c.stage === 1);
  const personas = chips.map((c) => c.id);
  const best = new Map<string, Finding>();
  const alsoChecked: { id: string; reason: string }[] = [];
  let mode: Briefing["mode"] = "persona";

  if (personas.includes("closing")) {
    for (const c of open) {
      const left = daysLeft(c.closes);
      if (left <= 7)
        best.set(c.id, {
          id: c.id,
          relevance: "Worth knowing",
          basis: `closes in ${left} day${left === 1 ? "" : "s"}`,
          quoteRefs: ["1.1"],
          reading: `Closes ${left <= 2 ? "very soon" : "this week"}. Open it to see whether it applies to you.`,
        });
    }
  }

  for (const c of open) {
    const readers = READINGS[c.id] || {};
    for (const p of personas) {
      const r = readers[p]?.(d, subject);
      if (!r) continue;
      const f: Finding = { id: c.id, ...r };
      const prev = best.get(c.id);
      if (!prev || RANK[f.relevance] < RANK[prev.relevance]) best.set(c.id, f);
    }
  }

  // A more specific persona (e.g. food service) can rule out a weak match from a broader one
  // (e.g. "small business" → export scheme). Only "Worth knowing" matches are overridden.
  for (const p of personas) {
    for (const r of RULED_OUT[p] || []) {
      const reason = r.reason(d);
      if (!reason) continue;
      const existing = best.get(r.id);
      if (existing && existing.relevance === "Worth knowing") best.delete(r.id);
      if (!best.has(r.id) && !alsoChecked.some((a) => a.id === r.id)) alsoChecked.push({ id: r.id, reason });
    }
  }

  // Fallback: plain keyword match on the official text, clearly labelled as such.
  if (best.size === 0 && !personas.includes("closing")) {
    mode = "keyword";
    const qt = tokens(query);
    for (const c of open) {
      const hay = `${c.title} ${c.summary} ${c.inShort} ${c.topic}`.toLowerCase();
      const hit = qt.find((t) => hay.includes(t));
      if (hit)
        best.set(c.id, {
          id: c.id,
          relevance: "Worth knowing",
          basis: `mentions "${hit}"`,
          quoteRefs: ["1.1"],
          reading: `This proposal mentions "${hit}". I couldn't tell how it applies to you. The official summary is the best place to check.`,
        });
    }
    if (best.size === 0) mode = "none";
  }

  const findings = [...best.values()].sort((a, b) => {
    const r = RANK[a.relevance] - RANK[b.relevance];
    if (r) return r;
    return daysLeft(getConsultation(a.id)!.closes) - daysLeft(getConsultation(b.id)!.closes);
  });

  const candidates = new Set([...findings.map((f) => f.id), ...alsoChecked.map((a) => a.id)]);
  const area =
    personas.includes("food") || personas.includes("smallbiz")
      ? "business, food and hospitality"
      : personas.length
      ? chips.filter((c) => c.id !== "closing").map((c) => c.label.toLowerCase()).join(", ") || "closing dates"
      : "matching topics";

  const sources = Array.from(
    new Set(
      (candidates.size ? [...candidates].map((id) => getConsultation(id)!) : open).map((c) => c.department)
    )
  );

  return {
    query,
    subject,
    chips,
    details,
    findings,
    alsoChecked,
    openCount: open.length,
    updatesChecked: 9,
    steps: [
      `Read ${open.length} open consultations`,
      mode === "persona"
        ? `Narrowed to ${candidates.size} in ${area}`
        : `Searched consultation text for your words`,
      `Checked 9 government updates from the last 30 days`,
      `Checking each one against ${subject === "you" ? "your question" : subject}`,
    ],
    sources,
    mode,
  };
}

// ---------- Ask about this proposal (answers only from one document) ----------

export type ProposalAnswer = {
  kind: "answer" | "cannot";
  heading: string;
  body?: string;
  confirms: { text: string; ref: string }[];
  notCovered?: string[];
  readSection?: number;
};

function confirm(c: Consultation, refs: string[]) {
  return refs.map((ref) => ({ ref, text: paraRef(c, ref) || "" })).filter((x) => x.text);
}

export function askProposal(c: Consultation, question: string): ProposalAnswer {
  const q = question.toLowerCase();

  if (c.id === "SC-2048") {
    if (/price|charge (my )?customers|menu/.test(q))
      return {
        kind: "cannot",
        heading: "I can't determine that from this proposal.",
        body:
          "The proposal sets out licensing rules, not prices. Whether your costs change would depend on details the Ministry hasn't published yet.",
        confirms: confirm(c, ["3.1", "4.2", "5.4"]),
        notCovered: ["The prices businesses charge customers", "The exact cost for an individual business", "The fee for the online compliance check (to be confirmed)"],
        readSection: 5,
      };
    if (/fee|cost|how much|expens/.test(q))
      return {
        kind: "cannot",
        heading: "I can't give an exact cost from this proposal.",
        body: "The proposal describes how fees would change, but the fee for the new check hasn't been set.",
        confirms: confirm(c, ["5.1", "5.3"]),
        notCovered: ["The amount of the 3-year licence fee"],
        readSection: 5,
      };
    if (/renew|how often|every year|yearly|annual/.test(q))
      return {
        kind: "answer",
        heading: "Eligible businesses would renew every 3 years instead of every year.",
        body: "This depends on passing the online compliance check.",
        confirms: confirm(c, ["1.1", "4.2", "4.3"]),
      };
    if (/who|apply|eligible|cover|affect|staff|employee/.test(q))
      return {
        kind: "answer",
        heading: "It covers food-service and retail businesses with fewer than 20 employees.",
        confirms: confirm(c, ["3.1", "3.2", "3.3", "4.1"]),
      };
    if (/when|start|begin|effective|date/.test(q))
      return {
        kind: "answer",
        heading: "If adopted, the new rules would start on 1 July 2027.",
        body: "Existing licences stay valid until they expire.",
        confirms: confirm(c, ["6.2", "4.4"]),
      };
    if (/inspect/.test(q))
      return {
        kind: "answer",
        heading: "Inspections would continue at their current frequency.",
        confirms: confirm(c, ["1.3", "4.3"]),
      };
  }

  // Generic: quote matching paragraphs, never paraphrase beyond them.
  const qt = tokens(question);
  const hits: { ref: string; text: string; score: number }[] = [];
  for (const s of c.sections)
    s.paras.forEach((text, i) => {
      const t = text.toLowerCase();
      const score = qt.filter((w) => t.includes(w)).length;
      if (score) hits.push({ ref: `${s.no}.${i + 1}`, text, score });
    });
  hits.sort((a, b) => b.score - a.score);
  if (hits.length && /definitely|guarantee|will i|for sure|certain/.test(q))
    return {
      kind: "cannot",
      heading: "I can't say that for certain from this proposal.",
      body: "Here is what the proposal says that relates to your question.",
      confirms: hits.slice(0, 3),
    };
  if (hits.length)
    return {
      kind: "answer",
      heading: "Here's what the proposal says about that.",
      confirms: hits.slice(0, 3),
    };
  return {
    kind: "cannot",
    heading: "I couldn't find that in this proposal.",
    body: `This proposal covers: ${c.sections.map((s) => s.title.toLowerCase()).join(", ")}.`,
    confirms: [],
  };
}
