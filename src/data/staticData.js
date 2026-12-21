// Static data constants for tiagongSG
// Auto-extracted from page.js — do not edit manually

export const dialects = [
  {
    id: "hokkien",
    name: "Hokkien",
    chinese: "福建话",
    seal: "福",
    color: "#A3271F",
    accent: "#C4473D",
    bg: "#F8E9E4",
    origin: "Fujian Province",
    speakers: "~39% of Chinese Singaporeans are of Hokkien descent (Census 2020)",
    icon: "🏮",
    description: "The most widely spoken dialect in Singapore, brought by immigrants from Fujian province.",
  },
  {
    id: "cantonese",
    name: "Cantonese",
    chinese: "广东话",
    seal: "广",
    color: "#6E2E4F",
    accent: "#8F4A6C",
    bg: "#F3E8EC",
    origin: "Guangdong Province",
    speakers: "~14% of Chinese Singaporeans are of Cantonese descent (Census 2020)",
    icon: "🎎",
    description: "From Guangdong and Hong Kong, and long heard around Singapore's Chinatown. Many of us know it from Hong Kong films and songs.",
  },
  {
    id: "teochew",
    name: "Teochew",
    chinese: "潮州话",
    seal: "潮",
    color: "#2F6B5A",
    accent: "#4A8A76",
    bg: "#E6EFEA",
    origin: "Chaozhou, Guangdong",
    speakers: "~19% of Chinese Singaporeans are of Teochew descent (Census 2020)",
    icon: "🍵",
    description: "Spoken by Teochew people who settled along the coast; closely related to Hokkien.",
  },
  {
    id: "hakka",
    name: "Hakka",
    chinese: "客家话",
    seal: "客",
    color: "#845A15",
    accent: "#B8893B",
    bg: "#F5EDDC",
    origin: "Various southern provinces",
    speakers: "~9% of Chinese Singaporeans are of Hakka descent (Census 2020)",
    icon: "🌾",
    description: "Hakka (客家) means 'guest families': communities who moved often and kept their language wherever they went.",
  },
  {
    id: "hainanese",
    name: "Hainanese",
    chinese: "海南话",
    seal: "海",
    color: "#2E5E7E",
    accent: "#4C7D9C",
    bg: "#E5EDF2",
    origin: "Hainan Island",
    speakers: "~6% of Chinese Singaporeans are of Hainanese descent (Census 2020)",
    icon: "🌊",
    description: "Spoken by immigrants from Hainan Island, home of the kopitiam coffee and Hainanese chicken rice we all grew up with.",
  },
];


// Interest tags used in match preferences (profile form, matching engine, chat icebreakers)
export const interestTags = [
  { id: "food", label: "Food", emoji: "🍜" },
  { id: "history", label: "History", emoji: "📜" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "mahjong", label: "Mahjong", emoji: "🀄" },
  { id: "cooking", label: "Cooking", emoji: "🍳" },
  { id: "opera", label: "Chinese Opera", emoji: "🎭" },
  { id: "kopitiam", label: "Kopitiam Culture", emoji: "☕" },
  { id: "family_stories", label: "Family Stories", emoji: "👪" },
  { id: "travel", label: "Travel", emoji: "✈️" },
  { id: "gardening", label: "Gardening", emoji: "🌱" },
  { id: "movies_tv", label: "Movies & TV", emoji: "🎬" },
  { id: "games", label: "Games", emoji: "🎲" },
];

export const huayKuan = [
  {
    id: "shhk",
    name: "Singapore Hokkien Huay Kuan",
    shortName: "SHHK",
    dialect: "hokkien",
    dialectLabel: "Hokkien (Fujian)",
    founded: 1840,
    members: "5,000+",
    color: "#A3271F",
    icon: "🏮",
    pin: { x: 367, y: 132 },
    address: "5 Sennett Road, Singapore 466781",
    tel: ["+65 6222 8212 (Main)", "+65 6589 9500 (Cultural Academy)"],
    website: "shhk.com.sg",
    websiteUrl: "http://shhk.com.sg",
    email: "membership@shhk.com.sg",
    description: "The oldest and largest Chinese clan association in Singapore, founded in 1840 on the grounds of the Thian Hock Keng Temple. It now has over 5,000 members and runs pre-schools, cultural academies, and arts programmes. It relocated its headquarters from Telok Ayer to Sennett Road in 2014 — the first move in 174 years.",
  },
  {
    id: "teochew",
    name: "Teochew Poit Ip Huay Kuan",
    shortName: "Poit Ip",
    dialect: "teochew",
    dialectLabel: "Teochew (Chaozhou)",
    founded: 1929,
    members: "~5,000",
    color: "#2F6B5A",
    icon: "🍵",
    pin: { x: 330, y: 128 },
    address: "563A Balestier Road, Singapore 329879",
    tel: ["+65 6738 2691"],
    fax: "+65 6738 6937",
    whatsapp: "+65 9653 7718",
    email: "poitip@teochew.sg",
    website: "teochew.sg",
    websiteUrl: "http://teochew.sg",
    hours: "Mon–Fri, 9AM–6PM · Closed weekends & PH",
    description: "Established in 1929, Poit Ip refers to the eight Teochew districts of Guangdong province. It has approximately 5,000 members as of 2022 and maintains close ties with Ngee Ann Kongsi.",
  },
  {
    id: "kwangtung",
    name: "Singapore Kwangtung Hui Kuan",
    shortName: "Kwangtung",
    dialect: "cantonese",
    dialectLabel: "Cantonese (Guangdong)",
    founded: 1937,
    color: "#8E44AD",
    icon: "🎎",
    pin: { x: 308, y: 170 },
    address: "151 Chin Swee Road, #15-01 Manhattan House, Singapore 169876",
    tel: ["+65 6735 5216"],
    fax: "+65 6235 4681",
    email: "skthk@singnet.com.sg",
    website: "skthk.sg",
    websiteUrl: "http://skthk.sg",
    description: "Founded in 1937, it serves Chinese from Guangdong province and represents a community that speaks Cantonese, Teochew, Hainanese, and Hakka. It is one of the founding members of the Singapore Federation of Chinese Clan Associations (SFCCA).",
  },
  {
    id: "hakka",
    name: "Nanyang Hakka Federation",
    shortName: "NHF",
    dialect: "hakka",
    dialectLabel: "Hakka (Kejia)",
    color: "#7A5718",
    icon: "🌾",
    pin: { x: 322, y: 179 },
    address: "20 Peck Seah Street, Singapore 079312",
    tel: ["+65 6221 0605", "+65 6222 6590"],
    fax: "+65 6221 6898",
    email: "nykcg@singnet.com.sg",
    website: "nhf.sg",
    websiteUrl: "http://nhf.sg",
    description: "The Hakka association (also known as Nanyang Khek Community Guild), representing approximately 8% of Singapore's Chinese population, is headquartered at Peck Seah Street in Tanjong Pagar.",
  },
  {
    id: "hainanese",
    name: "Singapore Hainan Hwee Kuan",
    shortName: "Hainan HK",
    dialect: "hainanese",
    dialectLabel: "Hainanese",
    founded: 1854,
    color: "#1A7EA6",
    icon: "🌊",
    pin: { x: 355, y: 162 },
    address: "47 Beach Road, Singapore 189683",
    tel: ["+65 6336 0682"],
    description: "One of the oldest registered societies in Singapore, founded in 1854 by clansmen from Qiongzhou (Hainan). Its name was officially changed from Kiung Chow Hwee Kuan to Hainan Hwee Kuan in 1994 to reflect the creation of Hainan province in China.",
  },
  {
    id: "foochow",
    name: "Singapore Foochow Association",
    shortName: "Foochow",
    dialect: "foochow",
    dialectLabel: "Fuzhou (Foochow / Hock Chew)",
    color: "#16A085",
    icon: "🏛️",
    pin: { x: 340, y: 152 },
    address: "21 Tyrwhitt Road, #04-01 Foochow Building, Singapore 207530",
    tel: ["+65 6293 9852"],
    hallRental: ["+65 6396 5295", "+65 6293 4666"],
    fax: "+65 6292 7886",
    email: "sfa@foochow.org",
    website: "foochow.org",
    websiteUrl: "http://foochow.org",
    description: "The association for the Fuzhou-speaking community, housed in the Foochow Building on Tyrwhitt Road in Jalan Besar.",
  },
];


export const lessons = {
  hokkien: {
    greetings: [
      { phrase: "lí-hó", chinese: "你好", meaning: "Hello / How are you?", romanisation: "lee ho" },
      { phrase: "tsia̍h-pá-buē?", chinese: "食饱未？", meaning: "Have you eaten?", romanisation: "jia pa buay" },
      { phrase: "kiong-hí", chinese: "恭喜", meaning: "Congratulations", romanisation: "gong see" },
      { phrase: "sió-sim", chinese: "小心", meaning: "Be careful", romanisation: "sio sim" },
      { phrase: "pháinn-sè", chinese: "歹势", meaning: "Embarrassing / Sorry", romanisation: "pai seh" },
      { phrase: "hiann-tī", chinese: "兄弟", meaning: "Brothers / Buddies", romanisation: "hia di" },
      { phrase: "pîng-an", chinese: "平安", meaning: "Peace / Safe journey", romanisation: "peng an" },
      { phrase: "hó-ūn", chinese: "好运", meaning: "Good luck", romanisation: "ho un" },
      { phrase: "tshut-khì", chinese: "出去", meaning: "Go out / Exit", romanisation: "jut ki" },
      { phrase: "lāu-kong", chinese: "老公", meaning: "Husband", romanisation: "lo kong" },
    ],
    numbers: [
      { phrase: "tsi̍t", chinese: "一", meaning: "One", romanisation: "chit" },
      { phrase: "nn̄g", chinese: "兩", meaning: "Two", romanisation: "nng" },
      { phrase: "sann", chinese: "三", meaning: "Three", romanisation: "sann" },
      { phrase: "sì", chinese: "四", meaning: "Four", romanisation: "si" },
      { phrase: "gōo", chinese: "五", meaning: "Five", romanisation: "go" },
      { phrase: "la̍k", chinese: "六", meaning: "Six", romanisation: "lak" },
      { phrase: "tshit", chinese: "七", meaning: "Seven", romanisation: "chhit" },
      { phrase: "pueh", chinese: "八", meaning: "Eight", romanisation: "peh" },
      { phrase: "káu", chinese: "九", meaning: "Nine", romanisation: "kau" },
      { phrase: "tsa̍p", chinese: "十", meaning: "Ten", romanisation: "chap" },
      { phrase: "tsa̍p-it", chinese: "十一", meaning: "Eleven", romanisation: "chap it" },
      { phrase: "tsa̍p-jī", chinese: "十二", meaning: "Twelve", romanisation: "chap ji" },
      { phrase: "tsa̍p-sann", chinese: "十三", meaning: "Thirteen", romanisation: "chap sann" },
      { phrase: "jī-tsa̍p", chinese: "二十", meaning: "Twenty", romanisation: "ji chap" },
      { phrase: "sann-tsa̍p", chinese: "三十", meaning: "Thirty", romanisation: "sann chap" },
      { phrase: "sì-tsa̍p", chinese: "四十", meaning: "Forty", romanisation: "si chap" },
      { phrase: "la̍k-tsa̍p", chinese: "六十", meaning: "Sixty", romanisation: "lak chap" },
      { phrase: "tshit-tsa̍p", chinese: "七十", meaning: "Seventy", romanisation: "chhit chap" },
      { phrase: "pueh-tsa̍p", chinese: "八十", meaning: "Eighty", romanisation: "peh chap" },
      { phrase: "tsi̍t-pah", chinese: "一百", meaning: "One hundred", romanisation: "it pah" },
      { phrase: "nn̄g-pah", chinese: "两百", meaning: "Two hundred", romanisation: "ji pah" },
      { phrase: "tsi̍t-bān", chinese: "一万", meaning: "Ten thousand", romanisation: "it ban" },
      { phrase: "tsi̍t-pái", chinese: "一次", meaning: "Once / One time", romanisation: "chit pai" },
      { phrase: "nn̄g-pái", chinese: "两次", meaning: "Twice / Two times", romanisation: "nng pai" },
      { phrase: "tsi̍t-tiám", chinese: "一点", meaning: "One o'clock / A little", romanisation: "chit diam" },
      { phrase: "nn̄g-tiám", chinese: "两点", meaning: "Two o'clock", romanisation: "ji diam" },
      { phrase: "sann-tiám", chinese: "三点", meaning: "Three o'clock", romanisation: "sann diam" },
      { phrase: "tsi̍t-lé-pài", chinese: "一礼拜", meaning: "One week", romanisation: "chit le pai" },
      { phrase: "nn̄g-lé-pài", chinese: "两礼拜", meaning: "Two weeks", romanisation: "ji le pai" },
      { phrase: "sann-gue̍h", chinese: "三月", meaning: "March", romanisation: "sann geh" },
      { phrase: "sì-gue̍h", chinese: "四月", meaning: "April", romanisation: "si geh" },
      { phrase: "gōo-gue̍h", chinese: "五月", meaning: "May", romanisation: "go geh" },
      { phrase: "la̍k-gue̍h", chinese: "六月", meaning: "June", romanisation: "lak geh" },
      { phrase: "tshit-gue̍h", chinese: "七月", meaning: "July / Ghost month", romanisation: "chhit geh" },
      { phrase: "pueh-gue̍h", chinese: "八月", meaning: "August", romanisation: "peh geh" },
      { phrase: "káu-gue̍h", chinese: "九月", meaning: "September", romanisation: "kau geh" },
      { phrase: "tsa̍p-gue̍h", chinese: "十月", meaning: "October", romanisation: "chap geh" },
      { phrase: "tsa̍p-it-gue̍h", chinese: "十一月", meaning: "November", romanisation: "chap it geh" },
      { phrase: "tsa̍p-jī-gue̍h", chinese: "十二月", meaning: "December", romanisation: "chap ji geh" },
      { phrase: "tsi̍t-nî", chinese: "一年", meaning: "One year", romanisation: "chit ni" },
    ],
    food: [
      { phrase: "mī", chinese: "面", meaning: "Noodles", romanisation: "mee" },
      { phrase: "pn̄g", chinese: "饭", meaning: "Rice", romanisation: "pung" },
      { phrase: "ko-pi", chinese: "咖啡", meaning: "Coffee", romanisation: "ko-pee" },
      { phrase: "bah-kut-tê", chinese: "肉骨茶", meaning: "Pork rib soup", romanisation: "bah kut teh" },
      { phrase: "tshá-bí-hún", chinese: "炒米粉", meaning: "Fried rice vermicelli", romanisation: "char bee hoon" },
      { phrase: "tê", chinese: "茶", meaning: "Tea", romanisation: "teh" },
      { phrase: "loo-bi", chinese: "卤面", meaning: "Braised noodles", romanisation: "lor mee" },
      { phrase: "pán-mī", chinese: "板面", meaning: "Hand-cut noodles", romanisation: "ban mian" },
      { phrase: "tshá-kué-tiâu", chinese: "炒粿条", meaning: "Fried flat noodles", romanisation: "char kway teow" },
      { phrase: "ba̍h-tshoo-bí", chinese: "肉碎面", meaning: "Minced pork noodles", romanisation: "bak chor mee" },
      { phrase: "tshài-thâu-kué", chinese: "菜头粿", meaning: "Carrot cake", romanisation: "chai tow kway" },
      { phrase: "oo-ah-bi-sua", chinese: "蚵仔面线", meaning: "Oyster vermicelli", romanisation: "or ah mee sua" },
      { phrase: "po̍h-piánn", chinese: "薄饼", meaning: "Fresh spring roll", romanisation: "popiah" },
      { phrase: "âng-ku-kué", chinese: "红龟粿", meaning: "Red tortoise cake", romanisation: "ang ku kueh" },
      { phrase: "pn̄g-kué", chinese: "饭粿", meaning: "Rice dumpling cake", romanisation: "pung kueh" },
      { phrase: "tio-tsioo-bue", chinese: "潮州糜", meaning: "Teochew style congee", romanisation: "teow jew muay" },
      { phrase: "ōo-nî", chinese: "芋泥", meaning: "Yam paste dessert", romanisation: "or nee" },
      { phrase: "tāu-suàn", chinese: "豆爽", meaning: "Split mung bean dessert", romanisation: "tau suan" },
      { phrase: "go-ring-pi-sang", chinese: "炸香蕉", meaning: "Fried banana fritter", romanisation: "goreng pisang" },
      { phrase: "bak-tsiann", chinese: "肉粽", meaning: "Savoury rice dumpling", romanisation: "bak zhang" },
      { phrase: "sún-kué", chinese: "笋粿", meaning: "Bamboo shoot dumpling", romanisation: "soon kueh" },
      { phrase: "bi-tshai-bak", chinese: "米苔目", meaning: "Rice noodle in soup", romanisation: "bee tai bak" },
      { phrase: "oo-luak", chinese: "蚝烙", meaning: "Oyster omelette", romanisation: "or luak" },
      { phrase: "kiâm-tshài", chinese: "咸菜", meaning: "Salted vegetables", romanisation: "kiam chai" },
      { phrase: "te-kah", chinese: "猪脚", meaning: "Pig's trotter", romanisation: "ter kah" },
      { phrase: "png-kah", chinese: "饭脚", meaning: "Side dish with rice", romanisation: "pung kah" },
      { phrase: "tāu-hū", chinese: "豆腐", meaning: "Tofu / Bean curd", romanisation: "tau hu" },
      { phrase: "tāu-kuann", chinese: "豆干", meaning: "Firm tofu", romanisation: "tau kwa" },
      { phrase: "him-tshim-ping", chinese: "咸煎饼", meaning: "Savoury fried pastry", romanisation: "him jim peng" },
      { phrase: "oo-hî", chinese: "乌鱼", meaning: "Mullet fish", romanisation: "oo ah" },
      { phrase: "hî", chinese: "鱼", meaning: "Fish", romanisation: "hu" },
      { phrase: "bah", chinese: "肉", meaning: "Meat / Pork", romanisation: "bak" },
      { phrase: "ai-kio", chinese: "爱咬", meaning: "Crispy / Chewy texture", romanisation: "ai kio" },
      { phrase: "kiâm", chinese: "咸", meaning: "Salty", romanisation: "him" },
      { phrase: "tinn", chinese: "甜", meaning: "Sweet", romanisation: "ti" },
      { phrase: "sng", chinese: "酸", meaning: "Sour", romanisation: "sng" },
      { phrase: "lua̍h", chinese: "辣", meaning: "Spicy", romanisation: "hiam" },
      { phrase: "khóo", chinese: "苦", meaning: "Bitter", romanisation: "ko" },
      { phrase: "ba̍h-png", chinese: "肉饭", meaning: "Braised pork rice", romanisation: "bah pung" },
      { phrase: "thng", chinese: "汤", meaning: "Soup / Broth", romanisation: "tng" },
      { phrase: "tshài", chinese: "菜", meaning: "Vegetables", romanisation: "chai" },
      { phrase: "n̄ng", chinese: "卵", meaning: "Egg", romanisation: "nng" },
      { phrase: "kue", chinese: "鸡", meaning: "Chicken", romanisation: "ke" },
      { phrase: "hê", chinese: "虾", meaning: "Prawns / Shrimp", romanisation: "hae" },
      { phrase: "hê-bí", chinese: "虾米", meaning: "Dried shrimp", romanisation: "hae bee" },
      { phrase: "bi-pok", chinese: "面薄", meaning: "Flat yellow noodles", romanisation: "mee pok" },
      { phrase: "kue-tio-tshunn", chinese: "粿条汤", meaning: "Rice noodle soup", romanisation: "kway teow soup" },
      { phrase: "te-tarik", chinese: "拉茶", meaning: "Pulled milk tea", romanisation: "teh tarik" },
    ],
  
    verbs: [
    { phrase: "tsia̍h", chinese: "食", meaning: "To eat", romanisation: "jiak" },
    { phrase: "lim", chinese: "饮", meaning: "To drink", romanisation: "lim" },
    { phrase: "khùn", chinese: "困", meaning: "To sleep", romanisation: "khun" },
    { phrase: "tsáu", chinese: "走", meaning: "To run / flee", romanisation: "chao" },
    { phrase: "lâi", chinese: "来", meaning: "To come", romanisation: "lai" },
    { phrase: "khì", chinese: "去", meaning: "To go", romanisation: "ki" },
    { phrase: "khuànn", chinese: "看", meaning: "To see / look", romanisation: "khuann" },
    { phrase: "kóng", chinese: "讲", meaning: "To speak / say", romanisation: "kong" },
    { phrase: "bé", chinese: "买", meaning: "To buy", romanisation: "bue" },
    { phrase: "tsò", chinese: "做", meaning: "To do / make", romanisation: "chor" },
    { phrase: "tha̍k", chinese: "读", meaning: "To read / study", romanisation: "thak" },
    { phrase: "siá", chinese: "写", meaning: "To write", romanisation: "sia" },
    { phrase: "tsò-kang", chinese: "做工", meaning: "To work", romanisation: "chor kang" },
    { phrase: "tshiò", chinese: "笑", meaning: "To laugh / smile", romanisation: "chiao" },
    { phrase: "khàu", chinese: "哭", meaning: "To cry", romanisation: "khao" },
    { phrase: "tsai", chinese: "知", meaning: "To know", romanisation: "chai" },
    { phrase: "bue-tsai", chinese: "唔知", meaning: "Don't know", romanisation: "m bat" },
    { phrase: "ài", chinese: "爱", meaning: "To want / need / love", romanisation: "ai" },
    { phrase: "ē-sái", chinese: "会使", meaning: "Can / may / possible", romanisation: "eh sai" },
    { phrase: "bē-sái", chinese: "袂使", meaning: "Cannot / not allowed", romanisation: "beh sai" },
    { phrase: "tán", chinese: "等", meaning: "To wait", romanisation: "thang" },
    { phrase: "hun", chinese: "分", meaning: "To divide / share", romanisation: "hun" },
    { phrase: "pàng", chinese: "放", meaning: "To put / release", romanisation: "pang" },
    { phrase: "tńg", chinese: "转", meaning: "To turn / return", romanisation: "tng" },
    { phrase: "khui", chinese: "开", meaning: "To open / turn on", romanisation: "khui" },
    { phrase: "kuè", chinese: "过", meaning: "To cross / pass", romanisation: "kue" },
    { phrase: "tshah", chinese: "插", meaning: "To plug in / insert", romanisation: "chah" },
    { phrase: "tsáu-bé", chinese: "走马", meaning: "To jog", romanisation: "chao beh" },
  ],
    family: [
    { phrase: "a-pâ", chinese: "阿爸", meaning: "Father", romanisation: "a pa" },
    { phrase: "a-bú", chinese: "阿母", meaning: "Mother", romanisation: "a bu" },
    { phrase: "a-kong", chinese: "阿公", meaning: "Grandfather (paternal)", romanisation: "a kong" },
    { phrase: "a-má", chinese: "阿妈", meaning: "Grandmother (paternal)", romanisation: "a ma" },
    { phrase: "tsí-muē", chinese: "姊妹", meaning: "Sisters", romanisation: "chi moe" },
    { phrase: "lāu-pē", chinese: "老爸", meaning: "Dad (colloquial)", romanisation: "lau pe" },
    { phrase: "ang", chinese: "翁", meaning: "Husband", romanisation: "ang" },
    { phrase: "bóo", chinese: "某", meaning: "Wife", romanisation: "boo" },
    { phrase: "kiánn", chinese: "囝", meaning: "Son / child", romanisation: "kiann" },
    { phrase: "sun-á", chinese: "孙仔", meaning: "Grandchild", romanisation: "sun a" },
    { phrase: "lāu-lâng", chinese: "老人", meaning: "Old person / elderly", romanisation: "lau lang" },
    { phrase: "pîng-iú", chinese: "朋友", meaning: "Friend", romanisation: "peng iu" },
    { phrase: "lāu-kong", chinese: "老公", meaning: "Husband (colloquial)", romanisation: "lau kong" },
    { phrase: "lāu-pô", chinese: "老婆", meaning: "Wife (colloquial)", romanisation: "lau po" },
    { phrase: "sin-niû", chinese: "新娘", meaning: "Bride", romanisation: "sin niu" },
    { phrase: "hū-bió", chinese: "父母", meaning: "Parents (formal)", romanisation: "hu bio" },
    { phrase: "kū-pē", chinese: "舅父", meaning: "Uncle (maternal)", romanisation: "koo pe" },
    { phrase: "kū-bú", chinese: "舅母", meaning: "Aunt (maternal)", romanisation: "koo bu" },
    { phrase: "pē-bú", chinese: "父母", meaning: "Parents", romanisation: "pe bu" },
    { phrase: "tuā-lâng", chinese: "大人", meaning: "Adult / elder", romanisation: "toa lang" },
    { phrase: "sè-hàn", chinese: "细汉", meaning: "Young / small", romanisation: "se han" },
    { phrase: "bó-kiánn", chinese: "母囝", meaning: "Mother and child", romanisation: "boo kiann" },
  ],
    emotions: [
    { phrase: "huann-hí", chinese: "欢喜", meaning: "Happy / joyful", romanisation: "hi hok" },
    { phrase: "iu-būn", chinese: "忧闷", meaning: "Worried / troubled", romanisation: "iu bun" },
    { phrase: "khiap-sì", chinese: "忸怩", meaning: "Embarrassed / ashamed", romanisation: "khiap si" },
    { phrase: "siū-khì", chinese: "受气", meaning: "Angry / upset", romanisation: "siu khi" },
    { phrase: "tsiok-hí", chinese: "足欢喜", meaning: "Very happy", romanisation: "chiok hi" },
    { phrase: "tsiok-siū", chinese: "足受", meaning: "Very angry", romanisation: "chiok siu" },
    { phrase: "thòng-khóo", chinese: "痛苦", meaning: "Painful / suffering", romanisation: "thong khoo" },
    { phrase: "sio-sim", chinese: "烧心", meaning: "Jealous", romanisation: "sio sim" },
    { phrase: "hó-sim", chinese: "好心", meaning: "Kind-hearted", romanisation: "ho sim" },
    { phrase: "pháinn-sim", chinese: "歹心", meaning: "Malicious / bad-hearted", romanisation: "phainn sim" },
    { phrase: "bô-sim", chinese: "无心", meaning: "Uninterested / careless", romanisation: "bo sim" },
    { phrase: "ài-thin", chinese: "爱天", meaning: "Naive / innocent", romanisation: "ai thinn" },
    { phrase: "tsiok-khì", chinese: "足气", meaning: "Furious", romanisation: "chiok khi" },
    { phrase: "bô-kò͘", chinese: "无告", meaning: "Hopeless / desperate", romanisation: "bo koo" },
    { phrase: "hí-ua̍t", chinese: "喜悦", meaning: "Delighted", romanisation: "hi iah" },
    { phrase: "lo-so", chinese: "啰嗦", meaning: "Annoying / naggy", romanisation: "lo so" },
    { phrase: "sim-kuann", chinese: "心肝", meaning: "Heart / feelings", romanisation: "sim kuann" },
    { phrase: "ài-jîn", chinese: "爱人", meaning: "Lover / beloved", romanisation: "ai lang" },
    { phrase: "siū-hāi", chinese: "受害", meaning: "To be wronged", romanisation: "siu thai" },
    { phrase: "hí-būn", chinese: "喜闷", meaning: "Bittersweet", romanisation: "hi bun" },
    { phrase: "kong-khai", chinese: "公开", meaning: "Open / public", romanisation: "kong koo" },
    { phrase: "kòo-ì", chinese: "故意", meaning: "Intentional / on purpose", romanisation: "koo i" },
  ],
    hawker: [
    { phrase: "ko-pi-tiàm", chinese: "咖啡店", meaning: "Coffee shop / kopitiam", romanisation: "ko-pee chiu" },
    { phrase: "tshài-tn̂g", chinese: "菜档", meaning: "Vegetable stall", romanisation: "chai tng" },
    { phrase: "bah-tn̂g", chinese: "肉档", meaning: "Meat stall", romanisation: "bah tng" },
    { phrase: "tsuí-kué", chinese: "水粿", meaning: "Steamed rice cake with preserved radish", romanisation: "chui koo" },
    { phrase: "tsháu-kó͘", chinese: "草粿", meaning: "Grass jelly dessert", romanisation: "chhao koo" },
    { phrase: "tāu-hū-thng", chinese: "豆腐汤", meaning: "Tofu soup", romanisation: "tau hu thng" },
    { phrase: "bí-hún", chinese: "米粉", meaning: "Rice vermicelli", romanisation: "bee hun" },
    { phrase: "kó͘-thng", chinese: "粿汤", meaning: "Rice cake soup", romanisation: "koo thng" },
    { phrase: "tshài-pn̄g", chinese: "菜饭", meaning: "Mixed vegetable rice", romanisation: "chai pung" },
    { phrase: "bah-pn̄g", chinese: "肉饭", meaning: "Braised pork rice", romanisation: "bah pung" },
    { phrase: "kué-tiâu", chinese: "粿条", meaning: "Flat rice noodles", romanisation: "kway tio" },
    { phrase: "hún-lō͘", chinese: "粉路", meaning: "Noodle dish (general)", romanisation: "hun loo" },
    { phrase: "tshài-thâu", chinese: "菜头", meaning: "Radish / turnip", romanisation: "chai thau" },
    { phrase: "tāu-á", chinese: "豆仔", meaning: "Beans / bean sprouts", romanisation: "tau a" },
    { phrase: "kiâm-tshài", chinese: "咸菜", meaning: "Salted vegetables", romanisation: "kiam chai" },
    { phrase: "tshài-póo", chinese: "菜脯", meaning: "Preserved radish", romanisation: "chai poo" },
    { phrase: "bah-kut-tê", chinese: "肉骨茶", meaning: "Bak kut teh", romanisation: "bah kut teh" },
    { phrase: "hê-bí", chinese: "虾米", meaning: "Dried shrimp", romanisation: "hae bee" },
    { phrase: "tāu-kuann", chinese: "豆干", meaning: "Firm tofu", romanisation: "tau koo" },
    { phrase: "bah-tsiann", chinese: "肉粽", meaning: "Bak zhang (rice dumpling)", romanisation: "bah chiang" },
    { phrase: "tshài-thng", chinese: "菜汤", meaning: "Vegetable soup", romanisation: "chai thng" },
    { phrase: "png-kah", chinese: "饭脚", meaning: "Side dish with rice", romanisation: "pung kah" },
    { phrase: "te-tarik", chinese: "拉茶", meaning: "Pulled milk tea", romanisation: "teh tarik" },
  ],
    travel: [
    { phrase: "tsáu-lōo", chinese: "走路", meaning: "To walk / travel on foot", romanisation: "chao loo" },
    { phrase: "tshia", chinese: "车", meaning: "Car / vehicle", romanisation: "chhia" },
    { phrase: "tshia-thâu", chinese: "车头", meaning: "Train station / bus stop", romanisation: "chhia thau" },
    { phrase: "hué-tshia-thâu", chinese: "火车头", meaning: "Train station", romanisation: "hoe thau" },
    { phrase: "lō͘-khì", chinese: "路去", meaning: "On the way / going", romanisation: "loo khi" },
    { phrase: "lō͘-tńg", chinese: "路转", meaning: "On the way back", romanisation: "loo tng" },
    { phrase: "tsia̍h-tsûn", chinese: "食船", meaning: "To travel by sea", romanisation: "jiak chun" },
    { phrase: "tsia̍h-hō͘", chinese: "食雨", meaning: "To get rained on", romanisation: "jiak hoo" },
    { phrase: "tsia̍h-hong", chinese: "食风", meaning: "To catch a cold / get wind", romanisation: "jiak hong" },
    { phrase: "tńg", chinese: "转", meaning: "To return", romanisation: "tng" },
    { phrase: "lâi", chinese: "来", meaning: "To come", romanisation: "lai" },
    { phrase: "khì", chinese: "去", meaning: "To go", romanisation: "ki" },
    { phrase: "pê", chinese: "爬", meaning: "To climb", romanisation: "peh" },
    { phrase: "siû", chinese: "泅", meaning: "To swim", romanisation: "siu" },
    { phrase: "pue", chinese: "飞", meaning: "To fly", romanisation: "pue" },
  ],
    body: [
    { phrase: "thâu", chinese: "头", meaning: "Head", romanisation: "thau" },
    { phrase: "bīn", chinese: "面", meaning: "Face", romanisation: "bin" },
    { phrase: "khí", chinese: "齿", meaning: "Teeth", romanisation: "khi" },
    { phrase: "kha", chinese: "跤", meaning: "Leg / foot", romanisation: "kha" },
    { phrase: "sim", chinese: "心", meaning: "Heart", romanisation: "sim" },
    { phrase: "pak", chinese: "腹", meaning: "Stomach / belly", romanisation: "pak" },
    { phrase: "kha-thâu", chinese: "跤头", meaning: "Knee", romanisation: "kha thau" },
    { phrase: "âu", chinese: "喉", meaning: "Throat", romanisation: "au" },
    { phrase: "bué", chinese: "尾", meaning: "Tail / end / buttocks", romanisation: "boe" },
    { phrase: "thâu-khak", chinese: "头壳", meaning: "Skull / head", romanisation: "thau khak" },
    { phrase: "bīn-phôe", chinese: "面皮", meaning: "Face / cheek", romanisation: "bin phoe" },
    { phrase: "sim-tn̂g", chinese: "心肠", meaning: "Intestines / guts", romanisation: "sim tng" },
    { phrase: "thâu-m̂ng", chinese: "头毛", meaning: "Hair (on head)", romanisation: "thau mng" },
  ],
    time: [
    { phrase: "tsit-má", chinese: "这马", meaning: "Now / right now", romanisation: "chit ma" },
    { phrase: "tī-sî", chinese: "底时", meaning: "When", romanisation: "ti si" },
    { phrase: "tsi̍t-kang", chinese: "一工", meaning: "One day", romanisation: "chit kang" },
    { phrase: "tsi̍t-lé-pài", chinese: "一礼拜", meaning: "One week", romanisation: "chit le pai" },
    { phrase: "tsi̍t-nî", chinese: "一年", meaning: "One year", romanisation: "chit ni" },
    { phrase: "tsá-khí", chinese: "早起", meaning: "Morning / early", romanisation: "cha khi" },
    { phrase: "tiong-tàu", chinese: "中昼", meaning: "Noon / midday", romanisation: "tiong tau" },
    { phrase: "àm-mê", chinese: "暗暝", meaning: "Night / evening", romanisation: "am me" },
    { phrase: "tsái", chinese: "早", meaning: "Early", romanisation: "chai" },
    { phrase: "kīn-nî", chinese: "近年", meaning: "Recent years", romanisation: "kin ni" },
    { phrase: "kū-nî", chinese: "旧年", meaning: "Last year", romanisation: "koo ni" },
    { phrase: "tsi̍t-sî", chinese: "一时", meaning: "A moment / briefly", romanisation: "chit si" },
    { phrase: "tsi̍t-tsūn", chinese: "一阵", meaning: "A short while", romanisation: "chit chun" },
    { phrase: "tsi̍t-pái", chinese: "一摆", meaning: "One time / once", romanisation: "chit pai" },
    { phrase: "tsi̍t-khùn", chinese: "一困", meaning: "A nap / short sleep", romanisation: "chit khun" },
    { phrase: "kuí-ji̍t", chinese: "几日", meaning: "How many days", romanisation: "kui jit" },
  ],
    daily_life: [
    { phrase: "tsia̍h-pn̄g", chinese: "食饭", meaning: "To eat / have a meal", romanisation: "jiak pung" },
    { phrase: "khùn-tshui", chinese: "困床", meaning: "To go to bed", romanisation: "khun chhui" },
    { phrase: "sé-bīn", chinese: "洗面", meaning: "To wash face", romanisation: "say bin" },
    { phrase: "tsheh-khí", chinese: "刷齿", meaning: "To brush teeth", romanisation: "tshiah khi" },
    { phrase: "sué-sin", chinese: "洗身", meaning: "To bathe / shower", romanisation: "sue sin" },
    { phrase: "tsia̍h-io̍h", chinese: "食药", meaning: "To take medicine", romanisation: "jiak ioh" },
    { phrase: "tsia̍h-kang", chinese: "食工", meaning: "To earn a living", romanisation: "jiak kang" },
    { phrase: "tsia̍h-lāu", chinese: "食老", meaning: "To live off one's parents", romanisation: "jiak lau" },
    { phrase: "tsia̍h-ti̍t", chinese: "食得", meaning: "Can eat / edible", romanisation: "jiak tit" },
    { phrase: "tsia̍h-bē", chinese: "食袂", meaning: "Cannot eat / inedible", romanisation: "jiak bue" },
    { phrase: "tsia̍h-kàu", chinese: "食到", meaning: "To get / obtain", romanisation: "jiak kau" },
    { phrase: "tsia̍h-lâng", chinese: "食人", meaning: "To exploit someone", romanisation: "jiak lang" },
    { phrase: "huan-lo̍k", chinese: "欢乐", meaning: "Joy / celebration", romanisation: "hoan lok" },
    { phrase: "kuè-sin", chinese: "过身", meaning: "To pass away", romanisation: "kue sin" },
    { phrase: "senn-kiánn", chinese: "生囝", meaning: "To give birth", romanisation: "sin boo" },
    { phrase: "khui-kè", chinese: "开价", meaning: "To quote a price", romanisation: "khui kiah" },
    { phrase: "káng-kùi", chinese: "讲好", meaning: "To negotiate / agree on price", romanisation: "kang kui" },
  ],},
  cantonese: {
    greetings: [
      { phrase: "nei5 hou2", chinese: "你好", meaning: "Hello", romanisation: "nay ho" },
      { phrase: "sik6 zo2 faan6 mei6 aa3?", chinese: "食咗饭未呀？", meaning: "Have you eaten?", romanisation: "sik jo faan mei aa" },
      { phrase: "gung1 hei2", chinese: "恭喜", meaning: "Congratulations", romanisation: "gung hey" },
      { phrase: "hou2 leng3", chinese: "好靓", meaning: "Very beautiful", romanisation: "ho leng" },
      { phrase: "m4 goi1", chinese: "唔该", meaning: "Thank you / Excuse me", romanisation: "mm goi" },
      { phrase: "do1 ze6", chinese: "多谢", meaning: "Thank you (for a gift)", romanisation: "doh jeh" },
      { phrase: "baai3 baai3", chinese: "拜拜", meaning: "Bye bye", romanisation: "bye bye" },
      { phrase: "hou2 noi6 mou5 gin3", chinese: "好耐冇见", meaning: "Long time no see", romanisation: "ho noy mo gin" },
      { phrase: "nei5 hou2 maa3?", chinese: "你好吗？", meaning: "How are you?", romanisation: "nay ho maa" },
      { phrase: "ngo5 hou2 hou2", chinese: "我好好", meaning: "I am very well", romanisation: "ngo ho ho" },
      { phrase: "deoi3 m4 zyu6", chinese: "对唔住", meaning: "Sorry / I apologise", romanisation: "dui mm jyu" },
      { phrase: "m4 sai2 haak3 hei3", chinese: "唔使客气", meaning: "Don't be polite / You're welcome", romanisation: "mm sai haak hay" },
      { phrase: "nei5 gwai3 sing3?", chinese: "你贵姓？", meaning: "What is your surname?", romanisation: "lay gwai sing" },
      { phrase: "ngo5 giu3", chinese: "我叫...", meaning: "My name is...", romanisation: "ngo giu" },
      { phrase: "taai3 gwai3 laa1", chinese: "太贵啦", meaning: "Too expensive!", romanisation: "tai gwai laa" },
      { phrase: "hou2 sik6", chinese: "好食", meaning: "Delicious / Tasty", romanisation: "ho sik" },
      { phrase: "hou2 waan2", chinese: "好玩", meaning: "Fun / Enjoyable", romanisation: "ho waan" },
      { phrase: "m4 hai6", chinese: "唔系", meaning: "No / That is not right", romanisation: "mm hai" },
      { phrase: "hai6 laa1", chinese: "系啦", meaning: "Yes / That's right", romanisation: "hai laa" },
      { phrase: "m4 sai2", chinese: "唔使", meaning: "No need", romanisation: "mm sai" },
      { phrase: "dang2 haa6", chinese: "等下", meaning: "Wait a moment", romanisation: "dang haa" },
      { phrase: "faai3 di1 laa1", chinese: "快啲啦", meaning: "Hurry up!", romanisation: "fai dee laa" },
      { phrase: "maan6 maan6 lai4", chinese: "慢慢嚟", meaning: "Take your time", romanisation: "maan maan lai" },
      { phrase: "sai3 man1", chinese: "细蚊", meaning: "Child / Little one", romanisation: "sai moon" },
      { phrase: "zou2 san4", chinese: "早晨", meaning: "Good morning", romanisation: "jou san" },
      { phrase: "maan5 on1", chinese: "晚安", meaning: "Good night", romanisation: "maan on" },
      { phrase: "ngo5 m4 zi1", chinese: "我唔知", meaning: "I don't know", romanisation: "ngo mm ji" },
      { phrase: "gam1 jat6", chinese: "今日", meaning: "Today", romanisation: "gam yat" },
      { phrase: "ting1 jat6", chinese: "听日", meaning: "Tomorrow", romanisation: "ting yat" },
      { phrase: "wai3?", chinese: "喂？", meaning: "Hello? (phone) / Hey!", romanisation: "way" },
      { phrase: "mou5 man6 tai4", chinese: "冇问题", meaning: "No problem", romanisation: "mo man tai" },
      { phrase: "hou2 leng3 zai2", chinese: "好靓仔", meaning: "Handsome boy", romanisation: "ho leng jai" },
      { phrase: "hou2 leng3 neoi2", chinese: "好靓女", meaning: "Beautiful girl", romanisation: "ho leng lui" },
      { phrase: "sik6 joek6", chinese: "食药", meaning: "Take medicine", romanisation: "sik yeuk" },
      { phrase: "taai3 maan6 laa1", chinese: "太慢啦", meaning: "Too slow!", romanisation: "tai maan laa" },
      { phrase: "leng3 zai2", chinese: "靓仔", meaning: "Good-looking / Nice", romanisation: "leng jai" },
    ],
    numbers: [
      { phrase: "jat1", chinese: "一", meaning: "One", romanisation: "yat" },
      { phrase: "ji6", chinese: "二", meaning: "Two", romanisation: "yee" },
      { phrase: "saam1", chinese: "三", meaning: "Three", romanisation: "saam" },
      { phrase: "sei3", chinese: "四", meaning: "Four", romanisation: "say" },
      { phrase: "ng5", chinese: "五", meaning: "Five", romanisation: "ng" },
      { phrase: "luk6", chinese: "六", meaning: "Six", romanisation: "luk" },
      { phrase: "cat1", chinese: "七", meaning: "Seven", romanisation: "chat" },
      { phrase: "baat3", chinese: "八", meaning: "Eight", romanisation: "baat" },
      { phrase: "gau2", chinese: "九", meaning: "Nine", romanisation: "gau" },
      { phrase: "sap6", chinese: "十", meaning: "Ten", romanisation: "sap" },
      { phrase: "sap6 ji6", chinese: "十二", meaning: "Twelve", romanisation: "sap yee" },
      { phrase: "sap6 sei3", chinese: "十四", meaning: "Fourteen", romanisation: "sap say" },
      { phrase: "sap6 ng5", chinese: "十五", meaning: "Fifteen", romanisation: "sap ng" },
      { phrase: "ji6 sap6", chinese: "二十", meaning: "Twenty", romanisation: "yee sap" },
      { phrase: "sei3 sap6", chinese: "四十", meaning: "Forty", romanisation: "say sap" },
      { phrase: "ng5 sap6", chinese: "五十", meaning: "Fifty", romanisation: "ng sap" },
      { phrase: "luk6 sap6", chinese: "六十", meaning: "Sixty", romanisation: "luk sap" },
      { phrase: "baat3 sap6", chinese: "八十", meaning: "Eighty", romanisation: "baat sap" },
      { phrase: "loeng5 baak3", chinese: "兩百", meaning: "Two hundred", romanisation: "yee baak" },
      { phrase: "bun3", chinese: "半", meaning: "Half", romanisation: "bun" },
      { phrase: "dai6 ji6", chinese: "第二", meaning: "Second / Number two", romanisation: "dai yee" },
      { phrase: "m4 gau3", chinese: "唔够", meaning: "Not enough", romanisation: "mm gau" },
    ],
    food: [
      { phrase: "dim2 sam1", chinese: "点心", meaning: "Dim sum", romanisation: "dim sum" },
      { phrase: "coeng4 fan2", chinese: "肠粉", meaning: "Rice noodle roll", romanisation: "cheung fun" },
      { phrase: "siu1 maai2", chinese: "烧卖", meaning: "Steamed pork dumpling", romanisation: "siu mai" },
      { phrase: "lo4 baak6 gou1", chinese: "萝卜糕", meaning: "Turnip cake", romanisation: "lo baak go" },
      { phrase: "min6", chinese: "面", meaning: "Noodles", romanisation: "min" },
      { phrase: "faan6", chinese: "饭", meaning: "Rice", romanisation: "faan" },
      { phrase: "siu2 juk6 faan6", chinese: "烧肉饭", meaning: "Roast pork rice", romanisation: "siu yuk faan" },
      { phrase: "ngau4 juk6", chinese: "牛肉", meaning: "Beef", romanisation: "ngau yuk" },
      { phrase: "zyu1 juk6", chinese: "猪肉", meaning: "Pork", romanisation: "jyu yuk" },
      { phrase: "jyu4", chinese: "鱼", meaning: "Fish", romanisation: "yu" },
      { phrase: "hou4", chinese: "蚝", meaning: "Oyster", romanisation: "hou" },
      { phrase: "haai5", chinese: "蟹", meaning: "Crab", romanisation: "haai" },
      { phrase: "dau6 fu6", chinese: "豆腐", meaning: "Tofu", romanisation: "dau fu" },
      { phrase: "daan6", chinese: "蛋", meaning: "Egg", romanisation: "dan" },
      { phrase: "seoi2", chinese: "水", meaning: "Water", romanisation: "seui" },
      { phrase: "caa4", chinese: "茶", meaning: "Tea", romanisation: "cha" },
      { phrase: "zau2", chinese: "酒", meaning: "Alcohol / Wine", romanisation: "jau" },
      { phrase: "tong4", chinese: "糖", meaning: "Sugar / Candy", romanisation: "tong" },
      { phrase: "jim4", chinese: "盐", meaning: "Salt", romanisation: "yim" },
    ],
  
    verbs: [
    { phrase: "sik6", chinese: "食", meaning: "To eat", romanisation: "sik" },
    { phrase: "jam2", chinese: "饮", meaning: "To drink", romanisation: "yam" },
    { phrase: "fan3", chinese: "瞓", meaning: "To sleep", romanisation: "fan" },
    { phrase: "heoi3", chinese: "去", meaning: "To go", romanisation: "hoy" },
    { phrase: "lai4", chinese: "嚟", meaning: "To come", romanisation: "lai" },
    { phrase: "gin3", chinese: "见", meaning: "To see / meet", romanisation: "gin" },
    { phrase: "teng1", chinese: "听", meaning: "To hear / listen", romanisation: "teng" },
    { phrase: "gong2", chinese: "讲", meaning: "To speak / say", romanisation: "gong" },
    { phrase: "maai5", chinese: "买", meaning: "To buy", romanisation: "maai" },
    { phrase: "zou6", chinese: "做", meaning: "To do / make", romanisation: "jou" },
    { phrase: "duk6", chinese: "读", meaning: "To read / study", romanisation: "duk" },
    { phrase: "se2", chinese: "写", meaning: "To write", romanisation: "say" },
    { phrase: "waan4", chinese: "玩", meaning: "To play / have fun", romanisation: "waan" },
    { phrase: "siu3", chinese: "笑", meaning: "To laugh / smile", romanisation: "siu" },
    { phrase: "huk1", chinese: "哭", meaning: "To cry", romanisation: "huk" },
    { phrase: "nam2", chinese: "谂", meaning: "To think", romanisation: "nam" },
    { phrase: "zi1", chinese: "知", meaning: "To know", romanisation: "ji" },
    { phrase: "soeng2", chinese: "想", meaning: "To want / think", romanisation: "seung" },
    { phrase: "jiu3", chinese: "要", meaning: "To want / need", romanisation: "yiu" },
    { phrase: "ho2 ji5", chinese: "可以", meaning: "Can / may", romanisation: "ho yee" },
    { phrase: "bei2", chinese: "畀", meaning: "To give", romanisation: "bay" },
    { phrase: "dang2", chinese: "等", meaning: "To wait", romanisation: "dang" },
    { phrase: "wan2", chinese: "揾", meaning: "To look for / find", romanisation: "wan" },
    { phrase: "gaau3", chinese: "教", meaning: "To teach", romanisation: "gaau" },
    { phrase: "hok6", chinese: "学", meaning: "To learn", romanisation: "hok" },
  ],
    family: [
    { phrase: "baa1 baa1", chinese: "爸爸", meaning: "Father / Dad", romanisation: "ba ba" },
    { phrase: "maa1 maa1", chinese: "妈妈", meaning: "Mother / Mum", romanisation: "ma ma" },
    { phrase: "go1 go1", chinese: "哥哥", meaning: "Older brother", romanisation: "gor gor" },
    { phrase: "dai6 dai6", chinese: "弟弟", meaning: "Younger brother", romanisation: "dai dai" },
    { phrase: "mui6 mui6", chinese: "妹妹", meaning: "Younger sister", romanisation: "mui mui" },
    { phrase: "ze4 ze1", chinese: "姐姐", meaning: "Older sister", romanisation: "jeh je" },
    { phrase: "je4 je2", chinese: "爷爷", meaning: "Grandfather", romanisation: "yau fu" },
    { phrase: "maa4 maa4", chinese: "嫲嫲", meaning: "Grandmother", romanisation: "ma ma" },
    { phrase: "gung1 gung1", chinese: "公公", meaning: "Grandfather (maternal)", romanisation: "gung gung" },
    { phrase: "po4 po2", chinese: "婆婆", meaning: "Grandmother (maternal)", romanisation: "pok pok" },
    { phrase: "sai3 lou2", chinese: "细佬", meaning: "Younger brother (colloquial)", romanisation: "sai lo" },
    { phrase: "ngo5 dei6", chinese: "我哋", meaning: "We / us", romanisation: "ngo day" },
    { phrase: "jan4", chinese: "人", meaning: "Person / people", romanisation: "yan" },
    { phrase: "pang4 jau5", chinese: "朋友", meaning: "Friend", romanisation: "pang yau" },
    { phrase: "tung4 hok6", chinese: "同学", meaning: "Classmate", romanisation: "tung hok" },
    { phrase: "tung4 si6", chinese: "同事", meaning: "Colleague", romanisation: "tung si" },
    { phrase: "lou5 po4", chinese: "老婆", meaning: "Wife (colloquial)", romanisation: "lo po" },
    { phrase: "lou5 gung1", chinese: "老公", meaning: "Husband (colloquial)", romanisation: "lo gung" },
    { phrase: "neoi5 pang4 jau5", chinese: "女朋友", meaning: "Girlfriend", romanisation: "noy pang yau" },
    { phrase: "naam4 pang4 jau5", chinese: "男朋友", meaning: "Boyfriend", romanisation: "naam pang yau" },
    { phrase: "hing1 dai6", chinese: "兄弟", meaning: "Brothers", romanisation: "hing dai" },
    { phrase: "ze2 mui6", chinese: "姐妹", meaning: "Sisters", romanisation: "jeh mui" },
    { phrase: "fu6 mou5", chinese: "父母", meaning: "Parents", romanisation: "fu mou" },
  ],
    emotions: [
    { phrase: "hou2 hoi1 sam1", chinese: "好开心", meaning: "Very happy", romanisation: "ho hoi sum" },
    { phrase: "m4 hoi1 sam1", chinese: "唔开心", meaning: "Unhappy / sad", romanisation: "mm hoi sum" },
    { phrase: "zau1 sam1", chinese: "愁心", meaning: "Worried / anxious", romanisation: "jau sum" },
    { phrase: "sau2 hak1", chinese: "受吓", meaning: "Scared / frightened", romanisation: "sau haak" },
    { phrase: "zung1 ji3", chinese: "中意", meaning: "To like / fond of", romanisation: "jung yee" },
    { phrase: "taam1 sam1", chinese: "贪心", meaning: "Greedy / ambitious", romanisation: "taam sum" },
    { phrase: "gwaai1", chinese: "乖", meaning: "Well-behaved", romanisation: "gwaai" },
    { phrase: "m4 gwaai1", chinese: "唔乖", meaning: "Naughty", romanisation: "mm gwaai" },
    { phrase: "gam2 gok3", chinese: "感觉", meaning: "Feeling / sensation", romanisation: "gam gok" },
    { phrase: "sam1 cing4", chinese: "心情", meaning: "Mood / state of mind", romanisation: "sum ching" },
    { phrase: "m4 hou2 ji3 si1", chinese: "唔好意思", meaning: "Embarrassed / sorry", romanisation: "mm ho yee si" },
    { phrase: "daai6 gat1", chinese: "大急", meaning: "Panicked / frantic", romanisation: "daai gat" },
    { phrase: "on1 wan2", chinese: "安稳", meaning: "Calm / stable", romanisation: "on jing" },
    { phrase: "ngaam1", chinese: "啱", meaning: "Right / correct", romanisation: "ngaam" },
    { phrase: "m4 ngaam1", chinese: "唔啱", meaning: "Wrong / incorrect", romanisation: "mm ngaam" },
    { phrase: "zung1 sam1", chinese: "衷心", meaning: "Sincere / heartfelt", romanisation: "jung sum" },
    { phrase: "m4 zung1 ji3", chinese: "唔中意", meaning: "Dislike", romanisation: "mm jung yee" },
    { phrase: "sau2 ngaan5", chinese: "受眼", meaning: "To be jealous", romanisation: "sau ngaan" },
    { phrase: "hou2 zyu6", chinese: "好住", meaning: "Take care / be well", romanisation: "ho jyu" },
    { phrase: "daai6 sam1", chinese: "大心", meaning: "Brave / bold", romanisation: "daai sum" },
  ],
    hawker: [
    { phrase: "wok6", chinese: "镬", meaning: "Wok / cooking pot", romanisation: "wok" },
    { phrase: "aa3 ze1", chinese: "阿姐", meaning: "Auntie (female hawker)", romanisation: "a je" },
    { phrase: "aa3 suk1", chinese: "阿叔", meaning: "Uncle (male hawker)", romanisation: "a suk" },
    { phrase: "sau2 wai6", chinese: "手味", meaning: "Personal touch in cooking", romanisation: "sau way" },
    { phrase: "sik6 faan6", chinese: "食饭", meaning: "To eat / have a meal", romanisation: "sik faan" },
    { phrase: "jam2 caa4", chinese: "饮茶", meaning: "To drink tea / yum cha", romanisation: "yam cha" },
    { phrase: "sik6 min6", chinese: "食面", meaning: "To eat noodles", romanisation: "sik min" },
    { phrase: "sik6 juk6", chinese: "食粥", meaning: "To eat congee", romanisation: "sik juk" },
    { phrase: "sik6 gou1", chinese: "食糕", meaning: "To eat cake", romanisation: "sik gou" },
    { phrase: "sik6 tong1", chinese: "食汤", meaning: "To eat soup", romanisation: "sik tong" },
    { phrase: "sik6 yu4", chinese: "食鱼", meaning: "To eat fish", romanisation: "sik yu" },
    { phrase: "sik6 gai1", chinese: "食鸡", meaning: "To eat chicken", romanisation: "sik gai" },
    { phrase: "sik6 ngau4", chinese: "食牛", meaning: "To eat beef", romanisation: "sik ngau" },
    { phrase: "sik6 haa1", chinese: "食虾", meaning: "To eat prawns", romanisation: "sik ha" },
    { phrase: "sik6 seoi2", chinese: "食水", meaning: "To drink water", romanisation: "sik seui" },
    { phrase: "sik6 zau2", chinese: "食酒", meaning: "To drink alcohol", romanisation: "sik jau" },
  ],
    travel: [
    { phrase: "ceot1 gaai1", chinese: "出街", meaning: "To go out / hit the streets", romanisation: "chut gaai" },
    { phrase: "faan1 gung1", chinese: "返工", meaning: "To go to work", romanisation: "faan gung" },
    { phrase: "faan1 hok6", chinese: "返学", meaning: "To go to school", romanisation: "faan hok" },
    { phrase: "faan1 uk1 kei2", chinese: "返屋企", meaning: "To go home", romanisation: "faan uk kay" },
    { phrase: "daap3 ce1", chinese: "搭车", meaning: "To take a vehicle", romanisation: "daap che" },
    { phrase: "daap3 baai1", chinese: "搭巴士", meaning: "To take the bus", romanisation: "daap baai" },
    { phrase: "daap3 dik1 si2", chinese: "搭的士", meaning: "To take a taxi", romanisation: "daap dik si" },
    { phrase: "haang4 gaai1", chinese: "行街", meaning: "To walk the streets / go shopping", romanisation: "haang gaai" },
    { phrase: "paai4 deoi2", chinese: "排队", meaning: "To queue up", romanisation: "paai dou" },
    { phrase: "zau2", chinese: "走", meaning: "To leave / go", romanisation: "jau" },
    { phrase: "dou3", chinese: "到", meaning: "To arrive / reach", romanisation: "dou" },
    { phrase: "gwo3", chinese: "过", meaning: "To cross / pass", romanisation: "gwo" },
    { phrase: "soeng5", chinese: "上", meaning: "Up / above / get on", romanisation: "seung" },
    { phrase: "haa6", chinese: "下", meaning: "Down / below / get off", romanisation: "haa" },
    { phrase: "lok6", chinese: "落", meaning: "To alight / get off", romanisation: "lok" },
    { phrase: "wui4", chinese: "回", meaning: "To return / go back", romanisation: "wui" },
    { phrase: "gin3 dou2", chinese: "见到", meaning: "To see / catch sight of", romanisation: "gin dou" },
    { phrase: "wan2 dou3", chinese: "揾到", meaning: "To find", romanisation: "wan dou" },
    { phrase: "m4 wan2 dou3", chinese: "揾唔到", meaning: "Cannot find", romanisation: "mm wan dou" },
    { phrase: "gaau3", chinese: "教", meaning: "To teach / tell", romanisation: "gaau" },
  ],
    body: [
    { phrase: "tau4", chinese: "头", meaning: "Head", romanisation: "tau" },
    { phrase: "min6", chinese: "面", meaning: "Face", romanisation: "min" },
    { phrase: "ngaan5", chinese: "眼", meaning: "Eye", romanisation: "ngaan" },
    { phrase: "ji5", chinese: "耳", meaning: "Ear", romanisation: "yee" },
    { phrase: "bei6", chinese: "鼻", meaning: "Nose", romanisation: "bay" },
    { phrase: "hau2", chinese: "口", meaning: "Mouth", romanisation: "hau" },
    { phrase: "sau2", chinese: "手", meaning: "Hand / arm", romanisation: "sau" },
    { phrase: "goek3", chinese: "脚", meaning: "Foot / leg", romanisation: "goek" },
    { phrase: "sam1", chinese: "心", meaning: "Heart", romanisation: "sum" },
    { phrase: "pei4", chinese: "皮", meaning: "Skin", romanisation: "pay" },
    { phrase: "gwat1", chinese: "骨", meaning: "Bone", romanisation: "gwut" },
    { phrase: "hyut3", chinese: "血", meaning: "Blood", romanisation: "hyut" },
    { phrase: "tau4 fan3", chinese: "头训", meaning: "Headache", romanisation: "tau fan" },
    { phrase: "sau2 tong3", chinese: "手痛", meaning: "Hand pain", romanisation: "sau tong" },
    { phrase: "goek3 tong3", chinese: "脚痛", meaning: "Foot pain", romanisation: "goek tong" },
    { phrase: "min6 hung4", chinese: "面红", meaning: "Blushing / flushed", romanisation: "min hung" },
    { phrase: "tau4 mou5", chinese: "头摸", meaning: "To nod / shake head", romanisation: "tau mou" },
    { phrase: "ngaan5 mou5", chinese: "眼摸", meaning: "To wink / blink", romanisation: "ngaan mou" },
    { phrase: "ji5 mou5", chinese: "耳摸", meaning: "To listen carefully", romanisation: "yee mou" },
    { phrase: "bei2 mou5", chinese: "鼻摸", meaning: "To sniff", romanisation: "bay mou" },
  ],
    time: [
    { phrase: "gam1 jat6", chinese: "今日", meaning: "Today", romanisation: "gam yat" },
    { phrase: "ting1 jat6", chinese: "听日", meaning: "Tomorrow", romanisation: "ting yat" },
    { phrase: "je6 maan5", chinese: "夜晚", meaning: "Tonight", romanisation: "ye maan" },
    { phrase: "zou2 san4", chinese: "早晨", meaning: "Good morning", romanisation: "jou san" },
    { phrase: "zung1 ng5", chinese: "中午", meaning: "Noon", romanisation: "jung ng" },
    { phrase: "bun3 je6", chinese: "半夜", meaning: "Midnight", romanisation: "bun ye" },
    { phrase: "go3 zung1", chinese: "个钟", meaning: "One hour", romanisation: "go jung" },
    { phrase: "go3 jat6", chinese: "个日", meaning: "One day", romanisation: "go yat" },
    { phrase: "go3 go3 jat6", chinese: "个个日", meaning: "Every day", romanisation: "go go yat" },
    { phrase: "go3 go3 lai4 baai3", chinese: "个个礼拜", meaning: "Every week", romanisation: "go go lai baai" },
    { phrase: "gam1 nin4", chinese: "今年", meaning: "This year", romanisation: "gam nin" },
    { phrase: "gau6 nin2", chinese: "旧年", meaning: "Last year", romanisation: "hoy nin" },
    { phrase: "haa6 nin2", chinese: "下年", meaning: "Next year", romanisation: "lai nin" },
  ],
    daily_life: [
    { phrase: "sik6 zou2 caan1", chinese: "食早餐", meaning: "To eat breakfast", romanisation: "sik jou caan" },
    { phrase: "sik6 zung1 caan1", chinese: "食早餐", meaning: "To eat lunch", romanisation: "sik jung caan" },
    { phrase: "sik6 maan5 caan1", chinese: "食晚餐", meaning: "To eat dinner", romanisation: "sik maan caan" },
    { phrase: "caak1 seoi2", chinese: "着水", meaning: "To take a shower", romanisation: "chaak seoi" },
    { phrase: "sai2 min6", chinese: "洗面", meaning: "To wash face", romanisation: "sai min" },
    { phrase: "caat3 ngaa4", chinese: "刷牙", meaning: "To brush teeth", romanisation: "chaat ngaa" },
    { phrase: "faan1 gung1", chinese: "返工", meaning: "To go to work", romanisation: "faan gung" },
    { phrase: "fan3 gaau3", chinese: "瞓觉", meaning: "To sleep", romanisation: "fan gaau" },
    { phrase: "hei2 san1", chinese: "起身", meaning: "To wake up", romanisation: "hay san" },
    { phrase: "sik6 joek6", chinese: "食药", meaning: "To take medicine", romanisation: "sik yeuk" },
    { phrase: "m4 hou2", chinese: "唔好", meaning: "To be unwell", romanisation: "mm ho" },
    { phrase: "pang4 jau5", chinese: "朋友", meaning: "Friends", romanisation: "pang yau" },
    { phrase: "wan2 pang4 jau5", chinese: "揾朋友", meaning: "To find friends", romanisation: "wan pang yau" },
    { phrase: "gung1 zok3", chinese: "工作", meaning: "Work", romanisation: "gung jou" },
    { phrase: "hok6 zaap6", chinese: "学习", meaning: "Study / learn", romanisation: "hok jaap" },
    { phrase: "gaa3 fe1", chinese: "咖啡", meaning: "Coffee", romanisation: "ga fe" },
    { phrase: "naai5 caa4", chinese: "奶茶", meaning: "Milk tea", romanisation: "naai cha" },
    { phrase: "bing1 caa4", chinese: "冰茶", meaning: "Iced tea", romanisation: "bing cha" },
    { phrase: "do1 caa4", chinese: "多茶", meaning: "Extra tea", romanisation: "do cha" },
    { phrase: "sai3 caa4", chinese: "细茶", meaning: "Less tea / small tea", romanisation: "sai cha" },
  ],},
  teochew: {
    greetings: [
      { phrase: "lu2 ho2", chinese: "你好", meaning: "Hello", romanisation: "lu ho" },
      { phrase: "ziah8 ba2 bhuê7?", chinese: "食饱未？", meaning: "Have you eaten?", romanisation: "ziah pa boi" },
      { phrase: "giong1 hi2", chinese: "恭喜", meaning: "Congratulations", romanisation: "gong hi" },
      { phrase: "zoi7 sia7", chinese: "多谢", meaning: "Thank you", romanisation: "dor jia" },
      { phrase: "pain2 sê3", chinese: "歹势", meaning: "Sorry / Embarrassed", romanisation: "pai seh" },
      { phrase: "sio2 sim1", chinese: "小心", meaning: "Be careful", romanisation: "sio sim" },
      { phrase: "hian1 di6", chinese: "兄弟", meaning: "Brothers / Buddies", romanisation: "hia di" },
      { phrase: "deng2 ke3", chinese: "转去", meaning: "Return / Go back", romanisation: "tng ki" },
    ],
    numbers: [
      { phrase: "no6", chinese: "两", meaning: "Two", romanisation: "nang" },
      { phrase: "san1", chinese: "三", meaning: "Three", romanisation: "suan" },
      { phrase: "si3", chinese: "四", meaning: "Four", romanisation: "si" },
      { phrase: "ngou6", chinese: "五", meaning: "Five", romanisation: "ngou" },
      { phrase: "lag8", chinese: "六", meaning: "Six", romanisation: "lak" },
      { phrase: "boih4", chinese: "八", meaning: "Eight", romanisation: "poih" },
      { phrase: "gao2", chinese: "九", meaning: "Nine", romanisation: "kau" },
      { phrase: "buan3", chinese: "半", meaning: "Half", romanisation: "buan" },
      { phrase: "doin6 ri6", chinese: "第二", meaning: "Second", romanisation: "di nang" },
      { phrase: "doin6 san1", chinese: "第三", meaning: "Third", romanisation: "di suan" },
      { phrase: "no6 diam2", chinese: "两点", meaning: "Two o'clock", romanisation: "nang diam" },
      { phrase: "san1 diam2", chinese: "三点", meaning: "Three o'clock", romanisation: "suan diam" },
    ],
    food: [
      { phrase: "guê2", chinese: "粿", meaning: "Rice cake", romanisation: "kueh" },
      { phrase: "hu5", chinese: "鱼", meaning: "Fish", romanisation: "hu" },
      { phrase: "goi1", chinese: "鸡", meaning: "Chicken", romanisation: "ke" },
      { phrase: "hê5", chinese: "虾", meaning: "Prawns", romanisation: "hae" },
      { phrase: "teng1", chinese: "汤", meaning: "Soup", romanisation: "tng" },
      { phrase: "dao7 hu7", chinese: "豆腐", meaning: "Tofu", romanisation: "tau hu" },
      { phrase: "giam5", chinese: "咸", meaning: "Salty", romanisation: "him" },
      { phrase: "diam5", chinese: "甜", meaning: "Sweet", romanisation: "ti" },
      { phrase: "seng1", chinese: "酸", meaning: "Sour", romanisation: "sng" },
      { phrase: "kou2", chinese: "苦", meaning: "Bitter", romanisation: "ko" },
      { phrase: "dê5", chinese: "茶", meaning: "Tea", romanisation: "teh" },
      { phrase: "zui2", chinese: "水", meaning: "Water", romanisation: "jui" },
      { phrase: "nêg8 in5", chinese: "肉丸", meaning: "Meatball", romanisation: "ba wan" },
      { phrase: "bhi2 hung2", chinese: "米粉", meaning: "Rice vermicelli", romanisation: "bee hoon" },
      { phrase: "hê5 bhi2", chinese: "虾米", meaning: "Dried shrimp", romanisation: "hae bee" },
    ],
  
    verbs: [
    { phrase: "ziah8", chinese: "食", meaning: "To eat", romanisation: "jiah" },
    { phrase: "kung3", chinese: "困", meaning: "To sleep", romanisation: "khun" },
    { phrase: "zao2", chinese: "走", meaning: "To run / flee", romanisation: "zao" },
    { phrase: "lai5", chinese: "来", meaning: "To come", romanisation: "lai" },
    { phrase: "bhoi2", chinese: "买", meaning: "To buy", romanisation: "bue" },
    { phrase: "zo3", chinese: "做", meaning: "To do / make", romanisation: "zoh" },
    { phrase: "sia2", chinese: "写", meaning: "To write", romanisation: "sia" },
    { phrase: "zo3 gang1", chinese: "做工", meaning: "To work", romanisation: "zoh kang" },
    { phrase: "kao3", chinese: "哭", meaning: "To cry", romanisation: "kao" },
    { phrase: "zai1", chinese: "知", meaning: "To know", romanisation: "zai" },
    { phrase: "ain3", chinese: "爱", meaning: "To want / need / love", romanisation: "ai" },
    { phrase: "oi6 sai2", chinese: "会使", meaning: "Can / may / possible", romanisation: "eh sai" },
    { phrase: "dang2", chinese: "等", meaning: "To wait", romanisation: "dang" },
    { phrase: "bang3", chinese: "放", meaning: "To put / release", romanisation: "bang" },
  ],
    family: [
    { phrase: "a1 hian1", chinese: "阿兄", meaning: "Older brother", romanisation: "a hian" },
    { phrase: "a1 muê7", chinese: "阿妹", meaning: "Younger sister", romanisation: "a mui" },
    { phrase: "a1 ma2", chinese: "阿妈", meaning: "Mother", romanisation: "a ma" },
    { phrase: "a1 gong1", chinese: "阿公", meaning: "Grandfather (paternal)", romanisation: "a gong" },
    { phrase: "a1 ma2", chinese: "阿妈", meaning: "Grandmother (paternal)", romanisation: "a ma" },
    { phrase: "hian1 di6", chinese: "兄弟", meaning: "Brothers", romanisation: "hia di" },
    { phrase: "zi2 muê7", chinese: "姊妹", meaning: "Sisters", romanisation: "ze mui" },
    { phrase: "lao6 ma2", chinese: "老妈", meaning: "Mum (colloquial)", romanisation: "lau ma" },
    { phrase: "ang1", chinese: "翁", meaning: "Husband", romanisation: "ang" },
    { phrase: "gian2", chinese: "囝", meaning: "Son / child", romanisation: "kian" },
    { phrase: "lao2 nang5", chinese: "老人", meaning: "Old person / elderly", romanisation: "lau nang" },
    { phrase: "pêng5 iu2", chinese: "朋友", meaning: "Friend", romanisation: "peng iu" },
    { phrase: "dang5 puan6", chinese: "同伴", meaning: "Partner / companion", romanisation: "tong phuan" },
    { phrase: "lao6 gong1", chinese: "老公", meaning: "Husband (colloquial)", romanisation: "lau kong" },
    { phrase: "lao6 pua5", chinese: "老婆", meaning: "Wife (colloquial)", romanisation: "lau po" },
    { phrase: "bê6 bho2", chinese: "父母", meaning: "Parents (formal)", romanisation: "hu bi" },
    { phrase: "bê6 bho2", chinese: "父母", meaning: "Parents", romanisation: "pe ma" },
  ],
    emotions: [
    { phrase: "gian1", chinese: "惊", meaning: "Afraid / scared", romanisation: "kian" },
    { phrase: "siu6 ki3", chinese: "受气", meaning: "Angry / upset", romanisation: "siu khi" },
    { phrase: "tong3 kou2", chinese: "痛苦", meaning: "Painful / suffering", romanisation: "thong kho" },
    { phrase: "ho2 sim1", chinese: "好心", meaning: "Kind-hearted", romanisation: "ho sim" },
    { phrase: "bho5 sim1", chinese: "无心", meaning: "Uninterested / careless", romanisation: "bo sim" },
    { phrase: "hi2 ruag8", chinese: "喜悦", meaning: "Delighted", romanisation: "hi iah" },
    { phrase: "lo1 so1", chinese: "啰嗦", meaning: "Annoying / naggy", romanisation: "lo so" },
    { phrase: "sim1 guan1", chinese: "心肝", meaning: "Heart / feelings", romanisation: "sim kuan" },
    { phrase: "ain3 ring5", chinese: "爱人", meaning: "Lover / beloved", romanisation: "ai nang" },
    { phrase: "siu6 hai7", chinese: "受害", meaning: "To be wronged", romanisation: "siu thai" },
  ],
    hawker: [
    { phrase: "dê5", chinese: "茶", meaning: "Tea", romanisation: "teh" },
    { phrase: "guê2", chinese: "粿", meaning: "Rice cake / Kueh", romanisation: "kueh" },
    { phrase: "ang5 gu1 guê2", chinese: "红龟粿", meaning: "Red tortoise cake", romanisation: "ang ku kueh" },
    { phrase: "ou7 ni5", chinese: "芋泥", meaning: "Yam paste dessert", romanisation: "or nee" },
    { phrase: "dao7 suang2", chinese: "豆爽", meaning: "Split mung bean dessert", romanisation: "tau suan" },
    { phrase: "o5 luah4", chinese: "蚝烙", meaning: "Oyster omelette", romanisation: "or luak" },
    { phrase: "dao7 hu7", chinese: "豆腐", meaning: "Tofu / Bean curd", romanisation: "tau hu" },
    { phrase: "hu5", chinese: "鱼", meaning: "Fish", romanisation: "hu" },
    { phrase: "goi1", chinese: "鸡", meaning: "Chicken", romanisation: "ke" },
    { phrase: "hê5", chinese: "虾", meaning: "Prawns / Shrimp", romanisation: "hae" },
    { phrase: "diam5", chinese: "甜", meaning: "Sweet", romanisation: "ti" },
    { phrase: "seng1", chinese: "酸", meaning: "Sour", romanisation: "sng" },
    { phrase: "kou2", chinese: "苦", meaning: "Bitter", romanisation: "ko" },
    { phrase: "teng1", chinese: "汤", meaning: "Soup / Broth", romanisation: "tng" },
  ],
    travel: [
    { phrase: "zao2 lou7", chinese: "走路", meaning: "To walk / travel on foot", romanisation: "zao loo" },
    { phrase: "ziah8 huang1", chinese: "食风", meaning: "To catch a cold / get wind", romanisation: "jiah hong" },
    { phrase: "ziah8 lao6", chinese: "食老", meaning: "To grow old", romanisation: "jiah lau" },
  ],
    body: [
    { phrase: "tao5", chinese: "头", meaning: "Head", romanisation: "thau" },
    { phrase: "hin6", chinese: "耳", meaning: "Ears", romanisation: "hin" },
    { phrase: "pin7", chinese: "鼻", meaning: "Nose", romanisation: "phi" },
    { phrase: "ciu2", chinese: "手", meaning: "Hand / arm", romanisation: "ciu" },
    { phrase: "ka1", chinese: "跤", meaning: "Leg / foot", romanisation: "kha" },
    { phrase: "sim1", chinese: "心", meaning: "Heart", romanisation: "sim" },
    { phrase: "ka1 tao5", chinese: "跤头", meaning: "Knee", romanisation: "kha thau" },
    { phrase: "ka1 buan5", chinese: "跤盘", meaning: "Sole of foot", romanisation: "kha puan" },
    { phrase: "tao5 mo5", chinese: "头毛", meaning: "Hair (on head)", romanisation: "thau mong" },
  ],
    time: [
    { phrase: "di7 si5", chinese: "底时", meaning: "When", romanisation: "di si" },
    { phrase: "za2", chinese: "早", meaning: "Early", romanisation: "zai" },
    { phrase: "gu7 ni5", chinese: "旧年", meaning: "Last year", romanisation: "koo ni" },
  ],
    daily_life: [
    { phrase: "kung3", chinese: "困", meaning: "To sleep", romanisation: "khun" },
    { phrase: "zao2", chinese: "走", meaning: "To run / leave", romanisation: "zao" },
    { phrase: "soi2 sing1", chinese: "洗身", meaning: "To bathe / shower", romanisation: "se sin" },
    { phrase: "ziah8 ioh8", chinese: "食药", meaning: "To take medicine", romanisation: "jiah ioh" },
    { phrase: "bên7", chinese: "病", meaning: "To be sick / ill", romanisation: "pen" },
    { phrase: "ziah8 lao6", chinese: "食老", meaning: "To live off parents", romanisation: "jiah lau" },
    { phrase: "guê3 sing1", chinese: "过身", meaning: "To pass away", romanisation: "gue sin" },
    { phrase: "sên1 gian2", chinese: "生囝", meaning: "To give birth", romanisation: "sin bou" },
  ],},
  hakka: {
    greetings: [
      { phrase: "ngi2 hau3", chinese: "你好", meaning: "Hello", romanisation: "ngi ho" },
      { phrase: "sed6 bau3 mang2?", chinese: "食饱吂？", meaning: "Have you eaten?", romanisation: "ya fan liaw maa" },
      { phrase: "giung1 hi3", chinese: "恭喜", meaning: "Congratulations", romanisation: "kung hi" },
      { phrase: "do1 qia4", chinese: "多谢", meaning: "Thank you", romanisation: "do jia" },
      { phrase: "m2 si3 hag5 hi4", chinese: "唔使客气", meaning: "You're welcome", romanisation: "m sai ke ki" },
      { phrase: "fong4 xim1", chinese: "放心", meaning: "Don't worry / Relax", romanisation: "fong sim" },
      { phrase: "xiau3 xim1", chinese: "小心", meaning: "Be careful", romanisation: "sio sim" },
      { phrase: "pin2 on1", chinese: "平安", meaning: "Safe journey", romanisation: "piang an" },
      { phrase: "hiung1 ti4", chinese: "兄弟", meaning: "Brothers / Buddies", romanisation: "hiung ti" },
      { phrase: "lau3 gung1", chinese: "老公", meaning: "Husband", romanisation: "lo gong" },
      { phrase: "lau3 po2", chinese: "老婆", meaning: "Wife", romanisation: "lo po" },
      { phrase: "a1 gung1", chinese: "阿公", meaning: "Grandfather", romanisation: "a gung" },
      { phrase: "a1 po2", chinese: "阿婆", meaning: "Grandmother", romanisation: "a po" },
    ],
    numbers: [
      { phrase: "ngi4", chinese: "二", meaning: "Two", romanisation: "ngi" },
      { phrase: "sam1", chinese: "三", meaning: "Three", romanisation: "sam" },
      { phrase: "xi4", chinese: "四", meaning: "Four", romanisation: "si" },
      { phrase: "n3", chinese: "五", meaning: "Five", romanisation: "ng" },
      { phrase: "giu3", chinese: "九", meaning: "Nine", romanisation: "giu" },
      { phrase: "ban4", chinese: "半", meaning: "Half", romanisation: "pan" },
      { phrase: "sam1 diam3", chinese: "三点", meaning: "Three o'clock", romanisation: "sam diam" },
    ],
    food: [
      { phrase: "fan4<!-- kch=fon3 -->", chinese: "饭", meaning: "Rice", romanisation: "fan" },
      { phrase: "miên4", chinese: "面", meaning: "Noodles", romanisation: "mee" },
      { phrase: "ngiong4 têu4 fu4", chinese: "酿豆腐", meaning: "Stuffed tofu", romanisation: "yong tau fu" },
      { phrase: "tong1", chinese: "汤", meaning: "Soup / Broth", romanisation: "tong" },
      { phrase: "têu4 fu4", chinese: "豆腐", meaning: "Tofu / Bean curd", romanisation: "tau fu" },
      { phrase: "gê1", chinese: "鸡", meaning: "Chicken", romanisation: "gai" },
      { phrase: "ha2", chinese: "虾", meaning: "Prawn / Shrimp", romanisation: "ha" },
      { phrase: "n2", chinese: "鱼", meaning: "Fish", romanisation: "yu" },
      { phrase: "ham2", chinese: "咸", meaning: "Salty", romanisation: "ham" },
      { phrase: "tiam2", chinese: "甜", meaning: "Sweet", romanisation: "tim" },
      { phrase: "son1", chinese: "酸", meaning: "Sour", romanisation: "son" },
      { phrase: "fu3", chinese: "苦", meaning: "Bitter", romanisation: "ku" },
      { phrase: "ca2", chinese: "茶", meaning: "Tea", romanisation: "cha" },
      { phrase: "sui3", chinese: "水", meaning: "Water", romanisation: "shui" },
      { phrase: "tong1 yan2", chinese: "汤圆", meaning: "Glutinous rice balls", romanisation: "tong yuan" },
      { phrase: "fun3", chinese: "粉", meaning: "Noodles / Flour", romanisation: "fun" },
      { phrase: "dung1 gua1", chinese: "冬瓜", meaning: "Winter melon", romanisation: "fong gua" },
    ],
  
    verbs: [
    { phrase: "yim3", chinese: "饮", meaning: "To drink", romanisation: "lim" },
    { phrase: "kun4", chinese: "困", meaning: "To sleep", romanisation: "kun" },
    { phrase: "zêu3", chinese: "走", meaning: "To run / flee", romanisation: "zau" },
    { phrase: "loi2", chinese: "来", meaning: "To come", romanisation: "loi" },
    { phrase: "hi4", chinese: "去", meaning: "To go", romanisation: "hi" },
    { phrase: "gong3", chinese: "讲", meaning: "To speak / say", romanisation: "gong" },
    { phrase: "mai1", chinese: "买", meaning: "To buy", romanisation: "mai" },
    { phrase: "xia3<!-- kch=xia3 -->", chinese: "写", meaning: "To write", romanisation: "sia" },
    { phrase: "xiau4", chinese: "笑", meaning: "To laugh / smile", romanisation: "siau" },
    { phrase: "oi4", chinese: "爱", meaning: "To want / need / love", romanisation: "oi" },
    { phrase: "gi3", chinese: "举", meaning: "To lift / raise", romanisation: "gi" },
    { phrase: "koi1", chinese: "开", meaning: "To open / turn on", romanisation: "khoi" },
  ],
    family: [
    { phrase: "moi4 moi4", chinese: "妹妹", meaning: "Younger sister", romanisation: "moi moi" },
    { phrase: "ngin2", chinese: "人", meaning: "Person / people", romanisation: "ngin" },
    { phrase: "pên2 yu1", chinese: "朋友", meaning: "Friend", romanisation: "pang yu" },
    { phrase: "lau3 po2", chinese: "老婆", meaning: "Wife (colloquial)", romanisation: "lo po" },
    { phrase: "lau3 gung1", chinese: "老公", meaning: "Husband (colloquial)", romanisation: "lo gung" },
    { phrase: "hiung1 ti4", chinese: "兄弟", meaning: "Brothers", romanisation: "hiung ti" },
    { phrase: "fu4 mu1", chinese: "父母", meaning: "Parents", romanisation: "fu mu" },
  ],
    emotions: [
    { phrase: "zung4 yi4", chinese: "中意", meaning: "To like / fond of", romanisation: "jung yi" },
    { phrase: "tam1 xim1", chinese: "贪心", meaning: "Greedy / ambitious", romanisation: "tham sim" },
    { phrase: "guai1", chinese: "乖", meaning: "Well-behaved", romanisation: "gwaai" },
    { phrase: "m2 hau3 yi4 si1", chinese: "唔好意思", meaning: "Embarrassed / sorry", romanisation: "m ho yi si" },
    { phrase: "ngam1", chinese: "啱", meaning: "Right / correct", romanisation: "ngaam" },
    { phrase: "m2 ngam1", chinese: "唔啱", meaning: "Wrong / incorrect", romanisation: "m ngaam" },
  ],
    hawker: [
    { phrase: "ga1 fi1", chinese: "咖啡", meaning: "Coffee", romanisation: "ka fe" },
    { phrase: "ca2", chinese: "茶", meaning: "Tea", romanisation: "tha" },
    { phrase: "ngiong4 têu4 fu4", chinese: "酿豆腐", meaning: "Stuffed tofu", romanisation: "yung to fu" },
    { phrase: "tong1", chinese: "汤", meaning: "Soup / Broth", romanisation: "tong" },
    { phrase: "têu4 fu4", chinese: "豆腐", meaning: "Tofu / Bean curd", romanisation: "tau fu" },
    { phrase: "têu4 gon1", chinese: "豆干", meaning: "Firm tofu", romanisation: "tau kua" },
    { phrase: "gê1", chinese: "鸡", meaning: "Chicken", romanisation: "gai" },
    { phrase: "ha2", chinese: "虾", meaning: "Prawns / Shrimp", romanisation: "ha" },
    { phrase: "n2", chinese: "鱼", meaning: "Fish", romanisation: "yu" },
    { phrase: "ham2", chinese: "咸", meaning: "Salty", romanisation: "ham" },
    { phrase: "tiam2", chinese: "甜", meaning: "Sweet", romanisation: "tim" },
    { phrase: "son1", chinese: "酸", meaning: "Sour", romanisation: "son" },
    { phrase: "fu3", chinese: "苦", meaning: "Bitter", romanisation: "fu" },
  ],
    travel: [
  ],
    body: [
    { phrase: "miên4", chinese: "面", meaning: "Face", romanisation: "min" },
    { phrase: "ngi3", chinese: "耳", meaning: "Ears", romanisation: "ngi" },
    { phrase: "pi4<!-- kch=pi3 -->", chinese: "鼻", meaning: "Nose", romanisation: "phi" },
    { phrase: "su3", chinese: "手", meaning: "Hand / arm", romanisation: "su" },
    { phrase: "xim1", chinese: "心", meaning: "Heart", romanisation: "sim" },
    { phrase: "hêu2", chinese: "喉", meaning: "Throat", romanisation: "heu" },
    { phrase: "mi1", chinese: "尾", meaning: "Tail / end / buttocks", romanisation: "moi" },
    { phrase: "su3 pan2", chinese: "手盘", meaning: "Palm", romanisation: "su pan" },
  ],
    time: [
    { phrase: "kiu4 ngian2", chinese: "旧年", meaning: "Last year", romanisation: "koo ngien" },
  ],
    daily_life: [
    { phrase: "kun4", chinese: "困", meaning: "To sleep", romanisation: "kun" },
    { phrase: "zêu3", chinese: "走", meaning: "To run / leave", romanisation: "zau" },
    { phrase: "sê3 mian4", chinese: "洗面", meaning: "To wash face", romanisation: "se min" },
    { phrase: "sê3 sen1", chinese: "洗身", meaning: "To bathe / shower", romanisation: "se sin" },
    { phrase: "piang4", chinese: "病", meaning: "To be sick / ill", romanisation: "pen" },
  ],},
  hainanese: {
    greetings: [
      { phrase: "ni2 hau2", chinese: "你好", meaning: "Hello", romanisation: "nee hoh", checked: false },
      { phrase: "gong1 hi2", chinese: "恭喜", meaning: "Congratulations", romanisation: "gong hi", checked: false },
      { phrase: "zin1 ho2", chinese: "真好", meaning: "Very good", romanisation: "zin ho", checked: false },
      { phrase: "bueh8 suei1", chinese: "袂使", meaning: "Cannot", romanisation: "beh sai", checked: false },
      { phrase: "do1 sia6", chinese: "多谢", meaning: "Thank you", romanisation: "doh jiah", checked: false },
      { phrase: "wa2 ai3 hi3", chinese: "我要去", meaning: "I want to go", romanisation: "wa ai hi", checked: false },
      { phrase: "kin1 lai1", chinese: "紧来", meaning: "Come quickly", romanisation: "kin lai", checked: false },
      { phrase: "peng5 an1", chinese: "平安", meaning: "Safe journey", romanisation: "peng an", checked: false },
      { phrase: "tua3 jin1", chinese: "大人", meaning: "Adult / Elder", romanisation: "tua nang", checked: false },
      { phrase: "sio2 nang5", chinese: "小人", meaning: "Child", romanisation: "sio nang", checked: false },
      { phrase: "hia1 di3", chinese: "兄弟", meaning: "Brothers / Buddies", romanisation: "hia di", checked: false },
      { phrase: "ka1 ni2 kong1", chinese: "给你讲", meaning: "Let me tell you", romanisation: "ka nee kong", checked: false },
      { phrase: "kim1 suei1", chinese: "今时", meaning: "Nowadays", romanisation: "kim si", checked: false },
      { phrase: "lo5 kong1", chinese: "老公", meaning: "Husband", romanisation: "lo gong", checked: false },
      { phrase: "lo5 bho5", chinese: "老婆", meaning: "Wife", romanisation: "lo bo", checked: false },
      { phrase: "wa2 ai3 lim2", chinese: "我要饮", meaning: "I want to drink", romanisation: "wa ai lim", checked: false },
      { phrase: "am1 on1", chinese: "暗安", meaning: "Good night", romanisation: "am on", checked: false },
      { phrase: "kim1 ngiok8", chinese: "今日", meaning: "Today", romanisation: "gam jit", checked: false },
      { phrase: "fong1 sim1", chinese: "放心", meaning: "Don't worry", romanisation: "fong sim", checked: false },
      { phrase: "kuah8 lit8", chinese: "够力", meaning: "Impressive / Powerful", romanisation: "gao lat", checked: false },
      { phrase: "tin1 huan5", chinese: "真闲", meaning: "Very bored", romanisation: "chin sian", checked: false },
      { phrase: "tio5 lio1", chinese: "着了", meaning: "Got it / Correct", romanisation: "dio liao", checked: false },
      { phrase: "ka1 ni2 kong1 sua1", chinese: "给你讲话", meaning: "I have something to tell you", romanisation: "ka nee kong sua", checked: false },
      { phrase: "ho2 boo?", chinese: "好无？", meaning: "Is it good?", romanisation: "hor bo", checked: false },
      { phrase: "hia1 mui3", chinese: "兄妹", meaning: "Siblings", romanisation: "hia mui", checked: false },
      { phrase: "lua2 nang5", chinese: "两人", meaning: "Two people / A couple", romanisation: "lua nang", checked: false },
    ],
    numbers: [
      { phrase: "go6", chinese: "五", meaning: "Five", romanisation: "ngau", checked: false },
      { phrase: "zap8 yat8", chinese: "十一", meaning: "Eleven", romanisation: "zap yat", checked: false },
      { phrase: "zap8 yi7", chinese: "十二", meaning: "Twelve", romanisation: "zap yi", checked: false },
      { phrase: "zap8 lam1", chinese: "十三", meaning: "Thirteen", romanisation: "zap lam", checked: false },
      { phrase: "yi7 zap8", chinese: "二十", meaning: "Twenty", romanisation: "yi zap", checked: false },
      { phrase: "lam1 zap8", chinese: "三十", meaning: "Thirty", romanisation: "lam zap", checked: false },
      { phrase: "si3 zap8", chinese: "四十", meaning: "Forty", romanisation: "si zap", checked: false },
      { phrase: "ngau6 zap8", chinese: "五十", meaning: "Fifty", romanisation: "ngau zap", checked: false },
      { phrase: "lak8 zap8", chinese: "六十", meaning: "Sixty", romanisation: "lak zap", checked: false },
      { phrase: "puak8 zap8", chinese: "八十", meaning: "Eighty", romanisation: "puak zap", checked: false },
      { phrase: "kau2 zap8", chinese: "九十", meaning: "Ninety", romanisation: "kau zap", checked: false },
      { phrase: "yat8 zeng1", chinese: "一千", meaning: "One thousand", romanisation: "yat zeng", checked: false },
      { phrase: "yat8 ban2", chinese: "一万", meaning: "Ten thousand", romanisation: "yat ban", checked: false },
      { phrase: "di6 yat8", chinese: "第一", meaning: "First", romanisation: "di yat", checked: false },
      { phrase: "di6 yi7", chinese: "第二", meaning: "Second", romanisation: "di yi", checked: false },
      { phrase: "di6 lam1", chinese: "第三", meaning: "Third", romanisation: "di lam", checked: false },
      { phrase: "yat8 pai3", chinese: "一次", meaning: "Once", romanisation: "yat pai", checked: false },
      { phrase: "yi7 pai3", chinese: "两次", meaning: "Twice", romanisation: "yi pai", checked: false },
      { phrase: "yat8 diam2", chinese: "一点", meaning: "One o'clock", romanisation: "yat diam", checked: false },
      { phrase: "yi7 diam2", chinese: "两点", meaning: "Two o'clock", romanisation: "yi diam", checked: false },
      { phrase: "lam1 diam2", chinese: "三点", meaning: "Three o'clock", romanisation: "lam diam", checked: false },
      { phrase: "yat8 le2 pai3", chinese: "一礼拜", meaning: "One week", romanisation: "yat le pai", checked: false },
      { phrase: "yi7 le2 pai3", chinese: "两礼拜", meaning: "Two weeks", romanisation: "yi le pai", checked: false },
      { phrase: "yat8 ni2", chinese: "一年", meaning: "One year", romanisation: "yat ni", checked: false },
    ],
    food: [
      { phrase: "ji7 faan2", chinese: "鸡饭", meaning: "Chicken rice", romanisation: "ji faan", checked: false },
      { phrase: "me5", chinese: "面", meaning: "Noodles", romanisation: "mee", checked: false },
      { phrase: "wan2 ton3", chinese: "云吞", meaning: "Wonton dumplings", romanisation: "wun ton", checked: false },
      { phrase: "hai5 nan5 ga1 li2 faan2", chinese: "海南咖喱饭", meaning: "Hainanese curry rice", romanisation: "hainanese curry rice", checked: false },
      { phrase: "sa1 te1", chinese: "沙爹", meaning: "Grilled meat skewers", romanisation: "satay", checked: false },
      { phrase: "wan2 ton3 bi2", chinese: "云吞面", meaning: "Wonton noodle soup", romanisation: "wun ton mee", checked: false },
      { phrase: "ji7 juk8", chinese: "鸡粥", meaning: "Chicken congee", romanisation: "ji juk", checked: false },
      { phrase: "yu2 juk8", chinese: "鱼粥", meaning: "Fish congee", romanisation: "yu juk", checked: false },
      { phrase: "fan3", chinese: "饭", meaning: "Rice", romanisation: "fan", checked: false },
      { phrase: "ji7", chinese: "鸡", meaning: "Chicken", romanisation: "ji", checked: false },
      { phrase: "hai5", chinese: "虾", meaning: "Prawn / Shrimp", romanisation: "hae", checked: false },
      { phrase: "him1", chinese: "咸", meaning: "Salty", romanisation: "him", checked: false },
      { phrase: "lot4", chinese: "辣", meaning: "Spicy", romanisation: "hiam", checked: false },
      { phrase: "mi1 lo2", chinese: "美禄", meaning: "Milo drink", romanisation: "milo", checked: false },
      { phrase: "ko1 pi1 o1", chinese: "咖啡乌", meaning: "Black coffee", romanisation: "ko-pee oh", checked: false },
      { phrase: "te1 o1", chinese: "茶乌", meaning: "Black tea", romanisation: "teh oh", checked: false },
      { phrase: "bi2 siam1", chinese: "暹面", meaning: "Spicy tangy rice noodles", romanisation: "mee siam", checked: false },
      { phrase: "zui2 kue2", chinese: "水粿", meaning: "Steamed rice cake with chai poh", romanisation: "chwee kueh", checked: false },
      { phrase: "kue2 pi1 ti1", chinese: "粿杯底", meaning: "Crispy tart shells with filling", romanisation: "kueh pie tee", checked: false },
      { phrase: "hai5 bi2", chinese: "虾面", meaning: "Prawn noodle soup", romanisation: "hae mee", checked: false },
      { phrase: "bak8 nuo2 bi2", chinese: "牛肉面", meaning: "Beef noodle soup", romanisation: "ngau yuk mee", checked: false },
      { phrase: "ba8 kua1", chinese: "肉干", meaning: "Dried BBQ pork", romanisation: "ba kwa", checked: false },
      { phrase: "hai5 bi5", chinese: "虾米", meaning: "Dried shrimp", romanisation: "hae bee", checked: false },
      { phrase: "on1 de2 on1 de2", chinese: "椰丝球", meaning: "Pandan glutinous rice balls", romanisation: "onde onde", checked: false },
    ],
  
    verbs: [
    { phrase: "hi3", chinese: "去", meaning: "To go", romanisation: "hi", checked: false },
    { phrase: "zoh4 kang1", chinese: "做工", meaning: "To work", romanisation: "zoh kang", checked: false },
    { phrase: "bue7 sai2", chinese: "袂使", meaning: "Cannot / not allowed", romanisation: "boh sai", checked: false },
    { phrase: "ten3", chinese: "等", meaning: "To wait", romanisation: "ten", checked: false },
    { phrase: "giu2", chinese: "举", meaning: "To lift / raise", romanisation: "giu", checked: false },
  ],
    family: [
    { phrase: "a1 mui2", chinese: "阿妹", meaning: "Younger sister", romanisation: "a mui", checked: false },
    { phrase: "hia1 ti3", chinese: "兄弟", meaning: "Brothers", romanisation: "hia ti", checked: false },
    { phrase: "bo2", chinese: "某", meaning: "Wife", romanisation: "bo", checked: false },
    { phrase: "lau2 nang5", chinese: "老人", meaning: "Old person / elderly", romanisation: "lau nang", checked: false },
    { phrase: "hu3 bi2", chinese: "父母", meaning: "Parents (formal)", romanisation: "hu bi", checked: false },
    { phrase: "ku3 ma2", chinese: "舅母", meaning: "Aunt (maternal)", romanisation: "koo ma", checked: false },
    { phrase: "pe5 ma2", chinese: "父母", meaning: "Parents", romanisation: "pe ma", checked: false },
    { phrase: "tua3 nang5", chinese: "大人", meaning: "Adult / elder", romanisation: "tua nang", checked: false },
  ],
    emotions: [
    { phrase: "hi2 hok8", chinese: "欢喜", meaning: "Happy / joyful", romanisation: "hi hok", checked: false },
    { phrase: "kian1", chinese: "惊", meaning: "Afraid / scared", romanisation: "kian", checked: false },
    { phrase: "bo5 heng5", chinese: "无行", meaning: "Disappointed", romanisation: "bo heng", checked: false },
    { phrase: "bo5 kong3", chinese: "无告", meaning: "Hopeless / desperate", romanisation: "bo kong", checked: false },
    { phrase: "hi2 iah8", chinese: "喜悦", meaning: "Delighted", romanisation: "hi iah", checked: false },
    { phrase: "ai3 nang5", chinese: "爱人", meaning: "Lover / beloved", romanisation: "ai nang", checked: false },
  ],
    hawker: [
    { phrase: "ang1 koo1 kue2", chinese: "红龟粿", meaning: "Red tortoise cake", romanisation: "ang ku kueh", checked: false },
    { phrase: "or1 ni5", chinese: "芋泥", meaning: "Yam paste dessert", romanisation: "or nee", checked: false },
    { phrase: "or1 luah8", chinese: "蚝烙", meaning: "Oyster omelette", romanisation: "or luak", checked: false },
    { phrase: "hai5", chinese: "虾", meaning: "Prawns / Shrimp", romanisation: "hae", checked: false },
    { phrase: "ti5", chinese: "甜", meaning: "Sweet", romanisation: "ti", checked: false },
    { phrase: "lah8", chinese: "辣", meaning: "Spicy", romanisation: "lah", checked: false },
    { phrase: "ko2", chinese: "苦", meaning: "Bitter", romanisation: "ko", checked: false },
  ],
    travel: [
  ],
    body: [
    { phrase: "bak8 ziu1", chinese: "目睭", meaning: "Eyes", romanisation: "bak ziu", checked: false },
    { phrase: "to2", chinese: "肚", meaning: "Belly / tummy", romanisation: "to", checked: false },
  ],
    time: [
  ],
    daily_life: [
    { phrase: "kian3 zui2", chinese: "行水", meaning: "To wake up / get up", romanisation: "kian zui", checked: false },
    { phrase: "se2 sin1", chinese: "洗身", meaning: "To bathe / shower", romanisation: "se sin", checked: false },
    { phrase: "ho2 penn7", chinese: "好病", meaning: "To recover from illness", romanisation: "ho pen", checked: false },
    { phrase: "hoan3 lok8", chinese: "欢乐", meaning: "Joy / celebration", romanisation: "hoan lok", checked: false },
    { phrase: "sin1 bo2", chinese: "生囝", meaning: "To give birth", romanisation: "sin bo", checked: false },
  ],},
};


export const singlishPhrases = [
  {
    id: 1,
    phrase: "Bo Liao",
    chinese: "無聊",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Nothing to do; bored; meaningless or silly",
    fullExplanation: "Literally means 'nothing' (bo) + 'interesting/meaningful' (liao). Used when someone is bored, has nothing to do, or is being silly and wasting time.",
    examples: [
      "Eh, so bo liao la — you really got nothing better to do?",
      "That show damn bo liao, I fell asleep halfway.",
      "We were just bo liao-ing at the kopitiam the whole afternoon."
    ],
    tags: ["mood", "everyday", "NS", "school"],
    category: "Feelings & Attitudes"
  },
  {
    id: 2,
    phrase: "Jiak Zua",
    chinese: "食蛇",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "To slack off; to skive; eating snake (being lazy on the job)",
    fullExplanation: "'Jiak' means 'to eat' and 'zua' means 'snake'. The phrase originates from the Hokkien expression of slacking like a snake hidden in the grass. Very common in NS and work contexts.",
    examples: [
      "Wah, he never come for duty — confirm jiak zua at the back.",
      "That new colleague always jiak zua during work hours.",
      "In NS we jiak zua until kena scolded by sergeant."
    ],
    tags: ["NS", "work", "classic"],
    category: "Work & Effort"
  },
  {
    id: 3,
    phrase: "Hum Sup",
    chinese: "鹹濕",
    dialect: "cantonese",
    dialectColor: "#8E44AD",
    meaning: "Perverted; lecherous; dirty-minded",
    fullExplanation: "From Cantonese 'hahm' (salty/lewd) and 'sap' (wet/damp). 'Salty and wet' is a Cantonese metaphor for someone with perverted or dirty thoughts. Commonly used across all ages in Singapore.",
    examples: [
      "Eh, stop being so hum sup la, uncle!",
      "That hum sup look he gave — so uncomfortable.",
      "Hum sup lo alert — cover up lah!"
    ],
    tags: ["attitude", "classic", "adults"],
    category: "Character & Personality"
  },
  {
    id: 4,
    phrase: "Jit Pai Siao Liao",
    chinese: "一擺痟了",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Gone crazy this time; really lost it now",
    fullExplanation: "'Jit pai' means 'this time' in Hokkien, and 'siao' means 'crazy'. 'Liao' is a completion marker. Used to exclaim that someone has gone completely mad or done something extremely reckless.",
    examples: [
      "He quit his job and bought a boat — jit pai siao liao.",
      "You want to run a marathon tomorrow with no training? Jit pai siao liao!",
      "Wah jit pai siao liao, the queue is like 3 hours long."
    ],
    tags: ["exclamation", "NS", "everyday", "classic"],
    category: "Exclamations"
  },
  {
    id: 5,
    phrase: "Kaypoh",
    chinese: "鷄婆",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Nosy; busybody; interfering in others' affairs",
    fullExplanation: "Literally 'chicken woman' — a Hokkien term for a woman who meddles in other people's business. Now gender-neutral and universally used in Singlish to describe anyone who is nosy or overly curious.",
    examples: [
      "Why are you so kaypoh? Mind your own business lah.",
      "The kaypoh aunty next door knows everything about everyone.",
      "Don't be kaypoh, it's not your problem."
    ],
    tags: ["character", "classic", "everyday"],
    category: "Character & Personality"
  },
  {
    id: 6,
    phrase: "Paiseh",
    chinese: "歹勢",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Embarrassed; shy; sorry; feeling bad about something",
    fullExplanation: "Directly from Hokkien meaning 'bad situation/posture'. Used to express embarrassment, shyness, or apology. One of the most universally used dialect words in Singaporean daily life.",
    examples: [
      "Paiseh ah, I forgot to bring your present.",
      "Wah so paiseh — I accidentally called the teacher 'Mum'.",
      "Paiseh paiseh, can you repeat that?"
    ],
    tags: ["feelings", "classic", "everyday", "school"],
    category: "Feelings & Attitudes"
  },
  {
    id: 7,
    phrase: "Sian",
    chinese: "仙",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Bored; tired; fed up; sick of something",
    fullExplanation: "From the Hokkien word 'sian' originally referring to a magical/immortal being detached from worldly matters. In Singlish, it evolved to mean boredom, fatigue, or being completely over something.",
    examples: [
      "Sian ah, same thing every day.",
      "Three more hours of guard duty — super sian.",
      "I so sian of this project already."
    ],
    tags: ["mood", "NS", "school", "everyday"],
    category: "Feelings & Attitudes"
  },
  {
    id: 8,
    phrase: "Buay Tahan",
    chinese: "袂擔",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Cannot take it; unbearable; can't stand it",
    fullExplanation: "'Buay' means 'cannot' and 'tahan' is Malay for 'endure/bear'. A classic Hokkien-Malay hybrid phrase deeply embedded in Singlish. Used when something is too much to handle — physically, emotionally, or comedically.",
    examples: [
      "The heat today buay tahan sia.",
      "He keeps talking and talking — I buay tahan already.",
      "That spicy mala buay tahan level!"
    ],
    tags: ["feelings", "exclamation", "everyday", "food"],
    category: "Feelings & Attitudes"
  },
  {
    id: 9,
    phrase: "Kiasu",
    chinese: "驚輸",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Fear of losing out; overly competitive; always wanting to be first",
    fullExplanation: "'Kia' means 'afraid' and 'su' means 'lose' in Hokkien. The quintessential Singaporean trait — standing in long queues, joining everything, grabbing freebies. So culturally significant it entered the Oxford English Dictionary.",
    examples: [
      "He queued 4 hours for bubble tea — classic kiasu Singaporean.",
      "Don't be so kiasu, there's enough for everyone.",
      "My mum so kiasu she registered me for 10 CCAs."
    ],
    tags: ["culture", "classic", "school", "everyday"],
    category: "Culture & Mindset"
  },
  {
    id: 10,
    phrase: "Kiasi",
    chinese: "驚死",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Afraid of dying; overly cautious; cowardly",
    fullExplanation: "'Kia' means 'afraid' and 'si' means 'die/death'. Companion phrase to kiasu. Describes someone who is overly fearful of consequences, risks, or confrontation.",
    examples: [
      "He never dare to try the durian — so kiasi.",
      "Don't be kiasi la, just jump into the pool.",
      "Wah he wear mask, shield, and gloves — kiasi max."
    ],
    tags: ["character", "classic", "everyday"],
    category: "Character & Personality"
  },
  {
    id: 11,
    phrase: "Gong Gong",
    chinese: "戇戇",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Silly; blur; foolish; naive",
    fullExplanation: "From Hokkien 'gōng' meaning foolish or dull-witted. In Singlish, used affectionately or mockingly to describe someone who is naive, simple-minded, or just not thinking straight.",
    examples: [
      "Don't act gong gong — you know what you did.",
      "He so gong gong, kena cheated by the scammer.",
      "Why you stand there gong gong? Help lah!"
    ],
    tags: ["character", "school", "everyday"],
    category: "Character & Personality"
  },
  {
    id: 12,
    phrase: "Lao Kui",
    chinese: "老龜",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Old-fashioned; outdated; embarrassing; uncool",
    fullExplanation: "Literally 'old tortoise' in Hokkien. Used to describe something embarrassingly outdated, or a person who is out of touch with current trends. Similar to the English 'dinosaur' or 'fossil'.",
    examples: [
      "You still using that phone? So lao kui.",
      "That hairstyle very lao kui leh, change already.",
      "Dad's jokes are super lao kui but we still laugh."
    ],
    tags: ["style", "everyday", "school"],
    category: "Culture & Mindset"
  },
  {
    id: 13,
    phrase: "Steady Pom Pi Pi",
    chinese: "穩陣",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Very cool; reliable; composure under pressure; well done",
    fullExplanation: "'Steady' from English, 'pom pi pi' is an onomatopoeic Hokkien filler for emphasis. Used to praise someone who handled something impressively or stayed calm under pressure.",
    examples: [
      "You finish everything in one day? Steady pom pi pi!",
      "He never panic during the fire drill — steady pom pi pi.",
      "Wah, that presentation steady pom pi pi sia."
    ],
    tags: ["praise", "NS", "everyday"],
    category: "Exclamations"
  },
  {
    id: 14,
    phrase: "Shiok",
    chinese: "爽",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Feels great; satisfying; delicious; awesome",
    fullExplanation: "Believed to derive from Hokkien 'shuang' or Punjabi 'shikar'. Used to describe intense pleasure or satisfaction — from food, rest, a massage, or good news.",
    examples: [
      "This laksa damn shiok!",
      "After gym then mandi — so shiok.",
      "The air con so shiok after the hot weather."
    ],
    tags: ["food", "mood", "classic", "everyday"],
    category: "Feelings & Attitudes"
  },
  {
    id: 15,
    phrase: "Walao Eh",
    chinese: "我老耶",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Oh my goodness; expressing shock, disbelief, or exasperation",
    fullExplanation: "'Wa' means 'I/me', 'lao' means 'old', and 'eh' is an exclamatory suffix from Hokkien. The phrase loosely means 'my father!' used as an expletive of surprise. Ubiquitous in Singaporean speech.",
    examples: [
      "Walao eh, you ate the whole thing by yourself?!",
      "Walao, the queue so long!",
      "Walao eh — you forgot again?!"
    ],
    tags: ["exclamation", "classic", "everyday", "NS"],
    category: "Exclamations"
  },
  {
    id: 16,
    phrase: "Chio Bu",
    chinese: "笑美",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Attractive woman; pretty girl",
    fullExplanation: "'Chio' means 'to laugh/smile' and 'bu' means 'woman' in Hokkien. A 'smiling woman' became shorthand for an attractive girl. Widely used by young Singaporeans, especially in NS.",
    examples: [
      "Wah, that chio bu over there — dare to intro?",
      "NS guys all talk about chio bu one.",
      "She confirm chio bu status."
    ],
    tags: ["NS", "slang", "youth"],
    category: "People & Relationships"
  },
  {
    id: 17,
    phrase: "Lanjiao",
    chinese: "膦鳥",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Vulgar expletive (male anatomy); used broadly as an intensifier",
    fullExplanation: "Hokkien vulgar term widely used in Singlish as a strong expletive or intensifier, similar to how English speakers use certain words. Very common in casual male speech, NS, and comedy.",
    examples: [
      "Cannot find parking — lan jiao la!",
      "Talk lanjiao only, no action.",
      "Lanjiao weather today."
    ],
    tags: ["vulgar", "NS", "adult", "classic"],
    category: "Expletives & Intensifiers"
  },
  {
    id: 18,
    phrase: "Chao Keng",
    chinese: "臭羹",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "To fake illness or injury; to skive by pretending to be sick",
    fullExplanation: "'Chao' means 'smelly' and 'keng' refers to a crafty trick or dodge. Originally a NS term for soldiers faking injury to avoid duties. Now broadly used for anyone pretending to be incapable.",
    examples: [
      "He chao keng every Monday, confirm fake headache.",
      "NS staple: chao keng at the medical centre.",
      "Don't chao keng la, just do the work."
    ],
    tags: ["NS", "work", "classic"],
    category: "Work & Effort"
  },
  {
    id: 19,
    phrase: "Sabo",
    chinese: "破壞",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "To sabotage someone; to set someone up; to get someone into trouble",
    fullExplanation: "Shortened from English 'sabotage', but the Hokkien oral culture of playful betrayal and mischief shaped how it's used in Singlish — often for light-hearted pranks or setting someone up.",
    examples: [
      "Eh don't sabo me — I never do anything to you!",
      "He sabo his friend by telling the teacher.",
      "Classic NS move: sabo your buddy for a laugh."
    ],
    tags: ["NS", "school", "friends", "everyday"],
    category: "Actions & Behaviours"
  },
  {
    id: 20,
    phrase: "Tok Kong",
    chinese: "督工",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "The best; top-tier; outstanding quality",
    fullExplanation: "From Hokkien 'tok' (sole/exceptional) and 'kong' (of a kind/calibre). Used to describe someone or something that is simply the best — in skill, quality, or character.",
    examples: [
      "This chicken rice tok kong — best in Singapore.",
      "Your freestyle dance tok kong sia!",
      "He the tok kong in our platoon, always steady."
    ],
    tags: ["praise", "food", "NS", "everyday"],
    category: "Exclamations"
  },
  {
    id: 21,
    phrase: "Jialat",
    chinese: "食力",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "In serious trouble; very bad situation; draining of energy",
    fullExplanation: "'Jia' means 'eat/drain' and 'lat' means 'strength/energy'. Literally, something that 'eats your strength'. Used to describe a bad situation, tough predicament, or an exhausting task.",
    examples: [
      "Failed three subjects — jialat liao.",
      "The traffic is jialat, going to be late.",
      "This project jialat — deadline tomorrow, only started today."
    ],
    tags: ["exclamation", "NS", "school", "everyday"],
    category: "Exclamations"
  },
  {
    id: 22,
    phrase: "Orbi Quek",
    chinese: "活該",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Serves you right; you deserved it",
    fullExplanation: "'Orbi' comes from Hokkien 'ur bi' meaning 'serves right/proper fate' and 'quek' (sometimes spelt 'good') is added for emphasis. Said when someone suffers consequences they brought upon themselves.",
    examples: [
      "Orbi quek — I told you not to eat so much.",
      "Didn't study and failed? Orbi quek.",
      "Orbi quek, who ask you never listen?"
    ],
    tags: ["friends", "school", "everyday", "classic"],
    category: "Reactions & Responses"
  },
  {
    id: 23,
    phrase: "Pek Chek",
    chinese: "薄脊",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Frustrated; annoyed; irritated",
    fullExplanation: "From Hokkien, originally describing the uncomfortable feeling of being pressed thin. Now used broadly to describe frustration, irritation, or feeling exasperated by a situation or person.",
    examples: [
      "Damn pek chek — waited 40 minutes for the bus.",
      "He pek chek until cannot talk already.",
      "Every time he does this I super pek chek."
    ],
    tags: ["mood", "everyday", "NS", "work"],
    category: "Feelings & Attitudes"
  },
  {
    id: 24,
    phrase: "Wah Piang",
    chinese: "我評",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Oh wow; expressing disbelief, awe, or frustration",
    fullExplanation: "A Hokkien exclamation of strong emotion — could be surprise, disbelief, or exasperation. A softer alternative to 'Walao eh' and commonly used by older generations and in heartland communities.",
    examples: [
      "Wah piang, the price jump so much?",
      "Wah piang eh — you only tell me now?",
      "Wah piang, this is too much already."
    ],
    tags: ["exclamation", "classic", "everyday"],
    category: "Exclamations"
  },
  {
    id: 25,
    phrase: "Ang Moh",
    chinese: "紅毛",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Caucasian / Western person; literally 'red hair'",
    fullExplanation: "Hokkien term historically used for Western/European people based on their reddish or light-coloured hair. Now a casual, everyday term in Singapore for any Caucasian person. Not considered offensive in local context.",
    examples: [
      "The ang moh at the kopitiam ordered teh tarik — cute.",
      "My ang moh colleague loves chicken rice more than me.",
      "Got ang moh housemate, she says everything here 'so cheap'."
    ],
    tags: ["culture", "everyday", "classic"],
    category: "People & Relationships"
  },
  {
    id: 26,
    phrase: "Lim Peh",
    chinese: "恁爸",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "I/me (arrogant first-person pronoun); literally 'your father'",
    fullExplanation: "'Lim peh' literally means 'your father' in Hokkien, used as a boastful first-person pronoun implying dominance or superiority. Common in NS culture and among young men showing off.",
    examples: [
      "Lim peh never scared of anything one.",
      "You think lim peh so easy to bluff ah?",
      "Lim peh already finished the whole assignment by 9pm."
    ],
    tags: ["NS", "youth", "bravado", "classic"],
    category: "People & Relationships"
  },
  {
    id: 27,
    phrase: "Siam",
    chinese: "閃",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Move out of the way; dodge; avoid; step aside",
    fullExplanation: "From Hokkien 'siám' meaning to dodge or move aside. In Singlish, used as a command to get someone to move, or as a verb meaning to avoid something or someone.",
    examples: [
      "Siam! Bicycle coming!",
      "He siam the whole meeting — MIA.",
      "I siam that topic whenever she brings it up."
    ],
    tags: ["NS", "everyday", "action", "classic"],
    category: "Actions & Behaviours"
  },
  {
    id: 28,
    phrase: "Lepak",
    chinese: "歇",
    dialect: "Malay/Hokkien blend",
    dialectColor: "#A3271F",
    meaning: "To hang out; to chill; to loaf around with no agenda",
    fullExplanation: "Originally Malay, but absorbed deeply into Hokkien-influenced Singlish culture. 'Lepak' describes the very Singaporean habit of hanging out at void decks, kopitiams, or mamak stalls with friends doing nothing in particular.",
    examples: [
      "Tonight lepak at the void deck?",
      "We just lepak at the kopitiam the whole Sunday.",
      "NS life is all about lepak then kena arrow."
    ],
    tags: ["lifestyle", "friends", "NS", "classic"],
    category: "Actions & Behaviours"
  },
  {
    id: 29,
    phrase: "Tekan",
    chinese: "壓",
    dialect: "Malay/Hokkien blend",
    dialectColor: "#A3271F",
    meaning: "To press / bully / give someone a hard time intentionally",
    fullExplanation: "From Malay 'tekan' meaning to press or oppress. In Singlish (especially NS), it means to deliberately give someone more work, punishment, or a hard time — often by a superior.",
    examples: [
      "The sergeant always tekan us for fun.",
      "He tekan the new guy every day.",
      "Why you tekan me only, others never do anything also."
    ],
    tags: ["NS", "school", "work", "classic"],
    category: "Actions & Behaviours"
  },
  {
    id: 30,
    phrase: "Bojio",
    chinese: "無招",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "You didn't invite me! (expression of being left out)",
    fullExplanation: "'Bo' means 'no/none' and 'jio' means 'to invite' in Hokkien. A staple Singlish complaint when someone did something fun or ate something good without including you.",
    examples: [
      "Went Jap buffet without me? Bojio!",
      "Eh, movie night bojio sia.",
      "Every time you all go makan also bojio — what friends."
    ],
    tags: ["friends", "food", "school", "classic", "everyday"],
    category: "Reactions & Responses"
  },
  {
    id: 31,
    phrase: "Jio",
    chinese: "招",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "To invite someone; to ask someone to join",
    fullExplanation: "From Hokkien 'jioh' meaning to invite or beckon. The positive counterpart to 'bojio'. Used casually to mean inviting or asking someone along.",
    examples: [
      "Can jio me along? I want to eat too!",
      "He jio all his NS friends to the gathering.",
      "Jio her la — she's been asking to hang out."
    ],
    tags: ["friends", "everyday", "school"],
    category: "Actions & Behaviours"
  },
  {
    id: 32,
    phrase: "Sotong",
    chinese: "魷魚",
    dialect: "Malay/Hokkien",
    dialectColor: "#A3271F",
    meaning: "Blur like sotong; confused; clueless; forgetful",
    fullExplanation: "'Sotong' is the Malay word for squid. Squids squirt ink and escape in a cloud — used metaphorically for someone who is perpetually confused or doesn't know what's going on. Beloved expression in NS.",
    examples: [
      "He damn sotong — asked him to buy red marker came back with blue.",
      "Don't be sotong la, I told you three times already.",
      "First day of camp everyone is sotong."
    ],
    tags: ["NS", "school", "everyday", "character"],
    category: "Character & Personality"
  },
  {
    id: 33,
    phrase: "Zhun Bo?",
    chinese: "準無",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Is it accurate? / Is that true? / Are you sure?",
    fullExplanation: "'Zhun' means 'accurate/precise' and 'bo' is a question tag meaning 'right?/or not?' in Hokkien. Used to question the accuracy or truthfulness of a claim. Very common in casual speech.",
    examples: [
      "You say she likes me — zhun bo?",
      "Zhun bo? The hawker closed down already meh?",
      "PSLE score 270? Zhun bo sia."
    ],
    tags: ["everyday", "school", "friends", "classic"],
    category: "Reactions & Responses"
  },
  {
    id: 34,
    phrase: "Gahmen",
    chinese: "政府",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "The government (Singaporean government)",
    fullExplanation: "A phonetic Hokkien rendering of the English word 'government'. Widely used across generations in Singapore as a casual, affectionate, or slightly irreverent way to refer to the authorities or state.",
    examples: [
      "Gahmen say cannot, so cannot lor.",
      "The gahmen give out vouchers again.",
      "Gahmen everything also want to regulate."
    ],
    tags: ["culture", "everyday", "classic"],
    category: "Culture & Mindset"
  },
  {
    id: 35,
    phrase: "Wah Lau",
    chinese: "我老",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Oh my! (expression of surprise or exasperation)",
    fullExplanation: "Shortened form of 'Walao eh'. 'Wa' is 'I/me' and 'lau' means 'old' in Hokkien — originally an exclamation invoking one's father. Used freely as a general exclamation of shock, disbelief or mild irritation.",
    examples: [
      "Wah lau, you scared me!",
      "Wah lau eh, how come so expensive one.",
      "Wah lau — 5am wake up?!"
    ],
    tags: ["exclamation", "classic", "everyday", "NS"],
    category: "Exclamations"
  },
  {
    id: 36,
    phrase: "Makan",
    chinese: "食",
    dialect: "Malay/Hokkien",
    dialectColor: "#A3271F",
    meaning: "To eat; food; a meal",
    fullExplanation: "Malay for 'eat', deeply embedded in Singlish through Hokkien-Malay interaction in Singapore's early hawker culture. Singaporeans say 'go makan' instead of 'go eat' as naturally as breathing.",
    examples: [
      "Where to makan tonight?",
      "Let's go makan at the hawker centre.",
      "He always makan then disappear."
    ],
    tags: ["food", "everyday", "classic"],
    category: "Food & Eating"
  },
  {
    id: 37,
    phrase: "Lobang",
    chinese: "洞",
    dialect: "Malay/Hokkien",
    dialectColor: "#A3271F",
    meaning: "An opportunity; a good tip-off; a lucrative deal or inside information",
    fullExplanation: "'Lobang' is Malay for 'hole/cavity', but in Singlish (heavily shaped by Hokkien business culture) it evolved to mean a good opportunity, business deal, or insider information. Very NS and kopitiam in usage.",
    examples: [
      "You got any lobang for cheap parking?",
      "He got lobang for contract jobs.",
      "Share the lobang la, brother!"
    ],
    tags: ["work", "NS", "everyday", "friends"],
    category: "Work & Effort"
  },
  {
    id: 38,
    phrase: "Kena",
    chinese: "著",
    dialect: "Malay/Hokkien",
    dialectColor: "#A3271F",
    meaning: "To get hit; to receive (usually something bad); to be subjected to",
    fullExplanation: "From Malay, but cemented in Singlish through Hokkien passive voice constructions. Used almost exclusively for negative outcomes — getting punished, hit, cheated, or unlucky. Singaporeans instinctively say 'kena' for anything that befalls them.",
    examples: [
      "I kena scolded by the boss.",
      "You kena caught playing phone in class.",
      "Kena arrow for duty again — so suay."
    ],
    tags: ["NS", "school", "everyday", "classic"],
    category: "Actions & Behaviours"
  },
  {
    id: 39,
    phrase: "Suay",
    chinese: "衰",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Unlucky; unfortunate; having bad luck",
    fullExplanation: "From Hokkien 'soe' or 'suai' meaning unlucky or inauspicious. A core vocabulary word in Singapore — used whenever something goes wrong or someone has a string of bad luck.",
    examples: [
      "So suay — rain only when I forget umbrella.",
      "Kena parking summon, damn suay.",
      "Today very suay leh — everything also go wrong."
    ],
    tags: ["everyday", "classic", "NS"],
    category: "Feelings & Attitudes"
  },
  {
    id: 40,
    phrase: "Ownself Check Ownself",
    chinese: "自己查自己",
    dialect: "Hokkien/Singlish",
    dialectColor: "#A3271F",
    meaning: "Self-regulation; to check oneself; originally used politically but now ironic",
    fullExplanation: "A phrase made famous in Singaporean political discourse — rooted in the Hokkien concept of self-accountability ('jiaji'). Now used satirically or humorously in everyday speech to call out double standards.",
    examples: [
      "You make the rule then you ownself check ownself?",
      "Ownself check ownself — very the reliable.",
      "Classic Singaporean government move: ownself check ownself."
    ],
    tags: ["culture", "irony", "classic", "everyday"],
    category: "Culture & Mindset"
  },
  {
    id: 41,
    phrase: "Wayang",
    chinese: "戲",
    dialect: "Malay/Hokkien",
    dialectColor: "#A3271F",
    meaning: "To put on a show; to act for appearances; insincere performance",
    fullExplanation: "Malay for 'theatre/performance', absorbed into Singlish via Hokkien-Peranakan culture. In Singapore it means performing for show without sincerity — especially common in NS contexts when acting hardworking for superiors.",
    examples: [
      "He only works hard when the boss is around — pure wayang.",
      "Wayang until like that — don't waste my time.",
      "NS full of people wayang during inspection."
    ],
    tags: ["NS", "work", "culture", "classic"],
    category: "Actions & Behaviours"
  },
  {
    id: 42,
    phrase: "Chope",
    chinese: "佔",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "To reserve / claim a seat; typically with a tissue packet",
    fullExplanation: "Derived from Hokkien 'chhiap' meaning to cut in or stake a claim. The uniquely Singaporean practice of placing tissue packets to 'chope' (reserve) a seat at hawker centres. A beloved national custom.",
    examples: [
      "Quick, chope that table before the aunties do.",
      "He choped the seat with tissue — classic Singapore.",
      "Can you chope a seat for me? I go order first."
    ],
    tags: ["food", "culture", "hawker", "classic"],
    category: "Culture & Mindset"
  },
  {
    id: 43,
    phrase: "Hao Lian",
    chinese: "好臉",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Show-off; boastful; arrogant; full of oneself",
    fullExplanation: "'Hao' means 'good/wanting' and 'lian' means 'face'. Literally 'wanting face (status)'. Describes someone who shows off, brags, or acts superior. Very common playground and NS vocabulary.",
    examples: [
      "Don't hao lian la — everyone also can do.",
      "He buy new car then drive around — so hao lian.",
      "Damn hao lian sia, keep showing off his rank."
    ],
    tags: ["character", "NS", "school", "everyday"],
    category: "Character & Personality"
  },
  {
    id: 44,
    phrase: "Suka Suka",
    chinese: "隨便",
    dialect: "Malay/Hokkien",
    dialectColor: "#A3271F",
    meaning: "Do as you like; anyhow; without care or discipline",
    fullExplanation: "From Malay 'suka' meaning 'to like/enjoy'. In Singlish, 'suka suka' means doing something however you feel, without regard for rules or others. Often used to call out reckless or inconsiderate behaviour.",
    examples: [
      "You cannot suka suka park here lah.",
      "Don't suka suka change the plan without telling us.",
      "He suka suka put his stuff everywhere."
    ],
    tags: ["attitude", "everyday", "NS"],
    category: "Actions & Behaviours"
  },
  {
    id: 45,
    phrase: "Anyhow",
    chinese: "隨便",
    dialect: "Hokkien influenced",
    dialectColor: "#A3271F",
    meaning: "Carelessly; recklessly; without proper thought",
    fullExplanation: "Though English in origin, 'anyhow' in Singlish carries strong Hokkien flavour from 'boh pian' (no choice) and 'luan luan' (chaotic) culture. In Singlish it means doing something carelessly or without proper consideration.",
    examples: [
      "Don't anyhow say things about people.",
      "He anyhow cut the queue.",
      "Cannot anyhow do — must follow the SOP."
    ],
    tags: ["attitude", "everyday", "NS", "classic"],
    category: "Actions & Behaviours"
  },
  {
    id: 46,
    phrase: "Mati",
    chinese: "死",
    dialect: "Malay/Hokkien",
    dialectColor: "#A3271F",
    meaning: "Dead; done for; finished; you're in deep trouble",
    fullExplanation: "Malay for 'dead/die', used in Singlish (with heavy Hokkien expressive culture) to describe being done for or in terrible trouble. Often used dramatically for minor inconveniences.",
    examples: [
      "Left my wallet at home — mati liao.",
      "Forget to submit assignment? Mati.",
      "If sergeant find out we mati liao."
    ],
    tags: ["exclamation", "NS", "school", "everyday"],
    category: "Exclamations"
  },
  {
    id: 47,
    phrase: "Blur Like Sotong",
    chinese: "模糊如魷魚",
    dialect: "Hokkien/Malay blend",
    dialectColor: "#A3271F",
    meaning: "Completely clueless; confused and disoriented",
    fullExplanation: "A full Singlish idiom combining English 'blur', Malay 'sotong' (squid), all shaped by Hokkien expressive style. Squids become clouded when confused. Used to describe someone totally lost in a situation.",
    examples: [
      "First day at new job — blur like sotong.",
      "He blur like sotong, doesn't know what's happening.",
      "Don't be blur like sotong, wake up!"
    ],
    tags: ["NS", "school", "classic", "character"],
    category: "Character & Personality"
  },
  {
    id: 48,
    phrase: "Kan Cheong",
    chinese: "緊張",
    dialect: "cantonese",
    dialectColor: "#8E44AD",
    meaning: "Anxious; nervous; panicky; flustered",
    fullExplanation: "From Cantonese 'gān jēung' meaning tense or nervous. One of the most beloved Cantonese contributions to Singlish — describing the flustered, anxious energy many Singaporeans experience before exams, interviews, or NS.",
    examples: [
      "Don't so kan cheong la, still got time.",
      "She kan cheong until cannot speak properly.",
      "Wah he so kan cheong over one interview."
    ],
    tags: ["feelings", "school", "NS", "everyday"],
    category: "Feelings & Attitudes"
  },
  {
    id: 49,
    phrase: "Gam Siah",
    chinese: "感謝",
    dialect: "cantonese",
    dialectColor: "#8E44AD",
    meaning: "Thank you; heartfelt gratitude",
    fullExplanation: "Cantonese for 'grateful' or 'thank you'. While 'doh jeh' and 'mm goi' are more common in Cantonese-speaking families, 'gam siah' has entered Singlish as a warm, slightly formal expression of genuine thanks.",
    examples: [
      "Gam siah ah, you really helped me a lot.",
      "Gam siah for the ang pow, auntie!",
      "Wah gam siah — didn't expect you to remember."
    ],
    tags: ["manners", "classic", "everyday"],
    category: "Feelings & Attitudes"
  },
  {
    id: 50,
    phrase: "Ah Lian / Ah Beng",
    chinese: "亞蓮/亞明",
    dialect: "hokkien",
    dialectColor: "#A3271F",
    meaning: "Stereotypical working-class Singaporean Chinese girl/boy; could be affectionate or derogatory depending on context",
    fullExplanation: "'Ah Lian' and 'Ah Beng' are Hokkien names commonly given to characters representing the stereotypical young Singaporean Chinese working-class identity — with distinct fashion, slang, and attitude. Often used humorously.",
    examples: [
      "She very Ah Lian — big hair, loud shirt.",
      "He dress like Ah Beng but actually scholarship holder.",
      "The Ah Beng at the void deck actually super nice."
    ],
    tags: ["culture", "identity", "classic", "everyday"],
    category: "People & Relationships"
  },
];


export const situationalQuizzes = {
  hokkien: [
    {
      id: 1,
      title: "A Day in Singapore - Hokkien Community",
      story: "Follow a day in the life of someone navigating Singapore's diverse dialect communities",
      cues: [
        { context: "Early morning at home. Your grandmother asks [[Chiah pa buay?|Have you eaten?|chiah pa buay]]. You just woke up.", dialogues: [
          { phrase: "Wa ai chiah tua png loo", meaning: "I want to eat a big plate of rice", correct: true },
          { phrase: "Wa ai khui liao", meaning: "I want to go already", correct: false },
          { phrase: "Boh lui lah", meaning: "No money lah", correct: false }
        ]},
        { context: "At the hawker center. The uncle is serving [[char kuay teow|stir-fried rice cakes|chee kuay teow]]. You want it.", dialogues: [
          { phrase: "Beh hiam, beh hiam!", meaning: "Not spicy, not spicy!", correct: true },
          { phrase: "Wa ai pua liao", meaning: "I'm too full already", correct: false },
          { phrase: "Chin sian lor", meaning: "So bored lah", correct: false }
        ]},
        { context: "At the market. A vegetable auntie asks what you're looking for today.", dialogues: [
          { phrase: "Wa ai chye kia, gao lat!", meaning: "I want vegetables, very nice ones!", correct: true },
          { phrase: "Wa boh eng gam jit", meaning: "I don't have time today", correct: false },
          { phrase: "Taai gwai lah", meaning: "Too expensive lah", correct: false }
        ]},
        { context: "You bump into an old friend at the MRT station. [[Hóu noi buay khua lo!|Long time never meet lah!|ho noi buay khua lo]]", dialogues: [
          { phrase: "Hóu noi buay khua lo!", meaning: "Long time never meet lah!", correct: true },
          { phrase: "Wa ai khi liao", meaning: "I want to go already", correct: false },
          { phrase: "Boh su, boh su", meaning: "Nothing, nothing", correct: false }
        ]},
        { context: "Lunchtime. Your colleague asks where you want to eat. You're hungry!", dialogues: [
          { phrase: "Wa ai chiah bah png kuay tio!", meaning: "I want to eat pork rice with gravy!", correct: true },
          { phrase: "Wa m bat khui toh", meaning: "I don't know where to go", correct: false },
          { phrase: "Chin pua liao", meaning: "So full already", correct: false }
        ]},
        { context: "At work, your boss asks about the project. You're making progress.", dialogues: [
          { phrase: "Tui buan joa liao, beh ghua!", meaning: "Half done already, don't worry!", correct: true },
          { phrase: "Wa m bat, wa m sai", meaning: "I don't know, I can't do it", correct: false },
          { phrase: "Chin kua, chin kua lor", meaning: "Very difficult, very difficult lah", correct: false }
        ]},
        { context: "Afternoon slump. You're tired at work. Your friend offers to get you a drink.", dialogues: [
          { phrase: "Ua thinn kua goa, ka bui teh tarik!", meaning: "I'm very tired, get me a pulled tea!", correct: true },
          { phrase: "Boh eng, boh eng!", meaning: "No time, no time!", correct: false },
          { phrase: "Wa ai khui khi lie", meaning: "I want to go home", correct: false }
        ]},
        { context: "Dinner time. Your mother asks if you'll help cook. You're happy to help.", dialogues: [
          { phrase: "Tsia, tsia, wa bo ban lo!", meaning: "Sure, sure, I'll help!", correct: true },
          { phrase: "Wa m bat khui tsua", meaning: "I don't know how to cook", correct: false },
          { phrase: "Chin pua liao", meaning: "So full already", correct: false }
        ]},
        { context: "Oops! You accidentally spilled soup on the table. Your family reassures you.", dialogues: [
          { phrase: "Boh su, boh su lor, tio thinn ti kua", meaning: "No worries, no worries, just normal", correct: true },
          { phrase: "Chiah liao beh ho!", meaning: "Eaten already not good!", correct: false },
          { phrase: "Wa ai khui liao", meaning: "I want to go already", correct: false }
        ]},
        { context: "Before bed. Your grandmother says [[Peh an hoo lo|Sleep well|peh an hoo lo]]. You want to wish her good night warmly.", dialogues: [
          { phrase: "Guan bo, lo bo, khuann tin tshio!", meaning: "Goodnight, parents, sleep well!", correct: true },
          { phrase: "Boh eng lah, beh tsiann", meaning: "No time lah, no need to talk", correct: false },
          { phrase: "Wa ai khui khi a", meaning: "I want to go", correct: false }
        ]}
      ]
    },
    {
      id: 2,
      title: "Ordering at the Hawker Centre",
      story: "You're hungry and it's your turn at the stall — order like a local.",
      cues: [
        { context: "The uncle at the stall asks [[Beh sia mih?|What do you want?|beh sia mih]]. You've decided on your order.", dialogues: [
          { phrase: "Wa beh tsi̍t uánn bah-oân-thng", meaning: "I want a bowl of meatball soup", correct: true },
          { phrase: "Wa boh eng", meaning: "I have no time", correct: false },
          { phrase: "Chin sian lah", meaning: "So bored lah", correct: false }
        ]},
        { context: "He asks if you want it spicy.", dialogues: [
          { phrase: "Beh hiam, tsió-tsió tō hó", meaning: "A little spicy, just a little is fine", correct: true },
          { phrase: "Wa ai khì liáu", meaning: "I want to go already", correct: false },
          { phrase: "Chin pá liáu", meaning: "So full already", correct: false }
        ]},
        { context: "He tells you the price: [[Sann kho͘ gōo]] — three dollars fifty.", dialogues: [
          { phrase: "Hó, gún hō͘ lí chîⁿ", meaning: "Okay, here's your money", correct: true },
          { phrase: "Taai kuì lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Wa m̄ bat", meaning: "I don't know", correct: false }
        ]},
        { context: "He hands over your food and says [[Chiah pá!|Enjoy your meal!|chiah pa]]", dialogues: [
          { phrase: "Ló-lat, to-siā!", meaning: "Thanks for your effort, thank you!", correct: true },
          { phrase: "Boh su, boh su", meaning: "Nothing, nothing", correct: false },
          { phrase: "Wa ai khì a", meaning: "I want to go now", correct: false }
        ]}
      ]
    },
    {
      id: 3,
      title: "Taking a Taxi",
      story: "You flag down a cab and need to get where you're going.",
      cues: [
        { context: "You get in. The driver asks where to.", dialogues: [
          { phrase: "Guá beh khì tsia̍h-tsia̍h", meaning: "I want to go to Katong", correct: true },
          { phrase: "Wa m̄ bat khì tó", meaning: "I don't know where to go", correct: false },
          { phrase: "Chin sian lor", meaning: "So bored lah", correct: false }
        ]},
        { context: "The driver asks which way you prefer — highway or normal road.", dialogues: [
          { phrase: "Kiánn-lō͘ mā hó, lóng ē-tàng", meaning: "Either way is fine, both work", correct: true },
          { phrase: "Boh eng, boh eng!", meaning: "No time, no time!", correct: false },
          { phrase: "Wa ai khui khi lie", meaning: "I want to go home", correct: false }
        ]},
        { context: "Traffic is heavy. The driver apologises for the delay.", dialogues: [
          { phrase: "Bô iàu-kín, chin-chiànn bô su", meaning: "No worries, it's really fine", correct: true },
          { phrase: "Chiah liao beh ho!", meaning: "Eaten already not good!", correct: false },
          { phrase: "Wa ai khui liao", meaning: "I want to go already", correct: false }
        ]},
        { context: "You've arrived. The meter shows [[Cha̍p-jī kho͘|Twelve dollars|chap ji khoo]].", dialogues: [
          { phrase: "Hó, m̄-bián tháu, lâu leh!", meaning: "Okay, no need for change, keep it!", correct: true },
          { phrase: "Taai kuì lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Wa ai khui khi a", meaning: "I want to go now", correct: false }
        ]}
      ]
    }
  ],
  cantonese: [
    {
      id: 1,
      title: "A Day in Singapore - Cantonese Community",
      story: "Follow a day in the life of someone navigating Singapore's diverse dialect communities",
      cues: [
        { context: "Early morning at home. Your grandmother asks [[Sihk jó faahn meih a?|Have you eaten rice?|sik jo faan mei a]]. You just woke up.", dialogues: [
          { phrase: "Meih, ngóh yiu sihk fan", meaning: "Not yet, I want to eat rice", correct: true },
          { phrase: "Sihk jó lā", meaning: "Already eaten lā", correct: false },
          { phrase: "Ngóh m̀ gau", meaning: "I'm not hungry", correct: false }
        ]},
        { context: "At the dim sum restaurant. The auntie is pushing the trolley. You see [[char siu bao|pork bun|cha siu bao]]!", dialogues: [
          { phrase: "Yiu ni go char siu bao!", meaning: "I want this char siu bao!", correct: true },
          { phrase: "taai3 gwai3 laa1", meaning: "Too expensive laa", correct: false },
          { phrase: "Ngóh boh jin yan", meaning: "I have no appetite", correct: false }
        ]},
        { context: "At the market. A fruit auntie asks what you need. You want some oranges.", dialogues: [
          { phrase: "Gei go cam zai, zin leng!", meaning: "Give me some oranges, very fresh!", correct: true },
          { phrase: "Gam gwai, gam gwai laa", meaning: "So expensive, so expensive laa", correct: false },
          { phrase: "Mo man tai, mo yiu", meaning: "No problem, don't need", correct: false }
        ]},
        { context: "You run into an old friend at MTR. [[Hóu noi móuh gin!|Long time no see!|hou noi mou gin]]", dialogues: [
          { phrase: "Hóu noi móuh gin! Nee gam doh?", meaning: "Long time no see! How have you been?", correct: true },
          { phrase: "Wa ai heoi lie gak", meaning: "I want to go home", correct: false },
          { phrase: "Ngóh m̀ ji", meaning: "I don't know", correct: false }
        ]},
        { context: "Lunchtime. Your colleague asks where to eat. You're hungry!", dialogues: [
          { phrase: "Wa yiu sihk go wun taan min!", meaning: "I want to eat wonton noodles!", correct: true },
          { phrase: "Ngóh boh man tai", meaning: "I don't have any problem", correct: false },
          { phrase: "Chin gau la, m̀ sai sihk", meaning: "Very full already, don't need to eat", correct: false }
        ]},
        { context: "At work, your boss asks about the project. It's going well.", dialogues: [
          { phrase: "Haih gam gwan, mo man tai!", meaning: "That's right, no problem!", correct: true },
          { phrase: "Ngóh m̀ ji, hai boh hai", meaning: "I don't know, yes or no", correct: false },
          { phrase: "Taai gaan la", meaning: "Too difficult laa", correct: false }
        ]},
        { context: "Afternoon. You're tired. Your friend asks if you want tea.", dialogues: [
          { phrase: "Ho la! Ka bui naai cha!", meaning: "Yes! Get me milk tea!", correct: true },
          { phrase: "M̀ sai, m̀ sai", meaning: "Don't need, don't need", correct: false },
          { phrase: "Ngóh gau gam gwan", meaning: "I'm full enough", correct: false }
        ]},
        { context: "Dinner time. Your mother asks if you'll help. You're glad to help.", dialogues: [
          { phrase: "Dang ha, wa heoi to!", meaning: "Wait, I'll come help!", correct: true },
          { phrase: "M̀ sai gung fu", meaning: "Don't need to work", correct: false },
          { phrase: "Ngóh gau, gau la", meaning: "I'm full, full enough", correct: false }
        ]},
        { context: "Oops! You knocked over a glass. Your family says it's okay.", dialogues: [
          { phrase: "Mo man tai, mo man tai lor!", meaning: "No problem, no problem lah!", correct: true },
          { phrase: "Dap chói, dap chói!", meaning: "Too bad, too bad!", correct: false },
          { phrase: "Ngóh ai heoi lie", meaning: "I want to go", correct: false }
        ]},
        { context: "Before bed. Your grandmother says good night. You want to wish her well warmly.", dialogues: [
          { phrase: "Maan on, po po! Faan gaau fun!", meaning: "Good night, grandma! Sleep well!", correct: true },
          { phrase: "Boh si, boh si, faai di la", meaning: "Never mind, never mind, hurry lah", correct: false },
          { phrase: "Waih? Góng máh?", meaning: "Hello? What are you saying?", correct: false }
        ]}
      ]
    },
    {
      id: 2,
      title: "Ordering at the Hawker Centre",
      story: "You're hungry and it's your turn at the stall — order like a local.",
      cues: [
        { context: "The auntie asks [[Yiu mat yeh a?|What do you want?|yiu mat yeh a]]. You've decided.", dialogues: [
          { phrase: "Ngóh yiu wún ngau naam min", meaning: "I want a bowl of beef brisket noodles", correct: true },
          { phrase: "Ngóh móuh sìh gaan", meaning: "I have no time", correct: false },
          { phrase: "Hóu mòhn a", meaning: "So bored ah", correct: false }
        ]},
        { context: "She asks if you want extra chili.", dialogues: [
          { phrase: "Síu síu laaht jauh dāk", meaning: "A little spicy is fine", correct: true },
          { phrase: "Ngóh yiu jáu la", meaning: "I want to go already", correct: false },
          { phrase: "Ngóh gau ba la", meaning: "I'm full already", correct: false }
        ]},
        { context: "She tells you the price: [[Sāam mān bun]] — three dollars fifty.", dialogues: [
          { phrase: "Hóu, béi chín néih", meaning: "Okay, here's your money", correct: true },
          { phrase: "Taai gwai laa", meaning: "Too expensive laa", correct: false },
          { phrase: "Ngóh mh̀ ji", meaning: "I don't know", correct: false }
        ]},
        { context: "She hands over your food: [[Sihk faahn faai lo!|Enjoy your meal!|sihk faahn faai lo]]", dialogues: [
          { phrase: "Dō jeh saai!", meaning: "Thank you so much!", correct: true },
          { phrase: "Móuh sih, móuh sih", meaning: "Nothing, nothing", correct: false },
          { phrase: "Ngóh yiu jáu la", meaning: "I want to leave now", correct: false }
        ]}
      ]
    },
    {
      id: 3,
      title: "Taking a Taxi",
      story: "You flag down a cab and need to get where you're going.",
      cues: [
        { context: "You get in. The driver asks where to.", dialogues: [
          { phrase: "Ngóh heui Tòhng Yàhn Gāai", meaning: "I want to go to Chinatown", correct: true },
          { phrase: "Ngóh mh̀ ji heui bīndouh", meaning: "I don't know where to go", correct: false },
          { phrase: "Hóu mòhn a", meaning: "So bored ah", correct: false }
        ]},
        { context: "The driver asks highway or normal road.", dialogues: [
          { phrase: "Bīn tìuh dōu dāk, mh̀ gán yiu", meaning: "Either way is fine, doesn't matter", correct: true },
          { phrase: "Móuh sìh gaan la!", meaning: "No time la!", correct: false },
          { phrase: "Ngóh yiu faan uk kéi", meaning: "I want to go home", correct: false }
        ]},
        { context: "Traffic is heavy. The driver apologises for the delay.", dialogues: [
          { phrase: "Móuh man tai, jān haih móuh sih", meaning: "No worries, it's really fine", correct: true },
          { phrase: "Sihk jó mh̀ hóu!", meaning: "Already eaten, not good!", correct: false },
          { phrase: "Ngóh yiu jáu la", meaning: "I want to go already", correct: false }
        ]},
        { context: "You've arrived. The meter shows [[Sahp yih mān|Twelve dollars|sahp yih mān]].", dialogues: [
          { phrase: "Hóu, mh̀ sái jáau, làuh dī!", meaning: "Okay, no need for change, keep it!", correct: true },
          { phrase: "Taai gwai laa", meaning: "Too expensive laa", correct: false },
          { phrase: "Ngóh yiu jáu la", meaning: "I want to go now", correct: false }
        ]}
      ]
    }
  ],
  teochew: [
    {
      id: 1,
      title: "A Day in Singapore - Teochew Community",
      story: "Follow a day in the life of someone navigating Singapore's diverse dialect communities",
      cues: [
        { context: "Early morning at home. Your grandmother asks [[Ziah pa boih?|Have you eaten?|jiah pa boih]]. You just woke up.", dialogues: [
          { phrase: "Bo pa, wa ai ziah kway teow!", meaning: "Not yet, I want to eat rice noodles!", correct: true },
          { phrase: "Ziah liao", meaning: "Already eaten", correct: false },
          { phrase: "Boh lui, boh lui", meaning: "No money, no money", correct: false }
        ]},
        { context: "At the teochew porridge stall. The auntie is serving hot [[muay|porridge|muay]]. You're tempted!", dialogues: [
          { phrase: "Oi ka bui muay, siang tng!", meaning: "Give me a bowl of porridge, with soup!", correct: true },
          { phrase: "Zing gau la", meaning: "Very full already", correct: false },
          { phrase: "Boh lui gam jit", meaning: "No money today", correct: false }
        ]},
        { context: "At the market. A vegetable seller greets you. You want fresh vegetables.", dialogues: [
          { phrase: "Lu ho! Oi chye siang, gao jat!", meaning: "Hello! Give me fresh vegetables, very fresh!", correct: true },
          { phrase: "Taai gwai, taai gwai lah", meaning: "Too expensive, too expensive lah", correct: false },
          { phrase: "Boh eng gam jit", meaning: "No time today", correct: false }
        ]},
        { context: "You run into an old friend at the market. [[Hao noi bo khuann!|Long time no meet!|hao noi bo khuann]]", dialogues: [
          { phrase: "Hao noi bo khuann! Nee gam doh?", meaning: "Long time no meet! How have you been?", correct: true },
          { phrase: "Wa ai khi liao", meaning: "I want to go already", correct: false },
          { phrase: "guán m tsia̍t", meaning: "I don't know", correct: false }
        ]},
        { context: "Lunchtime. Your friend asks where to eat. You want something tasty!", dialogues: [
          { phrase: "Wa ai ziah kway chap, ho jia!", meaning: "I want to eat flat noodle soup, very delicious!", correct: true },
          { phrase: "M ai ziah gam jit", meaning: "Don't want to eat today", correct: false },
          { phrase: "Zing gau la", meaning: "Very full already", correct: false }
        ]},
        { context: "At work, your boss asks how things are going. You're doing well.", dialogues: [
          { phrase: "Eh sai, eh sai! Kong pua liao", meaning: "Can, can! Already finished", correct: true },
          { phrase: "Wa m bat, gao guan", meaning: "I don't know, very difficult", correct: false },
          { phrase: "Boh eng gam jit", meaning: "No time today", correct: false }
        ]},
        { context: "Afternoon slump. You're tired and need a pick-me-up. Your friend offers tea.", dialogues: [
          { phrase: "Oi ka bui teh tarik! Wa suay gua", meaning: "Get me pulled tea! I'm so tired", correct: true },
          { phrase: "M sai, m sai", meaning: "Don't need, don't need", correct: false },
          { phrase: "Boh eng, boh eng la", meaning: "No time, no time lah", correct: false }
        ]},
        { context: "Dinner time. Your mother asks if you'll help cook. You're happy to!", dialogues: [
          { phrase: "Tsia, tsia! Wa lai to, ka lu!", meaning: "Sure, sure! I'll come help, let me!", correct: true },
          { phrase: "Wa m bat zao chui", meaning: "I don't know how to cook", correct: false },
          { phrase: "Zing gau lo", meaning: "So full lah", correct: false }
        ]},
        { context: "Oh no! You spilled some soup. Your family reassures you it's okay.", dialogues: [
          { phrase: "Boh su, boh su lor! Sio si tio", meaning: "No worries, no worries lah! Just normal", correct: true },
          { phrase: "Gao guan! Boh lui!", meaning: "Very difficult! No money!", correct: false },
          { phrase: "Wa ai khi liao", meaning: "I want to go already", correct: false }
        ]},
        { context: "Before bed. Your grandmother says good night. You want to wish her well warmly.", dialogues: [
          { phrase: "Peng an, ama! Sio khi, siang tin siao!", meaning: "Sleep well, mother! Rest well, good night!", correct: true },
          { phrase: "Boh su, boh su", meaning: "No worries, no worries", correct: false },
          { phrase: "Wa ai khi liao", meaning: "I want to go already", correct: false }
        ]}
      ]
    },
    {
      id: 2,
      title: "Ordering at the Hawker Centre",
      story: "You're hungry and it's your turn at the stall — order like a local.",
      cues: [
        { context: "The uncle asks what you want.", dialogues: [
          { phrase: "Wa beh zit uann muê", meaning: "I want a bowl of porridge", correct: true },
          { phrase: "Wa boh eng", meaning: "I have no time", correct: false },
          { phrase: "Chin sian lah", meaning: "So bored lah", correct: false }
        ]},
        { context: "He asks if you want it spicy.", dialogues: [
          { phrase: "Zoi-zoi hiam tio ho", meaning: "A little spicy is fine", correct: true },
          { phrase: "Wa ai khi liao", meaning: "I want to go already", correct: false },
          { phrase: "Chin pua liao", meaning: "So full already", correct: false }
        ]},
        { context: "He tells you the price: three dollars fifty.", dialogues: [
          { phrase: "Ho, hor lu lui", meaning: "Okay, here's your money", correct: true },
          { phrase: "Zia kui lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Wa m bat", meaning: "I don't know", correct: false }
        ]},
        { context: "He hands over your food, wishing you a good meal.", dialogues: [
          { phrase: "Lor lat, dor jia!", meaning: "Thanks for your effort, thank you!", correct: true },
          { phrase: "Boh su, boh su", meaning: "Nothing, nothing", correct: false },
          { phrase: "Wa ai khi a", meaning: "I want to go now", correct: false }
        ]}
      ]
    },
    {
      id: 3,
      title: "Taking a Taxi",
      story: "You flag down a cab and need to get where you're going.",
      cues: [
        { context: "You get in. The driver asks where to.", dialogues: [
          { phrase: "Wa beh khi lao gu chia", meaning: "I want to go to Toa Payoh", correct: true },
          { phrase: "Wa m bat khi do-wi", meaning: "I don't know where to go", correct: false },
          { phrase: "Chin sian lor", meaning: "So bored lah", correct: false }
        ]},
        { context: "Traffic is heavy. The driver apologises for the delay.", dialogues: [
          { phrase: "Boh su, zin ziah boh su", meaning: "No worries, it's really fine", correct: true },
          { phrase: "Ziah liao boh ho!", meaning: "Eaten already not good!", correct: false },
          { phrase: "Wa ai khi liao", meaning: "I want to go already", correct: false }
        ]},
        { context: "You've arrived. The meter shows twelve dollars.", dialogues: [
          { phrase: "Ho, m sai tio, lu lah!", meaning: "Okay, no need for change, keep it!", correct: true },
          { phrase: "Zia kui lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Wa ai khi a", meaning: "I want to go now", correct: false }
        ]}
      ]
    }
  ],
  hakka: [
    {
      id: 1,
      title: "A Day in Singapore - Hakka Community",
      story: "Follow a day in the life of someone navigating Singapore's diverse dialect communities",
      cues: [
        { context: "Early morning at home. Your grandmother asks [[Nia ho maan, ya pan un maa?|Good morning, did you sleep well?|nia ho maan ya pan un maa]]. You just woke up.", dialogues: [
          { phrase: "Zo san, a po! Wa ai ya fan", meaning: "Good morning, grandma! I want to eat", correct: true },
          { phrase: "Ya fan liaw maa", meaning: "Already eaten", correct: false },
          { phrase: "mo5 lui2", meaning: "No money", correct: false }
        ]},
        { context: "At the hawker center. A seller is making fresh [[fried noodles|chau mian]]. You're hungry!", dialogues: [
          { phrase: "Ngi ho! Ka wa chau mian, m ho la!", meaning: "Hello! Give me fried noodles, not too spicy!", correct: true },
          { phrase: "Taai gwai la", meaning: "Too expensive lah", correct: false },
          { phrase: "Mo kung, mo kung", meaning: "No time, no time", correct: false }
        ]},
        { context: "At the market. A vegetable seller greets you. You need fresh greens.", dialogues: [
          { phrase: "Ngi ho! O choi siang, gao tshoi!", meaning: "Hello! Give me fresh vegetables, very good quality!", correct: true },
          { phrase: "Taai gwai, boh lui", meaning: "Too expensive, no money", correct: false },
          { phrase: "Mo kung gam zit", meaning: "No time today", correct: false }
        ]},
        { context: "You meet an old friend at the MRT. [[Hao noi bho gin!|Long time no see!|hao noi bho gin]]", dialogues: [
          { phrase: "Hao noi bho gin! Nee gam doh ngi?", meaning: "Long time no see! How are you?", correct: true },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false },
          { phrase: "Wa m sik", meaning: "I don't know", correct: false }
        ]},
        { context: "Lunchtime. Your colleague asks what you want to eat. You're hungry!", dialogues: [
          { phrase: "Wa ai ya fan chau nian, gao sik!", meaning: "I want fried noodles, very delicious!", correct: true },
          { phrase: "M ai ya fan gam zit", meaning: "Don't want to eat today", correct: false },
          { phrase: "Chang gau liaw", meaning: "Very full already", correct: false }
        ]},
        { context: "At work, your boss asks about progress. Things are going well!", dialogues: [
          { phrase: "Mo het! Ya ban zau liaw", meaning: "No problem! Nearly finished", correct: true },
          { phrase: "Wa m sik, gao guan", meaning: "I don't know, very difficult", correct: false },
          { phrase: "mo5 kung1", meaning: "No time", correct: false }
        ]},
        { context: "Afternoon. You're feeling tired. Your friend suggests getting some tea.", dialogues: [
          { phrase: "Do ngo! Ka nga teh tarik, chang oi!", meaning: "Yes please! Get me pulled tea, I'd love that!", correct: true },
          { phrase: "M sai, m sai", meaning: "Don't need, don't need", correct: false },
          { phrase: "Chang gau lo", meaning: "So full lah", correct: false }
        ]},
        { context: "Dinner time. Your mother asks if you can help prepare food. You're glad to!", dialogues: [
          { phrase: "Tsia tsia! Wa lai to, pa ngo!", meaning: "Sure, sure! I'll help, let me help!", correct: true },
          { phrase: "Wa m sik ya chui", meaning: "I don't know how to cook", correct: false },
          { phrase: "Chang gau lo", meaning: "So full lah", correct: false }
        ]},
        { context: "Oops! You accidentally knocked over a pot. Your family says don't worry!", dialogues: [
          { phrase: "Mo het, mo het lo! Si ngo tshoi", meaning: "No problem, no problem lah! Just normal", correct: true },
          { phrase: "Gao guan! Boh lui!", meaning: "Very difficult! No money!", correct: false },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false }
        ]},
        { context: "Before bed. Your grandmother says good night. You want to wish her well warmly.", dialogues: [
          { phrase: "Am on, a po! Sio khi, siang tin siao!", meaning: "Good night, grandma! Rest well, sleep tight!", correct: true },
          { phrase: "Mo het, mo het", meaning: "No problem, no problem", correct: false },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false }
        ]}
      ]
    },
    {
      id: 2,
      title: "Ordering at the Hawker Centre",
      story: "You're hungry and it's your turn at the stall — order like a local.",
      cues: [
        { context: "The uncle asks what you want.", dialogues: [
          { phrase: "Nga oi chit vun fan", meaning: "I want a bowl of rice", correct: true },
          { phrase: "Nga mo kung", meaning: "I have no time", correct: false },
          { phrase: "Chang sian lah", meaning: "So bored lah", correct: false }
        ]},
        { context: "He asks if you want it spicy.", dialogues: [
          { phrase: "Set-set lat tsiu ho", meaning: "A little spicy is fine", correct: true },
          { phrase: "Nga oi hi lah", meaning: "I want to go already", correct: false },
          { phrase: "Chang ngiat lo", meaning: "So full already", correct: false }
        ]},
        { context: "He tells you the price: three dollars fifty.", dialogues: [
          { phrase: "Ho, hi ngi lui", meaning: "Okay, here's your money", correct: true },
          { phrase: "Tai gwai lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Nga m sik", meaning: "I don't know", correct: false }
        ]},
        { context: "He hands over your food, wishing you a good meal.", dialogues: [
          { phrase: "Lo lit, do jia!", meaning: "Thanks for your effort, thank you!", correct: true },
          { phrase: "Mo si, mo si", meaning: "Nothing, nothing", correct: false },
          { phrase: "Nga oi hi a", meaning: "I want to go now", correct: false }
        ]}
      ]
    },
    {
      id: 3,
      title: "Taking a Taxi",
      story: "You flag down a cab and need to get where you're going.",
      cues: [
        { context: "You get in. The driver asks where to.", dialogues: [
          { phrase: "Nga oi hi Bishan", meaning: "I want to go to Bishan", correct: true },
          { phrase: "Nga m sik hi nai-vi", meaning: "I don't know where to go", correct: false },
          { phrase: "Chang sian lo", meaning: "So bored lah", correct: false }
        ]},
        { context: "Traffic is heavy. The driver apologises for the delay.", dialogues: [
          { phrase: "Mo het, chin he mo het", meaning: "No worries, it's really fine", correct: true },
          { phrase: "Sik liaw mo ho!", meaning: "Eaten already not good!", correct: false },
          { phrase: "Nga oi hi lah", meaning: "I want to go already", correct: false }
        ]},
        { context: "You've arrived. The meter shows twelve dollars.", dialogues: [
          { phrase: "Ho, m sai fan, lui do ngi lah!", meaning: "Okay, no need for change, keep it!", correct: true },
          { phrase: "Tai gwai lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Nga oi hi a", meaning: "I want to go now", correct: false }
        ]}
      ]
    }
  ],
  hainanese: [
    {
      id: 1,
      title: "A Day in Singapore - Hainanese Community",
      story: "Follow a day in the life of someone navigating Singapore's diverse dialect communities",
      cues: [
        { context: "Early morning at home. Your grandmother asks [[Zao san, chiak bo?|Good morning, have you eaten?|zao san chiak bo]]. You just woke up.", dialogues: [
          { phrase: "Zao san! Wa ai chiak ke fan", meaning: "Good morning! I want to eat chicken rice", correct: true },
          { phrase: "tsia̍h-lioo", meaning: "Already eaten", correct: false },
          { phrase: "Boh lui gam jit", meaning: "No money today", correct: false }
        ]},
        { context: "At the hainanese [[chicken rice|ke fan]] stall. The uncle is preparing fresh chicken. You want some!", dialogues: [
          { phrase: "Uncle! Ka ngho ke fan, zin ho!", meaning: "Uncle! Give me chicken rice, very good!", correct: true },
          { phrase: "Taai gwai", meaning: "Too expensive", correct: false },
          { phrase: "Boh eng gam jit", meaning: "No time today", correct: false }
        ]},
        { context: "At the market. A seller greets you. You need fresh fruits.", dialogues: [
          { phrase: "Nee hoh! Oi cam zai, zin siang!", meaning: "Hello! Give me oranges, very fresh!", correct: true },
          { phrase: "Taai gwai, boh lui", meaning: "Too expensive, no money", correct: false },
          { phrase: "buē khong", meaning: "No time", correct: false }
        ]},
        { context: "You run into an old friend at the hawker center. [[Hao noi bo gin!|Long time no see!|hao noi bo gin]]", dialogues: [
          { phrase: "Hao noi bo gin! Nee gam doh?", meaning: "Long time no see! How have you been?", correct: true },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false },
          { phrase: "guán m tsia̍t", meaning: "I don't know", correct: false }
        ]},
        { context: "Lunchtime. Your friend asks where to eat. You're hungry!", dialogues: [
          { phrase: "Wa ai chiak bah png, ho jia!", meaning: "I want to eat rice with braised pork, very delicious!", correct: true },
          { phrase: "M ai chiak gam jit", meaning: "Don't want to eat today", correct: false },
          { phrase: "Zin gau lo", meaning: "So full lah", correct: false }
        ]},
        { context: "At work, your boss asks about the project. It's almost done!", dialogues: [
          { phrase: "Eh sai! Kong pua liao, beh ghua!", meaning: "Can! Almost finished, don't worry!", correct: true },
          { phrase: "Wa m bat, gao guan", meaning: "I don't know, very difficult", correct: false },
          { phrase: "Boh eng gam jit", meaning: "No time today", correct: false }
        ]},
        { context: "Afternoon slump. You're tired. Your friend offers to get you a drink.", dialogues: [
          { phrase: "Oi! Ka ngho teh, wa suay gua!", meaning: "Yes! Get me tea, I'm so tired!", correct: true },
          { phrase: "M sai, m sai", meaning: "Don't need, don't need", correct: false },
          { phrase: "buē khong", meaning: "No time", correct: false }
        ]},
        { context: "Dinner time. Your mother asks if you can help cook. You're happy to!", dialogues: [
          { phrase: "Tsia tsia! Wa lai to, ka ngho!", meaning: "Sure, sure! I'll help, let me!", correct: true },
          { phrase: "Wa m bat zao chui", meaning: "I don't know how to cook", correct: false },
          { phrase: "Zin gau lo", meaning: "So full lah", correct: false }
        ]},
        { context: "Oh no! You spilled some water. Your family says it's all right.", dialogues: [
          { phrase: "Boh man tai, boh man tai lor! Si ngo tshoi", meaning: "No problem, no problem lah! Just normal", correct: true },
          { phrase: "Gao guan! Boh lui!", meaning: "Very difficult! No money!", correct: false },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false }
        ]},
        { context: "Before bed. Your grandmother says good night. You want to wish her well warmly.", dialogues: [
          { phrase: "Am on, ama! Zao sin, siang tin siao!", meaning: "Good night, mother! Rest well, sleep tight!", correct: true },
          { phrase: "boh2 man5 tai5", meaning: "No problem", correct: false },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false }
        ]}
      ]
    },
    {
      id: 2,
      title: "Ordering at the Hawker Centre",
      story: "You're hungry and it's your turn at the stall — order like a local.",
      cues: [
        { context: "The auntie asks what you want.", dialogues: [
          { phrase: "Wa beh zit uann png", meaning: "I want a bowl of rice", correct: true },
          { phrase: "Wa boh eng", meaning: "I have no time", correct: false },
          { phrase: "Chin sian lah", meaning: "So bored lah", correct: false }
        ]},
        { context: "She asks if you want it spicy.", dialogues: [
          { phrase: "Zoi-zoi hiam tio ho", meaning: "A little spicy is fine", correct: true },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false },
          { phrase: "Chin pua liao", meaning: "So full already", correct: false }
        ]},
        { context: "She tells you the price: three dollars fifty.", dialogues: [
          { phrase: "Ho, hor lu lui", meaning: "Okay, here's your money", correct: true },
          { phrase: "Zia kui lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Wa m bat", meaning: "I don't know", correct: false }
        ]},
        { context: "She hands over your food, wishing you a good meal.", dialogues: [
          { phrase: "Doh jia, doh jia!", meaning: "Thank you, thank you!", correct: true },
          { phrase: "Boh su, boh su", meaning: "Nothing, nothing", correct: false },
          { phrase: "Wa ai hi a", meaning: "I want to go now", correct: false }
        ]}
      ]
    },
    {
      id: 3,
      title: "Taking a Taxi",
      story: "You flag down a cab and need to get where you're going.",
      cues: [
        { context: "You get in. The driver asks where to.", dialogues: [
          { phrase: "Wa beh hi Geylang", meaning: "I want to go to Geylang", correct: true },
          { phrase: "Wa m bat hi do-wi", meaning: "I don't know where to go", correct: false },
          { phrase: "Chin sian lor", meaning: "So bored lah", correct: false }
        ]},
        { context: "Traffic is heavy. The driver apologises for the delay.", dialogues: [
          { phrase: "Boh su, zin ziah boh su", meaning: "No worries, it's really fine", correct: true },
          { phrase: "Chiak liao boh ho!", meaning: "Eaten already not good!", correct: false },
          { phrase: "Wa ai hi liao", meaning: "I want to go already", correct: false }
        ]},
        { context: "You've arrived. The meter shows twelve dollars.", dialogues: [
          { phrase: "Ho, m sai tio, lu lah!", meaning: "Okay, no need for change, keep it!", correct: true },
          { phrase: "Zia kui lah", meaning: "Too expensive lah", correct: false },
          { phrase: "Wa ai hi a", meaning: "I want to go now", correct: false }
        ]}
      ]
    }
  ]
};


export const sentenceCompletion = {
  hokkien: [
    { id: 1, sentence: "Lí ___, chiah pa buay?", options: ["hó", "ai", "boh"], correctIndex: 0, meaning: "Hello, have you eaten?" },
    { id: 2, sentence: "Wa ai ___ bah png", options: ["chiah", "boh", "sai"], correctIndex: 0, meaning: "I want to eat braised pork rice." },
    { id: 3, sentence: "Chin ___ lor!", options: ["ho", "buay", "sai"], correctIndex: 0, meaning: "Very good then!" },
    { id: 4, sentence: "Chiah pa ___", options: ["liao", "khi", "ai"], correctIndex: 0, meaning: "Already eaten." },
    { id: 5, sentence: "Wa ___ bat", options: ["m", "ai", "boh"], correctIndex: 0, meaning: "I don't know." },
    { id: 6, sentence: "Boh ___ lah, wa busy", options: ["eng", "lui", "sai"], correctIndex: 0, meaning: "No time lah, I'm busy." },
    { id: 7, sentence: "Sio sim, ___ an", options: ["peng", "boh", "chin"], correctIndex: 0, meaning: "Be careful, safe journey." },
    { id: 8, sentence: "Lo li, ___ seh!", options: ["pai", "boh", "m"], correctIndex: 0, meaning: "Thank you, so sorry!" },
    { id: 9, sentence: "Khui ___ khi", options: ["bo", "lo", "tsi"], correctIndex: 1, meaning: "Go home." },
    { id: 10, sentence: "Chin ___ suia", options: ["tsui", "gua", "ho"], correctIndex: 0, meaning: "Very beautiful." },
    { id: 11, sentence: "Beh ___ bo", options: ["sai", "tsi", "ai"], correctIndex: 0, meaning: "Cannot / not allowed." },
    { id: 12, sentence: "Ua ai ___", options: ["lua", "khi", "tsi"], correctIndex: 0, meaning: "I love." },
    { id: 13, sentence: "Ho ___ tsia", options: ["chiah", "khi", "ai"], correctIndex: 0, meaning: "Delicious." },
    { id: 14, sentence: "Boh ___, boh lui", options: ["eng", "sai", "ai"], correctIndex: 0, meaning: "No time, no money." },
    { id: 15, sentence: "Tua ___, sio nang", options: ["nang", "chiah", "ai"], correctIndex: 0, meaning: "Big person, small person." },
    { id: 16, sentence: "Gao ___, gao lat", options: ["lat", "khi", "tsia"], correctIndex: 0, meaning: "Very impressive, very powerful." },
    { id: 17, sentence: "Si ___ ?", options: ["boh", "hia", "khi"], correctIndex: 0, meaning: "Is it true?" },
    { id: 18, sentence: "Wa lau ___!", options: ["eh", "boh", "ho"], correctIndex: 0, meaning: "Oh my goodness!" },
    { id: 19, sentence: "Ka li ___", options: ["kong", "khi", "ai"], correctIndex: 0, meaning: "Let me tell you." },
    { id: 20, sentence: "___ lai tsi!", options: ["Kin", "Ho", "Wa"], correctIndex: 0, meaning: "Come quickly!" },
    { id: 21, sentence: "Wa ___ khi", options: ["ai", "bo", "lo"], correctIndex: 0, meaning: "I want to go." },
    { id: 22, sentence: "Bung ___ tsia", options: ["bo", "ai", "hia"], correctIndex: 1, meaning: "Don't want to eat." },
    { id: 23, sentence: "Chin ___ sian", options: ["sian", "gua", "khi"], correctIndex: 0, meaning: "Very bored." },
    { id: 24, sentence: "Tio ___ liao", options: ["liao", "boh", "ai"], correctIndex: 0, meaning: "Got it, that's right." },
    { id: 25, sentence: "Hia ___", options: ["di", "nang", "boh"], correctIndex: 0, meaning: "Brothers, buddies." },
    { id: 26, sentence: "Hor ___?", options: ["bo", "ai", "khi"], correctIndex: 0, meaning: "Is it good?" },
    { id: 27, sentence: "Eh ___, eh sai", options: ["sai", "bo", "lo"], correctIndex: 0, meaning: "Can, OK, possible." },
    { id: 28, sentence: "Chin gao ___, gao lat", options: ["lat", "boh", "ai"], correctIndex: 0, meaning: "Very impressive." },
    { id: 29, sentence: "Jip ___, chut khi", options: ["lai", "boh", "lo"], correctIndex: 0, meaning: "Come in, go out." },
    { id: 30, sentence: "Peng ___, peng an", options: ["an", "lai", "bo"], correctIndex: 0, meaning: "Peace, safe journey." },
    { id: 31, sentence: "Lí ___ tak?", options: ["kong", "khi", "boh"], correctIndex: 0, meaning: "Can you speak (it)?" },
    { id: 32, sentence: "Guá ___ Hok-kiàn-uē", options: ["kong", "khi", "chiah"], correctIndex: 0, meaning: "I speak Hokkien." },
    { id: 33, sentence: "Chit-má kuí ___?", options: ["tiám", "lang", "kang"], correctIndex: 0, meaning: "What time is it now?" },
    { id: 34, sentence: "Guá beh khì ___", options: ["chhī-á", "chiah", "kong"], correctIndex: 0, meaning: "I want to go to the market." },
    { id: 35, sentence: "Chit ê guā ___ chîⁿ?", options: ["chē", "khah", "chin"], correctIndex: 0, meaning: "How much money is this?" },
    { id: 36, sentence: "Sió-tī, lí ___ hó bô?", options: ["tú-á", "chiah", "khì"], correctIndex: 0, meaning: "Little brother, are you okay just now?" },
    { id: 37, sentence: "Guá ê ___ chin hó", options: ["a-kong", "chiah", "khì"], correctIndex: 0, meaning: "My grandfather is very good (well)." },
    { id: 38, sentence: "Lán tsò-hé ___ hó bô?", options: ["khì", "chiah", "kóng"], correctIndex: 0, meaning: "Shall we go together, okay?" },
    { id: 39, sentence: "Chit tiâu lō͘ ___ khì tó?", options: ["ē-tàng", "chiah", "khah"], correctIndex: 0, meaning: "Where does this road lead to?" },
    { id: 40, sentence: "Guá tsē tsì-sū-chhia ___", options: ["khì", "chiah", "kóng"], correctIndex: 0, meaning: "I take the taxi to go." },
    { id: 41, sentence: "Cha-bó͘-gín-á chin ___", options: ["kó͘-chui", "khì", "chiah"], correctIndex: 0, meaning: "The little girl is very cute." },
    { id: 42, sentence: "Kin-á-jit sī pài ___?", options: ["gōa", "khì", "chiah"], correctIndex: 0, meaning: "What day is today?" },
    { id: 43, sentence: "Sin-nî khuài-lo̍k, ___ pá!", options: ["kiong-hí", "chiah", "khì"], correctIndex: 0, meaning: "Happy New Year, congratulations!" },
    { id: 44, sentence: "Guá ___ chin thiàⁿ", options: ["thâu-khak", "chiah", "khì"], correctIndex: 0, meaning: "My head really hurts." },
    { id: 45, sentence: "Lâng ___ chiâⁿ chē lah!", options: ["chin", "chiah", "khì"], correctIndex: 0, meaning: "There are really so many people!" }
  ],
  cantonese: [
    { id: 1, sentence: "Néih ___! Sihk jó faahn meih a?", options: ["hóu", "hoi", "gei"], correctIndex: 0, meaning: "Hello! Have you eaten?" },
    { id: 2, sentence: "Mh̀ ___, yiu ha gow", options: ["gōi", "sái", "ji"], correctIndex: 0, meaning: "Excuse me, I want har gow." },
    { id: 3, sentence: "Taai ___ laa!", options: ["gwai", "waan", "noi"], correctIndex: 0, meaning: "Too expensive!" },
    { id: 4, sentence: "Géi dō ___?", options: ["chin", "waan", "sihk"], correctIndex: 0, meaning: "How much money?" },
    { id: 5, sentence: "Deui mh ___", options: ["jyuh", "jan", "haak"], correctIndex: 0, meaning: "I'm sorry." },
    { id: 6, sentence: "Hóu noi móuh ___!", options: ["gin", "tai", "waan"], correctIndex: 0, meaning: "Long time no see!" },
    { id: 7, sentence: "Síu ___, jau che", options: ["sàm", "si", "boh"], correctIndex: 0, meaning: "Be careful, there's a car." },
    { id: 8, sentence: "Maan ___", options: ["on", "jau", "tai"], correctIndex: 0, meaning: "Good night." },
    { id: 9, sentence: "Faan uk ___", options: ["kéi", "tai", "waan"], correctIndex: 0, meaning: "Go home." },
    { id: 10, sentence: "Hóu ___", options: ["leng", "waan", "sihk"], correctIndex: 0, meaning: "Very beautiful." },
    { id: 11, sentence: "Mh̀ ___", options: ["haih", "sai", "gōi"], correctIndex: 0, meaning: "No / not right." },
    { id: 12, sentence: "Haih ___!", options: ["lā", "maa", "a"], correctIndex: 0, meaning: "Yes, that's right!" },
    { id: 13, sentence: "Hóu ___", options: ["sihk", "waan", "leng"], correctIndex: 0, meaning: "Delicious." },
    { id: 14, sentence: "Mh̀ sái, boh ___", options: ["man", "gau", "ti"], correctIndex: 2, meaning: "No need, not enough time." },
    { id: 15, sentence: "Dáng ___", options: ["háh", "maa", "lā"], correctIndex: 0, meaning: "Wait a moment." },
    { id: 16, sentence: "Faai ___ lā", options: ["dī", "doh", "maa"], correctIndex: 0, meaning: "Hurry up!" },
    { id: 17, sentence: "Ngóh hóu ___", options: ["hóu", "leng", "sihk"], correctIndex: 0, meaning: "I am very well." },
    { id: 18, sentence: "Jóu ___", options: ["san", "on", "tai"], correctIndex: 0, meaning: "Good morning." },
    { id: 19, sentence: "Géi ___ ngo?", options: ["doh", "saam", "tau"], correctIndex: 0, meaning: "How much, what is it?" },
    { id: 20, sentence: "___ jan", options: ["Deui", "Mh̀", "Haih"], correctIndex: 0, meaning: "Sorry." },
    { id: 21, sentence: "Síu ___, héi san la", options: ["sàm", "dī", "maa"], correctIndex: 0, meaning: "Be careful, wake up!" },
    { id: 22, sentence: "Mh̀ haih ___, haih lā", options: ["laa", "maa", "lā"], correctIndex: 2, meaning: "Not that, but this." },
    { id: 23, sentence: "Ngóh mh̀ ___", options: ["ji", "gōi", "haih"], correctIndex: 0, meaning: "I don't know." },
    { id: 24, sentence: "Móuh ___", options: ["man", "gau", "tai"], correctIndex: 0, meaning: "No problem." },
    { id: 25, sentence: "Taai ___ laa", options: ["maan", "gwai", "noi"], correctIndex: 1, meaning: "Too expensive!" },
    { id: 26, sentence: "Waih ___?", options: ["a", "maa", "lā"], correctIndex: 0, meaning: "Hello (on phone)?" },
    { id: 27, sentence: "Yiu ___ faahn", options: ["go", "doh", "saam"], correctIndex: 0, meaning: "Want a bowl of rice." },
    { id: 28, sentence: "Dō ___", options: ["jeh", "gōi", "haah"], correctIndex: 0, meaning: "Thank you." },
    { id: 29, sentence: "Gam ___", options: ["yaht", "on", "tai"], correctIndex: 0, meaning: "Today." },
    { id: 30, sentence: "Tìng ___ gin", options: ["yaht", "maa", "lā"], correctIndex: 0, meaning: "Tomorrow." },
    { id: 31, sentence: "Néih ___ dāk mh̀ dāk a?", options: ["góng", "sihk", "heui"], correctIndex: 0, meaning: "Can you speak (it)?" },
    { id: 32, sentence: "Ngóh ___ Gwóng-dūng-wá", options: ["góng", "sihk", "heui"], correctIndex: 0, meaning: "I speak Cantonese." },
    { id: 33, sentence: "Yìh-gā géi ___?", options: ["dím", "yàhn", "chin"], correctIndex: 0, meaning: "What time is it now?" },
    { id: 34, sentence: "Ngóh séung heui ___", options: ["gāai-síh", "sihk", "góng"], correctIndex: 0, meaning: "I want to go to the market." },
    { id: 35, sentence: "Ah-gūng ngóh ___ hóu leng", options: ["a-pòh", "gōi", "waan"], correctIndex: 0, meaning: "My grandmother is very pretty." },
    { id: 36, sentence: "Ngóhdeih ___ heui, hóu mh̀ hóu?", options: ["yāt chàih", "sihk", "waan"], correctIndex: 0, meaning: "Let's go together, okay?" },
    { id: 37, sentence: "Ni tìuh louh heui ___?", options: ["bīndouh", "sihk", "waan"], correctIndex: 0, meaning: "Where does this road go?" },
    { id: 38, sentence: "Ngóh chóh dīk sí ___", options: ["heui", "sihk", "góng"], correctIndex: 0, meaning: "I take the taxi to go." },
    { id: 39, sentence: "Nī go néui-jái hóu ___", options: ["dāk-yi", "sihk", "waan"], correctIndex: 0, meaning: "This little girl is very cute." },
    { id: 40, sentence: "Gāmyaht haih láih baai ___?", options: ["géi", "sihk", "waan"], correctIndex: 0, meaning: "What day is today?" },
    { id: 41, sentence: "San nìhn faai lohk, ___ héi!", options: ["gūng héi", "sihk", "waan"], correctIndex: 0, meaning: "Happy New Year, congratulations!" },
    { id: 42, sentence: "Ngóh ___ hóu tung", options: ["tàuh", "sihk", "góng"], correctIndex: 0, meaning: "My head really hurts." },
    { id: 43, sentence: "Yàhn ___ dō laa!", options: ["hóu", "sihk", "waan"], correctIndex: 0, meaning: "There are so many people!" },
    { id: 44, sentence: "Ngóh ___ ga-jē", options: ["yáuh", "sihk", "waan"], correctIndex: 0, meaning: "I have an older sister." },
    { id: 45, sentence: "Ni douh ___ hóu chòuh", options: ["hóu", "sihk", "waan"], correctIndex: 0, meaning: "It's very noisy here." }
  ],
  teochew: [
    { id: 1, sentence: "Lu ___! Ziah pa boih?", options: ["ho", "ai", "boh"], correctIndex: 0, meaning: "Hello! Have you eaten?" },
    { id: 2, sentence: "Zing ___ lor!", options: ["ho", "sian", "lui"], correctIndex: 0, meaning: "Very good then!" },
    { id: 3, sentence: "Dor ___ ah!", options: ["jia", "eng", "sai"], correctIndex: 0, meaning: "Thank you!" },
    { id: 4, sentence: "Wa m ___", options: ["bat", "ai", "ho"], correctIndex: 0, meaning: "I don't know." },
    { id: 5, sentence: "Boh ___ lah, busy", options: ["eng", "lui", "sai"], correctIndex: 0, meaning: "No time lah, busy." },
    { id: 6, sentence: "Sio ___, peng an!", options: ["sim", "nang", "lui"], correctIndex: 0, meaning: "Be careful, safe journey!" },
    { id: 7, sentence: "Ho ___ la!", options: ["jia", "lui", "sai"], correctIndex: 0, meaning: "Very delicious!" },
    { id: 8, sentence: "Eh ___, eh sai!", options: ["sai", "lui", "boh"], correctIndex: 0, meaning: "Can, it's OK!" },
    { id: 9, sentence: "Tng ___ lor", options: ["khi", "lai", "jia"], correctIndex: 0, meaning: "Return, go back." },
    { id: 10, sentence: "Hia ___", options: ["di", "nang", "boh"], correctIndex: 0, meaning: "Brothers, buddies." },
    { id: 11, sentence: "Hor ___?", options: ["bo", "ai", "sai"], correctIndex: 0, meaning: "Is it good?" },
    { id: 12, sentence: "Wa ai ___", options: ["khi", "bo", "li"], correctIndex: 0, meaning: "I want to go." },
    { id: 13, sentence: "Kin ___", options: ["lai", "bo", "jia"], correctIndex: 0, meaning: "Come quickly." },
    { id: 14, sentence: "Si ___?", options: ["boh", "ai", "lo"], correctIndex: 0, meaning: "Is that so?" },
    { id: 15, sentence: "Ka li ___", options: ["kong", "jia", "ai"], correctIndex: 0, meaning: "Let me tell you." },
    { id: 16, sentence: "Boh ___", options: ["lui", "eng", "sai"], correctIndex: 0, meaning: "No money." },
    { id: 17, sentence: "Chin ___", options: ["sian", "ho", "jia"], correctIndex: 0, meaning: "Very bored." },
    { id: 18, sentence: "Tio ___ liao", options: ["liao", "boh", "bo"], correctIndex: 0, meaning: "Got it, correct." },
    { id: 19, sentence: "Jip ___, chut khi", options: ["lai", "bo", "jia"], correctIndex: 0, meaning: "Come in, go out." },
    { id: 20, sentence: "Boh ___, boh lui", options: ["eng", "sai", "ai"], correctIndex: 0, meaning: "No time, no money." },
    { id: 21, sentence: "Tua ___, sio nang", options: ["nang", "bo", "jia"], correctIndex: 0, meaning: "Big person, small person." },
    { id: 22, sentence: "M sai ___ ki", options: ["ke", "lo", "boh"], correctIndex: 0, meaning: "You're welcome." },
    { id: 23, sentence: "Pai ___", options: ["seh", "jia", "bo"], correctIndex: 0, meaning: "Sorry, embarrassing." },
    { id: 24, sentence: "Ho ___", options: ["un", "jia", "bo"], correctIndex: 0, meaning: "Good luck." },
    { id: 25, sentence: "Hiam ___ ?", options: ["bo", "sai", "ai"], correctIndex: 0, meaning: "Is it spicy?" },
    { id: 26, sentence: "Ti ___ ?", options: ["bo", "sai", "ai"], correctIndex: 0, meaning: "Is it sweet?" },
    { id: 27, sentence: "Gao ___, gao lat", options: ["lat", "bo", "jia"], correctIndex: 0, meaning: "Very impressive." },
    { id: 28, sentence: "Chin ___ suia", options: ["sui", "jia", "bo"], correctIndex: 0, meaning: "Very beautiful." },
    { id: 29, sentence: "Zao ___ lor", options: ["khi", "lai", "bo"], correctIndex: 0, meaning: "Walk, go on foot." },
    { id: 30, sentence: "Lim ___ lah", options: ["jui", "bo", "sai"], correctIndex: 0, meaning: "Drink water." },
    { id: 31, sentence: "Lu ___ tak bo?", options: ["gong", "ziah", "khi"], correctIndex: 0, meaning: "Can you speak (it)?" },
    { id: 32, sentence: "Wa ___ Diê-jiu-ue", options: ["gong", "ziah", "khi"], correctIndex: 0, meaning: "I speak Teochew." },
    { id: 33, sentence: "Dan-jing gui ___?", options: ["diam", "nang", "lui"], correctIndex: 0, meaning: "What time is it now?" },
    { id: 34, sentence: "Wa beh khi ___", options: ["chhi-a", "ziah", "gong"], correctIndex: 0, meaning: "I want to go to the market." },
    { id: 35, sentence: "Wa e ___ zin sui", options: ["ma-ma", "ziah", "khi"], correctIndex: 0, meaning: "My grandmother is very pretty." },
    { id: 36, sentence: "Lang zo-hue ___ ho bo?", options: ["khi", "ziah", "gong"], correctIndex: 0, meaning: "Shall we go together, okay?" },
    { id: 37, sentence: "Zit tiao lo khi ___?", options: ["do-wi", "ziah", "gong"], correctIndex: 0, meaning: "Where does this road go?" },
    { id: 38, sentence: "Wa ze dik-su-chia ___", options: ["khi", "ziah", "gong"], correctIndex: 0, meaning: "I take the taxi to go." },
    { id: 39, sentence: "Zit e cha-bo-gin-a zin ___", options: ["ho-khoa", "ziah", "khi"], correctIndex: 0, meaning: "This little girl is very cute." },
    { id: 40, sentence: "Gin-a-jit si bai ___?", options: ["gua", "ziah", "khi"], correctIndex: 0, meaning: "What day is today?" },
    { id: 41, sentence: "Sin-ni khoai-lok, ___ hi!", options: ["kiong-hi", "ziah", "khi"], correctIndex: 0, meaning: "Happy New Year, congratulations!" },
    { id: 42, sentence: "Wa ___ zin thiã", options: ["thau-khak", "ziah", "khi"], correctIndex: 0, meaning: "My head really hurts." },
    { id: 43, sentence: "Nang ___ zia lah!", options: ["zin", "ziah", "khi"], correctIndex: 0, meaning: "There are really so many people!" },
    { id: 44, sentence: "Wa u zit e ___", options: ["a-ze", "ziah", "khi"], correctIndex: 0, meaning: "I have an older sister." },
    { id: 45, sentence: "Zia ___ zin la-jiak", options: ["do-wi", "ziah", "khi"], correctIndex: 0, meaning: "It's very noisy here." }
  ],
  hakka: [
    { id: 1, sentence: "Ngi ___! Ya fan liaw maa?", options: ["ho", "ai", "si"], correctIndex: 0, meaning: "Hello! Have you eaten?" },
    { id: 2, sentence: "Zo ___, a po!", options: ["san", "on", "hi"], correctIndex: 0, meaning: "Good morning, grandma!" },
    { id: 3, sentence: "Do ___ ah!", options: ["jia", "gong", "sim"], correctIndex: 0, meaning: "Thank you!" },
    { id: 4, sentence: "Chang ___! Ho shik!", options: ["ho", "sian", "sui"], correctIndex: 0, meaning: "Very good! Delicious!" },
    { id: 5, sentence: "Nga m ___", options: ["sik", "hi", "ai"], correctIndex: 0, meaning: "I don't know." },
    { id: 6, sentence: "Mo ___ lah", options: ["kung", "lui", "het"], correctIndex: 0, meaning: "No time lah." },
    { id: 7, sentence: "Sio ___, piang an!", options: ["sim", "ngin", "gong"], correctIndex: 0, meaning: "Be careful, safe journey!" },
    { id: 8, sentence: "Am ___, a po!", options: ["on", "san", "hi"], correctIndex: 0, meaning: "Good night, grandma!" },
    { id: 9, sentence: "Chut ___ lah", options: ["hi", "on", "san"], correctIndex: 0, meaning: "Go out." },
    { id: 10, sentence: "Fong ___", options: ["sim", "gong", "ngi"], correctIndex: 0, meaning: "Don't worry, relax." },
    { id: 11, sentence: "Mo ___", options: ["het", "kung", "lui"], correctIndex: 0, meaning: "Cannot, not possible." },
    { id: 12, sentence: "Si ___?", options: ["mo", "gong", "hi"], correctIndex: 0, meaning: "Is that so?" },
    { id: 13, sentence: "Ho ___", options: ["sik", "gong", "hi"], correctIndex: 0, meaning: "Delicious." },
    { id: 14, sentence: "Chang ___, Chang ngiat", options: ["ngiat", "ho", "sik"], correctIndex: 0, meaning: "Very hungry." },
    { id: 15, sentence: "Tai ___, sai ngin", options: ["ngin", "kung", "si"], correctIndex: 0, meaning: "Adult, child." },
    { id: 16, sentence: "Ka ngi ___", options: ["gong", "hi", "mo"], correctIndex: 0, meaning: "Let me tell you." },
    { id: 17, sentence: "Gim ___", options: ["si", "mo", "gong"], correctIndex: 0, meaning: "Nowadays." },
    { id: 18, sentence: "Hiung ___", options: ["ti", "gong", "mo"], correctIndex: 0, meaning: "Brothers, buddies." },
    { id: 19, sentence: "Nga ai ___", options: ["hi", "mo", "gong"], correctIndex: 0, meaning: "I want to go." },
    { id: 20, sentence: "___ san", options: ["Zo", "Am", "Chut"], correctIndex: 0, meaning: "Good morning." },
    { id: 21, sentence: "Den ___ lah", options: ["ha", "mo", "gong"], correctIndex: 0, meaning: "Wait a moment." },
    { id: 22, sentence: "M sai ___ ki", options: ["ke", "mo", "gong"], correctIndex: 0, meaning: "You're welcome." },
    { id: 23, sentence: "Pai ___", options: ["seh", "gong", "mo"], correctIndex: 0, meaning: "Sorry, embarrassing." },
    { id: 24, sentence: "Ho ___", options: ["un", "gong", "mo"], correctIndex: 0, meaning: "Good luck." },
    { id: 25, sentence: "Piang ___, piang an", options: ["an", "sim", "gong"], correctIndex: 0, meaning: "Safe journey." },
    { id: 26, sentence: "Chang ___ suia", options: ["sui", "gong", "mo"], correctIndex: 0, meaning: "Very beautiful." },
    { id: 27, sentence: "Gao ___, gao lat", options: ["lat", "gong", "mo"], correctIndex: 0, meaning: "Very impressive." },
    { id: 28, sentence: "Mo ___, mo het", options: ["het", "gong", "si"], correctIndex: 0, meaning: "Cannot, not possible." },
    { id: 29, sentence: "Jip ___, chut hi", options: ["lai", "mo", "gong"], correctIndex: 0, meaning: "Come in, go out." },
    { id: 30, sentence: "Ya ___ maa?", options: ["fan", "gong", "mo"], correctIndex: 0, meaning: "Have you eaten?" },
    { id: 31, sentence: "Ngi ___ tet mo?", options: ["gong", "ya", "hi"], correctIndex: 0, meaning: "Can you speak (it)?" },
    { id: 32, sentence: "Nga ___ Hak-ka-fa", options: ["gong", "ya", "hi"], correctIndex: 0, meaning: "I speak Hakka." },
    { id: 33, sentence: "Yenha gi ___?", options: ["diam", "ngin", "lui"], correctIndex: 0, meaning: "What time is it now?" },
    { id: 34, sentence: "Nga oi hi ___", options: ["shi-a", "gong", "ya"], correctIndex: 0, meaning: "I want to go to the market." },
    { id: 35, sentence: "Nga ke ___ chang sui", options: ["a-po", "gong", "hi"], correctIndex: 0, meaning: "My grandmother is very pretty." },
    { id: 36, sentence: "Ngien tet-het ___ ho mo?", options: ["hi", "gong", "ya"], correctIndex: 0, meaning: "Shall we go together, okay?" },
    { id: 37, sentence: "Ka tiau lu hi ___?", options: ["nai-vi", "gong", "hi"], correctIndex: 0, meaning: "Where does this road go?" },
    { id: 38, sentence: "Nga chok dik-su-che ___", options: ["hi", "gong", "ya"], correctIndex: 0, meaning: "I take the taxi to go." },
    { id: 39, sentence: "Ka ge sai-moi chang ___", options: ["ho-khon", "gong", "hi"], correctIndex: 0, meaning: "This little girl is very cute." },
    { id: 40, sentence: "Gim-ngit he pai ___?", options: ["gi", "gong", "hi"], correctIndex: 0, meaning: "What day is today?" },
    { id: 41, sentence: "Sin-ngien khoai-lok, ___ hi!", options: ["kung-hi", "gong", "hi"], correctIndex: 0, meaning: "Happy New Year, congratulations!" },
    { id: 42, sentence: "Nga ___ chang tung", options: ["teu", "gong", "hi"], correctIndex: 0, meaning: "My head really hurts." },
    { id: 43, sentence: "Ngin ___ do lo!", options: ["chang", "gong", "hi"], correctIndex: 0, meaning: "There are really so many people!" },
    { id: 44, sentence: "Nga yu chit ge ___", options: ["a-tsi", "gong", "hi"], correctIndex: 0, meaning: "I have an older sister." },
    { id: 45, sentence: "Ka-vi ___ chang cho", options: ["nai-vi", "gong", "hi"], correctIndex: 0, meaning: "It's very noisy here." }
  ],
  hainanese: [
    { id: 1, sentence: "Nee ___! Chiak boh?", options: ["hoh", "ai", "beh"], correctIndex: 0, meaning: "Hello! Have you eaten?" },
    { id: 2, sentence: "Zin ___ lor!", options: ["ho", "sian", "lui"], correctIndex: 0, meaning: "Very good then!" },
    { id: 3, sentence: "Doh ___ ah!", options: ["jiah", "eng", "sai"], correctIndex: 0, meaning: "Thank you!" },
    { id: 4, sentence: "Wa m ___", options: ["bat", "ai", "ho"], correctIndex: 0, meaning: "I don't know." },
    { id: 5, sentence: "Boh ___ gam jit", options: ["eng", "lui", "sai"], correctIndex: 0, meaning: "No time today." },
    { id: 6, sentence: "Sio ___, ho un!", options: ["sim", "nang", "lui"], correctIndex: 0, meaning: "Be careful, good luck!" },
    { id: 7, sentence: "Ho ___ la!", options: ["jia", "lui", "sai"], correctIndex: 0, meaning: "Very delicious!" },
    { id: 8, sentence: "Boh man ___, can!", options: ["tai", "eng", "lui"], correctIndex: 0, meaning: "No problem, can!" },
    { id: 9, sentence: "Hi ___ lor", options: ["khi", "lai", "jia"], correctIndex: 0, meaning: "Go back." },
    { id: 10, sentence: "Zao ___ gam jit", options: ["khi", "lai", "jia"], correctIndex: 0, meaning: "Go today." },
    { id: 11, sentence: "Ho ___?", options: ["bo", "ai", "sai"], correctIndex: 0, meaning: "Is it good?" },
    { id: 12, sentence: "Wa ai ___", options: ["hi", "bo", "li"], correctIndex: 0, meaning: "I want to go." },
    { id: 13, sentence: "Kin ___", options: ["lai", "bo", "jia"], correctIndex: 0, meaning: "Come quickly." },
    { id: 14, sentence: "Si ___?", options: ["boh", "ai", "lo"], correctIndex: 0, meaning: "Is that so?" },
    { id: 15, sentence: "Ka li ___", options: ["kong", "jia", "ai"], correctIndex: 0, meaning: "Let me tell you." },
    { id: 16, sentence: "Boh ___", options: ["lui", "eng", "sai"], correctIndex: 0, meaning: "No money." },
    { id: 17, sentence: "Chin ___", options: ["sian", "ho", "jia"], correctIndex: 0, meaning: "Very bored." },
    { id: 18, sentence: "Tio ___ liao", options: ["liao", "boh", "bo"], correctIndex: 0, meaning: "Got it, correct." },
    { id: 19, sentence: "Jip ___, chut khi", options: ["lai", "bo", "jia"], correctIndex: 0, meaning: "Come in, go out." },
    { id: 20, sentence: "Boh ___, boh lui", options: ["eng", "sai", "ai"], correctIndex: 0, meaning: "No time, no money." },
    { id: 21, sentence: "Nang ___ nang", options: ["lua", "bo", "jia"], correctIndex: 0, meaning: "Two people." },
    { id: 22, sentence: "M sai ___ ki", options: ["ke", "lo", "boh"], correctIndex: 0, meaning: "You're welcome." },
    { id: 23, sentence: "Pai ___", options: ["seh", "jia", "bo"], correctIndex: 0, meaning: "Sorry, embarrassing." },
    { id: 24, sentence: "Ho ___", options: ["un", "jia", "bo"], correctIndex: 0, meaning: "Good luck." },
    { id: 25, sentence: "Hiam ___ ?", options: ["bo", "sai", "ai"], correctIndex: 0, meaning: "Is it spicy?" },
    { id: 26, sentence: "Ti ___ ?", options: ["bo", "sai", "ai"], correctIndex: 0, meaning: "Is it sweet?" },
    { id: 27, sentence: "Gao ___, gao lat", options: ["lat", "bo", "jia"], correctIndex: 0, meaning: "Very impressive." },
    { id: 28, sentence: "Chin ___ suia", options: ["sui", "jia", "bo"], correctIndex: 0, meaning: "Very beautiful." },
    { id: 29, sentence: "Zao ___ lor", options: ["khi", "lai", "bo"], correctIndex: 0, meaning: "Walk, go on foot." },
    { id: 30, sentence: "Lim ___ lah", options: ["jui", "bo", "sai"], correctIndex: 0, meaning: "Drink water." },
    { id: 31, sentence: "Nee ___ tak bo?", options: ["wa", "chiak", "hi"], correctIndex: 0, meaning: "Can you speak (it)?" },
    { id: 32, sentence: "Wa ___ Hái-nâm-ōe", options: ["wa", "chiak", "hi"], correctIndex: 0, meaning: "I speak Hainanese." },
    { id: 33, sentence: "Zit-ma gui ___?", options: ["diam", "nang", "lui"], correctIndex: 0, meaning: "What time is it now?" },
    { id: 34, sentence: "Wa beh hi ___", options: ["chhi-a", "chiak", "wa"], correctIndex: 0, meaning: "I want to go to the market." },
    { id: 35, sentence: "Wa e ___ zin sui", options: ["a-ma", "chiak", "hi"], correctIndex: 0, meaning: "My grandmother is very pretty." },
    { id: 36, sentence: "Lang zo-hue ___ ho bo?", options: ["hi", "chiak", "wa"], correctIndex: 0, meaning: "Shall we go together, okay?" },
    { id: 37, sentence: "Zit tiao lo hi ___?", options: ["do-wi", "chiak", "hi"], correctIndex: 0, meaning: "Where does this road go?" },
    { id: 38, sentence: "Wa ze dik-su-chia ___", options: ["hi", "chiak", "wa"], correctIndex: 0, meaning: "I take the taxi to go." },
    { id: 39, sentence: "Zit e cha-bo-gin-a zin ___", options: ["ho-khoa", "chiak", "hi"], correctIndex: 0, meaning: "This little girl is very cute." },
    { id: 40, sentence: "Gin-a-jit si bai ___?", options: ["gua", "chiak", "hi"], correctIndex: 0, meaning: "What day is today?" },
    { id: 41, sentence: "Sin-ni khoai-lok, ___ hi!", options: ["kiong-hi", "chiak", "hi"], correctIndex: 0, meaning: "Happy New Year, congratulations!" },
    { id: 42, sentence: "Wa ___ zin thiã", options: ["thau-khak", "chiak", "hi"], correctIndex: 0, meaning: "My head really hurts." },
    { id: 43, sentence: "Nang ___ zia lah!", options: ["zin", "chiak", "hi"], correctIndex: 0, meaning: "There are really so many people!" },
    { id: 44, sentence: "Wa u zit e ___", options: ["a-ze", "chiak", "hi"], correctIndex: 0, meaning: "I have an older sister." },
    { id: 45, sentence: "Zia ___ zin la-jiak", options: ["do-wi", "chiak", "hi"], correctIndex: 0, meaning: "It's very noisy here." }
  ]
};


export const categories = [
  { id: "greetings", label: "Greetings", icon: "👋" },
  { id: "numbers", label: "Numbers", icon: "🔢" },
  { id: "food", label: "Food", icon: "🍜" },
  { id: "verbs", label: "Verbs", icon: "🏃" },
  { id: "family", label: "Family", icon: "👨‍👩‍👧" },
  { id: "emotions", label: "Emotions", icon: "😊" },
  { id: "hawker", label: "Hawker", icon: "🍲" },
  { id: "travel", label: "Travel", icon: "🚇" },
  { id: "body", label: "Body", icon: "🖐️" },
  { id: "time", label: "Time", icon: "🕐" },
  { id: "daily_life", label: "Daily Life", icon: "🏠" },
];

