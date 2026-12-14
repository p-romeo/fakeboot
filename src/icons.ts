// Phosphor icons (MIT), inlined at build time as SVG strings. They use
// fill="currentColor", so CSS color controls them.
import arrowRight from "@phosphor-icons/core/assets/regular/arrow-right.svg?raw";
import checkCircle from "@phosphor-icons/core/assets/regular/check-circle.svg?raw";
import xCircle from "@phosphor-icons/core/assets/regular/x-circle.svg?raw";
import pauseCircle from "@phosphor-icons/core/assets/regular/pause-circle.svg?raw";
import paperPlane from "@phosphor-icons/core/assets/regular/paper-plane-tilt.svg?raw";
import magnifier from "@phosphor-icons/core/assets/regular/magnifying-glass.svg?raw";
import plus from "@phosphor-icons/core/assets/regular/plus.svg?raw";
import minus from "@phosphor-icons/core/assets/regular/minus.svg?raw";
import cornersOut from "@phosphor-icons/core/assets/regular/corners-out.svg?raw";
import close from "@phosphor-icons/core/assets/regular/x.svg?raw";
import storefront from "@phosphor-icons/core/assets/regular/storefront.svg?raw";
import cashRegister from "@phosphor-icons/core/assets/regular/cash-register.svg?raw";
import mapPin from "@phosphor-icons/core/assets/regular/map-pin.svg?raw";
import fingerprint from "@phosphor-icons/core/assets/regular/fingerprint.svg?raw";
import globe from "@phosphor-icons/core/assets/regular/globe.svg?raw";
import sealCheck from "@phosphor-icons/core/assets/regular/seal-check.svg?raw";
import warning from "@phosphor-icons/core/assets/regular/warning.svg?raw";

export const ICONS = {
  arrowRight,
  checkCircle,
  xCircle,
  pauseCircle,
  paperPlane,
  magnifier,
  plus,
  minus,
  cornersOut,
  close,
  storefront,
  cashRegister,
  mapPin,
  fingerprint,
  globe,
  sealCheck,
  warning,
} as const;

export type IconName = keyof typeof ICONS;

export function icon(name: IconName, className = "icon"): string {
  return ICONS[name].replace("<svg ", `<svg class="${className}" aria-hidden="true" focusable="false" `);
}
