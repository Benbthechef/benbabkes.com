import { Link } from "react-router";
import { Layout, Sheet } from "../components/Layout";
import { projects } from "../content/projects";
import { coursework, education, experience, skills, summary } from "../content/resume";
import { email, pageMeta } from "../content/site";

export const meta = () => pageMeta("Resume, Ben Babkes", "Resume of Ben Babkes, third-year architecture student at the University of Oregon.", "/resume/");

type Item = { what: string; detail: string; when: string };
const Block = ({ title, items }: { title: string; items: Item[] }) => (
  <section className="block">
    <h2>{title}</h2>
    <ul>{items.map((i) => <li key={i.what}><div><h3>{i.what}</h3><p>{i.detail}</p></div><span className="when">{i.when}</span></li>)}</ul>
  </section>
);

export default function Resume() {
  return (
    <Layout sheet>
      <Sheet>
        <div className="resume-head">
          <div>
            <h1>Ben Babkes</h1>
            <p><a className="link" href={`mailto:${email}`}>{email}</a>, Portland, Oregon</p>
          </div>
          <a className="button" href="/Ben-Babkes-Resume.pdf">Download PDF</a>
        </div>
        <p className="resume-summary">{summary}</p>
        <Block title="Education" items={education} />
        <section className="block">
          <h2>Studio projects</h2>
          <ul>{projects.map((p) => (
            <li key={p.slug}><div><h3><Link className="link" to={`/work/${p.slug}`} viewTransition>{p.title}</Link></h3><p>{p.kind}, {p.place}. {p.course}.</p></div><span className="when">{p.term}</span></li>
          ))}</ul>
        </section>
        <Block title="Coursework" items={coursework} />
        <Block title="Kitchens" items={experience} />
        <section className="block tools">
          <h2>Tools</h2>
          <ul>{skills.map(([k, v]) => <li key={k}><div><h3>{k}</h3><p>{v}</p></div></li>)}</ul>
        </section>
      </Sheet>
    </Layout>
  );
}
