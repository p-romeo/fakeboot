// Canonical investigation data. Facts only: counts, names, domains, statuses
// and dated findings. Narrative copy lives in content.ts.
//
// Registry statuses come from live RDAP (rdap.verisign.com and
// rdap.namecheap.com). The latest full recheck was 2026-12-14; see
// /mnt/project-files/fakeboot-recheck/fakeboot-domain-recheck-2026-12-14.md
// in the project files for the evidence behind every row.

/** Registry state of a domain at the last recheck. */
export type DomainStatus =
  | "live" // no hold, site answering
  | "restored" // was on hold, renewed by its owner and released
  | "hold" // registrar or registry hold: offline
  | "redemption" // expired and on hold, about to be deleted
  | "deleted"; // gone from the registry, free to register

/**
 * impersonation: copies a real local business (name, address).
 * front: a generic clothing shop that copies nobody, used as another
 * checkout front end for the payment hosts.
 */
export type ShopKind = "impersonation" | "front";

export interface ShopPayment {
  shop: string;
  domain: string;
  /** Label of the payment host (matches PaymentHost.label). */
  payment: string;
  paymentDomain: string;
  kind: ShopKind;
  status: DomainStatus;
  /** Last registry change, YYYY-MM-DD, where the recheck recorded one. */
  lastChange?: string;
  /** Registration date, recorded for domains added in the December recheck. */
  registered?: string;
  /** Cloudflare nameserver pair at the last recheck. */
  nameservers: string;
  /** Date this shop was added to the investigation, if after launch. */
  added?: string;
  /** Extra context shown in the details panel. */
  note?: string;
}

export interface PaymentHost {
  label: string;
  domain: string;
  status: DomainStatus;
  lastChange?: string;
  registered?: string;
  nameservers: string;
  /** Date this domain was added to the investigation, if after launch. */
  added?: string;
  /** Seen running the private PayPal proxy plugin. */
  proxyPlugin: boolean;
  note?: string;
}

export interface MapsHit {
  id: string;
  listing: string;
  fake: string;
  mapsEdit: string;
}

export interface Filings {
  namecheap: string;
  ftc: string;
  googleAds: string;
  maps: string;
  cloudflare: string;
  paypal: string;
  ic3: string;
  hkExtracts: string;
}

export type FindingBasis = "evidence" | "inference";

export interface Finding {
  date: string;
  title: string;
  body: string;
  basis: FindingBasis;
  /** Domains the finding is about, for linking into the page. */
  domains?: string[];
}

export interface InvestigationData {
  brand: string;
  /** Date of the last change to the facts in this file (YYYY-MM-DD). */
  lastUpdated: string;
  /** Date of the last full registry recheck (YYYY-MM-DD). */
  lastRecheck: string;
  tagline: string;
  operatorHandle: string;
  registrar: string;
  shopToPayment: ShopPayment[];
  payments: PaymentHost[];
  /** Domains where the operator username was seen directly. */
  operatorSeenOn: string[];
  filings: Filings;
  mapsContamination: MapsHit[];
  findings: Finding[];
  notes: string[];
}

const RT = "renan / treasure";
const AM = "ariadne / morgan";
const NC = "Namecheap default";

export const DATA: InvestigationData = {
  brand: "Fakeboot",
  lastUpdated: "2026-12-15",
  lastRecheck: "2026-12-14",
  tagline: "The fake shoe shop investigation",
  operatorHandle:
    "viethoa24 (WordPress admin/author string only, not a proven natural person)",
  registrar: "Namecheap",
  shopToPayment: [
    { shop: "Verona Leather Shoe", domain: "veronaleathershoe.com", payment: "Hwamedia", paymentDomain: "hwamedialimited.com", kind: "impersonation", status: "hold", lastChange: "2026-09-05", nameservers: RT },
    { shop: "Cedar Grove Bootery", domain: "cedargrovebootery.com", payment: "Vihanau", paymentDomain: "vihanau.com", kind: "impersonation", status: "hold", lastChange: "2026-09-06", nameservers: RT },
    { shop: "Tarantino's Shoe Repair", domain: "tarantinosshoerepair.com", payment: "Ronbika", paymentDomain: "ronbika.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "Uncle Hans", domain: "unclehansshoerepairs.com", payment: "Makerhub", paymentDomain: "makerhublimited.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "All American Tailor", domain: "allamericantailor.com", payment: "Luna Makers", paymentDomain: "lunamakerslimited.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "Leather Corner Binghamton", domain: "leathercornershoerepair.com", payment: "Nova Prints HK", paymentDomain: "novaprintshklimited.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "Renew It Nanuet", domain: "renewitshoerepair.com", payment: "Luna Makers", paymentDomain: "lunamakerslimited.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "Colfax Boot & Shoe (Lakewood CO)", domain: "colfaxbootshoerepair.com", payment: "Vihanau", paymentDomain: "vihanau.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "Roswell/Wieuca Atlanta", domain: "roswellwieucashoerepair.com", payment: "Vihanau", paymentDomain: "vihanau.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "Middletown Shoe Repair", domain: "middletownshoerepair.com", payment: "Vihanau", paymentDomain: "vihanau.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "Meserole / Kim's Brooklyn", domain: "meseroleshoerepair.com", payment: "Duytina Stores", paymentDomain: "duytinastores.com", kind: "impersonation", status: "deleted", nameservers: "none", note: "The oldest storefront, registered 2025-09-22. It lapsed in October and has now been deleted from the registry, so anyone can register it." },
    { shop: "Nu-Way Shoe Repair", domain: "nu-wayshoerepair.com", payment: "Echo Art Collective", paymentDomain: "echoartcollectivelimited.com", kind: "impersonation", status: "hold", lastChange: "2026-09-19", nameservers: RT },
    { shop: "National Shoe Services", domain: "nationalshoeservices.com", payment: "Echo Art Collective", paymentDomain: "echoartcollectivelimited.com", kind: "impersonation", status: "hold", lastChange: "2026-09-04", nameservers: RT },
    { shop: "Chicago Cobblers Dynasty", domain: "chicagocobblersdynasty.com", payment: "Vihanau", paymentDomain: "vihanau.com", kind: "impersonation", status: "hold", lastChange: "2026-09-07", nameservers: RT },
    { shop: "Warrick's Shoe Service", domain: "warricksshoeservice.com", payment: "Duytina Stores", paymentDomain: "duytinastores.com", kind: "impersonation", status: "live", lastChange: "2026-03-19", nameservers: RT, note: "Still online. Its blog posts are by viethoa24, and one post address still reads meserole-shoe-repair, so it looks like a renamed copy of the Meserole site. Its checkout points at duytinastores.com, which is on hold, so the checkout is probably broken." },
    { shop: "1Up Retro Clothing", domain: "oneupretroclothing.com", payment: "Makerhub", paymentDomain: "makerhublimited.com", kind: "impersonation", status: "live", registered: "2026-03-24", nameservers: AM, added: "2026-12-14", note: "A dead shop's identity in a new body. The real Sacramento vintage store of this name closed in August 2024. In August 2026 a new company was filed at its old address through a Wyoming registered agent. The site now sells custom gift shirts and NFL jerseys, written in British spelling, while still telling the original owners' story. Blog posts by viethoa24." },
    { shop: "Makerhub Store", domain: "makerhubstore.com", payment: "Tdecom", paymentDomain: "tdecomlimited.com", kind: "front", status: "live", registered: "2026-05-12", nameservers: RT, added: "2026-12-14", note: "A generic gym clothing shop. Its footer names Makerhub Limited and it lists the same Hong Kong office address as makerhublimited.com. Author page for viethoa24." },
    { shop: "Next Maker Studio Store", domain: "nextmakerstudiostore.com", payment: "LKK Store", paymentDomain: "lkkstore.com", kind: "front", status: "live", registered: "2026-05-13", nameservers: RT, added: "2026-12-14", note: "A generic streetwear shop with the same Hong Kong office address. Author page for viethoa24." },
  ],
  payments: [
    { label: "Hwamedia", domain: "hwamedialimited.com", status: "hold", lastChange: "2026-11-22", nameservers: NC, proxyPlugin: false, note: "Lapsed at its November expiry and stays on hold." },
    { label: "Vihanau", domain: "vihanau.com", status: "restored", lastChange: "2026-12-01", nameservers: AM, proxyPlugin: false, note: "The oldest domain in the network, registered 2022-10-21. It lapsed in October, then its original owner renewed it on 2026-11-29 and the hold came off on 2026-12-01. It is back on the network's own nameservers. No website is set up on it yet." },
    { label: "Ronbika", domain: "ronbika.com", status: "hold", lastChange: "2026-09-19", nameservers: AM, proxyPlugin: false },
    { label: "Makerhub", domain: "makerhublimited.com", status: "live", lastChange: "2026-09-19", nameservers: RT, proxyPlugin: true, note: "Still online. Runs the PayPal proxy plugin. WordPress user viethoa24. Now also takes checkout for 1Up Retro Clothing." },
    { label: "Luna Makers", domain: "lunamakerslimited.com", status: "hold", lastChange: "2026-11-15", nameservers: NC, proxyPlugin: false, note: "Lapsed at its November expiry and stays on hold." },
    { label: "Nova Prints HK", domain: "novaprintshklimited.com", status: "redemption", lastChange: "2026-11-19", nameservers: NC, proxyPlugin: false, note: "Expired and in the redemption period. Expect it to be deleted around late December." },
    { label: "Duytina Stores", domain: "duytinastores.com", status: "hold", lastChange: "2026-09-19", nameservers: AM, proxyPlugin: false },
    { label: "Echo Art Collective", domain: "echoartcollectivelimited.com", status: "hold", lastChange: "2026-11-30", nameservers: NC, proxyPlugin: false, note: "Someone renewed it on 2026-11-30, but it stays on hold." },
    { label: "Tdecom", domain: "tdecomlimited.com", status: "live", registered: "2025-09-18", nameservers: AM, added: "2026-12-14", proxyPlugin: true, note: "Found through the Makerhub Store checkout. Runs the PayPal proxy plugin and hides itself from search engines." },
    { label: "LKK Store", domain: "lkkstore.com", status: "live", registered: "2025-08-19", nameservers: AM, added: "2026-12-14", proxyPlugin: true, note: "Found through the Next Maker Studio Store checkout. Runs the PayPal proxy plugin and hides itself from search engines." },
  ],
  operatorSeenOn: [
    "warricksshoeservice.com",
    "makerhublimited.com",
    "oneupretroclothing.com",
    "makerhubstore.com",
    "nextmakerstudiostore.com",
  ],
  filings: {
    namecheap: "reported — full evidence thread + every shop listed",
    ftc: "reported — confirmed, control 206624320",
    googleAds: "reported — no ticket number issued",
    maps: "4 map corrections filed: National/Howard, Cobblers/Adams, Nu-Way, Verona; rest parked",
    cloudflare: "blocked — their report form demands a puzzle I can't complete without a browser session",
    paypal: "blocked — requires logging into a PayPal account to report",
    ic3: "blocked — the FBI's form requires a phone number I'm not publishing",
    hkExtracts: "on hold — the records cost money and the case isn't there yet",
  },
  mapsContamination: [
    { id: "PC-015", listing: "Warrick's Shoe Service, 300 Pine St #A, Normal IL", fake: "warricksshoeservice.com", mapsEdit: "pending" },
    { id: "PC-016", listing: "National Shoe Services, 1913 W Howard, Chicago", fake: "nationalshoeservices.com", mapsEdit: "submitted" },
    { id: "PC-017", listing: "Chicago Cobblers Dynasty, 318 W Adams, Chicago", fake: "chicagocobblersdynasty.com", mapsEdit: "submitted" },
  ],
  findings: [
    {
      date: "2026-12-14",
      title: "The network is still running, and it is bigger than mapped",
      body: "The viethoa24 username led to three more live storefronts and two more payment hosts. All five are at Namecheap, on the network's own nameservers, and none is on hold.",
      basis: "evidence",
      domains: ["oneupretroclothing.com", "makerhubstore.com", "nextmakerstudiostore.com", "tdecomlimited.com", "lkkstore.com"],
    },
    {
      date: "2026-12-15",
      title: "A closed shop's identity, reused",
      body: "1Up Retro Clothing was a real vintage store in Sacramento that closed in August 2024. In August 2026 a new company was filed at the store's old address through a Wyoming registered agent. The website still tells the original owners' story, but sells custom gift shirts and NFL jerseys in British spelling, and its blog is written by viethoa24.",
      basis: "evidence",
      domains: ["oneupretroclothing.com"],
    },
    {
      date: "2026-12-14",
      title: "It copies more than shoe repair shops",
      body: "1Up Retro Clothing is the first copy found outside shoe repair. Two other new shops copy nobody: they are generic clothing stores that exist only to hand checkout to a payment host.",
      basis: "inference",
      domains: ["oneupretroclothing.com", "makerhubstore.com", "nextmakerstudiostore.com"],
    },
    {
      date: "2026-12-14",
      title: "How the checkout handoff works",
      body: "Every storefront page preloads its payment host's address with ?paypal_checkout=1, and the payment hosts run a WordPress plugin called mecom-paypal-payment-proxy. No public plugin has that name. The likely reading is a private plugin that runs the PayPal payment on the payment host's own merchant account, so PayPal never sees the fake shop the buyer saw.",
      basis: "inference",
      domains: ["makerhublimited.com", "tdecomlimited.com", "lkkstore.com"],
    },
    {
      date: "2026-12-01",
      title: "vihanau.com came back",
      body: "The oldest payment host was renewed by its original owner on 2026-11-29. On 2026-12-01 the hold came off and the domain went back to the network's own Cloudflare nameservers.",
      basis: "evidence",
      domains: ["vihanau.com"],
    },
    {
      date: "2026-12-14",
      title: "Some domains are dying off",
      body: "meseroleshoerepair.com has been deleted. novaprintshklimited.com is about to be. Luna Makers and Hwamedia lapsed in November and stay on hold.",
      basis: "evidence",
      domains: ["meseroleshoerepair.com", "novaprintshklimited.com", "lunamakerslimited.com", "hwamedialimited.com"],
    },
  ],
  notes: [
    "Every impersonating site copies a real, independent US business, most of them shoe repair or tailor shops",
    "At checkout, separate outside websites collect the money through PayPal. This site calls them cash registers",
    "Domain statuses come from live registry records, rechecked on the date shown at the top of the page",
    "Everything here is built from public evidence, and the real shops are victims, not suspects",
    'The nickname "Fakeboot" is a play on Facebook and has no connection to any real company',
  ],
};

/** Domain statuses that mean the site is still a working part of the network. */
export function isActive(status: DomainStatus): boolean {
  return status === "live" || status === "restored";
}

export type FilingStatus = "filed" | "partial" | "blocked" | "hold";

/** Read the status word at the start of a filings entry. */
export function classifyFiling(text: string): FilingStatus {
  const lower = text.toLowerCase();
  if (lower.startsWith("reported") || lower.startsWith("submitted")) return "filed";
  if (lower.startsWith("blocked")) return "blocked";
  if (lower.startsWith("on hold") || lower.startsWith("hold")) return "hold";
  return "partial";
}

export function filingsSubmittedCount(filings: Filings): number {
  return Object.values(filings).filter((v) => classifyFiling(v) === "filed").length;
}

export function shopsByPayment(
  shops: ShopPayment[],
): Map<string, ShopPayment[]> {
  const map = new Map<string, ShopPayment[]>();
  for (const shop of shops) {
    const list = map.get(shop.payment) ?? [];
    list.push(shop);
    map.set(shop.payment, list);
  }
  return map;
}
