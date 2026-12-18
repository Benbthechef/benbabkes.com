import { useLayoutEffect, useRef } from "react";
import { Layout } from "../components/Layout";
import { usePaper } from "../components/paper";
import { Sign } from "../components/Sign";
import { Ticket } from "../components/Ticket";
import { projects } from "../content/projects";
import { pageMeta } from "../content/site";

export const meta = () => pageMeta("Ben Babkes, architecture portfolio", "Architecture student at the University of Oregon and line cook. Housing, a performing arts center, a market hall and a bathhouse.", "/");

export default function Home() {
  const tickets = useRef<HTMLOListElement>(null);
  usePaper(tickets);
  // On a narrow screen the row scrolls sideways. Coming back from a project, it is where it was,
  // so the closing ticket lands on its own spot on the rail (set before the page is pictured for the move).
  useLayoutEffect(() => {
    const row = tickets.current!, keep = () => sessionStorage.setItem("rail", String(row.scrollLeft));
    try { row.scrollLeft = Number(sessionStorage.getItem("rail")) || 0; } catch { /* storage off: starts at the first ticket */ }
    row.addEventListener("scroll", keep, { passive: true });
    return () => row.removeEventListener("scroll", keep);
  }, []);
  return (
    <Layout>
      <section className="hero">
        <div className="hero-words">
          <h1>Architecture student and line cook.</h1>
          <p>Five years in kitchens taught me how a busy space runs. I design places to gather, and I show how they’re put together.</p>
        </div>
        <Sign />
      </section>
      <div className="pass"><div className="rail" /><div className="marbles" /><ol ref={tickets} className="tickets" aria-label="Projects">{projects.map((p) => <Ticket key={p.slug} p={p} />)}</ol></div>
    </Layout>
  );
}
