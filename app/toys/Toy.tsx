import olive from "./data/olive-st.json";
import { useEffect, useRef, useState, type ComponentType } from "react";

// The drawing you can use at the bottom of each project page. Each one is fetched only when someone scrolls near it.
// Until then, and with no scripts at all, the plain drawing is there. Pictures and numbers come from scripts/toys.py.
type Info = { title: string; still: string; w: number; h: number; alt: string; caption: string; load: () => Promise<{ default: ComponentType }> };
const toys: Record<string, Info> = {
  "eugene-market-hall": { title: "Street to river", still: "/toys/market-hall/all.webp", w: 1400, h: 194, alt: "Very wide section showing the ground falling from the street to the river", caption: "Site section, street at left, river at right", load: () => import("./Walk") },
  "the-table": { title: "Build a home", still: "/toys/the-table/3.webp", w: 1480, h: 1572, alt: "Axonometric of one home on its steel frame", caption: "One home on the 10 ft frame: a three-bedroom townhouse", load: () => import("./Kit") },
  "portland-resonance": { title: "Play the facade", still: "/toys/resonance/wall.webp", w: 2110, h: 956, alt: "South elevation: waves of vertical wood slats run across three floors", caption: "South elevation. Each slat’s length, taken from the model, sets its note: the longer, the lower.", load: () => import("./Slats") },
  ...(olive.frames.length && { "olive-st-commons": { title: "Move the cut", still: `/toys/olive-st/${olive.frames.length >> 1}.webp`, w: olive.w, h: olive.h, alt: "Section through the bathhouse, cut in solid black", caption: "Sections through the bathhouse. The green line on the plan shows where each one is cut.", load: () => import("./Cut") } }),
};

export function Toy({ slug }: { slug: string }) {
  const t = toys[slug], box = useRef<HTMLDivElement>(null);
  const [Live, setLive] = useState<ComponentType | null>(null);
  useEffect(() => {
    if (!t) return;
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      eye.disconnect();
      t.load().then((m) => setLive(() => m.default)).catch(() => { /* the plain drawing stays */ });
    }, { rootMargin: "500px" });
    eye.observe(box.current!);
    return () => eye.disconnect();
  }, [t]);
  if (!t) return null;
  return (
    <section className="part toy">
      <h2>{t.title}</h2>
      <figure>
        <div ref={box} className={`toy-${slug}`}>{Live ? <Live /> : <img className="toy-still" src={t.still} alt={t.alt} width={t.w} height={t.h} loading="lazy" />}</div>
        <figcaption>{t.caption}</figcaption>
      </figure>
    </section>
  );
}
