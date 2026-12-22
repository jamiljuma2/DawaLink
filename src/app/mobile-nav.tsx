'use client';

import Link from 'next/link';
import { Menu } from 'lucide-react';
import { useRef } from 'react';

export default function MobileNav() {
  const menu = useRef<HTMLDetailsElement>(null);
  const closeMenu = () => {
    if (menu.current) menu.current.open = false;
  };

  return <details className="mobile-nav-menu" ref={menu}>
    <summary aria-label="Open navigation menu"><Menu size={19} /><span>Menu</span></summary>
    <div className="mobile-nav-panel">
      <Link href="#top" onClick={closeMenu}>Home</Link>
      <Link href="#availability" onClick={closeMenu}>Find medicine</Link>
      <Link href="/facilities" onClick={closeMenu}>Healthcare facilities</Link>
      <Link href="#how" onClick={closeMenu}>How it works</Link>
      <Link href="#about" onClick={closeMenu}>About</Link>
      <Link href="/login" onClick={closeMenu}>Sign in</Link>
      <Link href="/register" onClick={closeMenu}>Register</Link>
      <Link href="/facility/register" onClick={closeMenu}>For healthcare providers</Link>
    </div>
  </details>;
}
