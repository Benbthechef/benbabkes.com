import { Layout } from "../components/Layout";

export const meta = () => [{ title: "86’d, Ben Babkes" }, { name: "robots", content: "noindex" }];

export default function NotFound() {
  return (
    <Layout>
      <div className="lost">
        <h1>86’d</h1>
        <p>That’s kitchen talk for “we’re out of it.” This page doesn’t exist, but the <a href="/">work is still up</a>.</p>
      </div>
    </Layout>
  );
}
