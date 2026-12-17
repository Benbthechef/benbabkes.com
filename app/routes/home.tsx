import { useRef } from "react";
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
  return (
    <Layout>
      <section className="hero">
        <div className="hero-words">
          <h1>Architecture student and line cook.</h1>
          <p>Five years in kitchens taught me how a busy space runs. I design places to gather, and I show how they’re put together.</p>
        </div>
        <Sign />
      </section>
      <div className="pass"><ol ref={tickets} className="tickets" aria-label="Projects">{projects.map((p) => <Ticket key={p.slug} p={p} />)}</ol></div>
    </Layout>
  );
}
