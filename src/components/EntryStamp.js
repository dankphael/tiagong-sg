import { dialects } from "@/data/staticData";
import { categoryName } from "@/components/DictionaryFilters";
import { isDraftEntry } from "@/components/ui";
import { topPronunciation } from "@/components/HearItButton";
import { isChecked } from "@/lib/useCheckStatus";

// One quiet line about a dictionary entry: 福 HOK · Greetings · AI draft.
// Two facts, two labels: a recorded word can still be an unchecked draft.
// `short` uses three letters for the dialect (the full name is still read out).
export default function EntryStamp({ word, checkStatus, short = false }) {
  const dialect = dialects.find(d => d.id === word.dialect);
  const facts = [[categoryName(word.category), "topic"]];
  if (word.isCommunity) facts.push(["Community"]);
  if (topPronunciation(word.variants)) facts.push(["Real voice", "jade"]);
  if (checkStatus?.speakers) facts.push([isChecked(checkStatus) ? "Checked" : "Checked by 1 speaker", "jade"]);
  else if (isDraftEntry(word)) facts.push(["AI draft"]);
  return (
    <p className="entry-stamp">
      <span className="entry-dialect" style={{ color: dialect?.color }}>
        {dialect && <b lang="zh" aria-hidden>{dialect.seal || [...dialect.chinese][0]}</b>}
        {short ? <><span aria-hidden>{word.dialectName.slice(0, 3).toUpperCase()}</span><span className="sr-only">{word.dialectName}</span></> : word.dialectName}
      </span>
      {facts.map(([label, tone]) => <span key={label} className={tone && (tone === "topic" ? "entry-topic" : `stamp--${tone}`)}>{" "}<span>· {label}</span></span>)}
    </p>
  );
}
