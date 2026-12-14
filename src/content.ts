// Narrative copy for the page. Facts (counts, names, domains, statuses) live in
// data.ts; this file holds the words around them, so a data update never needs
// a layout change and a copy edit never needs to touch main.ts.
//
// House style: plain English, short sentences, no hyphens or dashes inside
// sentences. Shop and domain names keep their real spelling.

import type { InvestigationData } from "./data";

export interface Step {
  title: string;
  body: string;
}

export function heroCopy(d: InvestigationData) {
  return {
    eyebrow: "Case file · open investigation",
    // Each array item renders on its own line on wide screens.
    headline: ["Real shoe repair shops,", "cloned to take", "their customers' money."],
    sub: `I followed the checkout button. ${spellCount(d.lockedShops, true)} fake storefronts send their payments to ${spellCount(d.payments.length)} outside websites, and the clues point to one operation behind all of them.`,
    cta: "See the network",
    byline: "Investigated by Paul Romeo, an outside researcher. The real shops are victims, not suspects.",
  };
}

export function primerSteps(d: InvestigationData): Step[] {
  return [
    {
      title: "Copy a real shop",
      body: "The operators build a website that looks like a real, trusted local shoe repair shop. Same name, same street address.",
    },
    {
      title: "Get found through Google",
      body: "The fake address ends up on the real shop's Google Maps listing. People who search for the shop they trust land on the copy.",
    },
    {
      title: "Take the money somewhere else",
      body: `At checkout the payment form loads from a different website. I call these sites cash registers. There are ${spellCount(d.payments.length)} of them.`,
    },
  ];
}

export const tagline = [
  "The shop name is a costume.",
  "The cash register is where your money lands.",
];

export const sectionCopy = {
  graph: {
    label: "The network",
    title: "One operation, many storefronts",
    desc: "Each orange line is a money trail from a fake shop to the cash register its checkout uses. Drag to move, scroll to zoom, and select any dot for details.",
  },
  shops: {
    label: "Fake shops",
    title: "The storefronts",
    desc: "Each of these websites pretends to be a real local shop. Search by name, or filter by the cash register that takes its payments. Select a shop to find it on the network.",
  },
  money: {
    label: "Money flow",
    title: "Where your money actually goes",
    desc: "You think you are paying the corner shoe shop. At checkout, the payment box loads from one of these outside websites instead. Here they are, with the fake shops that share each one.",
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
    desc: "Everything here comes from public records: domain registration data, archived web pages, and Google's own ad transparency data.",
  },
};

export function storySteps(d: InvestigationData): Step[] {
  const handle = d.operatorHandle.split(" ")[0];
  return [
    {
      title: "Steal a shop's identity",
      body: `The operators pick a real local shoe repair shop with years of good reviews and build a copy of its website. Same name, same street address, a similar logo. To a customer it looks like the real thing. ${spellCount(d.lockedShops, true)} of these copies are confirmed so far.`,
    },
    {
      title: "Register the fakes in one batch",
      body: `The fake domains were not bought one at a time. A batch was registered through ${d.registrar} within about forty seconds. That is the signature of a script, not a coincidence.`,
    },
    {
      title: "Let Google deliver the customers",
      body: "The fake website's address gets written into the real shop's Google Maps listing. Anyone who searches for the actual cobbler is handed the copy. The real shop does not know until the angry calls start about orders it never took.",
    },
    {
      title: "Send checkout somewhere else",
      body: `When you select buy, the payment form does not belong to the fake shop. It loads from one of ${spellCount(d.payments.length)} separate websites, the cash registers. The money moves through PayPal accounts connected to those registers.`,
    },
    {
      title: "Swap the register, keep the scam",
      body: "When a cash register is reported, the operators do not shut down. They swap it. One fake shop moved its checkout to a brand new register in a single day. The storefront stays up and customers never notice.",
    },
    {
      title: "The fingerprints they left",
      body: `The fake sites run WordPress under the same admin username, "${handle}". Six of the eight cash registers publish the same Hong Kong office address. A username is not a person's name, and a shared office building does not prove ownership. Taken together, the pattern points to one operation.`,
    },
    {
      title: "The fight so far",
      body: "Reports are in with the domain registrar, the FTC and Google Ads. Some fake storefronts are already offline at the registrar level. The cash registers are harder: they are separate businesses in another country, and some report forms need phone verification or logins I do not have. This investigation stays open.",
    },
  ];
}

export const caveats = [
  "No person has been named as an operator. The evidence does not reach that far yet.",
  "The real shops named here are victims, not suspects.",
  "A software username is a clue, not an identity.",
];

const WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen", "twenty",
];

/** Spell small numbers as words, per editorial style. */
export function spellCount(n: number, capitalize = false): string {
  const w = WORDS[n] ?? String(n);
  return capitalize ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}
