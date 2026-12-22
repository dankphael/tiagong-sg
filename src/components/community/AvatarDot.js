import { getAvatar } from '@/lib/avatar';

// Emoji avatar used in leaderboard rows and champion chips. Neutral when
// gender is missing (not given, or the visitor isn't signed in).
export default function AvatarDot({ gender, role, size = 32 }) {
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', background: '#EFE6D6', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, flexShrink: 0 }}>
      {getAvatar(gender, role)}
    </span>
  );
}
