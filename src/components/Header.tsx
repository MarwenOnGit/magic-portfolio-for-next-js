"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import Link from "next/link";

import { routes, display, person, home, about, blog, work, gallery } from "@/resources";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.scss";

type TimeDisplayProps = {
  timeZone: string;
  locale?: string; // Optionally allow locale, defaulting to 'en-GB'
};

const TimeDisplay: React.FC<TimeDisplayProps> = ({ timeZone, locale = "en-GB" }) => {
  const [currentTime, setCurrentTime] = useState("--:--:--");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      const timeString = new Intl.DateTimeFormat(locale, options).format(now);
      setCurrentTime(timeString);
    };

    updateTime();
    const intervalId = setInterval(updateTime, 1000);

    return () => clearInterval(intervalId);
  }, [timeZone, locale]);

  return <>{currentTime}</>;
};

export default TimeDisplay;

// Folder-tab nav entries, in display order; each is gated by its route flag.
const navItems = [
  { href: "/", label: home.label, match: (p: string) => p === "/" },
  { href: "/about", label: about.label, match: (p: string) => p === "/about" },
  { href: "/work", label: work.label, match: (p: string) => p.startsWith("/work") },
  { href: "/blog", label: blog.label, match: (p: string) => p.startsWith("/blog") },
  { href: "/gallery", label: gallery.label, match: (p: string) => p.startsWith("/gallery") },
] as const;

export const Header = () => {
  const pathname = usePathname() ?? "";
  // single writeup / note: show a reading-progress line under the strip
  const isReading = /^\/(blog|work)\/[^/]+/.test(pathname);

  return (
    <header className={styles.strip}>
      {isReading && <span className={styles.progress} aria-hidden />}
      <div className={styles.inner}>
        <div className={styles.meta}>
          {display.location && (
            <>
              <span className="status-dot" />
              <span className="dossier-label">
                File Nº 0x6D <span className={styles.sep}>/</span> Subject:{" "}
                <strong>{person.name}</strong>
              </span>
            </>
          )}
        </div>

        <nav className={styles.tabs} aria-label="Main">
          {navItems.map(
            (item) =>
              routes[item.href as keyof typeof routes] && (
                <Link
                  key={item.href}
                  href={item.href}
                  className={styles.tab}
                  aria-current={item.match(pathname) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ),
          )}
          {display.themeSwitcher && (
            <span className={styles.toggle}>
              <ThemeToggle />
            </span>
          )}
        </nav>

        <div className={`${styles.meta} ${styles.metaEnd}`}>
          {display.time && (
            <span className="dossier-label">
              Local <strong><TimeDisplay timeZone={person.location} /></strong>
            </span>
          )}
        </div>
      </div>
    </header>
  );
};
