import Image from "next/image";

// Illustrated empty state. `image` is "birdcage" (nothing matched) or
// "radio" (nobody here yet / no sound yet).
export default function EmptyState({ image = "birdcage", title, children, compact = false }) {
  const size = compact ? 140 : 220;
  return (
    <div className={`empty-state${compact ? " empty-state--compact" : ""}`}>
      <Image src={`/images/empty-${image}.webp`} alt="" width={size} height={Math.round(size * 0.75)} className="empty-state-art" />
      {title && <div className="empty-state-title">{title}</div>}
      {children && <div className="empty-state-body">{children}</div>}
    </div>
  );
}
