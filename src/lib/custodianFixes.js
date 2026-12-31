// Extracts the latest active custodian fix per field from a word's variants.
// Custodian fixes (saved via POST /api/review/fix with payload.fix === true)
// take effect immediately and supersede the original AI draft — no community
// upvotes required.
export function latestCustodianFixes(variants) {
  if (!Array.isArray(variants) || variants.length === 0) return null;
  const byField = {};
  for (const v of variants) {
    if (!v?.payload?.fix) continue;
    const field = v.payload.field || v.variant_type;
    const value = typeof v.payload.proposedValue === "string" ? v.payload.proposedValue.trim() : "";
    if (!value) continue;
    if (field !== "spelling" && field !== "romanisation" && field !== "definition") continue;
    const prev = byField[field];
    const ts = v.created_at ? new Date(v.created_at).getTime() : 0;
    const prevTs = prev?.created_at ? new Date(prev.created_at).getTime() : -1;
    if (!prev || ts >= prevTs) {
      byField[field] = v;
    }
  }
  return Object.keys(byField).length > 0 ? byField : null;
}

// Applies active custodian fixes on top of a dictionary.json entry, returning
// a new entry object whose primary characters, romanisation, and English
// meaning reflect the custodian's authoritative fix.
export function applyCustodianFixes(entry, variants) {
  if (!entry) return entry;
  const fixes = latestCustodianFixes(variants);
  if (!fixes) return entry;

  const origTrad = entry.headword?.traditional || "";
  const origRom = entry.headword?.romanized || "";
  const origEng = entry.definitions?.[0]?.english || "";

  const nextTrad = fixes.spelling?.payload?.proposedValue?.trim() || origTrad;
  const nextRom = fixes.romanisation?.payload?.proposedValue?.trim() || origRom;
  const nextEng = fixes.definition?.payload?.proposedValue?.trim() || origEng;

  const headword = {
    ...(entry.headword || {}),
    traditional: nextTrad,
    romanized: nextRom,
  };

  let definitions = entry.definitions;
  if (fixes.definition && Array.isArray(entry.definitions) && entry.definitions.length > 0) {
    definitions = [
      { ...entry.definitions[0], english: nextEng },
      ...entry.definitions.slice(1),
    ];
  }

  let pronunciations = entry.pronunciations;
  if (fixes.romanisation && Array.isArray(entry.pronunciations) && entry.pronunciations.length > 0) {
    pronunciations = entry.pronunciations.map((pr, idx) =>
      idx === 0 || pr.romanization === origRom
        ? { ...pr, romanization: nextRom }
        : pr
    );
  }

  const latestAny = Object.values(fixes).sort(
    (a, b) => (new Date(b.created_at || 0).getTime()) - (new Date(a.created_at || 0).getTime())
  )[0];

  return {
    ...entry,
    headword,
    definitions,
    pronunciations,
    custodianFix: {
      by: latestAny?.contributor_name || null,
      fields: Object.keys(fixes),
      original: { traditional: origTrad, romanized: origRom, english: origEng },
    },
  };
}

// Applies active custodian fixes to a full array of dictionary entries.
export function applyCustodianFixesToList(words, variantsByWordId) {
  if (!Array.isArray(words) || !variantsByWordId) return words;
  let changed = false;
  const next = words.map(w => {
    const patched = applyCustodianFixes(w, variantsByWordId[w.id]);
    if (patched !== w) changed = true;
    return patched;
  });
  return changed ? next : words;
}
