// Fictional content for the Sada prototype. All names, figures and IDs are invented.

export const TODAY = "2026-12-01"; // fixed "now" so the prototype tells a stable story

export const STAGES = ["Proposed", "Open", "Reviewing", "Response published", "In effect"] as const;

export type Role =
  | "business"
  | "employee"
  | "parent"
  | "student"
  | "driver"
  | "renter"
  | "healthcare"
  | "retired";

export const ROLES: { id: Role; label: string }[] = [
  { id: "business", label: "Business owner" },
  { id: "employee", label: "Employee" },
  { id: "parent", label: "Parent" },
  { id: "student", label: "Student" },
  { id: "driver", label: "Driver" },
  { id: "renter", label: "Renter" },
  { id: "healthcare", label: "Healthcare worker" },
  { id: "retired", label: "Retired" },
];

export type Section = { no: number; title: string; paras: string[] };

export type Consultation = {
  id: string;
  title: string;
  department: string;
  topic: string;
  roles: Role[];
  summary: string;
  opened: string;
  closes: string;
  responseExpected: string;
  stage: number; // index into STAGES
  responses: number;
  responsesByRole: { label: string; share: number }[];
  inShort: string;
  sections: Section[]; // numbered sections; paragraph ids are "<no>.<index>"
  documents: { name: string; meta: string }[];
};

const p = (no: number, title: string, paras: string[]): Section => ({ no, title, paras });

export const CONSULTATIONS: Consultation[] = [
  {
    id: "SC-2048",
    title: "Small Business Licensing Reform",
    department: "Ministry of Commerce",
    topic: "Business & trade",
    roles: ["business"],
    summary:
      "Longer licence periods and a single online compliance check for small food and retail businesses.",
    opened: "2026-11-02",
    closes: "2026-12-13",
    responseExpected: "March 2027",
    stage: 1,
    responses: 2184,
    responsesByRole: [
      { label: "Business owners", share: 58 },
      { label: "Employees", share: 17 },
      { label: "Customers and residents", share: 19 },
      { label: "Organisations", share: 6 },
    ],
    inShort:
      "The Ministry proposes longer licence periods and a single online compliance check for small food businesses, to cut renewal paperwork while keeping inspection standards.",
    sections: [
      p(1, "What's proposed", [
        "Operating licences for eligible small businesses would be renewed every 3 years instead of every year.",
        "The current paper renewal file (7 documents) would be replaced by one online compliance check, completed through the National Business Portal.",
        "Unannounced hygiene and safety inspections would continue at their current frequency.",
      ]),
      p(2, "Why it's changing", [
        "In 2025, small food businesses spent an estimated 31 hours a year on licence renewal. 72% of renewal files were approved without changes.",
        "The Ministry aims to move inspection effort from paperwork to on-site checks, where most compliance issues are found.",
      ]),
      p(3, "Who may be affected", [
        "Food-service businesses with fewer than 20 employees, including cafés, bakeries, restaurants and food trucks.",
        "Retail businesses with fewer than 20 employees that hold a standard operating licence.",
        "Businesses with 20 or more employees are not covered and keep annual renewal.",
      ]),
      p(4, "Key points", [
        "Eligibility is based on headcount at the time of renewal.",
        "Licence renewal moves from yearly to every 3 years, subject to passing the online compliance check.",
        "A business that fails an inspection returns to yearly renewal for the next licence period.",
        "Existing licences stay valid until their current expiry date.",
      ]),
      p(5, "Costs to businesses", [
        "The current yearly renewal fee would be replaced by a single fee per 3-year licence period.",
        "The Ministry estimates the change saves an average small business 20 to 25 hours of administration a year.",
        "The fee for the online compliance check is to be confirmed and will be set after this consultation.",
        "The proposal does not set or regulate the prices businesses charge their customers.",
      ]),
      p(6, "Timeline", [
        "Consultation closes 13 December 2026. The Ministry will publish a summary of responses and its decision, expected in March 2027.",
        "If adopted, the new licensing rules would start on 1 July 2027.",
      ]),
    ],
    documents: [
      { name: "Consultation document: Small Business Licensing Reform", meta: "PDF · 22 pages · 1.4 MB" },
      { name: "Impact assessment", meta: "PDF · 14 pages · 0.9 MB" },
      { name: "Draft regulation text", meta: "PDF · 9 pages · 0.3 MB" },
    ],
  },
  {
    id: "FS-0311",
    title: "Food Safety Standards Update",
    department: "Ministry of Health",
    topic: "Health",
    roles: ["business", "healthcare"],
    summary: "New allergen display rules for unpackaged food sold on premises, and updated storage temperature guidance.",
    opened: "2026-11-15",
    closes: "2026-12-22",
    responseExpected: "April 2027",
    stage: 1,
    responses: 1406,
    responsesByRole: [
      { label: "Business owners", share: 44 },
      { label: "Customers and residents", share: 38 },
      { label: "Healthcare workers", share: 11 },
      { label: "Organisations", share: 7 },
    ],
    inShort:
      "The Ministry proposes that all food sold unpackaged on premises carries visible allergen information, and updates storage temperature guidance.",
    sections: [
      p(1, "What's proposed", [
        "Allergen information must be displayed for all unpackaged food sold on premises.",
        "Information can be shown on labels, menus or a clearly visible notice next to the food.",
        "Chilled storage guidance is updated from 8°C to 5°C for dairy-based products.",
      ]),
      p(2, "Why it's changing", [
        "Hospital admissions for food allergy reactions rose 18% between 2022 and 2025. Most cases involved unpackaged food.",
      ]),
      p(3, "Who may be affected", [
        "Any business selling food prepared on site, including cafés, bakeries, restaurants and caterers.",
        "Customers with food allergies.",
      ]),
      p(4, "Key points", [
        "The 14 major allergens must be named, not just marked with symbols.",
        "Businesses get a 6-month transition period after the rules are adopted.",
      ]),
      p(5, "Costs to businesses", [
        "The Ministry will publish free templates for allergen notices.",
        "Costs of relabelling are estimated at under 1,500 per small business, one-off.",
      ]),
      p(6, "Timeline", ["Consultation closes 22 December 2026. Decision expected April 2027."]),
    ],
    documents: [{ name: "Consultation document: Food Safety Standards Update", meta: "PDF · 18 pages · 1.1 MB" }],
  },
  {
    id: "DP-0187",
    title: "Digital Payments Regulation",
    department: "Central Bank",
    topic: "Digital",
    roles: ["business", "employee", "retired"],
    summary: "Merchants that accept cards would have to offer at least one zero-fee digital payment option.",
    opened: "2026-11-20",
    closes: "2027-01-04",
    responseExpected: "May 2027",
    stage: 1,
    responses: 932,
    responsesByRole: [
      { label: "Business owners", share: 39 },
      { label: "Customers and residents", share: 47 },
      { label: "Organisations", share: 14 },
    ],
    inShort:
      "The Central Bank proposes that any merchant accepting card payments must also offer one digital payment method with no fee for the merchant or the customer.",
    sections: [
      p(1, "What's proposed", [
        "Merchants accepting card payments would be required to offer at least one zero-fee digital payment option.",
        "The national instant payment QR code would qualify as a zero-fee option.",
      ]),
      p(2, "Why it's changing", ["Card fees average 1.9% of each transaction for small merchants."]),
      p(3, "Who may be affected", [
        "Any business that accepts card or mobile payments.",
        "Customers paying in shops, cafés and restaurants.",
      ]),
      p(4, "Key points", [
        "Cash acceptance rules are unchanged.",
        "Merchants would have 12 months to comply after adoption.",
      ]),
      p(5, "Costs to businesses", ["Registering for the national QR code is free."]),
      p(6, "Timeline", ["Consultation closes 4 January 2027."]),
    ],
    documents: [{ name: "Consultation paper: Digital Payments Regulation", meta: "PDF · 26 pages · 1.8 MB" }],
  },
  {
    id: "PT-2030",
    title: "Public Transport 2030",
    department: "Ministry of Transport",
    topic: "Transport",
    roles: ["driver", "student", "employee", "retired"],
    summary: "A new bus network, integrated fares across metro and bus, and later evening services.",
    opened: "2026-10-01",
    closes: "2026-12-05",
    responseExpected: "February 2027",
    stage: 1,
    responses: 5870,
    responsesByRole: [
      { label: "Employees", share: 41 },
      { label: "Students", share: 22 },
      { label: "Drivers", share: 14 },
      { label: "Retired", share: 12 },
      { label: "Organisations", share: 11 },
    ],
    inShort:
      "The Ministry proposes a redesigned bus network, one fare across bus and metro, and services running until 1:00 on weekdays.",
    sections: [
      p(1, "What's proposed", [
        "38 bus routes would be redesigned into 24 high-frequency routes.",
        "One fare would cover transfers between bus and metro within 90 minutes.",
        "Weekday services would run until 1:00.",
      ]),
      p(2, "Why it's changing", ["Only 31% of residents live within 5 minutes' walk of a frequent service."]),
      p(3, "Who may be affected", ["Bus and metro users, drivers on affected corridors, and students."]),
      p(4, "Key points", ["Bus lanes would be added on 6 main roads.", "Student and senior discounts are unchanged."]),
      p(5, "Costs", ["The single fare is proposed at the current bus fare level."]),
      p(6, "Timeline", ["Consultation closes 5 December 2026."]),
    ],
    documents: [{ name: "Public Transport 2030 strategy", meta: "PDF · 64 pages · 6.2 MB" }],
  },
  {
    id: "ED-0412",
    title: "Primary School Day Restructure",
    department: "Ministry of Education",
    topic: "Education",
    roles: ["parent", "student"],
    summary: "Moving the primary school start to 8:00 and adding a supervised after-school hour.",
    opened: "2026-11-10",
    closes: "2026-12-18",
    responseExpected: "March 2027",
    stage: 1,
    responses: 3210,
    responsesByRole: [
      { label: "Parents", share: 71 },
      { label: "Teachers", share: 18 },
      { label: "Organisations", share: 11 },
    ],
    inShort: "The Ministry proposes a later primary school start and an optional supervised hour after school.",
    sections: [
      p(1, "What's proposed", [
        "Primary schools would start at 8:00 instead of 7:15.",
        "An optional supervised hour would run after the school day, free of charge.",
      ]),
      p(2, "Why it's changing", ["Research links later starts with better attention in younger pupils."]),
      p(3, "Who may be affected", ["Parents of primary school children, teachers and school transport operators."]),
      p(4, "Key points", ["Secondary school times are not affected."]),
      p(5, "Costs", ["The supervised hour is funded by the Ministry."]),
      p(6, "Timeline", ["Consultation closes 18 December 2026. Changes would start in September 2027."]),
    ],
    documents: [{ name: "Consultation document: Primary School Day", meta: "PDF · 16 pages · 0.8 MB" }],
  },
  {
    id: "FN-0145",
    title: "SME Export Credit Scheme",
    department: "Ministry of Finance",
    topic: "Business & trade",
    roles: ["business"],
    summary: "Government-backed credit insurance for small businesses selling goods abroad.",
    opened: "2026-11-01",
    closes: "2026-12-07",
    responseExpected: "February 2027",
    stage: 1,
    responses: 418,
    responsesByRole: [
      { label: "Business owners", share: 64 },
      { label: "Organisations", share: 36 },
    ],
    inShort: "The Ministry proposes credit insurance for small businesses exporting goods.",
    sections: [
      p(1, "What's proposed", ["Businesses with under 250 staff exporting goods could insure up to 80% of export invoices."]),
      p(2, "Why it's changing", ["Only 9% of small businesses export, often because of payment risk."]),
      p(3, "Who may be affected", ["Small and medium businesses that export goods."]),
      p(4, "Key points", ["Services exports are not covered in this phase."]),
      p(5, "Costs", ["Premiums would be set at 0.5% to 1.2% of the insured value."]),
      p(6, "Timeline", ["Consultation closes 7 December 2026."]),
    ],
    documents: [{ name: "Consultation paper: SME Export Credit", meta: "PDF · 12 pages · 0.6 MB" }],
  },
  {
    id: "EN-0077",
    title: "Industrial Emissions Reporting",
    department: "Ministry of Environment",
    topic: "Environment",
    roles: ["business", "employee"],
    summary: "Annual emissions reports for manufacturing sites with more than 50 employees.",
    opened: "2026-11-18",
    closes: "2027-01-15",
    responseExpected: "May 2027",
    stage: 1,
    responses: 611,
    responsesByRole: [
      { label: "Business owners", share: 35 },
      { label: "Residents", share: 45 },
      { label: "Organisations", share: 20 },
    ],
    inShort: "The Ministry proposes public annual emissions reports for larger manufacturing sites.",
    sections: [
      p(1, "What's proposed", ["Manufacturing sites with more than 50 employees would publish an annual emissions report."]),
      p(2, "Why it's changing", ["Air quality data near industrial zones is incomplete."]),
      p(3, "Who may be affected", ["Manufacturing sites above 50 employees and nearby residents."]),
      p(4, "Key points", ["Reports would be published on a public register."]),
      p(5, "Costs", ["Estimated reporting cost: 4 to 6 staff days a year per site."]),
      p(6, "Timeline", ["Consultation closes 15 January 2027."]),
    ],
    documents: [{ name: "Consultation paper: Industrial Emissions", meta: "PDF · 20 pages · 1.2 MB" }],
  },
  {
    id: "HS-0219",
    title: "Residential Rent Disclosure",
    department: "Ministry of Housing",
    topic: "Housing",
    roles: ["renter"],
    summary: "Landlords would publish the previous rent when advertising a residential property.",
    opened: "2026-10-20",
    closes: "2026-12-03",
    responseExpected: "February 2027",
    stage: 1,
    responses: 2650,
    responsesByRole: [
      { label: "Renters", share: 63 },
      { label: "Landlords", share: 29 },
      { label: "Organisations", share: 8 },
    ],
    inShort: "The Ministry proposes that rental adverts show the rent paid by the previous tenant.",
    sections: [
      p(1, "What's proposed", ["Residential rental adverts would show the previous rent and the date it was set."]),
      p(2, "Why it's changing", ["Renters report having little information to negotiate."]),
      p(3, "Who may be affected", ["Renters and residential landlords. Commercial premises are not included."]),
      p(4, "Key points", ["Applies to all advertising channels."]),
      p(5, "Costs", ["No fee to landlords."]),
      p(6, "Timeline", ["Consultation closes 3 December 2026."]),
    ],
    documents: [{ name: "Consultation paper: Rent Disclosure", meta: "PDF · 10 pages · 0.5 MB" }],
  },
  {
    id: "HC-0108",
    title: "Nurse Staffing Ratios",
    department: "Ministry of Health",
    topic: "Health",
    roles: ["healthcare"],
    summary: "Minimum nurse-to-patient ratios for general hospital wards.",
    opened: "2026-11-25",
    closes: "2027-01-10",
    responseExpected: "May 2027",
    stage: 1,
    responses: 1122,
    responsesByRole: [
      { label: "Healthcare workers", share: 68 },
      { label: "Patients and residents", share: 24 },
      { label: "Organisations", share: 8 },
    ],
    inShort: "The Ministry proposes a minimum of 1 nurse for every 6 patients on general wards.",
    sections: [
      p(1, "What's proposed", ["General wards would have at least 1 nurse for every 6 patients during the day and 1 for every 8 at night."]),
      p(2, "Why it's changing", ["Ward staffing varies widely between hospitals."]),
      p(3, "Who may be affected", ["Nurses, hospital managers and patients."]),
      p(4, "Key points", ["Intensive care ratios are unchanged."]),
      p(5, "Costs", ["Funding for 1,900 additional nursing posts over 3 years."]),
      p(6, "Timeline", ["Consultation closes 10 January 2027."]),
    ],
    documents: [{ name: "Consultation paper: Nurse Staffing", meta: "PDF · 15 pages · 0.7 MB" }],
  },
  {
    id: "TR-0904",
    title: "Ride-hailing Driver Standards",
    department: "Ministry of Transport",
    topic: "Transport",
    roles: ["driver", "employee"],
    summary: "Vehicle age limits, rest breaks and a single national licence for ride-hailing drivers.",
    opened: "2026-11-12",
    closes: "2026-12-28",
    responseExpected: "March 2027",
    stage: 1,
    responses: 2014,
    responsesByRole: [
      { label: "Drivers", share: 57 },
      { label: "Passengers", share: 33 },
      { label: "Organisations", share: 10 },
    ],
    inShort: "The Ministry proposes common standards for ride-hailing drivers across all apps.",
    sections: [
      p(1, "What's proposed", ["One national driver licence would be valid across all ride-hailing apps.", "Vehicles older than 8 years could not be used."]),
      p(2, "Why it's changing", ["Drivers currently register separately with each app."]),
      p(3, "Who may be affected", ["Ride-hailing drivers and passengers."]),
      p(4, "Key points", ["A 30-minute break would be required after 6 hours of driving."]),
      p(5, "Costs", ["The licence fee is proposed at 150 for 3 years."]),
      p(6, "Timeline", ["Consultation closes 28 December 2026."]),
    ],
    documents: [{ name: "Consultation paper: Ride-hailing Standards", meta: "PDF · 19 pages · 0.9 MB" }],
  },
  {
    id: "DG-0233",
    title: "National Digital ID for Minors",
    department: "Digital Government Authority",
    topic: "Digital",
    roles: ["parent", "student"],
    summary: "Optional digital ID for children aged 12 to 17, managed by a parent or guardian.",
    opened: "2026-11-22",
    closes: "2026-12-30",
    responseExpected: "April 2027",
    stage: 1,
    responses: 760,
    responsesByRole: [
      { label: "Parents", share: 66 },
      { label: "Students", share: 20 },
      { label: "Organisations", share: 14 },
    ],
    inShort: "The Authority proposes an optional digital ID for 12 to 17 year olds, linked to a parent's account.",
    sections: [
      p(1, "What's proposed", ["Children aged 12 to 17 could hold a digital ID, approved and managed by a parent or guardian."]),
      p(2, "Why it's changing", ["Teenagers need ID for exams, travel and health services."]),
      p(3, "Who may be affected", ["Parents and children aged 12 to 17."]),
      p(4, "Key points", ["The ID is optional.", "Parents can see which services the ID is used with."]),
      p(5, "Costs", ["Free of charge."]),
      p(6, "Timeline", ["Consultation closes 30 December 2026."]),
    ],
    documents: [{ name: "Consultation paper: Digital ID for Minors", meta: "PDF · 21 pages · 1.0 MB" }],
  },
  {
    id: "HS-0301",
    title: "Rent Increase Notice Periods",
    department: "Ministry of Housing",
    topic: "Housing",
    roles: ["renter", "retired"],
    summary: "Landlords would give 90 days' notice of any residential rent increase.",
    opened: "2026-11-28",
    closes: "2027-01-20",
    responseExpected: "May 2027",
    stage: 1,
    responses: 2450,
    responsesByRole: [
      { label: "Renters", share: 70 },
      { label: "Landlords", share: 24 },
      { label: "Organisations", share: 6 },
    ],
    inShort: "The Ministry proposes 90 days' written notice before a residential rent increase.",
    sections: [
      p(1, "What's proposed", ["Residential landlords would give 90 days' written notice of a rent increase, up from 30."]),
      p(2, "Why it's changing", ["Short notice leaves renters little time to plan or move."]),
      p(3, "Who may be affected", ["Residential renters and landlords."]),
      p(4, "Key points", ["Commercial leases are not included."]),
      p(5, "Costs", ["No direct costs."]),
      p(6, "Timeline", ["Consultation closes 20 January 2027."]),
    ],
    documents: [{ name: "Consultation paper: Rent Notice Periods", meta: "PDF · 8 pages · 0.4 MB" }],
  },
];

export type Outcome = {
  id: string;
  title: string;
  department: string;
  verdict: "Changed" | "Partly changed" | "Not changed";
  proposed: string;
  proposedDate: string;
  said: string;
  responses: number;
  decided: string;
  decidedDate: string;
  notAdopted?: string;
  themes?: { theme: string; count: number }[];
};

export const OUTCOMES: Outcome[] = [
  {
    id: "FS-0201",
    title: "Food Safety Reporting",
    department: "Ministry of Health",
    verdict: "Changed",
    proposed: "Small food businesses would file hygiene reports every month.",
    proposedDate: "March 2026",
    said: "61% of food-business respondents named reporting time as their main concern.",
    responses: 8420,
    decided:
      "Reporting moves to quarterly for businesses with fewer than 20 staff. Large producers keep monthly reporting.",
    decidedDate: "September 2026",
    notAdopted:
      "Dropping reporting entirely was not adopted. The Ministry said quarterly reports are the minimum needed to spot outbreaks early.",
    themes: [
      { theme: "Time spent on monthly reports", count: 3112 },
      { theme: "Same rules for small and large businesses", count: 1840 },
      { theme: "Support for stronger hygiene checks", count: 1295 },
    ],
  },
  {
    id: "MA-0122",
    title: "Residential Parking Permit Pricing",
    department: "Municipal Affairs",
    verdict: "Partly changed",
    proposed: "A 40% increase to all residential parking permits.",
    proposedDate: "February 2026",
    said: "Most residents accepted an increase but objected to its size and to paying more for a first car.",
    responses: 5102,
    decided: "The increase is phased over 2 years. A household's first permit keeps its current price.",
    decidedDate: "July 2026",
  },
  {
    id: "ED-0090",
    title: "School Meal Standards",
    department: "Ministry of Education",
    verdict: "Changed",
    proposed: "A single fixed school lunch menu set nationally.",
    proposedDate: "January 2026",
    said: "Parents asked for vegetarian options and for schools to adapt menus locally.",
    responses: 6830,
    decided: "Every school must offer a vegetarian option daily; schools can adapt 2 menu days a week.",
    decidedDate: "June 2026",
  },
  {
    id: "FN-0031",
    title: "Fuel Levy for Delivery Fleets",
    department: "Ministry of Finance",
    verdict: "Not changed",
    proposed: "A fuel levy on commercial delivery fleets of 10 or more vehicles.",
    proposedDate: "December 2025",
    said: "Fleet operators asked for the levy to be dropped or delayed.",
    responses: 1240,
    decided:
      "The levy goes ahead as proposed. The Ministry cited its 2030 emissions targets and added a review in 2028.",
    decidedDate: "May 2026",
  },
];

// ---------- helpers ----------

export function getConsultation(id: string) {
  return CONSULTATIONS.find((c) => c.id === id);
}

export function daysLeft(closes: string) {
  const ms = Date.parse(closes + "T00:00:00Z") - Date.parse(TODAY + "T00:00:00Z");
  return Math.round(ms / 864e5);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function longDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
}

export function fmt(n: number) {
  return n.toLocaleString("en-US");
}

export function paraRef(c: Consultation, ref: string) {
  const [no, i] = ref.split(".").map(Number);
  const s = c.sections.find((x) => x.no === no);
  return s ? s.paras[i - 1] : undefined;
}

export const TOPICS = Array.from(new Set(CONSULTATIONS.map((c) => c.topic))).sort();
export const DEPARTMENTS = Array.from(new Set(CONSULTATIONS.map((c) => c.department))).sort();

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "");
}
