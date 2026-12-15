import Image from "next/image";
import type { Exercise } from "@/lib/types";

/** Photo, GIF ou vidéo d'un exercice. Les vidéos tournent en boucle sans le son, comme un GIF. */
export function Media({ ex, square, label = true }: { ex?: Pick<Exercise, "mediaUrl" | "mediaType"> | null; square?: boolean; label?: boolean }) {
  return (
    <div className={`media${square ? " sq" : ""}`}>
      {ex?.mediaUrl ? (
        ex.mediaType === "video" ? (
          <video src={ex.mediaUrl} autoPlay muted loop playsInline preload="metadata" />
        ) : ex.mediaUrl.startsWith("/") ? (
          // Photos livrées avec le site : optimisées par Next (WebP/AVIF, tailles adaptées)
          <Image src={ex.mediaUrl} alt="" fill sizes="(max-width: 720px) 100vw, 720px" style={{ objectFit: "cover" }} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ex.mediaUrl} alt="" loading="lazy" decoding="async" />
        )
      ) : (
        <>
          <svg className="demo" viewBox="0 0 120 80" aria-hidden="true">
            <g className="bar1" fill="currentColor">
              <rect x="10" y="34" width="100" height="6" rx="3" />
              <rect x="14" y="22" width="10" height="30" rx="3" />
              <rect x="96" y="22" width="10" height="30" rx="3" />
              <rect x="26" y="26" width="6" height="22" rx="2" />
              <rect x="88" y="26" width="6" height="22" rx="2" />
            </g>
          </svg>
          {label && <span className="lbl">Démo à filmer par le coach</span>}
        </>
      )}
    </div>
  );
}
