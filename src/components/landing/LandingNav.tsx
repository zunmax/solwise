"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import styles from "./Landing.module.css";

type SectionLink = { href: `#${string}`; label: string };

/** Pixels scrolled before the card narrows and lifts. */
const SCROLLED_PX = 40;
/** A section counts as the one being read once its top has risen above this share of the screen. */
const READING_LINE = 0.4;
/** The owl drawn in the bar, in pixels. */
const PERCHED_PX = 30;
/** The flight ends a little before the headline reaches the bar, so the owl lands while the headline is still in sight. */
const REACH = 0.9;
/** How long to keep drawing after a scroll or resize, to follow the card while it eases to its new width. */
const SETTLE_MS = 700;

const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** The menu's three panels: the first two sections, the next three, then the rest. */
const PANELS = [
  { from: 0, to: 2, tone: "navPanelDeep" },
  { from: 2, to: 5, tone: "navPanelBrand" },
  { from: 5, to: undefined, tone: "navPanelPlain" },
] as const;

/**
 * The landing page's navbar: a floating card with the menu button, the name and the way into the app. It narrows and
 * lifts once the page is scrolled, and the menu button opens it downward into three panels of section links, the
 * section being read marked. Sol, the headline's owl, flies into the bar with the scroll: it leaves the headline in a
 * small leaning arc, shrinking as it goes, and lands in a space that opens beside the name; scrolling back up flies it
 * home. The flying owl is drawn outside the page's content, which clips what it holds. With reduced motion Sol simply
 * sits in the bar. */
export function LandingNav({ links, cta, owl, home }: { links: SectionLink[]; cta: { href: string; label: string }; owl: ReactNode; home: string }) {
  const header = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [reading, setReading] = useState<string | null>(null);

  /** Scroll state: whether the page is scrolled, and which section is being read. */
  useEffect(() => {
    const sections = links.map((link) => document.getElementById(link.href.slice(1)));
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(scrollY > SCROLLED_PX);
      let current: string | null = null;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top < innerHeight * READING_LINE) current = links[index].href;
      });
      setReading(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    return () => {
      removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [links]);

  /** The open card grows to exactly the height of what it holds, plus its own top and bottom borders. */
  useEffect(() => {
    const box = card.current!;
    const measure = () => box.style.setProperty("--open-height", `${box.scrollHeight + box.offsetHeight - box.clientHeight}px`);
    measure();
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [open]);

  /** Escape or a press outside the card closes the menu. */
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPress = (event: PointerEvent) => {
      if (!header.current!.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  /**
   * Sol's flight, tied to the scroll. Each frame measures the headline owl, which moves with the page, and the slot in the
   * bar, works out how far the flight has gone (0 at the top of the page, 1 once the headline has nearly reached the
   * bar), and draws the flying owl between them. It also sets `--fly` on the bar, which opens the slot beside the name.
   */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const page = header.current!.parentElement!;
    const perch = document.getElementById(home)!;
    const bird = flyer.current!;
    let frame = 0;
    let until = 0;
    let progress = -1;
    /** The scroll position at which Sol lands, from the last frame drawn. */
    let landsAt = Infinity;
    let wasScrolled: boolean | null = null;
    const draw = (now: number) => {
      const start = perch.getBoundingClientRect();
      const end = slot.current!.getBoundingClientRect();
      const startX = start.left + start.width / 2;
      const startY = start.top + start.height / 2;
      const endX = end.left + end.width / 2;
      const endY = end.top + end.height / 2;
      const travel = Math.max(160, startY + scrollY - endY);
      landsAt = travel * REACH;
      progress = Math.min(1, Math.max(0, scrollY / landsAt));
      header.current!.style.setProperty("--fly", progress.toFixed(4));
      header.current!.toggleAttribute("data-landed", progress === 1);
      const eased = easeInOut(progress);
      const arc = Math.sin(Math.PI * eased);
      const x = startX + (endX - startX) * eased;
      const y = startY + (endY - startY) * eased - 60 * arc;
      const size = start.width + (PERCHED_PX - start.width) * eased;
      bird.style.transform = `translate(${x - 50}px, ${y - 50}px) rotate(${-14 * arc}deg) scale(${size / 100})`;
      frame = now < until ? requestAnimationFrame(draw) : 0;
    };
    /** Draws for a moment after each change; once Sol has landed and the card is not easing to a new width, there is nothing to move. */
    const wake = (force = false) => {
      const isScrolled = scrollY > SCROLLED_PX;
      const now = performance.now();
      const easing = isScrolled !== wasScrolled;
      wasScrolled = isScrolled;
      if (!force && !easing && progress === 1 && scrollY >= landsAt && now > until) return;
      until = now + SETTLE_MS;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onScroll = () => wake();
    const onResize = () => wake(true);
    page.dataset.owlFlight = "";
    wake(true);
    document.fonts?.ready.then(onResize);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      delete page.dataset.owlFlight;
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, [home]);

  return (
    <>
      <header ref={header} className={styles.nav} data-scrolled={scrolled || undefined} data-open={open || undefined}>
        {/** `data-lenis-prevent` lets the mouse wheel scroll the open menu itself on a screen too short for it, not the page behind. */}
        <div ref={card} className={styles.navCard} data-lenis-prevent>
          <div className={styles.navRow}>
            <button type="button" className={styles.navToggle} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="landing-menu">
              <span className={styles.navBars} aria-hidden="true">
                <i />
                <i />
              </span>
              <span className={styles.navToggleLabel}>Menu</span>
            </button>
            <Link href="/" className={styles.navLogo}>
              <span ref={slot} className={styles.navSlot} aria-hidden="true">
                <span className={styles.navSlotOwl}>{owl}</span>
              </span>
              solwise
            </Link>
            <Link href={cta.href} className={styles.navCta}>
              {cta.label}
            </Link>
          </div>
          <nav id="landing-menu" className={styles.navPanels} aria-label="Sections" inert={!open}>
            {PANELS.map((panel) => (
              <div key={panel.tone} className={`${styles.navPanel} ${styles[panel.tone]}`}>
                {links.slice(panel.from, panel.to).map((link) => (
                  <a key={link.href} href={link.href} aria-current={reading === link.href ? "location" : undefined} onClick={() => setOpen(false)}>
                    {link.label}
                    <Icon name="ArrowRight" size={20} />
                  </a>
                ))}
              </div>
            ))}
          </nav>
          <Link href={cta.href} className={`${styles.navCta} ${styles.navCtaPhone}`} inert={!open}>
            {cta.label}
          </Link>
        </div>
      </header>
      <div ref={flyer} className={styles.flyer} aria-hidden="true">
        {owl}
      </div>
    </>
  );
}
