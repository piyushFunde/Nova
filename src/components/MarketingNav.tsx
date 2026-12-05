"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RadialLogo } from "@/components/RadialLogo";

export const MARKETING_NAV_ITEMS = [
  { label: "Features", href: "/#features" },
  { label: "Benefits", href: "/benefits" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
];

interface MarketingNavProps {
  activePath?: string;
}

export function MarketingNav({ activePath }: MarketingNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }
    return () => {
      document.body.classList.remove("menu-open");
    };
  }, [menuOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    }
    const mediaQuery = window.matchMedia("(min-width: 1025px)");
    function handleResize() {
      if (mediaQuery.matches) {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="topbar">
        <Link className="logo-link" href="/" aria-label="Nova home" data-enter="logo">
          <RadialLogo className="logo-svg" />
          <span className="logo-name">Nova</span>
        </Link>

        <ul className="nav-links" aria-label="Primary navigation">
          {MARKETING_NAV_ITEMS.map((item) => {
            const isActive = activePath === item.href;
            return (
              <li key={item.label} data-enter="nav">
                <Link
                  href={item.href}
                  style={isActive ? { color: "#ffffff" } : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="nav-right">
          <Link className="start-free" href="/chat" data-enter="cta">
            Start Free
          </Link>
          <button
            ref={burgerRef}
            type="button"
            className="burger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="navOverlay"
            data-enter="burger"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        id="navOverlay"
        className={`nav-overlay${menuOpen ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <ul className="overlay-links">
          {MARKETING_NAV_ITEMS.map((item) => (
            <li key={item.label}>
              <Link href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="overlay-footer">
          <div className="overlay-bar" aria-hidden="true" />
          <Link href="/chat" className="overlay-cta" onClick={() => setMenuOpen(false)}>
            Start Free
          </Link>
        </div>
      </div>
    </>
  );
}
