// The five icons of the design prescription, drawn inline so they take the
// colour of the text beside them. Originals: public/icons/icon-*.svg.
// Always decorative: the words next to them say what they mean.

function Icon({ size = 20, children, ...rest }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} {...rest} aria-hidden="true">
      {children}
    </svg>
  );
}

// A recording held for a check.
export const ClockIcon = props => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);
export const RecordMicIcon = props => (
  <Icon {...props}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0" />
    <line x1="12" y1="18" x2="12" y2="21" />
    <line x1="8" y1="21" x2="16" y2="21" />
  </Icon>
);

export const HearAudioIcon = props => (
  <Icon {...props}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.8 5.2a9.5 9.5 0 0 1 0 13.6" />
  </Icon>
);

export const FamilyLinkIcon = props => (
  <Icon {...props}>
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    <path d="M10 10.5a1.5 1.5 0 1 1 3 0v2a1.5 1.5 0 0 1-3 0z" />
    <path d="M8 12a3.5 3.5 0 0 0 7 0" />
  </Icon>
);

export const VerifiedVoiceIcon = props => (
  <Icon {...props}>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="m8 12.5 2.7 2.7L16.5 9.5" />
  </Icon>
);

export const AiDraftIcon = props => (
  <Icon {...props}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
  </Icon>
);
