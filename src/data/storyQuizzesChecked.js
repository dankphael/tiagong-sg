// Story quizzes rebuilt by the CLO (2026-12), replacing the garbled set in
// staticData.js situationalQuizzes. Same shape: { [dialect]: [{ id, title, story,
// cues: [{ context, dialogues: [{ phrase, meaning, correct }] }] }] }.
// Hokkien in Tâi-lô, Cantonese in Jyutping; every phrase was checked word by word
// against Wiktionary and ops/linguistics/Golden_Standard. Every wrong option is a
// correct phrase that doesn't fit the scene. Still AI-drafted: custodians to confirm.

export const checkedStoryQuizzes = {
  "hokkien": [
    {
      "id": 101,
      "title": "Visiting Grandma",
      "story": "A Sunday visit to your grandmother's flat",
      "cues": [
        {
          "context": "You arrive and see your grandmother at the door. Greet her.",
          "dialogues": [
            {
              "phrase": "A-má, lí hó!",
              "meaning": "Hello, Grandma!",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Guá beh khùn--ah.",
              "meaning": "I'm going to sleep now.",
              "correct": false
            }
          ]
        },
        {
          "context": "She asks you [[Lí tsia̍h-pá--buē?|Have you eaten?|li jiak pa buay]]. You had lunch already.",
          "dialogues": [
            {
              "phrase": "Tsia̍h-pá-liáu, kám-siā!",
              "meaning": "I've eaten already, thanks!",
              "correct": true
            },
            {
              "phrase": "Buē, ài tsia̍h!",
              "meaning": "Not yet, I want to eat!",
              "correct": false
            },
            {
              "phrase": "Kín--leh!",
              "meaning": "Hurry up!",
              "correct": false
            }
          ]
        },
        {
          "context": "She pours you a cup of tea. Thank her.",
          "dialogues": [
            {
              "phrase": "To-siā!",
              "meaning": "Thank you!",
              "correct": true
            },
            {
              "phrase": "Guá m̄ tsai-iánn.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Mài hiam.",
              "meaning": "Not spicy, please.",
              "correct": false
            }
          ]
        },
        {
          "context": "Time to leave. Say goodbye.",
          "dialogues": [
            {
              "phrase": "Tsài-kiàn!",
              "meaning": "Goodbye!",
              "correct": true
            },
            {
              "phrase": "Lí tsia̍h-pá--buē?",
              "meaning": "Have you eaten?",
              "correct": false
            },
            {
              "phrase": "Koh tsi̍t-uánn.",
              "meaning": "One more bowl.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 102,
      "title": "At the Kopitiam",
      "story": "Ordering your morning coffee",
      "cues": [
        {
          "context": "The drinks uncle looks at you. Order a coffee.",
          "dialogues": [
            {
              "phrase": "Guá beh tsi̍t-pue ko-pi.",
              "meaning": "I want a cup of coffee.",
              "correct": true
            },
            {
              "phrase": "Guá beh khùn--ah.",
              "meaning": "I'm going to sleep now.",
              "correct": false
            },
            {
              "phrase": "A-kong, lí hó!",
              "meaning": "Hello, Grandpa!",
              "correct": false
            }
          ]
        },
        {
          "context": "He tells you the price. Thank him.",
          "dialogues": [
            {
              "phrase": "To-siā!",
              "meaning": "Thank you!",
              "correct": true
            },
            {
              "phrase": "Lí beh khì tó-uī?",
              "meaning": "Where are you going?",
              "correct": false
            },
            {
              "phrase": "Guá tsiok thiám.",
              "meaning": "I'm very tired.",
              "correct": false
            }
          ]
        },
        {
          "context": "Your friend arrives late. Greet them.",
          "dialogues": [
            {
              "phrase": "Lí hó!",
              "meaning": "Hello!",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Sió-sim!",
              "meaning": "Be careful!",
              "correct": false
            }
          ]
        },
        {
          "context": "Your friend wants to know if you have eaten. You have.",
          "dialogues": [
            {
              "phrase": "Guá tsia̍h-pá--ah.",
              "meaning": "I have eaten.",
              "correct": true
            },
            {
              "phrase": "Guá m̄ tsai-iánn.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Kiong-hí huat-tsâi!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 103,
      "title": "Paying at the Hawker Centre",
      "story": "Ordering food and paying",
      "cues": [
        {
          "context": "You point at a dish and want to know the price.",
          "dialogues": [
            {
              "phrase": "Tsit-ê guā-tsē tsînn?",
              "meaning": "How much is this?",
              "correct": true
            },
            {
              "phrase": "Guá beh tńg-khì tshù.",
              "meaning": "I'm going home.",
              "correct": false
            },
            {
              "phrase": "A-má, lí hó!",
              "meaning": "Hello, Grandma!",
              "correct": false
            }
          ]
        },
        {
          "context": "The price is much higher than you thought.",
          "dialogues": [
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": true
            },
            {
              "phrase": "To-siā!",
              "meaning": "Thank you!",
              "correct": false
            },
            {
              "phrase": "Guá beh khùn--ah.",
              "meaning": "I'm going to sleep now.",
              "correct": false
            }
          ]
        },
        {
          "context": "You ask the uncle to make it not spicy.",
          "dialogues": [
            {
              "phrase": "Mài hiam.",
              "meaning": "Not spicy, please.",
              "correct": true
            },
            {
              "phrase": "Lí hó!",
              "meaning": "Hello!",
              "correct": false
            },
            {
              "phrase": "Lí kiò siánn-mih miâ?",
              "meaning": "What's your name?",
              "correct": false
            }
          ]
        },
        {
          "context": "The food is great. Tell the uncle.",
          "dialogues": [
            {
              "phrase": "Tsiok hó-tsia̍h!",
              "meaning": "Really delicious!",
              "correct": true
            },
            {
              "phrase": "Guá m̄ tsai-iánn.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Tán--tsi̍t-ē.",
              "meaning": "Wait a moment.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 104,
      "title": "Where Are You Going?",
      "story": "Bumping into a neighbour at the lift",
      "cues": [
        {
          "context": "Your neighbour greets you at the lift lobby. Greet back.",
          "dialogues": [
            {
              "phrase": "Lí hó!",
              "meaning": "Hello!",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Koh tsi̍t-uánn.",
              "meaning": "One more bowl.",
              "correct": false
            }
          ]
        },
        {
          "context": "You want to know where your neighbour is going.",
          "dialogues": [
            {
              "phrase": "Lí beh khì tó-uī?",
              "meaning": "Where are you going?",
              "correct": true
            },
            {
              "phrase": "Guá tsia̍h-pá--ah.",
              "meaning": "I have eaten.",
              "correct": false
            },
            {
              "phrase": "Tsiok hó-tsia̍h!",
              "meaning": "Really delicious!",
              "correct": false
            }
          ]
        },
        {
          "context": "Your neighbour asks you the same. You're heading home.",
          "dialogues": [
            {
              "phrase": "Guá beh tńg-khì tshù.",
              "meaning": "I'm going home.",
              "correct": true
            },
            {
              "phrase": "Tsit-ê guā-tsē tsînn?",
              "meaning": "How much is this?",
              "correct": false
            },
            {
              "phrase": "Kiong-hí huat-tsâi!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        },
        {
          "context": "The floor is wet. Warn your neighbour.",
          "dialogues": [
            {
              "phrase": "Sió-sim!",
              "meaning": "Be careful!",
              "correct": true
            },
            {
              "phrase": "To-siā!",
              "meaning": "Thank you!",
              "correct": false
            },
            {
              "phrase": "Guá beh lim tê.",
              "meaning": "I want to drink tea.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 105,
      "title": "Chinese New Year Visit",
      "story": "Visiting relatives on the first day of the New Year",
      "cues": [
        {
          "context": "Your uncle opens the door. Wish him prosperity.",
          "dialogues": [
            {
              "phrase": "Kiong-hí huat-tsâi!",
              "meaning": "Wishing you prosperity!",
              "correct": true
            },
            {
              "phrase": "Pháinn-sè.",
              "meaning": "Sorry / Excuse me.",
              "correct": false
            },
            {
              "phrase": "Guá beh khùn--ah.",
              "meaning": "I'm going to sleep now.",
              "correct": false
            }
          ]
        },
        {
          "context": "Your aunt comes over. Wish her a happy New Year.",
          "dialogues": [
            {
              "phrase": "Sin-nî khuài-lo̍k!",
              "meaning": "Happy New Year!",
              "correct": true
            },
            {
              "phrase": "Tsit-ê guā-tsē tsînn?",
              "meaning": "How much is this?",
              "correct": false
            },
            {
              "phrase": "Guá m̄ tsai-iánn.",
              "meaning": "I don't know.",
              "correct": false
            }
          ]
        },
        {
          "context": "She gives you a red packet. Thank her.",
          "dialogues": [
            {
              "phrase": "To-siā!",
              "meaning": "Thank you!",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Lí beh khì tó-uī?",
              "meaning": "Where are you going?",
              "correct": false
            }
          ]
        },
        {
          "context": "Your grandpa is sitting in the living room. Greet him.",
          "dialogues": [
            {
              "phrase": "A-kong, lí hó!",
              "meaning": "Hello, Grandpa!",
              "correct": true
            },
            {
              "phrase": "Kín--leh!",
              "meaning": "Hurry up!",
              "correct": false
            },
            {
              "phrase": "Mài hiam.",
              "meaning": "Not spicy, please.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 106,
      "title": "Meeting Someone New",
      "story": "Making a new friend at a clan association event",
      "cues": [
        {
          "context": "Someone new sits beside you. Greet them.",
          "dialogues": [
            {
              "phrase": "Lí hó!",
              "meaning": "Hello!",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Guá beh khùn--ah.",
              "meaning": "I'm going to sleep now.",
              "correct": false
            }
          ]
        },
        {
          "context": "You want to know their name.",
          "dialogues": [
            {
              "phrase": "Lí kiò siánn-mih miâ?",
              "meaning": "What's your name?",
              "correct": true
            },
            {
              "phrase": "Guá beh tńg-khì tshù.",
              "meaning": "I'm going home.",
              "correct": false
            },
            {
              "phrase": "Koh tsi̍t-uánn.",
              "meaning": "One more bowl.",
              "correct": false
            }
          ]
        },
        {
          "context": "They ask your name. You are Ah Ming.",
          "dialogues": [
            {
              "phrase": "Guá kiò A-bîng.",
              "meaning": "My name is Ah Ming.",
              "correct": true
            },
            {
              "phrase": "Guá tsia̍h-pá--ah.",
              "meaning": "I have eaten.",
              "correct": false
            },
            {
              "phrase": "Sió-sim!",
              "meaning": "Be careful!",
              "correct": false
            }
          ]
        },
        {
          "context": "They ask where the toilet is, but you don't know.",
          "dialogues": [
            {
              "phrase": "Guá m̄ tsai-iánn.",
              "meaning": "I don't know.",
              "correct": true
            },
            {
              "phrase": "Tsiok hó-tsia̍h!",
              "meaning": "Really delicious!",
              "correct": false
            },
            {
              "phrase": "Kiong-hí huat-tsâi!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 107,
      "title": "Dinner at Home",
      "story": "Dinner time with the family",
      "cues": [
        {
          "context": "Dinner is ready. Call everyone to the table.",
          "dialogues": [
            {
              "phrase": "Lâi tsia̍h-pn̄g!",
              "meaning": "Come and eat!",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Lí beh khì tó-uī?",
              "meaning": "Where are you going?",
              "correct": false
            }
          ]
        },
        {
          "context": "You taste Grandma's soup. Tell her what you think.",
          "dialogues": [
            {
              "phrase": "Tsiok hó-tsia̍h!",
              "meaning": "Really delicious!",
              "correct": true
            },
            {
              "phrase": "Guá m̄ tsai-iánn.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Tsit-ê guā-tsē tsînn?",
              "meaning": "How much is this?",
              "correct": false
            }
          ]
        },
        {
          "context": "Your mother offers you more rice. You'd like a drink of water instead.",
          "dialogues": [
            {
              "phrase": "Guá beh lim tsuí.",
              "meaning": "I want to drink water.",
              "correct": true
            },
            {
              "phrase": "Kiong-hí huat-tsâi!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            },
            {
              "phrase": "Lí kiò siánn-mih miâ?",
              "meaning": "What's your name?",
              "correct": false
            }
          ]
        },
        {
          "context": "After dinner you are worn out.",
          "dialogues": [
            {
              "phrase": "Guá tsiok thiám.",
              "meaning": "I'm very tired.",
              "correct": true
            },
            {
              "phrase": "Lí hó!",
              "meaning": "Hello!",
              "correct": false
            },
            {
              "phrase": "Mài hiam.",
              "meaning": "Not spicy, please.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 108,
      "title": "Running Late",
      "story": "Meeting a friend before the movie starts",
      "cues": [
        {
          "context": "Your friend is walking very slowly. The movie starts soon.",
          "dialogues": [
            {
              "phrase": "Kín--leh!",
              "meaning": "Hurry up!",
              "correct": true
            },
            {
              "phrase": "Tsiok hó-tsia̍h!",
              "meaning": "Really delicious!",
              "correct": false
            },
            {
              "phrase": "A-má, lí hó!",
              "meaning": "Hello, Grandma!",
              "correct": false
            }
          ]
        },
        {
          "context": "You need to tie your shoelace first.",
          "dialogues": [
            {
              "phrase": "Tán--tsi̍t-ē.",
              "meaning": "Wait a moment.",
              "correct": true
            },
            {
              "phrase": "Sin-nî khuài-lo̍k!",
              "meaning": "Happy New Year!",
              "correct": false
            },
            {
              "phrase": "Tsit-ê guā-tsē tsînn?",
              "meaning": "How much is this?",
              "correct": false
            }
          ]
        },
        {
          "context": "You bump into someone by accident.",
          "dialogues": [
            {
              "phrase": "Pháinn-sè.",
              "meaning": "Sorry / Excuse me.",
              "correct": true
            },
            {
              "phrase": "Lí tsia̍h-pá--buē?",
              "meaning": "Have you eaten?",
              "correct": false
            },
            {
              "phrase": "Guá beh lim tê.",
              "meaning": "I want to drink tea.",
              "correct": false
            }
          ]
        },
        {
          "context": "They say it was nothing. You reply that it's fine.",
          "dialogues": [
            {
              "phrase": "Bô-iàu-kín.",
              "meaning": "It doesn't matter.",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Koh tsi̍t-uánn.",
              "meaning": "One more bowl.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 109,
      "title": "Hawker Breakfast",
      "story": "Breakfast with Grandpa",
      "cues": [
        {
          "context": "Grandpa sits down at the table. Greet him.",
          "dialogues": [
            {
              "phrase": "A-kong, lí hó!",
              "meaning": "Hello, Grandpa!",
              "correct": true
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Guá beh khùn--ah.",
              "meaning": "I'm going to sleep now.",
              "correct": false
            }
          ]
        },
        {
          "context": "You want another bowl of noodles.",
          "dialogues": [
            {
              "phrase": "Koh tsi̍t-uánn.",
              "meaning": "One more bowl.",
              "correct": true
            },
            {
              "phrase": "Guá m̄ tsai-iánn.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Lí kiò siánn-mih miâ?",
              "meaning": "What's your name?",
              "correct": false
            }
          ]
        },
        {
          "context": "You want a hot drink, tea this time.",
          "dialogues": [
            {
              "phrase": "Guá beh lim tê.",
              "meaning": "I want to drink tea.",
              "correct": true
            },
            {
              "phrase": "Lí beh khì tó-uī?",
              "meaning": "Where are you going?",
              "correct": false
            },
            {
              "phrase": "Kiong-hí huat-tsâi!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        },
        {
          "context": "The noodles are excellent.",
          "dialogues": [
            {
              "phrase": "Tsiok hó-tsia̍h!",
              "meaning": "Really delicious!",
              "correct": true
            },
            {
              "phrase": "Pháinn-sè.",
              "meaning": "Sorry / Excuse me.",
              "correct": false
            },
            {
              "phrase": "Kín--leh!",
              "meaning": "Hurry up!",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 110,
      "title": "Good Night",
      "story": "The end of a long day",
      "cues": [
        {
          "context": "You come home very late.",
          "dialogues": [
            {
              "phrase": "Guá tsiok thiám.",
              "meaning": "I'm very tired.",
              "correct": true
            },
            {
              "phrase": "Tsiok hó-tsia̍h!",
              "meaning": "Really delicious!",
              "correct": false
            },
            {
              "phrase": "Tsit-ê guā-tsē tsînn?",
              "meaning": "How much is this?",
              "correct": false
            }
          ]
        },
        {
          "context": "Grandma asks if you have eaten. You have.",
          "dialogues": [
            {
              "phrase": "Guá tsia̍h-pá--ah.",
              "meaning": "I have eaten.",
              "correct": true
            },
            {
              "phrase": "Lí kiò siánn-mih miâ?",
              "meaning": "What's your name?",
              "correct": false
            },
            {
              "phrase": "Siunn kuì--ah!",
              "meaning": "Too expensive!",
              "correct": false
            }
          ]
        },
        {
          "context": "You are heading to bed.",
          "dialogues": [
            {
              "phrase": "Guá beh khùn--ah.",
              "meaning": "I'm going to sleep now.",
              "correct": true
            },
            {
              "phrase": "Guá beh tsi̍t-pue ko-pi.",
              "meaning": "I want a cup of coffee.",
              "correct": false
            },
            {
              "phrase": "Kiong-hí huat-tsâi!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        },
        {
          "context": "Grandma tells you to switch off the light. Say OK.",
          "dialogues": [
            {
              "phrase": "Hó!",
              "meaning": "OK!",
              "correct": true
            },
            {
              "phrase": "Lí beh khì tó-uī?",
              "meaning": "Where are you going?",
              "correct": false
            },
            {
              "phrase": "Koh tsi̍t-uánn.",
              "meaning": "One more bowl.",
              "correct": false
            }
          ]
        }
      ]
    }
  ],
  "cantonese": [
    {
      "id": 101,
      "title": "Morning with Grandma",
      "story": "Dim sum morning with your grandmother",
      "cues": [
        {
          "context": "You wake up and see Grandma in the kitchen. Greet her.",
          "dialogues": [
            {
              "phrase": "Maa4 maa4, zou2 san4!",
              "meaning": "Good morning, Grandma!",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": false
            }
          ]
        },
        {
          "context": "She asks [[Sik6 zo2 faan6 mei6 aa3?|Have you eaten?|sik jo faan mei a]]. You have.",
          "dialogues": [
            {
              "phrase": "Sik6 zo2 laa3.",
              "meaning": "I have eaten.",
              "correct": true
            },
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": false
            },
            {
              "phrase": "Faai3 di1 laa1!",
              "meaning": "Hurry up!",
              "correct": false
            }
          ]
        },
        {
          "context": "She suggests going out. Suggest having tea.",
          "dialogues": [
            {
              "phrase": "Jam2 caa4 laa1.",
              "meaning": "Let's have tea.",
              "correct": true
            },
            {
              "phrase": "Ngo5 m4 zi1.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Ngo5 heoi3 fan3 gaau3 laa3.",
              "meaning": "I'm going to sleep.",
              "correct": false
            }
          ]
        },
        {
          "context": "The dim sum is great. Tell her.",
          "dialogues": [
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": true
            },
            {
              "phrase": "Deoi3 m4 zyu6.",
              "meaning": "Sorry.",
              "correct": false
            },
            {
              "phrase": "Nei5 giu3 me1 meng2 aa3?",
              "meaning": "What's your name?",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 102,
      "title": "At the Kopitiam",
      "story": "Ordering your morning coffee",
      "cues": [
        {
          "context": "The drinks auntie looks at you. Order a coffee.",
          "dialogues": [
            {
              "phrase": "Ngo5 jiu3 jat1 bui1 gaa3 fe1.",
              "meaning": "I want a cup of coffee.",
              "correct": true
            },
            {
              "phrase": "Ngo5 heoi3 fan3 gaau3 laa3.",
              "meaning": "I'm going to sleep.",
              "correct": false
            },
            {
              "phrase": "Je4 je2, zou2 san4!",
              "meaning": "Good morning, Grandpa!",
              "correct": false
            }
          ]
        },
        {
          "context": "She asks if you're eating here or taking it away. You're taking it away.",
          "dialogues": [
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": true
            },
            {
              "phrase": "San1 nin4 faai3 lok6!",
              "meaning": "Happy New Year!",
              "correct": false
            },
            {
              "phrase": "Ngo5 m4 zi1.",
              "meaning": "I don't know.",
              "correct": false
            }
          ]
        },
        {
          "context": "She hands you the cup. Thank her.",
          "dialogues": [
            {
              "phrase": "M4 goi1!",
              "meaning": "Thanks!",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Nei5 heoi3 bin1 dou6 aa3?",
              "meaning": "Where are you going?",
              "correct": false
            }
          ]
        },
        {
          "context": "A friend passes by. Greet them.",
          "dialogues": [
            {
              "phrase": "Nei5 hou2!",
              "meaning": "Hello!",
              "correct": true
            },
            {
              "phrase": "Ngo5 hou2 gui6.",
              "meaning": "I'm very tired.",
              "correct": false
            },
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 103,
      "title": "Paying at the Hawker Centre",
      "story": "Ordering food and paying",
      "cues": [
        {
          "context": "You want to know the price of the roast duck rice.",
          "dialogues": [
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": true
            },
            {
              "phrase": "Ngo5 faan1 uk1 kei2.",
              "meaning": "I'm going home.",
              "correct": false
            },
            {
              "phrase": "Maa4 maa4, zou2 san4!",
              "meaning": "Good morning, Grandma!",
              "correct": false
            }
          ]
        },
        {
          "context": "The price is too high.",
          "dialogues": [
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": true
            },
            {
              "phrase": "M4 goi1!",
              "meaning": "Thanks!",
              "correct": false
            },
            {
              "phrase": "Ngo5 heoi3 fan3 gaau3 laa3.",
              "meaning": "I'm going to sleep.",
              "correct": false
            }
          ]
        },
        {
          "context": "You decide to eat at the stall.",
          "dialogues": [
            {
              "phrase": "Hai2 dou6 sik6.",
              "meaning": "Eat here.",
              "correct": true
            },
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": false
            },
            {
              "phrase": "Gung1 hei2 faat3 coi4!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        },
        {
          "context": "The rice is delicious.",
          "dialogues": [
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": true
            },
            {
              "phrase": "Ngo5 m4 zi1.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Dang2 jat1 zan6.",
              "meaning": "Wait a moment.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 104,
      "title": "Where Are You Going?",
      "story": "Meeting a neighbour at the void deck",
      "cues": [
        {
          "context": "Early morning, you see your neighbour. Greet them.",
          "dialogues": [
            {
              "phrase": "Zou2 san4!",
              "meaning": "Good morning!",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": false
            }
          ]
        },
        {
          "context": "You want to know where they are going.",
          "dialogues": [
            {
              "phrase": "Nei5 heoi3 bin1 dou6 aa3?",
              "meaning": "Where are you going?",
              "correct": true
            },
            {
              "phrase": "Sik6 zo2 laa3.",
              "meaning": "I have eaten.",
              "correct": false
            },
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": false
            }
          ]
        },
        {
          "context": "They ask you back. You're going home.",
          "dialogues": [
            {
              "phrase": "Ngo5 faan1 uk1 kei2.",
              "meaning": "I'm going home.",
              "correct": true
            },
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": false
            },
            {
              "phrase": "Do1 ze6!",
              "meaning": "Thank you (for the gift)!",
              "correct": false
            }
          ]
        },
        {
          "context": "It's raining and slippery. Warn them.",
          "dialogues": [
            {
              "phrase": "Siu2 sam1 aa3!",
              "meaning": "Be careful!",
              "correct": true
            },
            {
              "phrase": "M4 goi1!",
              "meaning": "Thanks!",
              "correct": false
            },
            {
              "phrase": "Jam2 caa4 laa1.",
              "meaning": "Let's have tea.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 105,
      "title": "Chinese New Year Visit",
      "story": "Visiting relatives on the first day of the New Year",
      "cues": [
        {
          "context": "Your uncle opens the door. Wish him prosperity.",
          "dialogues": [
            {
              "phrase": "Gung1 hei2 faat3 coi4!",
              "meaning": "Wishing you prosperity!",
              "correct": true
            },
            {
              "phrase": "Deoi3 m4 zyu6.",
              "meaning": "Sorry.",
              "correct": false
            },
            {
              "phrase": "Ngo5 heoi3 fan3 gaau3 laa3.",
              "meaning": "I'm going to sleep.",
              "correct": false
            }
          ]
        },
        {
          "context": "Your aunt comes over. Wish her a happy New Year.",
          "dialogues": [
            {
              "phrase": "San1 nin4 faai3 lok6!",
              "meaning": "Happy New Year!",
              "correct": true
            },
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": false
            },
            {
              "phrase": "Ngo5 m4 zi1.",
              "meaning": "I don't know.",
              "correct": false
            }
          ]
        },
        {
          "context": "She gives you a red packet. Thank her for the gift.",
          "dialogues": [
            {
              "phrase": "Do1 ze6!",
              "meaning": "Thank you (for the gift)!",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Nei5 heoi3 bin1 dou6 aa3?",
              "meaning": "Where are you going?",
              "correct": false
            }
          ]
        },
        {
          "context": "Your grandpa is in the living room. Greet him.",
          "dialogues": [
            {
              "phrase": "Je4 je2, zou2 san4!",
              "meaning": "Good morning, Grandpa!",
              "correct": true
            },
            {
              "phrase": "Faai3 di1 laa1!",
              "meaning": "Hurry up!",
              "correct": false
            },
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 106,
      "title": "Meeting Someone New",
      "story": "Making a new friend at a community event",
      "cues": [
        {
          "context": "Someone new sits beside you. Greet them.",
          "dialogues": [
            {
              "phrase": "Nei5 hou2!",
              "meaning": "Hello!",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Ngo5 heoi3 fan3 gaau3 laa3.",
              "meaning": "I'm going to sleep.",
              "correct": false
            }
          ]
        },
        {
          "context": "You want to know their name.",
          "dialogues": [
            {
              "phrase": "Nei5 giu3 me1 meng2 aa3?",
              "meaning": "What's your name?",
              "correct": true
            },
            {
              "phrase": "Ngo5 faan1 uk1 kei2.",
              "meaning": "I'm going home.",
              "correct": false
            },
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": false
            }
          ]
        },
        {
          "context": "They ask your name. You are Ah Ming.",
          "dialogues": [
            {
              "phrase": "Ngo5 giu3 Aa3 Ming4.",
              "meaning": "My name is Ah Ming.",
              "correct": true
            },
            {
              "phrase": "Sik6 zo2 laa3.",
              "meaning": "I have eaten.",
              "correct": false
            },
            {
              "phrase": "Siu2 sam1 aa3!",
              "meaning": "Be careful!",
              "correct": false
            }
          ]
        },
        {
          "context": "They ask where the lift is, but you don't know.",
          "dialogues": [
            {
              "phrase": "Ngo5 m4 zi1.",
              "meaning": "I don't know.",
              "correct": true
            },
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": false
            },
            {
              "phrase": "Gung1 hei2 faat3 coi4!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 107,
      "title": "Dinner at Home",
      "story": "Dinner time with the family",
      "cues": [
        {
          "context": "Dinner is ready. Call everyone.",
          "dialogues": [
            {
              "phrase": "Sik6 faan6 laa1!",
              "meaning": "Time to eat!",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Nei5 heoi3 bin1 dou6 aa3?",
              "meaning": "Where are you going?",
              "correct": false
            }
          ]
        },
        {
          "context": "You taste Grandma's soup.",
          "dialogues": [
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": true
            },
            {
              "phrase": "Ngo5 m4 zi1.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": false
            }
          ]
        },
        {
          "context": "Your brother passes you the rice. Thank him.",
          "dialogues": [
            {
              "phrase": "M4 goi1!",
              "meaning": "Thanks!",
              "correct": true
            },
            {
              "phrase": "Gung1 hei2 faat3 coi4!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            },
            {
              "phrase": "Nei5 giu3 me1 meng2 aa3?",
              "meaning": "What's your name?",
              "correct": false
            }
          ]
        },
        {
          "context": "After dinner you are worn out.",
          "dialogues": [
            {
              "phrase": "Ngo5 hou2 gui6.",
              "meaning": "I'm very tired.",
              "correct": true
            },
            {
              "phrase": "Nei5 hou2!",
              "meaning": "Hello!",
              "correct": false
            },
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 108,
      "title": "Running Late",
      "story": "Meeting a friend before the movie",
      "cues": [
        {
          "context": "Your friend is walking very slowly.",
          "dialogues": [
            {
              "phrase": "Faai3 di1 laa1!",
              "meaning": "Hurry up!",
              "correct": true
            },
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": false
            },
            {
              "phrase": "Maa4 maa4, zou2 san4!",
              "meaning": "Good morning, Grandma!",
              "correct": false
            }
          ]
        },
        {
          "context": "You need to tie your shoelace first.",
          "dialogues": [
            {
              "phrase": "Dang2 jat1 zan6.",
              "meaning": "Wait a moment.",
              "correct": true
            },
            {
              "phrase": "San1 nin4 faai3 lok6!",
              "meaning": "Happy New Year!",
              "correct": false
            },
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": false
            }
          ]
        },
        {
          "context": "You bump into someone by accident.",
          "dialogues": [
            {
              "phrase": "Deoi3 m4 zyu6.",
              "meaning": "Sorry.",
              "correct": true
            },
            {
              "phrase": "Sik6 zo2 faan6 mei6 aa3?",
              "meaning": "Have you eaten?",
              "correct": false
            },
            {
              "phrase": "Jam2 caa4 laa1.",
              "meaning": "Let's have tea.",
              "correct": false
            }
          ]
        },
        {
          "context": "They apologise too. Tell them it's no problem.",
          "dialogues": [
            {
              "phrase": "Mou5 man6 tai4.",
              "meaning": "No problem.",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Do1 ze6!",
              "meaning": "Thank you (for the gift)!",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 109,
      "title": "Yum Cha with Grandpa",
      "story": "Weekend tea with your grandfather",
      "cues": [
        {
          "context": "Grandpa sits down. Greet him.",
          "dialogues": [
            {
              "phrase": "Je4 je2, zou2 san4!",
              "meaning": "Good morning, Grandpa!",
              "correct": true
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            },
            {
              "phrase": "Ngo5 heoi3 fan3 gaau3 laa3.",
              "meaning": "I'm going to sleep.",
              "correct": false
            }
          ]
        },
        {
          "context": "The waiter brings the tea. Thank him.",
          "dialogues": [
            {
              "phrase": "M4 goi1!",
              "meaning": "Thanks!",
              "correct": true
            },
            {
              "phrase": "Ngo5 m4 zi1.",
              "meaning": "I don't know.",
              "correct": false
            },
            {
              "phrase": "Nei5 giu3 me1 meng2 aa3?",
              "meaning": "What's your name?",
              "correct": false
            }
          ]
        },
        {
          "context": "Grandpa asks if the food is good.",
          "dialogues": [
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": true
            },
            {
              "phrase": "Nei5 heoi3 bin1 dou6 aa3?",
              "meaning": "Where are you going?",
              "correct": false
            },
            {
              "phrase": "Gung1 hei2 faat3 coi4!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        },
        {
          "context": "Time to go. Say bye.",
          "dialogues": [
            {
              "phrase": "Baai1 baai3!",
              "meaning": "Bye-bye!",
              "correct": true
            },
            {
              "phrase": "Deoi3 m4 zyu6.",
              "meaning": "Sorry.",
              "correct": false
            },
            {
              "phrase": "Faai3 di1 laa1!",
              "meaning": "Hurry up!",
              "correct": false
            }
          ]
        }
      ]
    },
    {
      "id": 110,
      "title": "Good Night",
      "story": "The end of a long day",
      "cues": [
        {
          "context": "You come home very late.",
          "dialogues": [
            {
              "phrase": "Ngo5 hou2 gui6.",
              "meaning": "I'm very tired.",
              "correct": true
            },
            {
              "phrase": "Hou2 hou2 sik6!",
              "meaning": "Really delicious!",
              "correct": false
            },
            {
              "phrase": "Gei2 do1 cin2 aa3?",
              "meaning": "How much is it?",
              "correct": false
            }
          ]
        },
        {
          "context": "Grandma asks if you have eaten. You have.",
          "dialogues": [
            {
              "phrase": "Sik6 zo2 laa3.",
              "meaning": "I have eaten.",
              "correct": true
            },
            {
              "phrase": "Nei5 giu3 me1 meng2 aa3?",
              "meaning": "What's your name?",
              "correct": false
            },
            {
              "phrase": "Taai3 gwai3 laa3!",
              "meaning": "Too expensive!",
              "correct": false
            }
          ]
        },
        {
          "context": "You are going to bed.",
          "dialogues": [
            {
              "phrase": "Ngo5 heoi3 fan3 gaau3 laa3.",
              "meaning": "I'm going to sleep.",
              "correct": true
            },
            {
              "phrase": "Ngo5 jiu3 jat1 bui1 gaa3 fe1.",
              "meaning": "I want a cup of coffee.",
              "correct": false
            },
            {
              "phrase": "Gung1 hei2 faat3 coi4!",
              "meaning": "Wishing you prosperity!",
              "correct": false
            }
          ]
        },
        {
          "context": "You see your brother on the way. Say bye for the night.",
          "dialogues": [
            {
              "phrase": "Baai1 baai3!",
              "meaning": "Bye-bye!",
              "correct": true
            },
            {
              "phrase": "Nei5 heoi3 bin1 dou6 aa3?",
              "meaning": "Where are you going?",
              "correct": false
            },
            {
              "phrase": "Ling1 zau2.",
              "meaning": "Takeaway.",
              "correct": false
            }
          ]
        }
      ]
    }
  ]
};

export default checkedStoryQuizzes;
