import Image from "next/image";

// One earned badge: the enamel-pin illustration when the badge has `art`,
// otherwise its emoji in a gold-rimmed medallion drawn to match.
export default function Badge({ badge, size = 64 }) {
  return (
    <figure className="badge-item" style={{ width: size + 28 }}>
      {badge.art ? (
        <Image src={badge.art} alt="" width={size} height={size} style={{ width: size, height: size }} />
      ) : (
        <span className="badge-medallion" aria-hidden="true" style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}>
          {badge.icon}
        </span>
      )}
      <figcaption>{badge.label}</figcaption>
    </figure>
  );
}
