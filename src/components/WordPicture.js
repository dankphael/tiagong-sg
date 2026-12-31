import Image from "next/image";
import { dialects } from "@/data/staticData";

// The square on a dictionary card: the word's photo, or, with none, a quiet
// dialect character, so every card has the same shape. The meaning is written
// beside it, so screen readers skip it.
export default function WordPicture({ picture, dialect, eager }) {
  if (picture) {
    return (
      <span className="word-picture">
        {/* 85px asks a 3x phone for the 256px file instead of the 384px one. */}
        <Image src={picture.src} alt="" fill sizes="(max-width: 767px) 85px, 112px" loading={eager ? "eager" : "lazy"} unoptimized={picture.src.startsWith("/api/")} />
      </span>
    );
  }
  const d = dialects.find(x => x.id === dialect);
  return <span className="word-picture word-picture--none" lang="zh" aria-hidden style={{ "--tag-color": d?.color }}>{d && (d.seal || [...d.chinese][0])}</span>;
}
