import { Layout, Sheet } from "../components/Layout";
import { Picture } from "../components/Picture";
import { contact, headline, paragraphs, photo } from "../content/about";
import { email, pageMeta } from "../content/site";

export const meta = () => pageMeta("About, Ben Babkes", "About Ben Babkes, architecture student at the University of Oregon.", "/about/");

// [Bracketed] text is a prompt Ben hasn't filled in yet, so it looks like one.
const Words = ({ text }: { text: string }) => (text.startsWith("[") ? <span className="prompt">{text.slice(1, -1)}</span> : <>{text}</>);

export default function About() {
  return (
    <Layout sheet>
      <Sheet>
        <div className="about">
          <div>
            <h1><Words text={headline} /></h1>
            <div className="words">
              {paragraphs.map((p) => <p key={p}><Words text={p} /></p>)}
              <p>{contact} <a className="link" href={`mailto:${email}`}>{email}</a>.</p>
            </div>
          </div>
          <figure>
            <Picture id={photo.img} alt={photo.alt} sizes="(max-width: 699px) 92vw, 580px" first />
            <figcaption><Words text={photo.caption} /></figcaption>
          </figure>
        </div>
      </Sheet>
    </Layout>
  );
}
