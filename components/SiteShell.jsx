import LogoMark from "./LogoMark";
import ThemeToggle from "./ThemeToggle";

// Shared with the scheduler, which renders these components at build time. See docs/shared-brand.md.
export function Header({ home = true }) {
  return (
    <header className={`site-header${home ? " home-header" : ""}`}>
      <a className="brand" href={home ? "#top" : "/"} aria-label="Rockwood Lab, home">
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
