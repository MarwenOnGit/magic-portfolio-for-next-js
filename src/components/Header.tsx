"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { about, blog, display, gallery, person, routes, work } from "@/resources";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.scss";

// Menu entries in display order; each needs its page switched on in `routes`.
const navItems = [
  { href: "/blog", label: blog.label },
  { href: "/work", label: work.label },
  { href: "/gallery", label: gallery.label },
  { href: "/about", label: about.label },
] as const;

export const Header = () => {
  const pathname = usePathname() ?? "";
  // single writeup / note: blood fills the top edge of the screen as you read
  const isReading = /^\/(blog|work)\/[^/]+/.test(pathname);

  return (
    <header className={`pixel ${styles.header}`}>
      {isReading && <span className={styles.progress} aria-hidden />}
      {pathname !== "/" && (
        <Link href="/" className={styles.home}>
          {person.name}
        </Link>
      )}
      <nav aria-label="Main">
        {navItems.map(
          ({ href, label }) =>
            routes[href] && (
              <Link
                key={href}
                href={href}
                aria-current={pathname.startsWith(href) ? "page" : undefined}
              >
                {label}
              </Link>
            ),
        )}
      </nav>
      {display.themeSwitcher && <ThemeToggle />}
    </header>
  );
};
