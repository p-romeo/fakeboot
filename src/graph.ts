import { DataSet, Network } from "vis-network/standalone";
import { isActive, type InvestigationData, type PaymentHost, type ShopPayment } from "./data";
import { graphColors, type GraphColors } from "./theme";

export type NodeKind = "operator" | "registrar" | "shop" | "payment";

export interface GraphNodeMeta {
  kind: NodeKind;
  label: string;
  domain?: string;
  shop?: ShopPayment;
  payment?: PaymentHost;
}

/**
 * Each kind gets its own shape, so the graph never relies on color alone.
 * Color follows the design system: cash registers carry the one accent,
 * everything else is neutral.
 */
export const KIND_SHAPES: Record<NodeKind, string> = {
  shop: "square",
  payment: "diamond",
  operator: "triangle",
  registrar: "hexagon",
};

function kindColor(kind: NodeKind, c: GraphColors): string {
  switch (kind) {
    case "payment":
      return c.accent;
    case "operator":
      return c.ink;
    case "registrar":
      return c.borderStrong;
    case "shop":
      return c.inkMuted;
  }
}

/** Active domains are filled; offline ones are drawn hollow. */
function nodeStyle(kind: NodeKind, active: boolean, c: GraphColors) {
  const color = kindColor(kind, c);
  const fill = active ? color : c.bg;
  return {
    shape: KIND_SHAPES[kind],
    color: {
      background: fill,
      border: color,
      highlight: { background: fill, border: c.ink },
      hover: { background: fill, border: c.ink },
    },
    font: {
      color: active ? c.ink : c.inkMuted,
      face: '"IBM Plex Sans", system-ui, sans-serif',
      size: 13,
      strokeWidth: 4,
      strokeColor: c.bg,
    },
    borderWidth: 2,
    borderWidthSelected: 3,
  };
}

export interface NetworkGraph {
  network: Network;
  nodeMeta: Map<string, GraphNodeMeta>;
  focusNode: (id: string) => void;
  destroy: () => void;
}

export function buildNetworkGraph(
  container: HTMLElement,
  data: InvestigationData,
  onSelect: (meta: GraphNodeMeta | null) => void,
): NetworkGraph {
  const c = graphColors();
  const nodeMeta = new Map<string, GraphNodeMeta>();
  const nodes: Array<Record<string, unknown>> = [];
  const edges: Array<Record<string, unknown>> = [];
  const handle = data.operatorHandle.split(" ")[0];
  const seen = new Set(data.operatorSeenOn);

  const operatorId = "operator";
  nodeMeta.set(operatorId, { kind: "operator", label: handle });
  nodes.push({
    id: operatorId,
    label: handle,
    title: "A WordPress username found on the network's sites. A username, not a person's name.",
    size: 22,
    ...nodeStyle("operator", true, c),
  });

  const registrarId = "registrar";
  nodeMeta.set(registrarId, { kind: "registrar", label: data.registrar });
  nodes.push({
    id: registrarId,
    label: data.registrar,
    title: "The company where every domain in the network was bought",
    size: 18,
    ...nodeStyle("registrar", true, c),
  });

  const operatorEdge = (to: string) => ({
    from: operatorId,
    to,
    dashes: [6, 6],
    color: { color: c.inkMuted, opacity: 0.45, highlight: c.ink, hover: c.ink },
    width: 1,
    arrows: { to: { enabled: true, scaleFactor: 0.4 } },
    title: "username seen here",
  });

  for (const shop of data.shopToPayment) {
    const id = `shop:${shop.domain}`;
    const active = isActive(shop.status);
    nodeMeta.set(id, { kind: "shop", label: shop.shop, domain: shop.domain, shop });
    nodes.push({
      id,
      label: truncate(shop.shop, 22),
      title: `${shop.shop}\n${shop.domain}\n${active ? "Online" : "Offline"}`,
      size: 12,
      ...nodeStyle("shop", active, c),
    });
    edges.push({
      from: registrarId,
      to: id,
      dashes: [2, 6],
      color: { color: c.borderStrong, opacity: 0.4, highlight: c.ink, hover: c.ink },
      width: 1,
      title: "registered at",
    });
    // The original 14 shoe repair shops were recorded with the username at
    // launch; newer domains only where it was seen directly.
    if (!shop.added || seen.has(shop.domain)) edges.push(operatorEdge(id));
  }

  for (const payment of data.payments) {
    const id = `payment:${payment.label}`;
    const active = isActive(payment.status);
    nodeMeta.set(id, { kind: "payment", label: payment.label, domain: payment.domain, payment });
    nodes.push({
      id,
      label: truncate(payment.label, 18),
      title: `${payment.label}\n${payment.domain}\n${active ? "Online" : "Offline"}`,
      size: 16,
      ...nodeStyle("payment", active, c),
    });
    if (seen.has(payment.domain)) edges.push(operatorEdge(id));
  }

  for (const shop of data.shopToPayment) {
    edges.push({
      from: `shop:${shop.domain}`,
      to: `payment:${shop.payment}`,
      color: { color: c.accent, opacity: 0.85, highlight: c.accent, hover: c.accent },
      width: 2,
      arrows: { to: { enabled: true, scaleFactor: 0.6 } },
      title: "checkout money goes here",
      smooth: { enabled: true, type: "curvedCW", roundness: 0.15 },
    });
  }

  const network = new Network(
    container,
    { nodes: new DataSet(nodes), edges: new DataSet(edges) },
    {
      autoResize: true,
      physics: {
        enabled: true,
        stabilization: { iterations: 200, fit: true },
        barnesHut: {
          gravitationalConstant: -5200,
          centralGravity: 0.25,
          springLength: 140,
          springConstant: 0.04,
          damping: 0.12,
        },
      },
      interaction: {
        hover: true,
        tooltipDelay: 120,
        navigationButtons: false,
        keyboard: { enabled: true, bindToWindow: false },
        multiselect: false,
      },
      layout: { improvedLayout: true, randomSeed: 7 },
      edges: { smooth: { enabled: true, type: "dynamic", roundness: 0.5 } },
    },
  );

  network.on("click", (params) => {
    if (params.nodes.length === 0) {
      onSelect(null);
      return;
    }
    onSelect(nodeMeta.get(String(params.nodes[0])) ?? null);
  });

  network.once("stabilizationIterationsDone", () => {
    network.setOptions({ physics: { enabled: false } });
  });

  const focusNode = (id: string) => {
    network.selectNodes([id]);
    network.focus(id, { scale: 1.15, animation: { duration: 200, easingFunction: "easeOutQuad" } });
    const meta = nodeMeta.get(id);
    if (meta) onSelect(meta);
  };

  return { network, nodeMeta, focusNode, destroy: () => network.destroy() };
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}
