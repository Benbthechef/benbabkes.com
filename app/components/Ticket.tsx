import { Link, useViewTransitionState } from "react-router";
import type { Project } from "../content/projects";
import { Picture } from "./Picture";
import { pull } from "./pull";

function TitleLink({ p }: { p: Project }) {
  return <h2><Link to={`/work/${p.slug}`} viewTransition>{p.title}</Link></h2>;
}

export function Ticket({ p }: { p: Project }) {
  const on = useViewTransitionState(`/work/${p.slug}`);
  return (
    <li className="slot">
      <div className="rail slot-rail" />
      <div className="marbles" />
      <div className="ticket-shadow" style={on ? { opacity: 0 } : undefined} />
      <article className="ticket" style={pull(on, "paper", p.slug)}>
        <div className="ticket-paper" />
        <div className="ticket-in">
          <p className="ticket-meta mono"><span>{p.course}</span><span>{p.term}</span></p>
          <div className="ticket-photo" style={pull(on, "photo", p.slug)}>
            <Picture id={p.hero.img} alt="" sizes="(max-width: 899px) 46vw, 320px" first />
          </div>
          <TitleLink p={p} />
          <p className="ticket-kind">{p.kind}</p>
          <ul className="ticket-order mono">{p.order.map(([n, what]) => <li key={what}><span>{n}</span> <span>{what}</span></li>)}</ul>
        </div>
      </article>
    </li>
  );
}

export function NextTicket({ p }: { p: Project }) {
  const on = useViewTransitionState(`/work/${p.slug}`);
  return (
    <aside className="next" aria-label="Next project" style={pull(on, "paper", p.slug)}>
      <div className="ticket-photo" style={pull(on, "photo", p.slug)}><Picture id={p.hero.img} alt="" sizes="260px" /></div>
      <div>
        <p>Next project</p>
        <TitleLink p={p} />
        <p>{p.kind}</p>
      </div>
    </aside>
  );
}
