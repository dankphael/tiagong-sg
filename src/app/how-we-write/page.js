import Link from "next/link";

// "How we write dialects": the CLO's text (ops/linguistics/how-we-write-dialects.md,
// #104), set in large type for older readers. Linked from /about, the
// word pop-up's spelling line and the recording screens.

const SYSTEMS = [
  { dialect: "Hokkien", system: "Tâi-lô", source: "the Taiwan Ministry of Education system", example: "食飽未", exampleRom: "tsia̍h-pá--buē", tones: "marks over the vowel: á à â ā a̍", note: "Hokkien uses tone marks only, never tone numbers." },
  { dialect: "Cantonese", system: "Jyutping", source: "the Linguistic Society of Hong Kong system", example: "唔該", exampleRom: "m4 goi1", tones: "numbers 1 to 6" },
  { dialect: "Teochew", system: "Peng'im", source: "the Guangdong system", example: "多謝", exampleRom: "zoi7 sia7", tones: "numbers 1 to 8" },
  { dialect: "Hakka", system: "Meixian Hakka spelling", source: "the Guangdong system", example: "食飯", exampleRom: "sed6 fan4", tones: "numbers 1 to 6" },
  { dialect: "Hainanese", system: "No standard yet", source: "for now we record first and spell later", example: "你好", exampleRom: "needs a speaker", tones: "none yet" },
];

export default function HowWeWritePage() {
  return (
    <article className="hww">
      <h1 className="hww-title">How we write dialects</h1>
      <p className="hww-lede">
        You don&apos;t need to know any of this to help. <strong>Your recording matters most.</strong>{" "}A checker can add the spelling afterwards.
      </p>

      <section aria-labelledby="hww-parts">
        <h2 id="hww-parts">How we write each word</h2>
        <p>Every word has three parts:</p>
        <ol className="hww-parts">
          <li>
            <strong>Chinese characters.</strong>{" "}We use traditional characters (<span lang="zh-Hant">阿嬤, 食飽未</span>) as the main form, and the site works out the simplified form for you. The simplified form is always the same word, never a Mandarin word with the same meaning.
          </li>
          <li>
            <strong>A spelling of the sound</strong>{" "}(the romanisation), with the tone. Each dialect has one system, listed below. The tone is part of the word, so we always write it.
          </li>
          <li><strong>The meaning in English.</strong></li>
        </ol>
      </section>

      <section aria-labelledby="hww-systems">
        <h2 id="hww-systems">One system per dialect</h2>
        <ul className="hww-systems">
          {SYSTEMS.map(s => (
            <li key={s.dialect} className="hww-system">
              <h3>{s.dialect}</h3>
              <p><strong>{s.system}</strong>{" "}({s.source})</p>
              <p className="hww-example">
                <span lang="zh-Hant" className="hww-zh">{s.example}</span> <span className="hww-rom">{s.exampleRom}</span>
              </p>
              <p className="hww-tones">Tones: {s.tones}</p>
              {s.note && <p>{s.note}</p>}
            </li>
          ))}
        </ul>
        <p>
          <strong>Singapore spellings.</strong>{" "}Most of us know words as &ldquo;jiak png&rdquo;, &ldquo;ho seh bo&rdquo; or &ldquo;mo man tai&rdquo;, not in any of these systems. Hokkien and Cantonese words can also store these everyday spellings, so search finds a word however you type it. They are extra; they never replace the standard spelling.
        </p>
        <p>
          <strong>Hakka and Teochew differ from town to town.</strong>{" "}Singapore Hakka families come from Meixian, Dabu, Huiyang, Hopo and more, and Teochew differs between Chaozhou, Shantou, Chaoyang and other towns. Write the word the way your family says it, and if you know where your family came from, add it. Different versions are welcome; they&apos;re kept side by side and none is &ldquo;wrong&rdquo;.
        </p>
      </section>

      <section aria-labelledby="hww-chars">
        <h2 id="hww-chars">Rules for characters</h2>
        <ul className="hww-rules">
          <li><strong>Menus and buttons use simplified characters,</strong>{" "}as taught in Singapore schools. Dialect words use traditional characters as the main form. The <span lang="zh-Hant">聽G / S講</span> seal is our emblem, so it always stays in traditional characters.</li>
          <li><strong>Use the dialect&apos;s own word,</strong>{" "}not the Mandarin one. Teochew porridge is <span lang="zh-Hant">糜</span>, not <span lang="zh-Hant">粥</span>; Cantonese &ldquo;don&apos;t have&rdquo; is <span lang="zh-Hant">冇</span>, not <span lang="zh-Hant">沒有</span>.</li>
          <li><strong>Don&apos;t invent characters that only sound alike.</strong>{" "}Many dialect and Singlish words have no agreed characters (wah piang). Then we leave the characters empty, which is better than a guess like <span lang="zh-Hant">我評</span>.</li>
          <li><strong>Loanwords stay as they are.</strong>{" "}Words from Malay or English (kopi, sabun, bas) are written in the spelling your family uses, with no characters needed.</li>
        </ul>
      </section>

      <section aria-labelledby="hww-labels">
        <h2 id="hww-labels">What &ldquo;AI draft&rdquo;, &ldquo;Unchecked&rdquo; and &ldquo;Checked&rdquo; mean</h2>
        <dl className="hww-labels">
          <dt><span className="draft-badge">AI draft</span></dt>
          <dd>A computer wrote it. It may be wrong. Please record or correct it.</dd>
          <dt><span className="draft-badge">Unchecked</span></dt>
          <dd>We have no reliable source for it yet (most Hainanese words today).</dd>
          <dt><span className="hww-checked">Checked</span></dt>
          <dd>A native speaker on our checking team has listened and confirmed it. Only native speakers can mark a word as checked.</dd>
        </dl>
      </section>

      <section aria-labelledby="hww-record" className="hww-record">
        <h2 id="hww-record">Not sure? Just record</h2>
        <p>If you don&apos;t know how to spell a word, record it and type the characters and the English. That&apos;s enough. A checker will add the spelling.</p>
        <Link href="/contribute?mode=record" className="btn-primary hww-cta">Record a word</Link>
      </section>
    </article>
  );
}
