import Link from "next/link";

export default function Header() {
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link href="/" className="brand">
          <span className="brand-name">Prasenjit Mazumder</span>
          <span className="brand-sub">Imagination Beyond Boundaries</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/gallery">Gallery</Link>
          <Link href="/about">About</Link>
          <Link href="/contact" className="nav-cta">Contact</Link>
        </nav>
      </div>
    </header>
  );
}
