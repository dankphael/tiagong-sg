// A page's title, straight on the paper over a double rule. Replaces the old
// dark signboard. The title is the page's only <h1>; Chinese sits beside it.
//
//   <Masthead title="Dictionary" chinese="词典"
//     action={<Link href="/contribute?type=new_word" className="btn-text-rule">+ Submit a word →</Link>}>
//     One line about the page.
//   </Masthead>
//
// If underlined tabs (.tabs) come next, they sit on the same rule.
// No hooks, so server components can use it.
export default function Masthead({ title, chinese, action, children, className = "" }) {
  return (
    <header className={`masthead ${className}`.trim()}>
      <div className="masthead-row">
        <h1 className="masthead-title">
          {title}{chinese && <>{" "}<span className="masthead-cn" lang="zh-Hans">{chinese}</span></>}
        </h1>
        {action}
      </div>
      {children && <div className="masthead-sub">{children}</div>}
    </header>
  );
}
