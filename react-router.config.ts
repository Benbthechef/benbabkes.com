import type { Config } from "@react-router/dev/config";
// Every page becomes a real HTML file, so any link opens directly on GitHub Pages.
export default {
  ssr: false,
  routeDiscovery: { mode: "initial" },
  prerender: ["/", "/about", "/resume", "/404", "/work/the-table", "/work/portland-resonance", "/work/eugene-market-hall", "/work/olive-st-commons"],
} satisfies Config;
