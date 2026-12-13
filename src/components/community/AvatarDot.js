// Emoji avatar used in leaderboard rows and champion chips.
export default function AvatarDot({ gender, role, size = 32 }) {
  const emoji = gender === 'male' && role === 'mentor' ? '👨‍🏫'
    : gender === 'female' && role === 'mentor' ? '👩‍🏫'
    : gender === 'female' ? '👩‍🎓' : '👨‍🎓';
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', background: '#EFE6D6', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, flexShrink: 0 }}>
      {emoji}
    </span>
  );
}
