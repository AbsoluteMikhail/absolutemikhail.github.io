import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, LoaderCircle, Pause, Play, SkipForward, X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { malenaTracks } from "@/constants/malenaTracks";
import { malenaAlbumUrl, studioCopy } from "@/constants/studioCopy";
import type { StudioLocale } from "@/lib/studioLocale";

interface Controller {
  play(): void;
  togglePlay(): void;
  destroy(): void;
  addListener(event: "ready", handler: () => void): void;
  addListener(event: "playback_update", handler: (event: { data: { isPaused: boolean } }) => void): void;
}

interface SpotifyApi {
  createController(element: HTMLElement, options: { uri: string; width: string; height: number; theme: "dark" }, callback: (controller: Controller) => void): void;
}

let apiPromise: Promise<SpotifyApi> | undefined;

function loadSpotify() {
  apiPromise ??= new Promise<SpotifyApi>((resolve, reject) => {
    const host = window as Window & { onSpotifyIframeApiReady?: (api: SpotifyApi) => void };
    host.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.onerror = () => {
      apiPromise = undefined;
      script.remove();
      reject(new Error("Spotify unavailable"));
    };
    document.head.append(script);
  });
  return apiPromise;
}

export default function MalenaPlayer({ locale }: { locale: StudioLocale }) {
  const { player, characterSticker } = studioCopy[locale];
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<"closed" | "loading" | "playing" | "paused" | "error">("closed");
  const container = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller>();
  const playButton = useRef<HTMLButtonElement>(null);
  const track = malenaTracks[index];
  const open = status !== "closed" && status !== "error";
  const playing = status === "playing";
  const loading = status === "loading";

  useEffect(() => {
    const node = container.current;
    if (!open || !node) return;
    let active = true;
    const fail = () => { if (active) setStatus("error"); };
    const timer = window.setTimeout(fail, 12000);
    // Spotify replaces its target with an iframe. Keep React in charge of the parent.
    const target = node.appendChild(document.createElement("div"));
    loadSpotify().then(api => {
      if (!active) return;
      api.createController(target, { uri: `spotify:track:${track.id}`, width: "100%", height: 80, theme: "dark" }, instance => {
        if (!active) {
          instance.destroy();
          return;
        }
        controller.current = instance;
        instance.addListener("ready", () => {
          if (!active) return;
          window.clearTimeout(timer);
          setStatus("paused");
          instance.play();
        });
        instance.addListener("playback_update", ({ data }) => {
          if (active) setStatus(data.isPaused ? "paused" : "playing");
        });
      });
    }).catch(fail);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.current?.destroy();
      controller.current = undefined;
      node.replaceChildren();
    };
  }, [open, track]);

  const close = () => {
    setStatus("closed");
    playButton.current?.focus();
  };

  return (
    <div className="studio-music" onKeyDown={event => { if (open && event.key === "Escape") close(); }}>
      <div className="studio-character-sticker">
        <a className="studio-album-link" href={malenaAlbumUrl} target="_blank" rel="noopener noreferrer" title={player.album}>
          {characterSticker}<ArrowUpRight aria-hidden="true" />
        </a>
        <div className="studio-player">
          <IconButton ref={playButton} aria-label={loading ? player.loading : playing ? player.pause : player.play}
            aria-busy={loading} aria-disabled={loading} onClick={() => {
              if (loading) return;
              if (open) controller.current?.togglePlay();
              else setStatus("loading");
            }}>
            {loading ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" /> :
              playing ? <Pause fill="currentColor" aria-hidden="true" /> : <Play fill="currentColor" aria-hidden="true" />}
          </IconButton>
          <span className="studio-player-title" aria-live="polite">
            {status === "error" ? <a href={malenaAlbumUrl} target="_blank" rel="noopener noreferrer">{player.error}</a> :
              track[locale]}
          </span>
          <IconButton aria-label={player.next} onClick={() => {
            setIndex(current => (current + 1) % malenaTracks.length);
            setStatus("loading");
          }}>
            <SkipForward fill="currentColor" aria-hidden="true" />
          </IconButton>
        </div>
      </div>
      {open && <div className="studio-spotify">
        <IconButton aria-label={player.close} onClick={close}><X aria-hidden="true" /></IconButton>
        <div ref={container} />
      </div>}
    </div>
  );
}
