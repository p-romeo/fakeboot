// Narrative copy for the page. Facts (counts, names, domains, statuses) live in
// data.ts; this file holds the words around them, so a data update never needs
// a layout change and a copy edit never needs to touch main.ts.
//
// House style (Paul Romeo design system): concise and neutral, sentence case,
// hyphens only, no em dashes, no exclamation marks, exact numbers.

import { isActive, type InvestigationData } from "./data";

export interface Step {
  title: string;
  body: string;
}

export function counts(d: InvestigationData) {
  const shops = d.shopToPayment;
  const all = [...shops.map((s) => s.status), ...d.payments.map((p) => p.status)];
  return {
    storefronts: shops.length,
    impersonations: shops.filter((s) => s.kind === "impersonation").length,
    fronts: shops.filter((s) => s.kind === "front").length,
    registers: d.payments.length,
    domains: all.length,
    online: all.filter(isActive).length,
    newDomains:
      shops.filter((s) => s.added === d.lastRecheck).length +
      d.payments.filter((p) => p.added === d.lastRecheck).length,
  };
}

export function heroCopy(d: InvestigationData) {
  const n = counts(d);
  return {
    eyebrow: "Open investigation",
    headline: "Real shops, cloned to take their customers' money.",
    sub: `I followed the checkout button. ${spellCount(n.storefronts, true)} fake storefronts send their payments to ${spellCount(n.registers)} outside websites, and the clues point to one operation behind all of them. Most of the copies are local shoe repair shops.`,
    cta: "See the network",
    byline: "Investigated by Paul Romeo, an outside researcher. The real shops are victims, not suspects.",
  };
}

export function primerSteps(d: InvestigationData): Step[] {
  return [
    {
      title: "Copy a real shop",
      body: "The operators build a website that looks like a real, trusted local shop. Same name, same street address.",
    },
    {
      title: "Get found through Google",
      body: "The fake address ends up on the real shop's Google Maps listing. People who search for the shop they trust land on the copy.",
    },
    {
      title: "Take the money somewhere else",
      body: `At checkout, the payment runs on a different website. I call these sites cash registers. There are ${spellCount(d.payments.length)} of them.`,
    },
  ];
}

export const sectionCopy = {
  latest: {
    label: "Latest findings",
    title: "What the December recheck found",
    desc: "Every domain was checked again against live registry records and the live sites. Each finding is marked as evidence, read directly from a record or page, or inference, my reading of it.",
  },
  graph: {
    label: "The network",
    title: "One operation, many storefronts",
    desc: "Red lines are money trails from a fake shop to the cash register its checkout uses. Filled shapes are still online; hollow shapes are offline. Drag to move, scroll to zoom, and select any shape for details.",
  },
  shops: {
    label: "Fake shops",
    title: "The storefronts",
    desc: "Each of these websites poses as a shop. Most copy a real local business. Two are generic clothing stores that only exist to pass checkout to a cash register.",
  },
  money: {
    label: "Money flow",
    title: "Where your money actually goes",
    desc: "You think you are paying the shop on the screen. At checkout, the payment runs on one of these outside websites instead.",
  },
  maps: {
    label: "Google Maps",
    title: "How the fakes find their victims",
    desc: "On Google Maps, some real shops' listings were edited to point at the fake websites. You look up a cobbler you trust and Maps hands you the copy. I filed corrections for the confirmed ones.",
    note: "Corrections filed for National Shoe Services, Chicago Cobblers Dynasty, Nu-Way Shoe Repair and Verona Leather Shoe. The rest wait until Google acts on the first batch. A dead link on a real shop's listing still confuses customers, so every fake link stays documented here.",
  },
  filings: {
    label: "Reported to",
    title: "Who has been told, and what they did",
    desc: "I reported this operation to every platform and agency that could act on it. This is the honest scoreboard, including the places whose report forms I cannot get through.",
  },
  story: {
    label: "How it works",
    title: "The anatomy of the scam",
    desc: "From copying a shop to taking your money, step by step.",
  },
  method: {
    label: "Method",
    title: "How this was put together",
    desc: "Everything here comes from public records: live registry data, the live sites and their public WordPress data, archived pages, and Google's ad transparency data.",
  },
};

export const handoff = {
  title: "How the checkout handoff works",
  steps: [
    { label: "You see", body: "A shop page, for example a cobbler or a clothing store." },
    { label: "The page loads", body: "The cash register's address with ?paypal_checkout=1, in the background." },
    { label: "PayPal sees", body: "The cash register's own merchant account. Never the shop you saw." },
  ],
  note: "The cash registers run a WordPress plugin named mecom-paypal-payment-proxy. No public plugin has that name. That the plugin moves the payment onto the cash register's account is my inference from what the pages load.",
};

export function storySteps(d: InvestigationData): Step[] {
  const handle = d.operatorHandle.split(" ")[0];
  const n = counts(d);
  return [
    {
      title: "Steal a shop's identity",
      body: `The operators pick a real local shop with years of good reviews and build a copy of its website. Same name, same street address, a similar logo. To a customer it looks like the real thing. ${spellCount(n.impersonations, true)} of these copies are confirmed so far, most of them shoe repair shops.`,
    },
    {
      title: "Register the fakes in one batch",
      body: `The fake domains were not bought one at a time. Fourteen were registered through ${d.registrar} within 39 seconds. That is the signature of a script, not a coincidence.`,
    },
    {
      title: "Let Google deliver the customers",
      body: "The fake website's address gets written into the real shop's Google Maps listing. Anyone who searches for the actual cobbler is handed the copy. The real shop does not know until the angry calls start about orders it never took.",
    },
    {
      title: "Send checkout somewhere else",
      body: `When you select buy, the payment does not run on the fake shop. It runs on one of ${spellCount(d.payments.length)} separate websites, the cash registers, through their own PayPal accounts. PayPal sees a plain clothing shop, not the cobbler you thought you were paying.`,
    },
    {
      title: "Swap the register, keep the scam",
      body: "When a cash register is reported, the operators do not shut down. They swap it. One fake shop moved its checkout to a brand new register in a single day. In December, a cash register that had been taken offline was renewed by its owner and put back on the network's servers.",
    },
    {
      title: "The fingerprints they left",
      body: `The same WordPress username, "${handle}", appears on shops and cash registers alike. Most of the cash registers publish the same Hong Kong office address. A username is not a person's name, and a shared office building does not prove ownership. Taken together, the pattern points to one operation.`,
    },
    {
      title: "The fight so far",
      body: `Reports are in with the domain registrar, the FTC and Google Ads, and most of the original domains are now offline. ${spellCount(n.online, true)} domains are still online, including new ones found in December. Some report forms need phone verification or logins I do not have. This investigation stays open.`,
    },
  ];
}

export const caveats = [
  "No person has been named as an operator. The evidence does not reach that far yet.",
  "The real shops named here are victims, not suspects.",
  "A software username is a clue, not an identity.",
  "Findings marked inference are my reading of the evidence, not a proven fact.",
];

const WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen", "twenty",
];

/** Spell small numbers as words in running prose. */
export function spellCount(n: number, capitalize = false): string {
  const w = WORDS[n] ?? String(n);
  return capitalize ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}
