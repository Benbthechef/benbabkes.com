import { useEffect } from "react";
import { Layout } from "../components/Layout";

export const meta = () => [{ title: "86’d, Ben Babkes" }, { name: "robots", content: "noindex" }];

export default function NotFound() {
  // GitHub's 404 page has no app scripts, so finish.mjs adds this one to it by hand
  useEffect(() => { const s = document.createElement("script"); s.src = "/koi.js"; document.body.append(s); return () => s.remove(); }, []);
  return (
    <Layout>
      <div className="lost">
        <h1>86’d</h1>
        <p>That’s kitchen talk for “we’re out of it.” This page doesn’t exist, but the <a href="/">work is still up</a>.</p>
        <canvas className="koi" role="img" aria-label="Koi swimming in a pond, drawn in letters" />
        <button className="koi-feed" type="button" hidden>Feed the koi</button>
      </div>
    </Layout>
  );
}
