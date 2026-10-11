import LogoMark from "./LogoMark";
import ThemeToggle from "./ThemeToggle";

// Published homepage baseline: ../landing_page-resume/app/page.jsx (7f2535e).
export function Header({ home = true }) {
  return (
    <header className={`site-header${home ? " home-header" : ""}`}>
      <a className="brand" href={home ? "#top" : "/#top"} aria-label="Rockwood Lab, home">
        <LogoMark />
        <span>Rockwood<br />Lab</span>
      </a>
      <nav aria-label="Primary navigation">
        <a href={home ? "#research" : "/#research"}>Research</a>
        <a href={home ? "#practice" : "/#practice"}>Practice</a>
        <a href={home ? "#about" : "/#about"}>About</a>
        <a href="/resume/">Resume</a>
        <a href="/schedule/">Schedule</a>
      </nav>
      <ThemeToggle />
    </header>
  );
}

export function Footer() {
  return (
    <footer className="home-footer">
      <span>Rockwood Lab</span>
      <span>Georgia, USA</span>
      <span>© 2026</span>
    </footer>
  );
}
