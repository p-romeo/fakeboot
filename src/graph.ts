import { DataSet, Network } from "vis-network/standalone";
import type { InvestigationData, ShopPayment } from "./data";
import { KIND_COLORS, SURFACE, TEXT } from "./theme";

export type NodeKind = "operator" | "registrar" | "shop" | "payment";

export interface GraphNodeMeta {
  kind: NodeKind;
  label: string;
  domain?: string;
  shop?: ShopPayment;
  paymentLabel?: string;
}

function nodeStyle(kind: NodeKind) {
  const c = KIND_COLORS[kind];
  return {
    color: {
      background: c,
      border: SURFACE,
      highlight: { background: c, border: TEXT },
      hover: { background: c, border: TEXT },
    },
    font: { color: TEXT, face: "Geist, system-ui, sans-serif", size: 13, strokeWidth: 4, strokeColor: "#131209" },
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
  const nodeMeta = new Map<string, GraphNodeMeta>();
  const nodes: Array<Record<string, unknown>> = [];
  const edges: Array<Record<string, unknown>> = [];

  const operatorId = "operator";
  nodeMeta.set(operatorId, {
    kind: "operator",
    label: "viethoa24",
  });
  nodes.push({
    id: operatorId,
    label: "viethoa24",
    title: "A WordPress username found on the fake sites. A username, not a person's name.",
    size: 28,
    ...nodeStyle("operator"),
  });

  const registrarId = "registrar";
  nodeMeta.set(registrarId, {
    kind: "registrar",
    label: data.registrar,
  });
  nodes.push({
    id: registrarId,
    label: data.registrar,
    title: "The company where the fake domains were bought",
    size: 22,
    ...nodeStyle("registrar"),
  });

  for (const shop of data.shopToPayment) {
    const shopId = `shop:${shop.domain}`;
    nodeMeta.set(shopId, {
      kind: "shop",
      label: shop.shop,
      domain: shop.domain,
      shop,
    });
    nodes.push({
      id: shopId,
      label: truncate(shop.shop, 22),
      title: `${shop.shop}\n${shop.domain}`,
      size: 18,
      ...nodeStyle("shop"),
    });

    edges.push(
      {
        from: operatorId,
        to: shopId,
        dashes: [8, 6],
        color: { color: `${KIND_COLORS.operator}55`, highlight: KIND_COLORS.operator, hover: KIND_COLORS.operator },
        width: 1,
        arrows: { to: { enabled: true, scaleFactor: 0.5 } },
        title: "runs",
      },
      {
        from: registrarId,
        to: shopId,
        dashes: [4, 8],
        color: { color: `${KIND_COLORS.registrar}44`, highlight: KIND_COLORS.registrar, hover: KIND_COLORS.registrar },
        width: 1,
        arrows: { to: { enabled: true, scaleFactor: 0.5 } },
        title: "registered via",
      },
    );
  }

  for (const payment of data.payments) {
    const payId = `payment:${payment.label}`;
    nodeMeta.set(payId, {
      kind: "payment",
      label: payment.label,
      domain: payment.domain,
      paymentLabel: payment.label,
    });
    nodes.push({
      id: payId,
      label: truncate(payment.label, 18),
      title: `${payment.label}\n${payment.domain}\nA cash register: where the fake shops' checkout money lands`,
      size: 24,
      ...nodeStyle("payment"),
    });
  }

  for (const shop of data.shopToPayment) {
    const shopId = `shop:${shop.domain}`;
    const payId = `payment:${shop.payment}`;
    edges.push({
      from: shopId,
      to: payId,
      color: { color: `${KIND_COLORS.payment}bb`, highlight: KIND_COLORS.payment, hover: KIND_COLORS.payment },
      width: 2,
      arrows: { to: { enabled: true, scaleFactor: 0.7 } },
      title: "your money goes here at checkout",
      smooth: { type: "curvedCW", roundness: 0.15 },
    });
  }

  const network = new Network(
    container,
    {
      nodes: new DataSet(nodes),
      edges: new DataSet(edges),
    },
    {
      autoResize: true,
      physics: {
        enabled: true,
        stabilization: { iterations: 180, fit: true },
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
      layout: {
        improvedLayout: true,
      },
      nodes: {
        shape: "dot",
        scaling: { min: 12, max: 32 },
      },
      edges: {
        smooth: { enabled: true, type: "dynamic", roundness: 0.5 },
      },
    },
  );

  network.on("click", (params) => {
    if (params.nodes.length === 0) {
      onSelect(null);
      return;
    }
    const meta = nodeMeta.get(String(params.nodes[0]));
    onSelect(meta ?? null);
  });

  network.once("stabilizationIterationsDone", () => {
    network.setOptions({ physics: { enabled: false } });
  });

  const focusNode = (id: string) => {
    network.selectNodes([id]);
    network.focus(id, {
      scale: 1.15,
      animation: { duration: 600, easingFunction: "easeInOutQuad" },
    });
    const meta = nodeMeta.get(id);
    if (meta) onSelect(meta);
  };

  return {
    network,
    nodeMeta,
    focusNode,
    destroy: () => network.destroy(),
  };
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}
