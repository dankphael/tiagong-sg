// One definition of "how many words are in the dictionary", shared by
// /about, /community and /dictionary so the pages agree.
//
// It counts entries in public/dictionary.json (the list AppProvider loads
// as `apiWords`). Lesson phrases in staticData are lesson content, not
// dictionary entries, so they are not counted; withdrawn entries leave
// dictionary.json (see the withdraw script), so they drop out by themselves.
export function dictionaryWordCount(apiWords) {
  return Array.isArray(apiWords) ? apiWords.length : 0;
}

// 1377 -> "1,377", the way every page shows counts.
export function formatCount(n) {
  return Number(n || 0).toLocaleString("en-SG");
}
