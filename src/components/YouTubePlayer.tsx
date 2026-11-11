import { useEffect, useRef, useState } from "react";
import { ExternalLink, Music2, Play } from "lucide-react";
import { youtubeVideoId } from "../lib/practices";

type Player = {
  destroy: () => void;
  setVolume: (n: number) => void;
  pauseVideo: () => void;
  playVideo: () => void;
  getPlayerState: () => number;
  getVideoData?: () => { title?: string };
  getIframe?: () => HTMLIFrameElement;
};
type Youtube = {
  Player: new (
    element: HTMLElement,
    options: Record<string, unknown>,
  ) => Player;
};
let apiPromise: Promise<Youtube> | null = null;
function loadYoutube() {
  const host = window as typeof window & { YT?: Youtube };
  if (host.YT?.Player) return Promise.resolve(host.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    let polls = 0;
    const failed = () => {
      clearInterval(timer);
      script.remove();
      apiPromise = null;
      reject(new Error("YouTube unavailable"));
    };
    const timer = window.setInterval(() => {
      if (host.YT?.Player) {
        clearInterval(timer);
        resolve(host.YT);
      } else if (++polls > 100) failed();
    }, 200);
    script.onerror = failed;
    document.head.append(script);
  });
  return apiPromise;
}
export type YouTubePlayerProps = {
  url: string;
  start: number;
  volume: number;
  paused: boolean;
  context?: "routine" | "soundscape";
  onVideoTitle?: (title: string) => void;
};
export default function YouTubePlayer({
  url,
  start,
  volume,
  paused,
  context = "routine",
  onVideoTitle,
}: YouTubePlayerProps) {
  const host = useRef<HTMLDivElement>(null),
    player = useRef<Player | null>(null);
  const resume = useRef(false),
    pausedRef = useRef(paused),
    latest = useRef({ volume, onVideoTitle });
  const [phase, setPhase] = useState<
    "loading" | "ready" | "playing" | "paused" | "ended" | "blocked" | "failed"
  >("loading");
  const [status, setStatus] = useState("Loading your soundtrack…");
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    latest.current = { volume, onVideoTitle };
    try {
      player.current?.setVolume(volume);
    } catch {
      /* Player is still loading. */
    }
  }, [volume, onVideoTitle]);
  useEffect(() => {
    let cancelled = false,
      expired = false,
      timeout: number | undefined;
    const videoId = youtubeVideoId(url);
    if (!videoId) return;
    const metadata = () => {
      try {
        const title = player.current?.getVideoData?.().title;
        if (title?.trim())
          latest.current.onVideoTitle?.(title.trim().slice(0, 120));
      } catch {
        /* The video can still play without metadata. */
      }
    };
    loadYoutube()
      .then((YT) => {
        if (cancelled || !host.current) return;
        const element = document.createElement("div");
        host.current.replaceChildren(element);
        timeout = window.setTimeout(() => {
          if (cancelled) return;
          expired = true;
          player.current?.destroy();
          player.current = null;
          setPhase("failed");
          setStatus(
            "The video did not load. Your saved song is still in the library; try again or open YouTube.",
          );
        }, 15000);
        player.current = new YT.Player(element, {
          width: "100%",
          height: 200,
          host: "https://www.youtube-nocookie.com",
          videoId,
          playerVars: {
            playsinline: 1,
            origin: location.origin,
            start,
            controls: 1,
            autoplay: 1,
          },
          events: {
            onReady: () => {
              if (cancelled || expired) return;
              window.clearTimeout(timeout);
              player.current
                ?.getIframe?.()
                .setAttribute(
                  "allow",
                  "autoplay; encrypted-media; picture-in-picture",
                );
              player.current
                ?.getIframe?.()
                .setAttribute(
                  "referrerpolicy",
                  "strict-origin-when-cross-origin",
                );
              player.current?.setVolume(latest.current.volume);
              metadata();
              if (pausedRef.current) {
                resume.current = true;
                player.current?.pauseVideo();
                setPhase("paused");
                setStatus("Soundtrack paused with your session.");
              } else {
                setPhase("ready");
                setStatus("Starting your soundtrack automatically…");
                player.current?.playVideo();
              }
            },
            onStateChange: (event: { data: number }) => {
              if (cancelled || expired) return;
              if (event.data === 1) {
                metadata();
                if (pausedRef.current) {
                  resume.current = true;
                  player.current?.pauseVideo();
                  return;
                }
                setPhase("playing");
                setStatus("Your soundtrack is playing.");
              } else if (event.data === 2) {
                setPhase("paused");
                setStatus("Your soundtrack is paused.");
              } else if (event.data === 0) {
                setPhase("ended");
                setStatus("Video finished. Play it again whenever you like.");
              }
            },
            onAutoplayBlocked: () => {
              if (cancelled || expired) return;
              setPhase("blocked");
              setStatus(
                "Automatic playback was blocked. Choose Play soundtrack to begin.",
              );
            },
            onError: () => {
              if (cancelled) return;
              window.clearTimeout(timeout);
              expired = true;
              player.current?.destroy();
              player.current = null;
              setPhase("failed");
              setStatus(
                "This video cannot play here. Your saved link is kept; try another song or open it on YouTube.",
              );
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setPhase("failed");
          setStatus(
            "YouTube is unavailable. Your saved link is kept, and your routine works without music.",
          );
        }
      });
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      player.current?.destroy();
      player.current = null;
    };
  }, [url, start]);
  useEffect(() => {
    if (!player.current) return;
    try {
      if (paused) {
        const state = player.current.getPlayerState();
        resume.current = state === 1 || state === 3;
        if (resume.current) player.current.pauseVideo();
      } else if (resume.current) {
        resume.current = false;
        player.current.playVideo();
      }
    } catch {
      /* onReady uses the latest pause state. */
    }
  }, [paused]);
  const failed = phase === "failed";
  return (
    <aside
      className={
        context === "routine" ? "routine-soundtrack" : "soundscape-soundtrack"
      }
      aria-label={
        context === "routine" ? "Routine soundtrack" : "Soundscape player"
      }
    >
      <span className="eyebrow">
        <Music2 size={13} />
        {context === "routine" ? "YOUR SOUNDTRACK" : "YOUR YOUTUBE SOUND"}
      </span>
      {!failed && <div ref={host} className="routine-video-player" />}
      <p role="status">{status}</p>
      {!failed && phase !== "loading" && phase !== "playing" && (
        <button
          className="button secondary soundtrack-play"
          disabled={paused}
          onClick={() => {
            try {
              player.current?.playVideo();
              setStatus("Starting your soundtrack…");
            } catch {
              setStatus("Use Play in the video player to begin.");
            }
          }}
        >
          <Play size={14} />
          Play soundtrack
        </button>
      )}
      {failed && (
        <a
          className="text-button"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open on YouTube <ExternalLink size={13} />
        </a>
      )}
    </aside>
  );
}
