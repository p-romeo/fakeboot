import "vis-network/styles/vis-network.min.css";
import "./style.css";
import {
  DATA,
  classifyFiling,
  filingsSubmittedCount,
  isActive,
  shopsByPayment,
  type DomainStatus,
  type FilingStatus,
  type Filings,
  type PaymentHost,
  type ShopPayment,
} from "./data";
import {
  caveats,
  counts,
  handoff,
  heroCopy,
  primerSteps,
  sectionCopy,
  storySteps,
} from "./content";
import { buildNetworkGraph, KIND_SHAPES, type GraphNodeMeta, type NodeKind } from "./graph";
import { icon, type IconName } from "./icons";
import { currentTheme, restoreTheme, setTheme } from "./theme";

let graphApi: ReturnType<typeof buildNetworkGraph> | null = null;
let lastFocus: HTMLElement | null = null;

const NAV: Array<{ id: keyof typeof sectionCopy; label: string }> = [
  { id: "latest", label: "Latest" },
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

const FILING_META: Record<FilingStatus, { label: string; icon: IconName; tone: string }> = {
  filed: { label: "Filed", icon: "circleCheck", tone: "ok" },
  partial: { label: "Partly filed", icon: "send", tone: "neutral" },
  blocked: { label: "Blocked", icon: "circleX", tone: "accent" },
  hold: { label: "On hold", icon: "circlePause", tone: "warn" },
};

const STATUS_META: Record<DomainStatus, { label: string; tone: string }> = {
  live: { label: "Online", tone: "accent" },
  restored: { label: "Back online", tone: "accent" },
  hold: { label: "On hold", tone: "neutral" },
  redemption: { label: "Expiring", tone: "neutral" },
  deleted: { label: "Deleted", tone: "neutral" },
};

const KIND_LABELS: Record<NodeKind, string> = {
  shop: "Fake shop",
  payment: "Cash register",
  operator: "WordPress username",
  registrar: "Registrar",
};

type ShopFilter = "all" | "online" | "offline" | "new";

function init() {
  restoreTheme();
  renderHeader();
  renderHero();
  renderFindings();
  renderPrimer();
  renderSectionHeads();
  initGraph();
  renderShopTable();
  renderMoney();
  renderMaps();
  renderFilings();
  renderStory();
  renderMethod();
  initDrawer();
  initKeyboard();
  handleDeepLink();
  window.addEventListener("hashchange", handleDeepLink);
}

/* ---------- Header and navigation ---------- */

function renderHeader() {
  const links = NAV.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${n.label}</a>`).join("");
  setHtml("nav-links", links);
  setHtml("mobile-menu", `<nav aria-label="Sections">${links}</nav>`);

  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    const setOpen = (open: boolean) => {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    };
    toggle.addEventListener("click", () => setOpen(menu.hidden));
    menu.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) setOpen(false);
    });
  }

  const themeBtn = document.getElementById("theme-toggle");
  const paintToggle = () => {
    if (!themeBtn) return;
    const next = currentTheme() === "dark" ? "light" : "dark";
    themeBtn.innerHTML = `${icon(next === "dark" ? "moon" : "sun")}<span>${next === "dark" ? "Dark" : "Light"}</span>`;
    themeBtn.setAttribute("aria-label", `Switch to ${next} theme`);
  };
  themeBtn?.addEventListener("click", () => {
    setTheme(currentTheme() === "dark" ? "light" : "dark");
    paintToggle();
    rebuildGraph();
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (!document.documentElement.dataset.theme) {
      paintToggle();
      rebuildGraph();
    }
  });
  paintToggle();

  // Mark the section currently in view.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        document.querySelectorAll<HTMLAnchorElement>("[data-nav]").forEach((a) => {
          const current = a.dataset.nav === id;
          if (current) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }
    },
    { rootMargin: "-40% 0px -55% 0px" },
  );
  NAV.forEach((n) => {
    const el = document.getElementById(n.id);
    if (el) observer.observe(el);
  });
}

/* ---------- Hero ---------- */

function renderHero() {
  const c = heroCopy(DATA);
  const n = counts(DATA);
  setHtml(
    "hero-eyebrow",
    `${escapeHtml(c.eyebrow)} · Rechecked <time datetime="${DATA.lastRecheck}">${formatDate(DATA.lastRecheck)}</time>`,
  );
  setText("hero-title", c.headline);
  setText("hero-sub", c.sub);
  setHtml("hero-cta", `${escapeHtml(c.cta)}${icon("arrowRight")}`);
  setText("hero-byline", c.byline);

  const stats: Array<[number, string]> = [
    [n.storefronts, "fake storefronts"],
    [n.registers, "cash registers"],
    [n.online, `of ${n.domains} domains still online`],
    [filingsSubmittedCount(DATA.filings), "reports on file"],
  ];
  setHtml(
    "hero-stats",
    stats
      .map(([num, label]) => `<div class="stat"><dt class="label">${escapeHtml(label)}</dt><dd>${num}</dd></div>`)
      .join(""),
  );
  setText("footer-updated", `Facts last updated ${formatDate(DATA.lastUpdated)}.`);
}

/* ---------- Latest findings ---------- */

function renderFindings() {
  setHtml(
    "findings",
    DATA.findings
      .map(
        (f) => `
    <li class="card finding">
      <div class="finding-meta">
        <time class="code muted" datetime="${f.date}">${f.date}</time>
        <span class="tag ${f.basis === "evidence" ? "tag-ink" : "tag-neutral"}">${f.basis === "evidence" ? "Evidence" : "Inference"}</span>
      </div>
      <h3 class="h2">${escapeHtml(f.title)}</h3>
      <p>${codeify(escapeHtml(f.body))}</p>
      ${
        f.domains?.length
          ? `<ul class="domain-list">${f.domains
              .map((d) => `<li><button type="button" class="link-btn code" data-domain="${escapeAttr(d)}">${escapeHtml(d)}</button></li>`)
              .join("")}</ul>`
          : ""
      }
    </li>`,
      )
      .join(""),
  );
  document.getElementById("findings")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-domain]");
    if (btn) openDomain(btn.dataset.domain ?? "", btn);
  });
}

function renderPrimer() {
  const icons: IconName[] = ["store", "mapPin", "banknote"];
  setHtml(
    "primer-steps",
    primerSteps(DATA)
      .map(
        (s, i) => `
      <li class="card primer-step">
        <div class="primer-top">
          <span class="primer-icon">${icon(icons[i] ?? "store")}</span>
          <span class="label muted">Step ${i + 1}</span>
        </div>
        <h3 class="h2">${escapeHtml(s.title)}</h3>
        <p class="muted">${escapeHtml(s.body)}</p>
      </li>`,
      )
      .join(""),
  );
}

function renderSectionHeads() {
  document.querySelectorAll<HTMLElement>("[data-section]").forEach((head) => {
    const key = head.dataset.section as keyof typeof sectionCopy;
    const copy = sectionCopy[key];
    if (!copy) return;
    head.innerHTML = `
      <p class="label muted">${escapeHtml(copy.label)}</p>
      <h2 class="h1">${escapeHtml(copy.title)}</h2>
      <p class="section-desc">${escapeHtml(copy.desc)}</p>`;
  });
}

/* ---------- Graph ---------- */

function shapeSwatch(kind: NodeKind, filled = true): string {
  const shape = KIND_SHAPES[kind];
  const fill = filled ? "currentColor" : "none";
  const common = `fill="${fill}" stroke="currentColor" stroke-width="1.5"`;
  const body =
    shape === "square"
      ? `<rect x="2.5" y="2.5" width="9" height="9" ${common}/>`
      : shape === "diamond"
        ? `<path d="M7 1.5 12.5 7 7 12.5 1.5 7Z" ${common}/>`
        : shape === "triangle"
          ? `<path d="M7 2 12.5 12H1.5Z" ${common}/>`
          : `<path d="M4 2h6l3 5-3 5H4L1 7Z" ${common}/>`;
  return `<svg class="swatch swatch-${kind}" viewBox="0 0 14 14" aria-hidden="true">${body}</svg>`;
}

function initGraph() {
  setHtml(
    "graph-legend",
    (Object.keys(KIND_LABELS) as NodeKind[])
      .map((k) => `<li>${shapeSwatch(k)}${escapeHtml(KIND_LABELS[k])}</li>`)
      .join("") +
      `<li>${shapeSwatch("shop", false)}Hollow: offline</li>` +
      `<li><span class="line-swatch"></span>Money trail</li>`,
  );
  setHtml("zoom-in", icon("plus"));
  setHtml("zoom-out", icon("minus"));
  setHtml("zoom-fit", icon("maximize"));

  rebuildGraph();

  document.getElementById("zoom-in")?.addEventListener("click", () => {
    const scale = graphApi?.network.getScale() ?? 1;
    graphApi?.network.moveTo({ scale: scale * 1.25, animation: { duration: 200, easingFunction: "easeOutQuad" } });
  });
  document.getElementById("zoom-out")?.addEventListener("click", () => {
    const scale = graphApi?.network.getScale() ?? 1;
    graphApi?.network.moveTo({ scale: scale * 0.8, animation: { duration: 200, easingFunction: "easeOutQuad" } });
  });
  document.getElementById("zoom-fit")?.addEventListener("click", () => {
    graphApi?.network.fit({ animation: { duration: 200, easingFunction: "easeOutQuad" } });
  });
}

/** Build the graph, or rebuild it with the current theme's colors. */
function rebuildGraph() {
  const container = document.getElementById("network-graph");
  if (!container) return;
  graphApi?.destroy();
  graphApi = buildNetworkGraph(container, DATA, openDrawerFromMeta);
}

/* ---------- Shop table ---------- */

function statusTag(status: DomainStatus): string {
  const m = STATUS_META[status];
  return `<span class="tag tag-${m.tone}">${m.label}</span>`;
}

function renderShopTable() {
  const table = document.getElementById("shop-table");
  const search = document.getElementById("shop-search") as HTMLInputElement | null;
  const chips = document.getElementById("filter-chips");
  const count = document.getElementById("result-count");
  if (!table || !search || !chips || !count) return;

  setHtml("search-icon", icon("search"));

  const filters: Array<[ShopFilter, string]> = [
    ["all", "All"],
    ["online", "Still online"],
    ["offline", "Offline"],
    ["new", "New in December"],
  ];
  chips.innerHTML = filters
    .map(
      ([value, label]) =>
        `<button type="button" class="chip" aria-pressed="${value === "all"}" data-filter="${value}">${label}</button>`,
    )
    .join("");

  table.innerHTML = `
    <table>
      <caption class="visually-hidden">Fake storefronts, the cash register each one uses, and each domain's status</caption>
      <thead><tr>
        <th scope="col">Shop</th>
        <th scope="col">Domain</th>
        <th scope="col">Type</th>
        <th scope="col">Checkout goes to</th>
        <th scope="col">Status</th>
      </tr></thead>
      <tbody>
        ${DATA.shopToPayment
          .map(
            (s) => `
        <tr data-domain="${escapeAttr(s.domain)}" data-status="${s.status}" data-new="${s.added === DATA.lastRecheck}"
            data-search="${escapeAttr(`${s.shop} ${s.domain} ${s.payment}`.toLowerCase())}">
          <th scope="row"><button type="button" class="link-btn" data-domain="${escapeAttr(s.domain)}">${escapeHtml(s.shop)}</button>${
            s.added === DATA.lastRecheck ? ' <span class="tag tag-neutral">New</span>' : ""
          }</th>
          <td class="code">${escapeHtml(s.domain)}</td>
          <td class="muted">${s.kind === "impersonation" ? "Copies a real shop" : "Generic front"}</td>
          <td>${escapeHtml(s.payment)}</td>
          <td>${statusTag(s.status)}</td>
        </tr>`,
          )
          .join("")}
        <tr class="empty-row" hidden><td colspan="5">
          <p>No shop matches. Try part of a shop name or domain.</p>
          <button type="button" class="btn btn-secondary" data-clear>Clear filters</button>
        </td></tr>
      </tbody>
    </table>`;

  let active: ShopFilter = "all";
  const total = DATA.shopToPayment.length;
  const empty = table.querySelector<HTMLElement>(".empty-row");

  const apply = () => {
    const q = search.value.trim().toLowerCase();
    let visible = 0;
    table.querySelectorAll<HTMLElement>("tbody tr[data-domain]").forEach((row) => {
      const status = row.dataset.status as DomainStatus;
      const matchFilter =
        active === "all" ||
        (active === "online" && isActive(status)) ||
        (active === "offline" && !isActive(status)) ||
        (active === "new" && row.dataset.new === "true");
      const show = matchFilter && (!q || (row.dataset.search ?? "").includes(q));
      row.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
    count.textContent = visible === total ? `Showing all ${total} storefronts` : `Showing ${visible} of ${total} storefronts`;
  };

  const setFilter = (value: ShopFilter) => {
    active = value;
    chips.querySelectorAll<HTMLButtonElement>(".chip").forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.filter === value)),
    );
    apply();
  };

  search.addEventListener("input", apply);
  chips.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".chip");
    if (btn) setFilter((btn.dataset.filter ?? "all") as ShopFilter);
  });
  table.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-clear]")) {
      search.value = "";
      setFilter("all");
      search.focus();
      return;
    }
    const btn = target.closest<HTMLElement>("button[data-domain]");
    if (btn) openDomain(btn.dataset.domain ?? "", btn);
  });
  apply();
}

/* ---------- Money ---------- */

function renderMoney() {
  setHtml(
    "handoff",
    `<h3 class="h2">${escapeHtml(handoff.title)}</h3>
     <ol class="handoff-steps">
       ${handoff.steps
         .map(
           (s, i) => `<li><span class="label muted">${i + 1}. ${escapeHtml(s.label)}</span><p>${codeify(escapeHtml(s.body))}</p></li>`,
         )
         .join("")}
     </ol>
     <p class="small muted">${codeify(escapeHtml(handoff.note))} <span class="tag tag-neutral">Inference</span></p>`,
  );

  const grouped = shopsByPayment(DATA.shopToPayment);
  const rows = [...DATA.payments].sort(
    (a, b) =>
      Number(isActive(b.status)) - Number(isActive(a.status)) ||
      (grouped.get(b.label)?.length ?? 0) - (grouped.get(a.label)?.length ?? 0) ||
      a.label.localeCompare(b.label),
  );

  setHtml(
    "money-table",
    `<table>
      <caption class="visually-hidden">Cash registers, the fake shops that send checkout to each one, and each domain's status</caption>
      <thead><tr>
        <th scope="col">Cash register</th>
        <th scope="col">Domain</th>
        <th scope="col" class="num">Fake shops</th>
        <th scope="col">Proxy plugin</th>
        <th scope="col">Status</th>
      </tr></thead>
      <tbody>
        ${rows
          .map((p) => {
            const shops = grouped.get(p.label) ?? [];
            return `
        <tr>
          <th scope="row"><button type="button" class="link-btn" data-domain="${escapeAttr(p.domain)}">${escapeHtml(p.label)}</button>${
            p.added === DATA.lastRecheck ? ' <span class="tag tag-neutral">New</span>' : ""
          }</th>
          <td class="code">${escapeHtml(p.domain)}</td>
          <td class="num code">${shops.length}</td>
          <td class="muted">${p.proxyPlugin ? "Seen" : "Not checked"}</td>
          <td>${statusTag(p.status)}</td>
        </tr>`;
          })
          .join("")}
      </tbody>
    </table>`,
  );
  document.getElementById("money-table")?.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>("button[data-domain]");
    if (btn) openDomain(btn.dataset.domain ?? "", btn);
  });
}

/** Set URL fragments and plugin names in mono, per the design system. */
function codeify(html: string): string {
  return html
    .replace(/\?paypal_checkout=1/g, '<code>?paypal_checkout=1</code>')
    .replace(/mecom-paypal-payment-proxy/g, "<code>mecom-paypal-payment-proxy</code>");
}

/* ---------- Maps ---------- */

function renderMaps() {
  setHtml(
    "maps-table",
    `<table>
      <caption class="visually-hidden">Real Google Maps listings edited to point at a fake site</caption>
      <thead><tr>
        <th scope="col">Case</th>
        <th scope="col">Real listing on Google Maps</th>
        <th scope="col">Fake site planted on it</th>
        <th scope="col">Correction</th>
      </tr></thead>
      <tbody>
        ${DATA.mapsContamination
          .map(
            (hit) => `
        <tr>
          <td class="code">${escapeHtml(hit.id)}</td>
          <th scope="row">${escapeHtml(hit.listing)}</th>
          <td class="code">${escapeHtml(hit.fake)}</td>
          <td>${
            hit.mapsEdit === "submitted"
              ? `<span class="tag tag-ok">${icon("circleCheck")}Submitted</span>`
              : `<span class="tag tag-warn">${icon("circlePause")}${escapeHtml(capitalize(hit.mapsEdit))}</span>`
          }</td>
        </tr>`,
          )
          .join("")}
      </tbody>
    </table>`,
  );
  setText("maps-note", sectionCopy.maps.note);
}

/* ---------- Filings ---------- */

function renderFilings() {
  const rows = FILING_ROWS.map((r) => {
    const raw = DATA.filings[r.key];
    return { ...r, status: classifyFiling(raw), detail: filingDetail(raw) };
  });

  const tally = new Map<FilingStatus, number>();
  rows.forEach((r) => tally.set(r.status, (tally.get(r.status) ?? 0) + 1));
  setHtml(
    "filings-summary",
    (Object.keys(FILING_META) as FilingStatus[])
      .filter((s) => tally.get(s))
      .map((s) => {
        const m = FILING_META[s];
        return `<span class="tag tag-${m.tone}">${icon(m.icon)}${tally.get(s)} ${m.label.toLowerCase()}</span>`;
      })
      .join(""),
  );

  setHtml(
    "filings-board",
    `<table>
      <caption class="visually-hidden">Where this operation has been reported, and the status of each report</caption>
      <thead><tr><th scope="col">Reported to</th><th scope="col">Status</th><th scope="col">Detail</th></tr></thead>
      <tbody>
      ${rows
        .map((r) => {
          const m = FILING_META[r.status];
          return `
        <tr>
          <th scope="row">${escapeHtml(r.name)}<span class="cell-sub">${escapeHtml(r.what)}</span></th>
          <td><span class="tag tag-${m.tone}">${icon(m.icon)}${m.label}</span></td>
          <td class="muted">${escapeHtml(r.detail)}</td>
        </tr>`;
        })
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
    <li class="step">
      <span class="step-num code" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
      <div>
        <h3 class="h2">${escapeHtml(s.title)}</h3>
        <p class="muted">${escapeHtml(s.body)}</p>
      </div>
    </li>`,
      )
      .join(""),
  );
}

function renderMethod() {
  setHtml(
    "method-notes",
    DATA.notes.map((n) => `<li>${icon("badgeCheck")}<span>${escapeHtml(n)}.</span></li>`).join(""),
  );
  setHtml(
    "method-caveats",
    caveats.map((n) => `<li>${icon("alert")}<span>${escapeHtml(n)}</span></li>`).join(""),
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

/** Open the details for any shop or cash register by its domain. */
function openDomain(domain: string, from?: HTMLElement) {
  const shop = DATA.shopToPayment.find((s) => s.domain === domain);
  if (shop) {
    focusShop(domain, from);
    return;
  }
  const payment = DATA.payments.find((p) => p.domain === domain);
  if (!payment) return;
  if (from) lastFocus = from;
  graphApi?.network.selectNodes([`payment:${payment.label}`]);
  openDrawer({ kind: "payment", label: payment.label, domain: payment.domain, payment });
}

function openDrawer(meta: GraphNodeMeta) {
  const overlay = document.getElementById("drawer-overlay");
  const drawer = document.getElementById("detail-drawer");
  const body = document.getElementById("drawer-content");
  if (!overlay || !drawer || !body) return;

  if (!drawer.classList.contains("open") && !lastFocus) {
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
  return `<div><dt class="label muted">${escapeHtml(label)}</dt><dd${mono ? ' class="code"' : ""}>${value}</dd></div>`;
}

function drawerHead(kind: NodeKind, title: string): string {
  return `
    <span class="kind">${shapeSwatch(kind)}${escapeHtml(KIND_LABELS[kind])}</span>
    <h2 class="h1 drawer-title">${escapeHtml(title)}</h2>`;
}

function statusField(s: { status: DomainStatus; lastChange?: string; registered?: string }): string {
  const when = s.lastChange
    ? ` <span class="code muted">last change ${s.lastChange}</span>`
    : s.registered
      ? ` <span class="code muted">registered ${s.registered}</span>`
      : "";
  return field(`Status on ${DATA.lastRecheck}`, `${statusTag(s.status)}${when}`);
}

const DRAWER_NOTE =
  '<p class="small muted drawer-note">Independently investigated by Paul Romeo. The real shops are victims of this scheme, not part of it.</p>';

function drawerHtml(meta: GraphNodeMeta): string {
  const handle = DATA.operatorHandle.split(" ")[0];
  switch (meta.kind) {
    case "operator":
      return `
        ${drawerHead("operator", meta.label)}
        <dl class="fields">
          ${field("What this is", "A username found in the WordPress data of the network's sites")}
          ${field(
            "Seen directly on",
            `<ul class="plain-list code">${DATA.operatorSeenOn.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>`,
          )}
          ${field("Also recorded on", "The original fourteen shoe repair sites, before they went offline")}
          ${field("Important caveat", "This is a username, not a person's name. No individual has been identified.")}
        </dl>
        ${DRAWER_NOTE}`;

    case "registrar":
      return `
        ${drawerHead("registrar", DATA.registrar)}
        <dl class="fields">
          ${field("What this is", "The company where every domain in the network was bought")}
          ${field("Report status", escapeHtml(filingDetail(DATA.filings.namecheap)))}
        </dl>
        ${DRAWER_NOTE}`;

    case "shop":
      return meta.shop ? shopDrawerHtml(meta.shop, handle) : "";

    case "payment": {
      const p = meta.payment;
      if (!p) return "";
      return paymentDrawerHtml(p, handle);
    }

    default: {
      const exhaustive: never = meta.kind;
      return exhaustive;
    }
  }
}

function shopDrawerHtml(shop: ShopPayment, handle: string): string {
  const seen = DATA.operatorSeenOn.includes(shop.domain);
  return `
    ${drawerHead("shop", shop.shop)}
    <dl class="fields">
      ${field("Fake domain", escapeHtml(shop.domain), true)}
      ${field("Type", shop.kind === "impersonation" ? "Copies a real business. The real business is a victim." : "A generic shop that copies nobody. It exists to pass checkout to a cash register.")}
      ${statusField(shop)}
      ${field("Where checkout money goes", `${escapeHtml(shop.payment)} <span class="code muted">${escapeHtml(shop.paymentDomain)}</span>`)}
      ${field("WordPress username", seen ? `${handle}, seen directly. A username, not a proven name.` : `${handle}, recorded at launch. A username, not a proven name.`)}
      ${field("Nameservers", escapeHtml(shop.nameservers), true)}
      ${shop.note ? field("Notes", escapeHtml(shop.note)) : ""}
    </dl>
    ${DRAWER_NOTE}`;
}

function paymentDrawerHtml(p: PaymentHost, handle: string): string {
  const shops = DATA.shopToPayment.filter((s) => s.payment === p.label);
  return `
    ${drawerHead("payment", p.label)}
    <dl class="fields">
      ${field("Domain", escapeHtml(p.domain), true)}
      ${field("What this is", "An outside website where the fake shops' checkout payments run. Not a shop, just the till.")}
      ${statusField(p)}
      ${field("PayPal proxy plugin", p.proxyPlugin ? "Seen on the live site" : "Not checked: the site was offline")}
      ${DATA.operatorSeenOn.includes(p.domain) ? field("WordPress username", `${handle}, seen directly`) : ""}
      ${field(
        `Fake shops feeding it (${shops.length})`,
        shops.length
          ? `<ul class="plain-list">${shops.map((s) => `<li>${escapeHtml(s.shop)}</li>`).join("")}</ul>`
          : "None found yet",
      )}
      ${field("Nameservers", escapeHtml(p.nameservers), true)}
      ${p.note ? field("Notes", escapeHtml(p.note)) : ""}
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
  setTimeout(() => {
    graphApi?.focusNode(`shop:${domain}`);
    openDrawer({ kind: "shop", label: shop.shop, domain: shop.domain, shop });
  }, 400);
}

/* ---------- Keyboard ---------- */

function initKeyboard() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDrawer();
      return;
    }
    const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "/") {
      e.preventDefault();
      document.getElementById("shops")?.scrollIntoView();
      document.getElementById("shop-search")?.focus({ preventScroll: true });
    } else if (e.key === "g") {
      document.getElementById("graph")?.scrollIntoView();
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
