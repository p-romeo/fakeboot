import "vis-network/styles/vis-network.min.css";
import "./style.css";
import {
  DATA,
  classifyFiling,
  filingsSubmittedCount,
  shopsByPayment,
  type FilingStatus,
  type Filings,
  type ShopPayment,
} from "./data";
import {
  caveats,
  heroCopy,
  primerSteps,
  sectionCopy,
  storySteps,
  tagline,
} from "./content";
import { buildNetworkGraph, type GraphNodeMeta, type NodeKind } from "./graph";
import { icon, type IconName } from "./icons";
import { KIND_COLORS } from "./theme";

let graphApi: ReturnType<typeof buildNetworkGraph> | null = null;
let lastFocus: HTMLElement | null = null;

const NAV: Array<{ id: keyof typeof sectionCopy; label: string }> = [
  { id: "graph", label: "Network" },
  { id: "shops", label: "Shops" },
  { id: "money", label: "Money" },
  { id: "maps", label: "Maps" },
  { id: "filings", label: "Reports" },
  { id: "story", label: "Anatomy" },
  { id: "method", label: "Method" },
];

const FILING_ROWS: Array<{ key: keyof Filings; name: string; what: string }> = [
  { key: "namecheap", name: "Namecheap", what: "Domain registrar" },
  { key: "ftc", name: "FTC", what: "US consumer protection" },
  { key: "googleAds", name: "Google Ads", what: "Ad platform" },
  { key: "maps", name: "Google Maps", what: "Listing corrections" },
  { key: "cloudflare", name: "Cloudflare", what: "Hosting and site security" },
  { key: "paypal", name: "PayPal", what: "Payment processor" },
  { key: "ic3", name: "FBI IC3", what: "Internet crime complaints" },
  { key: "hkExtracts", name: "Hong Kong company records", what: "Company registry" },
];

const FILING_META: Record<FilingStatus, { label: string; icon: IconName }> = {
  filed: { label: "Filed", icon: "checkCircle" },
  partial: { label: "Partly filed", icon: "paperPlane" },
  blocked: { label: "Blocked", icon: "xCircle" },
  hold: { label: "On hold", icon: "pauseCircle" },
};

const KIND_LABELS: Record<NodeKind, string> = {
  shop: "Fake shop (stolen identity)",
  payment: "Cash register (takes the money)",
  operator: "WordPress username",
  registrar: "Where the domains were bought",
};

function init() {
  renderNav();
  renderHero();
  renderPrimer();
  renderTagline();
  renderSectionHeads();
  initGraph();
  renderShopExplorer();
  renderMoneyFlow();
  renderMaps();
  renderFilings();
  renderStory();
  renderMethod();
  initDrawer();
  initReveal();
  initKeyboard();
  handleDeepLink();
  window.addEventListener("hashchange", handleDeepLink);
}

/* ---------- Navigation ---------- */

function renderNav() {
  const links = document.getElementById("nav-links");
  const overlayLinks = document.getElementById("nav-overlay-links");
  const toggle = document.getElementById("nav-toggle");
  const overlay = document.getElementById("nav-overlay");
  if (!links || !overlayLinks || !toggle || !overlay) return;

  const html = NAV.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${n.label}</a>`).join("");
  links.innerHTML = html;
  overlayLinks.innerHTML = NAV.map(
    (n, i) => `<a href="#${n.id}" data-nav="${n.id}" style="--i:${i}">${n.label}</a>`,
  ).join("");

  const setOpen = (open: boolean) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    overlay.setAttribute("aria-hidden", String(!open));
  };
  toggle.addEventListener("click", () =>
    setOpen(!document.body.classList.contains("menu-open")),
  );
  overlayLinks.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  // Mark the section currently in view.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        document.querySelectorAll<HTMLAnchorElement>("[data-nav]").forEach((a) => {
          const current = a.dataset.nav === id;
          a.classList.toggle("current", current);
          if (current) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  NAV.forEach((n) => {
    const el = document.getElementById(n.id);
    if (el) observer.observe(el);
  });
}

/* ---------- Hero, primer, tagline ---------- */

function renderHero() {
  const c = heroCopy(DATA);
  setText("hero-eyebrow", c.eyebrow);
  setHtml(
    "hero-title",
    c.headline.map((line) => `<span class="line">${escapeHtml(line)}</span>`).join(" "),
  );
  setText("hero-sub", c.sub);
  setHtml("hero-cta", `${escapeHtml(c.cta)}${icon("arrowRight")}`);
  setHtml(
    "hero-updated",
    `Facts last updated <time datetime="${escapeAttr(DATA.lastUpdated)}">${formatDate(DATA.lastUpdated)}</time>`,
  );
  setText("hero-byline", c.byline);

  const stats: Array<[number, string]> = [
    [DATA.lockedShops, "fake storefronts confirmed"],
    [DATA.payments.length, "cash registers taking the money"],
    [filingsSubmittedCount(DATA.filings), "reports on file with platforms and agencies"],
  ];
  setHtml(
    "hero-stats",
    stats
      .map(
        ([n, label]) => `
      <div class="stat">
        <dt>${escapeHtml(label)}</dt>
        <dd>${n}</dd>
      </div>`,
      )
      .join(""),
  );
}

function renderPrimer() {
  const icons: IconName[] = ["storefront", "mapPin", "cashRegister"];
  setHtml(
    "primer-steps",
    primerSteps(DATA)
      .map(
        (s, i) => `
      <li class="primer-step reveal" style="--i:${i}">
        <div class="primer-top">
          <span class="primer-icon">${icon(icons[i] ?? "storefront")}</span>
          <span class="primer-num">Step ${i + 1}</span>
        </div>
        <h3>${escapeHtml(s.title)}</h3>
        <p>${escapeHtml(s.body)}</p>
      </li>`,
      )
      .join(""),
  );
}

/** Large statement whose words light up one by one as it scrolls into view. */
function renderTagline() {
  const el = document.getElementById("tagline");
  if (!el) return;
  let index = 0;
  el.innerHTML = tagline
    .map(
      (line) =>
        `<span class="line">${line
          .split(" ")
          .map((w) => `<span class="word" style="--w:${index++}">${escapeHtml(w)}</span>`)
          .join(" ")}</span>`,
    )
    .join(" ");

  const words = [...el.querySelectorAll<HTMLElement>(".word")];
  if (prefersReducedMotion()) {
    words.forEach((w) => w.classList.add("lit"));
    return;
  }

  let ticking = false;
  const update = () => {
    ticking = false;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    // Progress runs from 0 when the block's top reaches 85% of the viewport
    // to 1 when its bottom reaches 45%.
    const start = vh * 0.85;
    const end = vh * 0.45;
    const total = start - end + rect.height;
    const progress = Math.min(Math.max((start - rect.top) / total, 0), 1);
    const litCount = Math.round(progress * words.length);
    words.forEach((w, i) => w.classList.toggle("lit", i < litCount));
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

function renderSectionHeads() {
  document.querySelectorAll<HTMLElement>("[data-section]").forEach((head) => {
    const key = head.dataset.section as keyof typeof sectionCopy;
    const copy = sectionCopy[key];
    if (!copy) return;
    const num = NAV.findIndex((n) => n.id === key) + 1;
    head.classList.add("reveal");
    head.innerHTML = `
      <p class="eyebrow"><span class="eyebrow-num">${String(num).padStart(2, "0")}</span>${escapeHtml(copy.label)}</p>
      <h2>${escapeHtml(copy.title)}</h2>
      <p class="section-desc">${escapeHtml(copy.desc)}</p>`;
  });
}

/* ---------- Graph ---------- */

function initGraph() {
  const container = document.getElementById("network-graph");
  if (!container) return;

  setHtml(
    "graph-legend",
    (Object.keys(KIND_LABELS) as NodeKind[])
      .map(
        (k) =>
          `<li><span class="dot" style="background:${KIND_COLORS[k]}"></span>${escapeHtml(KIND_LABELS[k])}</li>`,
      )
      .join("") +
      `<li><span class="line-swatch" style="background:${KIND_COLORS.payment}"></span>Money trail</li>`,
  );
  setHtml("zoom-in", icon("plus"));
  setHtml("zoom-out", icon("minus"));
  setHtml("zoom-fit", icon("cornersOut"));

  graphApi = buildNetworkGraph(container, DATA, openDrawerFromMeta);

  document.getElementById("zoom-in")?.addEventListener("click", () => {
    const scale = graphApi?.network.getScale() ?? 1;
    graphApi?.network.moveTo({ scale: scale * 1.25, animation: true });
  });
  document.getElementById("zoom-out")?.addEventListener("click", () => {
    const scale = graphApi?.network.getScale() ?? 1;
    graphApi?.network.moveTo({ scale: scale * 0.8, animation: true });
  });
  document.getElementById("zoom-fit")?.addEventListener("click", () => {
    graphApi?.network.fit({ animation: true });
  });
}

/* ---------- Shop explorer ---------- */

function renderShopExplorer() {
  const grid = document.getElementById("shop-grid");
  const search = document.getElementById("shop-search") as HTMLInputElement | null;
  const chips = document.getElementById("filter-chips");
  const count = document.getElementById("result-count");
  if (!grid || !search || !chips || !count) return;

  setHtml("search-icon", icon("magnifier"));

  const payments = [...new Set(DATA.shopToPayment.map((s) => s.payment))].sort();
  chips.innerHTML = `<button type="button" class="chip" aria-pressed="true" data-filter="all">All</button>${payments
    .map(
      (p) =>
        `<button type="button" class="chip" aria-pressed="false" data-filter="${escapeAttr(p)}">${escapeHtml(p)}</button>`,
    )
    .join("")}`;

  grid.innerHTML =
    DATA.shopToPayment
      .map(
        (shop) => `
    <button type="button" class="shop-card reveal"
      data-shop="${escapeAttr(shop.domain)}"
      data-payment="${escapeAttr(shop.payment)}"
      data-name="${escapeAttr(shop.shop.toLowerCase())}">
      <span class="shop-name">${escapeHtml(shop.shop)}</span>
      <span class="shop-domain">${escapeHtml(shop.domain)}</span>
      <span class="shop-pay">
        <span class="shop-pay-label">Checkout goes to</span>
        <span class="shop-pay-name"><span class="dot" style="background:${KIND_COLORS.payment}"></span>${escapeHtml(shop.payment)}</span>
      </span>
    </button>`,
      )
      .join("") +
    `<div class="empty-state" hidden>
      <p class="empty-title">No shop matches that search.</p>
      <p>Try part of a shop name or a domain, or clear the filters.</p>
      <button type="button" class="btn btn-secondary" data-clear>Clear filters</button>
    </div>`;

  let activeFilter = "all";
  const total = DATA.shopToPayment.length;
  const empty = grid.querySelector<HTMLElement>(".empty-state");

  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let visible = 0;
    grid.querySelectorAll<HTMLElement>(".shop-card").forEach((el) => {
      const show =
        (activeFilter === "all" || el.dataset.payment === activeFilter) &&
        (!q || (el.dataset.name ?? "").includes(q) || (el.dataset.shop ?? "").includes(q));
      el.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
    count.textContent =
      visible === total ? `Showing all ${total} shops` : `Showing ${visible} of ${total} shops`;
  };

  const setFilter = (value: string) => {
    activeFilter = value;
    chips.querySelectorAll<HTMLButtonElement>(".chip").forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.filter === value)),
    );
    apply();
  };

  search.addEventListener("input", apply);
  chips.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".chip");
    if (btn) setFilter(btn.dataset.filter ?? "all");
  });
  grid.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-clear]")) {
      search.value = "";
      setFilter("all");
      search.focus();
      return;
    }
    const card = target.closest<HTMLElement>(".shop-card");
    if (card) focusShop(card.dataset.shop ?? "", card);
  });
  apply();
}

/* ---------- Money flow ---------- */

function renderMoneyFlow() {
  const container = document.getElementById("money-flow");
  if (!container) return;

  const grouped = [...shopsByPayment(DATA.shopToPayment).entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]),
  );
  const max = Math.max(...grouped.map(([, s]) => s.length));

  container.innerHTML = grouped
    .map(([payment, shops]) => {
      const host = DATA.payments.find((p) => p.label === payment);
      const pct = Math.round((shops.length / max) * 100);
      return `
      <article class="money-row reveal">
        <div class="money-head">
          <span class="money-icon">${icon("cashRegister")}</span>
          <div>
            <h3 class="money-name">${escapeHtml(payment)}</h3>
            <p class="money-domain">${escapeHtml(host?.domain ?? "")}</p>
          </div>
          <p class="money-count"><strong>${shops.length}</strong> fake shop${shops.length === 1 ? "" : "s"}</p>
        </div>
        <div class="money-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <ul class="money-shops">
          ${shops
            .map(
              (s) =>
                `<li><button type="button" class="link-btn" data-shop="${escapeAttr(s.domain)}">${escapeHtml(s.shop)}</button></li>`,
            )
            .join("")}
        </ul>
      </article>`;
    })
    .join("");

  container.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-shop]");
    if (btn) focusShop(btn.dataset.shop ?? "", btn);
  });
}

/* ---------- Maps ---------- */

function renderMaps() {
  setHtml(
    "maps-grid",
    DATA.mapsContamination
      .map(
        (hit) => `
    <article class="panel maps-card reveal">
      <p class="mono-tag">${escapeHtml(hit.id)}</p>
      <h3 class="maps-listing">${icon("mapPin")}<span>${escapeHtml(hit.listing)}</span></h3>
      <dl class="kv">
        <div><dt>Fake site planted on the listing</dt><dd class="mono">${escapeHtml(hit.fake)}</dd></div>
        <div><dt>Correction request</dt><dd><span class="pill filed">${icon("checkCircle")}${escapeHtml(capitalize(hit.mapsEdit))}</span></dd></div>
      </dl>
    </article>`,
      )
      .join(""),
  );
  setText("maps-note", sectionCopy.maps.note);
}

/* ---------- Filings ---------- */

function renderFilings() {
  const rows = FILING_ROWS.map((r) => {
    const raw = DATA.filings[r.key];
    return { ...r, status: classifyFiling(raw), detail: filingDetail(raw) };
  });

  const counts = new Map<FilingStatus, number>();
  rows.forEach((r) => counts.set(r.status, (counts.get(r.status) ?? 0) + 1));
  setHtml(
    "filings-summary",
    (Object.keys(FILING_META) as FilingStatus[])
      .filter((s) => counts.get(s))
      .map(
        (s) =>
          `<span class="pill ${s}">${icon(FILING_META[s].icon)}${counts.get(s)} ${FILING_META[s].label.toLowerCase()}</span>`,
      )
      .join(""),
  );

  setHtml(
    "filings-board",
    `<table>
      <caption class="visually-hidden">Where this operation has been reported, and the status of each report</caption>
      <thead><tr><th scope="col">Reported to</th><th scope="col">Status</th><th scope="col">Detail</th></tr></thead>
      <tbody>
      ${rows
        .map(
          (r) => `
        <tr>
          <th scope="row"><span class="filing-name">${escapeHtml(r.name)}</span><span class="filing-what">${escapeHtml(r.what)}</span></th>
          <td><span class="pill ${r.status}">${icon(FILING_META[r.status].icon)}${FILING_META[r.status].label}</span></td>
          <td class="filing-detail">${escapeHtml(r.detail)}</td>
        </tr>`,
        )
        .join("")}
      </tbody>
    </table>`,
  );
}

/** Drop the leading status word ("reported —", "blocked —") from a filings entry. */
function filingDetail(text: string): string {
  const parts = text.split(/\s+[—–-]\s+/);
  const detail = parts.length > 1 ? parts.slice(1).join(", ") : text;
  return capitalize(detail);
}

/* ---------- Story and method ---------- */

function renderStory() {
  setHtml(
    "story-timeline",
    storySteps(DATA)
      .map(
        (s, i) => `
    <li class="timeline-step reveal">
      <span class="timeline-num" aria-hidden="true">${i + 1}</span>
      <div>
        <h3>${escapeHtml(s.title)}</h3>
        <p>${escapeHtml(s.body)}</p>
      </div>
    </li>`,
      )
      .join(""),
  );
}

function renderMethod() {
  setHtml(
    "method-notes",
    DATA.notes.map((n) => `<li>${icon("sealCheck")}<span>${escapeHtml(n)}.</span></li>`).join(""),
  );
  setHtml(
    "method-caveats",
    caveats.map((n) => `<li>${icon("warning")}<span>${escapeHtml(n)}</span></li>`).join(""),
  );
}

/* ---------- Drawer ---------- */

function initDrawer() {
  setHtml("drawer-close", icon("close"));
  document.getElementById("drawer-close")?.addEventListener("click", closeDrawer);
  document.getElementById("drawer-overlay")?.addEventListener("click", closeDrawer);
}

function openDrawerFromMeta(meta: GraphNodeMeta | null) {
  if (!meta) {
    closeDrawer();
    return;
  }
  openDrawer(meta);
}

function openDrawer(meta: GraphNodeMeta) {
  const overlay = document.getElementById("drawer-overlay");
  const drawer = document.getElementById("detail-drawer");
  const body = document.getElementById("drawer-content");
  if (!overlay || !drawer || !body) return;

  if (!drawer.classList.contains("open")) {
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  body.innerHTML = drawerHtml(meta);
  overlay.classList.add("open");
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
  document.getElementById("drawer-close")?.focus({ preventScroll: true });
}

function closeDrawer() {
  const drawer = document.getElementById("detail-drawer");
  if (!drawer?.classList.contains("open")) return;
  document.getElementById("drawer-overlay")?.classList.remove("open");
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
  if (location.hash.startsWith("#shop=")) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  lastFocus?.focus({ preventScroll: true });
  lastFocus = null;
}

function field(label: string, value: string, mono = false): string {
  return `<div><dt>${escapeHtml(label)}</dt><dd${mono ? ' class="mono"' : ""}>${value}</dd></div>`;
}

function drawerHead(kind: NodeKind, kindLabel: string, title: string): string {
  return `
    <span class="kind-tag" style="--kind:${KIND_COLORS[kind]}"><span class="dot"></span>${escapeHtml(kindLabel)}</span>
    <h2 class="drawer-title">${escapeHtml(title)}</h2>`;
}

const DRAWER_NOTE =
  '<p class="drawer-note">Independently investigated by Paul Romeo. The real shops are victims of this scheme, not part of it.</p>';

function drawerHtml(meta: GraphNodeMeta): string {
  switch (meta.kind) {
    case "operator":
      return `
        ${drawerHead("operator", "WordPress username", meta.label)}
        <dl class="kv">
          ${field("What this is", "A username found in the WordPress admin of the fake sites")}
          ${field("Connections", `Linked to all ${DATA.lockedShops} fake storefronts on this map`)}
          ${field("Important caveat", "This is a username, not a person's name. No individual has been identified.")}
        </dl>
        ${DRAWER_NOTE}`;

    case "registrar":
      return `
        ${drawerHead("registrar", "Registrar", DATA.registrar)}
        <dl class="kv">
          ${field("What this is", "The company the operators used to buy the fake website addresses")}
          ${field("Report status", escapeHtml(filingDetail(DATA.filings.namecheap)))}
        </dl>
        ${DRAWER_NOTE}`;

    case "shop":
      return meta.shop ? shopDrawerHtml(meta.shop) : "";

    case "payment": {
      const shops = DATA.shopToPayment.filter((s) => s.payment === meta.paymentLabel);
      return `
        ${drawerHead("payment", "Cash register", meta.label)}
        <dl class="kv">
          ${field("Domain", escapeHtml(meta.domain ?? ""), true)}
          ${field("What this is", "An outside website where the fake shops' checkout payments load. Not a shop, just the till.")}
          ${field(
            `Fake shops feeding it (${shops.length})`,
            `<ul class="plain-list">${shops.map((s) => `<li>${escapeHtml(s.shop)}</li>`).join("")}</ul>`,
          )}
        </dl>
        ${DRAWER_NOTE}`;
    }

    default: {
      const exhaustive: never = meta.kind;
      return exhaustive;
    }
  }
}

function shopDrawerHtml(shop: ShopPayment): string {
  return `
    ${drawerHead("shop", "Fake storefront", shop.shop)}
    <dl class="kv">
      ${field("Fake domain", escapeHtml(shop.domain), true)}
      ${field("Whose identity it copies", `${escapeHtml(shop.shop)}, a real local business`)}
      ${field("Where checkout money goes", `${escapeHtml(shop.payment)} <span class="mono muted">${escapeHtml(shop.paymentDomain)}</span>`)}
      ${field("WordPress username", "viethoa24. A username, not a proven name.")}
      ${field("Registrar", escapeHtml(DATA.registrar))}
    </dl>
    ${DRAWER_NOTE}`;
}

function focusShop(domain: string, from?: HTMLElement) {
  if (from) lastFocus = from;
  document.getElementById("graph")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  // Setting the hash runs handleDeepLink, which focuses the node and opens the drawer.
  if (location.hash === `#shop=${domain}`) handleDeepLink();
  else location.hash = `shop=${domain}`;
}

function handleDeepLink() {
  const match = location.hash.match(/^#shop=(.+)$/);
  if (!match) return;
  const domain = decodeURIComponent(match[1]);
  const shop = DATA.shopToPayment.find((s) => s.domain === domain);
  if (!shop) return;

  const keepFocus = lastFocus;
  setTimeout(() => {
    graphApi?.focusNode(`shop:${domain}`);
    openDrawer({ kind: "shop", label: shop.shop, domain: shop.domain, shop });
    if (keepFocus) lastFocus = keepFocus;
  }, 600);
}

/* ---------- Motion and keyboard ---------- */

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: "0px 0px -8% 0px" },
  );
  items.forEach((el) => observer.observe(el));
}

function initKeyboard() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDrawer();
      return;
    }
    const typing =
      e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "/") {
      e.preventDefault();
      const search = document.getElementById("shop-search");
      document.getElementById("shops")?.scrollIntoView({ behavior: "smooth" });
      search?.focus({ preventScroll: true });
    } else if (e.key === "g") {
      document.getElementById("graph")?.scrollIntoView({ behavior: "smooth" });
    }
  });
}

/* ---------- Helpers ---------- */

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function setText(id: string, text: string) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function setHtml(id: string, html: string) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(text: string): string {
  return escapeHtml(text).replace(/'/g, "&#39;");
}

init();
