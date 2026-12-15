// Lucide icons (ISC), inlined at build time. The design system calls for one
// outline set at a 1.5px stroke, colored with currentColor.
import arrowRight from "lucide-static/icons/arrow-right.svg?raw";
import circleCheck from "lucide-static/icons/circle-check.svg?raw";
import circleX from "lucide-static/icons/circle-x.svg?raw";
import circlePause from "lucide-static/icons/circle-pause.svg?raw";
import send from "lucide-static/icons/send.svg?raw";
import search from "lucide-static/icons/search.svg?raw";
import plus from "lucide-static/icons/plus.svg?raw";
import minus from "lucide-static/icons/minus.svg?raw";
import maximize from "lucide-static/icons/maximize.svg?raw";
import close from "lucide-static/icons/x.svg?raw";
import store from "lucide-static/icons/store.svg?raw";
import banknote from "lucide-static/icons/banknote.svg?raw";
import mapPin from "lucide-static/icons/map-pin.svg?raw";
import alert from "lucide-static/icons/triangle-alert.svg?raw";
import badgeCheck from "lucide-static/icons/badge-check.svg?raw";
import sun from "lucide-static/icons/sun.svg?raw";
import moon from "lucide-static/icons/moon.svg?raw";

export const ICONS = {
  arrowRight,
  circleCheck,
  circleX,
  circlePause,
  send,
  search,
  plus,
  minus,
  maximize,
  close,
  store,
  banknote,
  mapPin,
  alert,
  badgeCheck,
  sun,
  moon,
} as const;

export type IconName = keyof typeof ICONS;

export function icon(name: IconName, className = "icon"): string {
  return ICONS[name]
    .replace(/<!--[\s\S]*?-->\s*/, "")
    .replace(/class="[^"]*"/, `class="${className}" aria-hidden="true" focusable="false"`)
    .replace(/stroke-width="2"/, 'stroke-width="1.5"')
    .replace(/\s*width="24"\s*height="24"/, "");
}
