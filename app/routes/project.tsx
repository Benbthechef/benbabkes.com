import { useState } from "react";
import { useParams } from "react-router";
import { Layout, Sheet } from "../components/Layout";
import { imageInfo, largest, Picture } from "../components/Picture";
import { pull } from "../components/pull";
import { NextTicket } from "../components/Ticket";
import { Viewer } from "../components/Viewer";
import { Toy } from "../toys/Toy";
import { bySlug, projects, type Project, type Shot } from "../content/projects";
import { pageMeta } from "../content/site";
import NotFound from "./not-found";

export const meta = ({ params }: { params: { slug?: string } }) => {
  const p = bySlug(params.slug);
  return p ? pageMeta(`${p.title}, Ben Babkes`, `${p.kind} in ${p.place}. ${p.idea}`, `/work/${p.slug}/`, p.slug) : [{ title: "86’d, Ben Babkes" }];
};

export default function ProjectPage() {
  const p = bySlug(useParams().slug);
  return p ? <ProjectSheet key={p.slug} p={p} /> : <NotFound />;
}

const PAGE = 1312; // widest a row of images gets, in px
const ratio = (s: Shot) => imageInfo(s.img).w / imageInfo(s.img).h;

// On a phone the long section opens on the building, not on the solid ground at its left edge.
const startOnBuilding = (el: HTMLDivElement | null) => { if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.3; };

function ProjectSheet({ p }: { p: Project }) {
  const [at, setAt] = useState<number | null>(null);
  const shots = [p.hero, ...p.sections.flatMap((s) => s.rows.flat())];
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  // A plain link to the big file, so it still works without scripts or in a new tab.
  const opens = (s: Shot) => ({
    className: `shot ${imageInfo(s.img).kind}`,
    href: largest(s.img),
    "aria-label": `Open full screen: ${s.caption}`,
    onClick: (e: React.MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      setAt(shots.indexOf(s));
    },
  });
  const facts = [["Project", p.kind], ["Place", p.place], ["Studio", `${p.course}, ${p.term}`], ...(p.instructor ? [["Instructor", p.instructor]] : []), ...(p.materials ? [["Materials", p.materials]] : [])];

  const row = (shots: Shot[]) => {
    const total = shots.reduce((sum, s) => sum + ratio(s), 0);
    return (
      <div className={total < 1.75 ? "row tall" : "row"} key={shots[0].img}>
        {shots.map((s) => {
          const long = ratio(s) > 5; // the site section: scrolls sideways on a phone instead of shrinking to a hairline
          const sizes = long ? "(max-width: 1200px) 1100px, 1312px" : `(max-width: 799px) 92vw, ${Math.round((PAGE * ratio(s)) / Math.max(total, 1.75))}px`;
          return (
            <figure key={s.img} style={{ "--ratio": ratio(s) } as React.CSSProperties}>
              <div className={long ? "scroll" : undefined} ref={long ? startOnBuilding : undefined}><a {...opens(s)}><Picture id={s.img} alt={s.alt} sizes={sizes} /></a></div>
              <figcaption>{s.caption}</figcaption>
            </figure>
          );
        })}
      </div>
    );
  };

  return (
    <Layout sheet on="work">
      <Sheet slug={p.slug}>
        <div className="head">
          <h1>{p.title}</h1>
          <p className="idea">{p.idea}</p>
        </div>
        <figure>
          <a {...opens(p.hero)}><div className="hero-shot" style={pull(true, "photo", p.slug)}><Picture id={p.hero.img} alt={p.hero.alt} sizes="(max-width: 1456px) 94vw, 1312px" first /></div></a>
          <figcaption>{p.hero.caption}</figcaption>
        </figure>
        <div className="sheet-body">
          <div className="about-project">
            <div className="story">{p.text.map((t) => <p key={t}>{t}</p>)}</div>
            <dl className="facts mono">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          {p.sections.map((s) => <section className="part" key={s.title}><h2>{s.title}</h2>{s.rows.map(row)}</section>)}
          <Toy slug={p.slug} />
          <NextTicket p={next} />
        </div>
      </Sheet>
      <Viewer shots={shots} at={at} setAt={setAt} />
    </Layout>
  );
}
