// Page-title signboard modelled on the carved, gold-leafed boards above
// clan-association doorways. Pure CSS (see .signboard in globals.css) so it
// stays crisp at any width and needs no image request.
//
//   <Signboard chinese="词典" title="Dictionary" eyebrow="Search 5 dialects">
//     Optional subtitle text.
//   </Signboard>
//
// `as` sets the title element (h1 by default; pass "h2" when the page already
// has an h1). `tone="lacquer"` swaps the dark wood for red lacquer.
export default function Signboard({ chinese, title, eyebrow, children, as: Title = "h1", tone = "wood", align = "center", className = "" }) {
  return (
    <header className={`signboard signboard--${tone} signboard--${align} ${className}`.trim()}>
      {eyebrow && <div className="signboard-eyebrow">{eyebrow}</div>}
      {chinese && <div className="signboard-cn" lang="zh">{chinese}</div>}
      <Title className="signboard-title">{title}</Title>
      {children && <div className="signboard-sub">{children}</div>}
    </header>
  );
}
