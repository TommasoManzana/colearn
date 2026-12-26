"use client";

import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState, type Ref } from "react";
import { lecture } from "@/data/course";

/** The part of the YouTube IFrame API used here. */
interface YouTubePlayer {
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  cueVideoById(video: { videoId: string; startSeconds: number }): void;
  getCurrentTime(): number;
  getPlayerState(): number;
  destroy(): void;
}
interface YouTubeApi {
  Player: new (element: HTMLElement, options: object) => YouTubePlayer;
}
declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const PLAYING = 1;
const PAUSED = 2;
const POLL_MS = 500;

let api: Promise<YouTubeApi> | null = null;

function loadApi(): Promise<YouTubeApi> {
  api ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      api = null; // allow another attempt on the next visit
      reject(new Error("The YouTube player could not be loaded"));
    };
    document.head.append(script);
  });
  return api;
}

export interface PlayerHandle {
  /** Jump to a second of the lecture and play. */
  seek(time: number): void;
  time(): number;
}

export function LecturePlayer({ ref, startAt, onTime, className = "" }: {
  ref: Ref<PlayerHandle>;
  /** Read once the player is ready, so saved state has loaded by then. */
  startAt?: () => number;
  /** Called about twice a second while playing, and while paused. */
  onTime?: (time: number, playing: boolean) => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const pending = useRef<number | null>(null);
  const [failed, setFailed] = useState(false);

  useImperativeHandle(ref, () => ({
    seek(time) {
      if (!player.current) {
        pending.current = time;
        return;
      }
      player.current.seekTo(time, true);
      player.current.playVideo();
    },
    time: () => player.current?.getCurrentTime() ?? 0,
  }), []);

  const ready = useEffectEvent((created: YouTubePlayer) => {
    player.current = created;
    if (pending.current !== null) {
      created.seekTo(pending.current, true);
      created.playVideo();
      return;
    }
    const start = startAt?.() ?? 0;
    if (start > 0) created.cueVideoById({ videoId: lecture.youtubeId, startSeconds: start });
  });

  const tick = useEffectEvent(() => {
    const state = player.current?.getPlayerState();
    // Before the first play, the player reports 0 whatever its start time is.
    if (state === PLAYING || state === PAUSED) onTime?.(player.current!.getCurrentTime(), state === PLAYING);
  });

  useEffect(() => {
    let cancelled = false;
    let created: YouTubePlayer | undefined;
    // The API replaces this element with its iframe, so React must not own it.
    const target = document.createElement("div");
    box.current!.append(target);
    loadApi().then(
      (yt) => {
        if (cancelled) return;
        created = new yt.Player(target, {
          host: "https://www.youtube-nocookie.com",
          videoId: lecture.youtubeId,
          width: "100%",
          height: "100%",
          playerVars: { playsinline: 1, rel: 0 },
          events: {
            onReady: () => !cancelled && ready(created!),
            onError: () => !cancelled && setFailed(true),
          },
        });
      },
      () => !cancelled && setFailed(true),
    );
    const timer = setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
      created?.destroy();
      player.current = null;
      target.remove();
    };
  }, []);

  return (
    <div className={`relative aspect-video overflow-hidden bg-black ${className}`}>
      <div ref={box} className="size-full" />
      {failed && (
        <p className="absolute inset-0 grid place-content-center gap-2 bg-ink p-6 text-center text-white">
          The video could not be loaded here.
          <a href={`https://www.youtube.com/watch?v=${lecture.youtubeId}`} target="_blank" rel="noreferrer" className="font-medium text-marker underline">
            Watch it on YouTube
          </a>
        </p>
      )}
    </div>
  );
}
