// Everyday English words that mean the same, for dictionary search: typing
// any one in a row also finds entries whose meaning uses another. The
// dictionary says "Grandmother"; people type "grandma".
//
// To add one: put it in the row of a word the dictionary already uses, in
// lower case. Only true equivalents, never "related" words: home / house and
// street / road are left out on purpose (CLO), because the dictionary has 屋企
// and 街路 but no entry for the building or for 路. Plurals are
// handled by the search (egg / eggs). scripts/test-spelling-search.mjs fails
// if a row finds nothing in the dictionary, or a word is in two rows.
export const SEARCH_SYNONYMS = [
  // Family and people
  ["grandmother", "grandma", "granny", "gran", "nana"],
  ["grandfather", "grandpa", "granddad", "grandad", "gramps"],
  ["mother", "mum", "mom", "mummy", "mommy", "mama"],
  ["father", "dad", "daddy", "papa"],
  ["child", "kid", "children"],
  ["grandchild", "grandkid", "grandchildren"],
  ["older brother", "elder brother", "big brother"],
  ["older sister", "elder sister", "big sister"],
  ["younger brother", "little brother"],
  ["younger sister", "little sister"],
  ["aunt", "auntie", "aunty"],
  ["husband", "hubby"],
  ["old person", "old people", "old folks", "old man", "old woman", "old lady", "elderly", "senior citizen"],
  ["young person", "young people", "youngster"],
  ["woman", "women", "lady"],
  ["man", "men"],
  ["neighbor", "neighbour"],
  ["colleague", "coworker", "co worker"],
  ["police", "policeman", "policewoman", "cop"],
  ["firefighter", "fireman"],
  // Greetings and manners
  ["hello", "hi"],
  ["goodbye", "good bye", "bye", "bye bye"],
  ["good night", "goodnight"],
  ["thank you", "thanks", "thank u"],
  ["you're welcome", "you are welcome"],
  // Food and drink
  ["delicious", "tasty", "yummy"],
  ["shrimp", "prawn"],
  ["tofu", "bean curd", "beancurd"],
  ["soy sauce", "soya sauce"],
  ["tomato sauce", "ketchup"],
  ["chili", "chilli"],
  ["congee", "porridge"],
  ["vegetables", "veggie", "veg"],
  ["wonton", "wanton"],
  ["hawker centre", "hawker center", "food centre", "food center"],
  ["takeaway", "take away", "takeout", "take out", "tapow", "tapau", "dabao"],
  // Body and feelings
  ["stomach", "belly", "tummy"],
  ["tooth", "teeth"],
  ["foot", "feet"],
  ["ache", "pain", "painful", "sore"],
  ["afraid", "scared", "frightened"],
  ["happy", "glad"],
  ["pretty", "beautiful"],
  ["stinky", "smelly"],
  ["tired", "exhausted"],
  // Home, money and getting around
  ["bathe", "bath", "shower", "take a bath", "take a shower"],
  ["wake up", "get up"],
  ["shop", "store"],
  ["airplane", "aeroplane", "plane"],
  ["taxi", "cab"],
  ["mrt", "subway", "metro"],
  ["bicycle", "bike"],
  ["parking lot", "car park", "carpark"],
  ["telephone", "phone"],
  ["tv", "television"],
  ["salary", "wage"],
  ["red packet", "ang pow", "angpow", "ang bao", "angbao", "hongbao"],
  ["expensive", "costly", "pricey"],
  ["holiday", "vacation"],
];
