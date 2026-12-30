"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Share2, X } from "lucide-react";
import { SectionLogoHeading } from "@/components/section-logo-heading";
import {
  MediaPlaceholderImage,
  MediaPlaceholderVideo,
} from "@/components/media-placeholder";
import { cn } from "@/lib/utils";
import {
  AFRICAN_FESTIVAL_VOLUNTEER_FORM_URL,
  BLACK_HISTORY_MONTH_REGISTER_FORM_URL,
  BLACK_HISTORY_MONTH_VOLUNTEER_FORM_URL,
  END_OF_YEAR_FORM_URL,
  FAMILY_WELLNESS_FORM_URL,
  YOUTH_CREATIVE_LAB_FORM_URL,
} from "@/lib/external-links";
import type { MediaItemType } from "@/lib/featured-programs-data";
import { SETTLEMENT_WELLBEING_TITLE } from "@/lib/program-names";
import { joinActionHref } from "@/lib/join-actions";

const drawerCtaClassName =
  "hero-cta-btn focus-ring-light inline-flex min-h-12 min-w-0 flex-1 cursor-pointer items-center justify-center px-4 py-3 text-sm font-semibold tracking-wide text-black transition duration-200 ease-out sm:min-h-14 sm:flex-none sm:px-10 sm:py-4 sm:text-base";
type ProgramActionLink = { label: "Register" | "Volunteer"; href: string };

const programActionLinks: Partial<Record<string, ProgramActionLink[]>> = {
  "African Festival": [
    {
      label: "Volunteer",
      href: AFRICAN_FESTIVAL_VOLUNTEER_FORM_URL,
    },
  ],
  "Black History Month": [
    {
      label: "Register",
      href: BLACK_HISTORY_MONTH_REGISTER_FORM_URL,
    },
    {
      label: "Volunteer",
      href: BLACK_HISTORY_MONTH_VOLUNTEER_FORM_URL,
    },
  ],
  "End-of-Year/Volunteer Appreciation Party": [
    {
      label: "Register",
      href: END_OF_YEAR_FORM_URL,
    },
  ],
  [SETTLEMENT_WELLBEING_TITLE]: [
    {
      label: "Register",
      href: FAMILY_WELLNESS_FORM_URL,
    },
  ],
  "Youth Creative Lab": [
    {
      label: "Register",
      href: YOUTH_CREATIVE_LAB_FORM_URL,
    },
  ],
};

function MediaItem({
  item,
  className,
  onClick,
}: {
  item: MediaItemType;
  className?: string;
  onClick?: () => void;
}) {
  if (item.type === "video") {
    return (
      <MediaPlaceholderVideo
        className="h-full w-full object-cover"
        wrapperClassName={cn("relative h-full w-full overflow-hidden", className)}
        onClick={onClick}
        src={item.url}
        tone="black"
        muted
        loop
        autoPlay
        playsInline
        preload="auto"
        aria-hidden={onClick ? undefined : true}
      />
    );
  }

  return (
    <MediaPlaceholderImage
      src={item.url}
      alt={item.title}
      tone="black"
      className={cn("h-full w-full cursor-pointer object-cover", className)}
      wrapperClassName={cn("relative h-full w-full", className)}
      onClick={onClick}
      loading="lazy"
      decoding="async"
    />
  );
}

function GalleryModal({
  selectedItem,
  isOpen,
  onClose,
  setSelectedItem,
  mediaItems,
  onRegister,
  onVolunteer,
  openDrawerFor,
}: {
  /** Opened from a shared program link: show this item's description straight away. */
  openDrawerFor?: number;
  selectedItem: MediaItemType;
  isOpen: boolean;
  onClose: (options?: { restoreScroll?: boolean }) => void;
  setSelectedItem: (item: MediaItemType | null) => void;
  mediaItems: MediaItemType[];
  onRegister: (programTitle: string) => void;
  onVolunteer: (programTitle: string) => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // On phones the dialog is laid out in the page, not fixed (see .program-dialog),
  // so it has to be told where the visitor has scrolled to.
  useLayoutEffect(() => {
    const sync = () => dialogRef.current?.style.setProperty("--dialog-y", `${window.scrollY}px`);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  const drawerRef = useRef<HTMLDivElement>(null);
  const learnMoreRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setDrawerOpen(selectedItem.id === openDrawerFor);
  }, [selectedItem.id, openDrawerFor]);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (learnMoreRef.current?.contains(target)) return;
      if (drawerRef.current?.contains(target)) return;
      setDrawerOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [drawerOpen]);

  const currentIndex = mediaItems.findIndex((item) => item.id === selectedItem.id);
  const prevItem = mediaItems[currentIndex - 1] ?? null;
  const nextItem = mediaItems[currentIndex + 1] ?? null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && prevItem) setSelectedItem(prevItem);
      if (e.key === "ArrowRight" && nextItem) setSelectedItem(nextItem);
      if (e.key === "Escape") {
        if (drawerOpen) setDrawerOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevItem, nextItem, setSelectedItem, onClose, drawerOpen]);

  if (!isOpen) return null;
  const actionLinks = programActionLinks[selectedItem.title];

  return (
    <div
      ref={dialogRef}
      className="program-dialog fixed inset-x-0 bottom-0 top-[calc(var(--header-height)+var(--announcement-bar-height,0px))] z-40 flex flex-col overflow-x-hidden bg-black pb-(--safe-bottom)"
      role="dialog"
      aria-modal="true"
      aria-label={selectedItem.title}
    >
      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-x-hidden sm:px-6 lg:px-10">
      {/* Card */}
      <motion.div
        initial={{ scale: 0.97, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.97, opacity: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="relative mx-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-t-2xl max-[629px]:rounded-t-none sm:my-4 sm:max-w-5xl sm:rounded-2xl md:my-8 lg:max-w-[90rem]"
      >
        {/* Full-bleed media */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedItem.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <MediaItem item={selectedItem} className="h-full w-full object-cover" />
          </motion.div>
        </AnimatePresence>

        {/* Gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/35 to-black/25" />

        {/* Close button — top left */}
        <motion.button
          type="button"
          className={`focus-ring-light absolute left-4 top-4 z-50 text-(--yellow) transition-colors duration-150 hover:text-(--yellow-dark) ${drawerOpen ? "hidden lg:block" : ""}`}
          onClick={() => onClose()}
          aria-label="Close"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <X size={26} />
        </motion.button>

        {/* Share — top left, beside the close button */}
        {selectedItem.shareUrl && (
          <div className={`absolute left-14 top-[1.1rem] z-50 ${drawerOpen ? "hidden lg:block" : ""}`}>
            <ShareProgramButton path={selectedItem.shareUrl} title={selectedItem.title} />
          </div>
        )}

        {/* Hero text overlay */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedItem.id}
            className={`program-dialog__text pointer-events-none absolute inset-0 z-50 ${drawerOpen ? "hidden lg:flex" : "flex"} flex-col items-start justify-center pb-28 pl-6 pr-20 text-left text-white sm:pl-12 sm:pr-24 lg:pl-16`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <div className="pointer-events-auto w-full max-w-2xl">
              <h2 className="wrap-break-word text-[clamp(1.75rem,4vw,3.25rem)] font-bold uppercase leading-[1.1] tracking-wide drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
                {selectedItem.title}
              </h2>
              <p className="mt-4 max-w-152 text-base font-normal leading-relaxed text-white/90 sm:text-lg">
                {selectedItem.desc}
              </p>
              <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-3 sm:flex sm:w-auto sm:max-w-none">
                <button
                  ref={learnMoreRef}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDrawerOpen((v) => !v);
                  }}
                  className="hero-cta-btn focus-ring-light pointer-events-auto relative z-50 inline-flex min-h-12 cursor-pointer items-center justify-center px-5 py-3 text-center text-sm leading-tight font-semibold tracking-normal sm:tracking-wide sm:whitespace-nowrap text-black transition duration-200 ease-out sm:min-h-14 sm:px-10 sm:py-4 sm:text-base"
                >
                  Learn More
                </button>
                {selectedItem.area === "story" && (
                  <Link
                    href="/stories"
                    onClick={(e) => e.stopPropagation()}
                    className="hero-cta-btn--ghost focus-ring pointer-events-auto relative z-50 inline-flex min-h-12 cursor-pointer items-center justify-center px-5 py-3 text-center text-sm leading-tight font-semibold tracking-normal sm:tracking-wide sm:whitespace-nowrap transition duration-200 ease-out sm:min-h-14 sm:px-10 sm:py-4 sm:text-base"
                  >
                    Access the Stories
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Side sheet — outer div sizes the panel, inner div handles slide.
            pointer-events-none on the outer so the full-width container doesn't
            block the close button; pointer-events-auto restored on the inner
            (translated) div so only the visible area receives touches. */}
        <div
          className="pointer-events-none absolute inset-0 z-30 lg:inset-y-0 lg:inset-x-auto lg:right-0 lg:w-126"
        >
          <motion.div
            ref={drawerRef}
            className="pointer-events-auto flex h-full w-full"
            animate={{ x: drawerOpen ? 0 : "calc(100% - 3.5rem)" }}
            transition={{ type: "spring", stiffness: 300, damping: 35 }}
          >
          {/* Orange tab strip — always visible, acts as the toggle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label={drawerOpen ? "Close details" : "Program details"}
            className="program-dialog__tab flex w-16 shrink-0 cursor-pointer flex-row items-center justify-center gap-2 overflow-hidden py-6 transition-opacity hover:opacity-90"
            style={{ background: "var(--orange-dark)" }}
          >
            <div className="h-18 w-1 rounded-full bg-white/40" />
            <span
              className="select-none text-[0.78rem] font-bold uppercase tracking-[0.22em] text-white/80"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              Description
            </span>
          </button>

          {/* Content panel */}
          <div className="relative flex flex-1 flex-col overflow-hidden" style={{ background: "#fff7ed" }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close details"
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-(--ink)/70 transition-colors hover:bg-black/5 hover:text-(--ink) lg:hidden"
            >
              <X size={20} />
            </button>
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedItem.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="scrollbar-panel flex flex-1 flex-col overflow-y-auto p-8 pb-4 lg:p-10 lg:pb-6"
              >
                <h2
                  className="pr-8 font-bold leading-[1.05] tracking-tight lg:pr-0"
                  style={{
                    fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)",
                    color: "var(--orange-dark)",
                  }}
                >
                  {selectedItem.title}
                </h2>

                {selectedItem.details ? (
                  <>
                    <p className="mt-6 text-sm leading-relaxed text-stone-700 lg:text-base">
                      {selectedItem.details.description}
                    </p>

                    {selectedItem.details.sections?.map((section, i) => (
                      <div key={i} className="mt-6 flex flex-col gap-2.5">
                        <h3
                          className="text-xs font-bold uppercase tracking-widest"
                          style={{ color: "var(--orange-dark)" }}
                        >
                          {section.heading}
                        </h3>
                        {section.bullets && (
                          <ul className="flex flex-col gap-2">
                            {section.bullets.map((bullet, j) => (
                              <li key={j} className="flex items-start gap-2.5 text-sm text-stone-700">
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ background: "var(--orange)" }}
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {section.body && (
                          <p className="text-sm leading-relaxed text-stone-700">{section.body}</p>
                        )}
                      </div>
                    ))}
                  </>
                ) : (
                  <p className="mt-6 text-sm leading-relaxed text-stone-700">{selectedItem.desc}</p>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="program-dialog__actions flex shrink-0 flex-row flex-nowrap gap-2 px-8 pb-8 pt-2 sm:gap-3 lg:px-10 lg:pb-10">
              {actionLinks ? (
                actionLinks.map((actionLink) => (
                  <a
                    key={`${selectedItem.title}-${actionLink.label}`}
                    href={actionLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={drawerCtaClassName}
                  >
                    {actionLink.label}
                  </a>
                ))
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onRegister(selectedItem.title)}
                    className={drawerCtaClassName}
                  >
                    Register
                  </button>
                  <button
                    type="button"
                    onClick={() => onVolunteer(selectedItem.title)}
                    className={drawerCtaClassName}
                  >
                    Volunteer
                  </button>
                </>
              )}
            </div>
          </div>
          </motion.div>
        </div>
      </motion.div>
      </div>
    </div>
  );
}

/** Shares the program's own page (phone share sheet), or copies the link. */
function ShareProgramButton({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link:", url);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      onClick={share}
      aria-label={copied ? "Link copied" : `Share ${title}`}
      className="focus-ring-light inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-(--yellow) transition-colors duration-150 hover:text-(--yellow-dark)"
    >
      {copied ? <Check size={20} aria-hidden /> : <Share2 size={20} aria-hidden />}
      {copied ? "Copied" : "Share"}
    </button>
  );
}

export interface InteractiveBentoGalleryProps {
  mediaItems: MediaItemType[];
  title: string;
  description: string;
  /** Open this program on load, description showing (its /programs/<slug> page). */
  openArea?: MediaItemType["area"];
}

export function InteractiveBentoGallery({
  mediaItems,
  title,
  description,
  openArea,
}: InteractiveBentoGalleryProps) {
  const router = useRouter();
  // /programs/<slug>: that program starts open, with its description showing.
  const [selectedItem, setSelectedItem] = useState<MediaItemType | null>(
    () => (openArea && mediaItems.find((item) => item.area === openArea)) || null,
  );
  // Desktop shows the description beside the video; phones start on the video.
  const [openDrawerFor, setOpenDrawerFor] = useState<number | undefined>(() =>
    openArea && typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches ? selectedItem?.id : undefined,
  );
  const pathRef = useRef(openArea ? "/" : "");
  const [mounted, setMounted] = useState(false);
  const scrollYRef = useRef(0);
  const hashRef = useRef("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const rememberViewport = useCallback(() => {
    scrollYRef.current = window.scrollY;
    hashRef.current = window.location.hash;
    // Landed on a program's own page: closing it leaves you on the homepage.
    pathRef.current = window.location.pathname.startsWith("/programs/") ? "/" : `${window.location.pathname}${window.location.search}`;
  }, []);

  const openItem = useCallback(
    (item: MediaItemType) => {
      setSelectedItem((current) => {
        if (!current) rememberViewport();
        return item;
      });
    },
    [rememberViewport],
  );

  const closeModal = useCallback((options: { restoreScroll?: boolean } = {}) => {
    const { restoreScroll = true } = options;
    const y = scrollYRef.current;
    const hash = hashRef.current;
    setSelectedItem(null);
    setOpenDrawerFor(undefined);
    history.replaceState(null, "", `${pathRef.current || window.location.pathname}${hash}`);
    if (restoreScroll) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: y, left: 0, behavior: "instant" });
      });
    }
  }, []);

  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash;
      const match = mediaItems.find((item) => item.href === hash);
      if (match) openItem(match);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [mediaItems, openItem]);

  useEffect(() => {
    const handler = (e: Event) => {
      const { href } = (e as CustomEvent<{ href: string }>).detail;
      const match = mediaItems.find((item) => item.href === href);
      if (match) openItem(match);
    };
    window.addEventListener("openProgram", handler);
    return () => window.removeEventListener("openProgram", handler);
  }, [mediaItems, openItem]);

  // The address bar shows the open program's own page, so it can be copied and shared.
  useEffect(() => {
    if (selectedItem?.shareUrl && window.location.pathname !== selectedItem.shareUrl) {
      history.replaceState(null, "", selectedItem.shareUrl);
    }
  }, [selectedItem]);

  // Arrived on /programs/<slug>: closing it lands on the programs section of the homepage.
  useEffect(() => {
    if (!openArea) return;
    document.getElementById("programs")?.scrollIntoView({ behavior: "instant", block: "start" });
    scrollYRef.current = window.scrollY;
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedItem) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedItem]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("bentoGalleryOpen", { detail: { open: !!selectedItem } }));
  }, [selectedItem]);

  useEffect(() => {
    if (!selectedItem) return;
    const handleNavClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('[role="dialog"]')) return;
      const anchor = target.closest("a[href^='#'], a[href^='/#']") as HTMLAnchorElement | null;
      const navbarButton = target.closest("header button") as HTMLButtonElement | null;
      if (!anchor && !navbarButton) return;
      document.body.style.overflow = "";
      closeModal({ restoreScroll: false });
    };
    document.addEventListener("click", handleNavClick, true);
    return () => document.removeEventListener("click", handleNavClick, true);
  }, [selectedItem, closeModal]);

  const openRegister = useCallback(
    (programTitle: string) => {
      router.push(
        joinActionHref("contact", {
          message: `I would like to register for ${programTitle}.`,
        }),
      );
    },
    [router],
  );

  const openVolunteer = useCallback(
    (programTitle: string) => {
      const volunteerFormUrl = programActionLinks[programTitle]?.find(
        (actionLink) => actionLink.label === "Volunteer",
      )?.href;

      if (volunteerFormUrl) {
        window.open(volunteerFormUrl, "_blank", "noopener,noreferrer");
        return;
      }

      router.push(joinActionHref("volunteer"));
    },
    [router],
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-8 text-center sm:mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <SectionLogoHeading
            id="featured-programs-heading"
            className="text-(--orange-light)"
          >
            {title}
          </SectionLogoHeading>
        </motion.div>
        <motion.div
          className="section-lead mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {description}
        </motion.div>
      </div>

      <div
        className={`programs-bento-frame${selectedItem ? " invisible pointer-events-none" : ""}`}
        aria-hidden={!!selectedItem}
      >
        <motion.div
          className="programs-bento-grid grid w-full grid-cols-1 gap-4 sm:grid-cols-4 sm:grid-rows-5 sm:gap-5 lg:gap-6"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.08 },
            },
          }}
        >
          {mediaItems.map((item, index) => (
            <motion.div
              key={item.id}
              role="button"
              tabIndex={0}
              layoutId={`media-${item.id}`}
              className={`programs-bento-tile programs-bento-tile--${item.area} focus-ring-light block w-full cursor-pointer overflow-hidden p-0 text-left`}
              onClick={() => openItem(item)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openItem(item);
                }
              }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    duration: 0.35,
                    delay: index * 0.06,
                  },
                },
              }}
            >
              <MediaItem
                item={item}
                className="pointer-events-none absolute inset-0 h-full w-full"
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-end p-4 sm:p-5 md:p-6">
                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-transparent" />
                <h3 className="relative line-clamp-2 text-lg font-semibold text-white sm:text-xl md:text-2xl">
                  {item.title}
                </h3>
                <div className="relative mt-1.5 line-clamp-2 text-sm text-white/85 sm:text-base">
                  {item.desc}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {mounted &&
        selectedItem &&
        createPortal(
          <GalleryModal
            selectedItem={selectedItem}
            isOpen
            onClose={closeModal}
            setSelectedItem={setSelectedItem}
            mediaItems={mediaItems}
            onRegister={openRegister}
            onVolunteer={openVolunteer}
            openDrawerFor={openDrawerFor}
          />,
          document.body,
        )}
    </div>
  );
}
