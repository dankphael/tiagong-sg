import { PenLine } from "lucide-react";
import { dialects } from "@/data/staticData";
import { categoryName } from "@/components/DictionaryFilters";
import { isDraftEntry } from "@/components/ui";
import { topPronunciation } from "@/lib/topVoice";
import { isChecked } from "@/lib/useCheckStatus";

// What we say about an entry besides its dialect: [label, kind].
// Two facts, two labels: a recorded word can still be an unchecked draft.
function entryFacts(word, checkStatus) {
  const facts = [[categoryName(word.category), "topic"]];
  if (word.isCommunity) facts.push(["Community"]);
  if (topPronunciation(word.variants)) facts.push(["Real voice", "jade"]);
  if (checkStatus?.speakers) facts.push([isChecked(checkStatus) ? "Checked" : "Checked by 1 speaker", "jade"]);
  else if (word.custodianFix) facts.push(["Custodian fixed", "jade"]);
  else if (isDraftEntry(word)) facts.push(["AI draft", "draft"]);
  return facts;
}

// One quiet line about the open entry: 福 Hokkien · Greetings · AI draft.
export default function EntryStamp({ word, checkStatus }) {
  const dialect = dialects.find(d => d.id === word.dialect);
  const facts = entryFacts(word, checkStatus);
  return (
    <p className="entry-stamp">
      <span className="entry-dialect" style={{ color: dialect?.color }}>
        {dialect && <b lang="zh" aria-hidden>{dialect.seal || [...dialect.chinese][0]}</b>}
        {word.dialectName}
      </span>
      {facts.map(([label, tone]) => <span key={label} className={tone === "jade" ? "stamp--jade" : undefined}>{" "}<span>· {label}</span></span>)}
    </p>
  );
}

// The same facts as tags, on top of a card in the dictionary list.
export function EntryTags({ word, checkStatus }) {
  const dialect = dialects.find(d => d.id === word.dialect);
  return (
    <ul className="entry-tags">
      <li className="entry-tag entry-tag--dialect" style={{ "--tag-color": dialect?.color }}>{word.dialectName}</li>
      {entryFacts(word, checkStatus).map(([label, kind]) => (
        <li key={label} className={`entry-tag${kind ? ` entry-tag--${kind}` : ""}`}>{kind === "draft" && <PenLine size={14} aria-hidden />}{label}</li>
      ))}
    </ul>
  );
}
