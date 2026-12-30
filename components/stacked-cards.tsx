"use client";

import Image from "next/image";
import { Children, useState, type ReactNode } from "react";
import {
  MediaPlaceholder,
  type MediaPlaceholderTone,
} from "@/components/media-placeholder";
import { cn } from "@/lib/utils";

const CARD_BACKGROUNDS = ["var(--hero-cta)", "var(--ink)"] as const;

export function StackedCardBody({
  imageSrc,
  imageAlt,
  children,
  mediaTone = "orange",
  priority = false,
}: {
  imageSrc: string;
  imageAlt: string;
  children: ReactNode;
  mediaTone?: MediaPlaceholderTone;
  /** Set for a card that renders above the fold (e.g. first card on /about)
   *  so its image is fetched eagerly instead of Next's lazy default. */
  priority?: boolean;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="stacked-card__layout">
      <div className="stacked-card__content">{children}</div>
      <div className="stacked-card__media">
        <div className="stacked-card__media-frame">
          <MediaPlaceholder
            loaded={imageLoaded}
            tone={mediaTone}
            className="absolute inset-0"
          >
            <Image
              className={cn(
                "stacked-card__image transition-opacity duration-300 ease-out",
                !imageLoaded && "opacity-0",
              )}
              src={imageSrc}
              alt={imageAlt}
              fill
              unoptimized
              priority={priority}
              loading="eager"
              sizes="(max-width: 768px) 100vw, 420px"
              onLoad={() => setImageLoaded(true)}
            />
          </MediaPlaceholder>
        </div>
      </div>
    </div>
  );
}

/*
 * Every card is position: sticky (see .stacked-card-pin): each one pins
 * below the navbar in turn as the next card scrolls up to cover it, and the
 * browser releases all of them together once the container's bottom edge
 * (the last card's bottom) is reached — so they can never spill past the
 * last card or cover content below the section, at any viewport size.
 *
 * Below 920px the cards don't pin, and showing all of them made for a very
 * long scroll. There, the switch picks one card and CSS hides the others;
 * on desktop the switch itself is hidden and every card shows.
 */
export function StackedCards({
  labels,
  switchLabel,
  children,
}: {
  /** One short name per card, in order, for the phone switch. */
  labels: string[];
  /** What the switch as a whole chooses, for screen readers. */
  switchLabel: string;
  children: ReactNode;
}) {
  const items = Children.toArray(children);
  const [active, setActive] = useState(0);

  return (
    <>
      <div className="stacked-cards-switch" role="group" aria-label={switchLabel}>
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            className="stacked-cards-switch__btn"
            aria-pressed={i === active}
            aria-controls={`module-home-features-card_${i + 1}`}
            onClick={() => setActive(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        id="module-home-features-cards_container"
        className="stacked-cards-container"
      >
        {items.map((child, i) => (
          <div
            key={i}
            id={`module-home-features-card_${i + 1}`}
            className="stacked-card-pin"
            data-active={i === active}
            style={{ zIndex: i + 1 }}
          >
            <div
              className="stacked-card"
              style={{ backgroundColor: CARD_BACKGROUNDS[i] ?? CARD_BACKGROUNDS[0] }}
            >
              {child}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
