"use client";

import { useCallback, useRef, useState } from "react";
import { Play } from "lucide-react";
import { SectionLogoHeading } from "@/components/section-logo-heading";
import { useSiteContent } from "@/components/site-content-provider";
import { youtubeEmbedUrl, youtubeId } from "@/lib/site-content/normalize";
import type { VideoItem } from "@/lib/site-content/types";
import { cn } from "@/lib/utils";

/** YouTube's cover. Older uploads have no HD one: YouTube then sends a 120px grey picture. */
function Cover({ id, className }: { id: string; className?: string }) {
  const [hd, setHd] = useState(true);
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth <= 120) setHd(false);
  }, []);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={check}
      src={`https://i.ytimg.com/vi/${id}/${hd ? "maxresdefault" : "hqdefault"}.jpg`}
      alt=""
      loading="lazy"
      onLoad={(e) => check(e.currentTarget)}
      onError={() => setHd(false)}
      className={cn("absolute inset-0 h-full w-full object-cover", className)}
    />
  );
}

function PlayBadge({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-(--cream-light) text-black shadow-lg shadow-black/40 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none",
        small ? "size-8 lg:size-13" : "size-12 sm:size-23",
      )}
    >
      <Play className={cn("translate-x-[6%] fill-current", small ? "size-3.5 lg:size-5" : "size-5 sm:size-9")} />
    </span>
  );
}

function VideoPlayer({ videos }: { videos: VideoItem[] }) {
  // First is the big one. Choosing a small one swaps the two and plays it.
  const [order, setOrder] = useState(() => videos.map((_, i) => i));
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  const main = videos[order[0]];

  function play(slot: number) {
    if (slot > 0) {
      setOrder((o) => {
        const next = [...o];
        [next[0], next[slot]] = [next[slot], next[0]];
        return next;
      });
    }
    setPlaying(true);
    // The button that was pressed is about to disappear, so keep keyboard users here.
    stage.current?.focus({ preventScroll: true });
    if (slot > 0) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      stage.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-[61.25rem]">
      <div
        ref={stage}
        tabIndex={-1}
        className="relative aspect-video w-full scroll-mt-[calc(var(--header-height)+1rem)] overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black/25 outline-none sm:rounded-[1.75rem]"
      >
        {playing ? (
          <iframe
            key={main.link}
            className="absolute inset-0 h-full w-full"
            src={`${youtubeEmbedUrl(main.link)}?autoplay=1&playsinline=1&rel=0`}
            title={main.title || "ASOSC video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => play(0)}
            aria-label={`Play video: ${main.title || "ASOSC video"}`}
            className="focus-ring-light group absolute inset-0 cursor-pointer rounded-[inherit]"
          >
            <Cover key={main.link} id={youtubeId(main.link)} />
            <PlayBadge />
          </button>
        )}
      </div>

      {order.length > 1 && (
        <ul className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-3 sm:gap-6">
          {order.slice(1).map((index, i) => {
            const video = videos[index];
            return (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => play(i + 1)}
                  aria-label={`Play video: ${video.title || "ASOSC video"}`}
                  className="focus-ring-light group flex w-full cursor-pointer items-center gap-4 rounded-xl text-left sm:block"
                >
                  <span className="relative block aspect-video w-36 shrink-0 overflow-hidden rounded-xl bg-black sm:w-full sm:rounded-2xl">
                    <Cover id={youtubeId(video.link)} />
                    <PlayBadge small />
                  </span>
                  <span className="line-clamp-3 text-base font-bold leading-snug text-black sm:mt-3">{video.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Vision and impact videos, between Our Values and what follows. Staff edit it under Upgrade → Videos. */
export function VisionVideosSection() {
  const { videos } = useSiteContent();
  const items = videos.items.filter((v) => youtubeId(v.link));
  if (items.length === 0) return null;

  return (
    <section id="vision" className="section-shell !scroll-mt-0 bg-(--cream)" aria-labelledby="vision-heading">
      <SectionLogoHeading id="vision-heading" className="mb-4">
        {videos.title}
      </SectionLogoHeading>
      {videos.intro && (
        <p className="mx-auto max-w-[61.25rem] text-balance text-center text-lg leading-relaxed text-black sm:text-xl lg:text-2xl">{videos.intro}</p>
      )}

      <VideoPlayer key={items.map((v) => v.link).join("|")} videos={items} />

      {videos.channel && (
        <div className="mt-10 flex justify-center">
          <a
            href={videos.channel}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring-light group inline-flex min-h-14 items-center justify-center gap-3 rounded-full border-2 border-black px-8 py-3 text-base font-semibold text-black transition duration-200 ease-out hover:bg-black hover:text-(--cream-light) active:scale-[0.98]"
          >
            <svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true" className="shrink-0">
              <rect width="30" height="22" rx="6" fill="currentColor" />
              <path d="M12 6l8 5-8 5z" className="fill-(--cream) transition-colors duration-200 group-hover:fill-black" />
            </svg>
            Watch more on YouTube
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      )}
    </section>
  );
}
