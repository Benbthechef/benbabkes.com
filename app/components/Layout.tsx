import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { aboutReady } from "../content/about";
import { email } from "../content/site";
import { useLights } from "./lights";
import { pull } from "./pull";

export function Layout({ children, sheet, on }: { children: ReactNode; sheet?: boolean; on?: "work" }) {
  const [lights, flip] = useLights();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="header">
        <div className="header-in">
          <Link className="name" to="/" viewTransition>Ben Babkes</Link>
          <nav className="nav" aria-label="Main">
            <NavLink to="/" end viewTransition className={on === "work" ? "on" : undefined}>Work</NavLink>
            {(aboutReady || import.meta.env.DEV) && <NavLink to="/about" viewTransition>About</NavLink>}
            <NavLink to="/resume" viewTransition>Resume</NavLink>
          </nav>
        </div>
        {sheet && <div className="rail" />}
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="footer">
        <a href={`mailto:${email}`}>{email}</a>
        <button type="button" onClick={flip}>{lights === "dark" ? "Switch to light" : "Switch to dark"}</button>
      </footer>
    </>
  );
}

// A page of paper hanging from the header rail.
export function Sheet({ children, slug }: { children: ReactNode; slug?: string }) {
  return (
    <div className="sheet">
      <div className="sheet-bg" />
      {slug && <div className="sheet-top" style={pull(true, "paper", slug)} />}
      <div className="sheet-in">{children}</div>
    </div>
  );
}
