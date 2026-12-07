/*
 * AMHARIC CONTENT: the single source of all Amharic in the app.
 * ------------------------------------------------------------------
 * The UI (app.js) reads this file and contains no Amharic itself.
 * Every entry has `verified: false` until a native speaker reviews it.
 * Set it to `true` once you have checked the entry. The in-app page
 * #/content-review lists every entry and its status.
 *
 * Audio: every phrase has an `audio.file` slot. Drop your recording at
 * that path (relative to amharic/index.html). If the file is missing,
 * the app shows "Recording pending" and never falls back to a
 * synthetic voice.
 *
 * Loaded as a plain script (not JSON) so the app also works when
 * index.html is opened straight from disk (file://).
 */
window.AMHARIC_CONTENT = {
  meta: {
    version: "0.1.0",
    transliteration: {
      summary:
        "Simple learner scheme. Vowel orders: 1st e, 2nd u, 3rd i, 4th a, 5th ē, 6th (i) or silent, 7th o. " +
        "tʼ = ejective t (ጠ family). ñ = 'ny' as in canyon (ኘ family). " +
        "Doubled consonants (gemination) are shown in the transliteration even though Fidel does not mark them.",
      verified: false
    }
  },

  /*
   * Fidel families. Only families used by built days are listed.
   * glyphs/sounds are in vowel order 1–7. Glyphs were generated from
   * Unicode code points, so they are exact; the sounds need review.
   */
  families: [
    { id: "h",  base: "ሀ", consonant: "h",  glyphs: ["ሀ","ሁ","ሂ","ሃ","ሄ","ህ","ሆ"], sounds: ["ha","hu","hi","ha","hē","h(i)","ho"], note: "1st order is said 'ha', not 'he'.", verified: false },
    { id: "hh", base: "ሐ", consonant: "h",  glyphs: ["ሐ","ሑ","ሒ","ሓ","ሔ","ሕ","ሖ"], sounds: ["ha","hu","hi","ha","hē","h(i)","ho"], note: "Sounds the same as ሀ in modern Amharic. A different letter, kept in the spelling of certain words (e.g. እግዚአብሔር).", verified: false },
    { id: "l",  base: "ለ", consonant: "l",  glyphs: ["ለ","ሉ","ሊ","ላ","ሌ","ል","ሎ"], sounds: ["le","lu","li","la","lē","l(i)","lo"], note: "", verified: false },
    { id: "m",  base: "መ", consonant: "m",  glyphs: ["መ","ሙ","ሚ","ማ","ሜ","ም","ሞ"], sounds: ["me","mu","mi","ma","mē","m(i)","mo"], note: "", verified: false },
    { id: "r",  base: "ረ", consonant: "r",  glyphs: ["ረ","ሩ","ሪ","ራ","ሬ","ር","ሮ"], sounds: ["re","ru","ri","ra","rē","r(i)","ro"], note: "Tapped r, as in Spanish 'pero'.", verified: false },
    { id: "s",  base: "ሰ", consonant: "s",  glyphs: ["ሰ","ሱ","ሲ","ሳ","ሴ","ስ","ሶ"], sounds: ["se","su","si","sa","sē","s(i)","so"], note: "", verified: false },
    { id: "b",  base: "በ", consonant: "b",  glyphs: ["በ","ቡ","ቢ","ባ","ቤ","ብ","ቦ"], sounds: ["be","bu","bi","ba","bē","b(i)","bo"], note: "", verified: false },
    { id: "t",  base: "ተ", consonant: "t",  glyphs: ["ተ","ቱ","ቲ","ታ","ቴ","ት","ቶ"], sounds: ["te","tu","ti","ta","tē","t(i)","to"], note: "", verified: false },
    { id: "n",  base: "ነ", consonant: "n",  glyphs: ["ነ","ኑ","ኒ","ና","ኔ","ን","ኖ"], sounds: ["ne","nu","ni","na","nē","n(i)","no"], note: "", verified: false },
    { id: "ny", base: "ኘ", consonant: "ñ",  glyphs: ["ኘ","ኙ","ኚ","ኛ","ኜ","ኝ","ኞ"], sounds: ["ñe","ñu","ñi","ña","ñē","ñ(i)","ño"], note: "'ny' as in canyon.", verified: false },
    { id: "a",  base: "አ", consonant: "ʾ",  glyphs: ["አ","ኡ","ኢ","ኣ","ኤ","እ","ኦ"], sounds: ["a","u","i","a","ē","i","o"], note: "The vowel carrier: shows a vowel with no consonant before it. 1st order is said 'a'.", verified: false },
    { id: "w",  base: "ወ", consonant: "w",  glyphs: ["ወ","ዉ","ዊ","ዋ","ዌ","ው","ዎ"], sounds: ["we","wu","wi","wa","wē","w(i)","wo"], note: "", verified: false },
    { id: "z",  base: "ዘ", consonant: "z",  glyphs: ["ዘ","ዙ","ዚ","ዛ","ዜ","ዝ","ዞ"], sounds: ["ze","zu","zi","za","zē","z(i)","zo"], note: "", verified: false },
    { id: "y",  base: "የ", consonant: "y",  glyphs: ["የ","ዩ","ዪ","ያ","ዬ","ይ","ዮ"], sounds: ["ye","yu","yi","ya","yē","y(i)","yo"], note: "", verified: false },
    { id: "d",  base: "ደ", consonant: "d",  glyphs: ["ደ","ዱ","ዲ","ዳ","ዴ","ድ","ዶ"], sounds: ["de","du","di","da","dē","d(i)","do"], note: "", verified: false },
    { id: "g",  base: "ገ", consonant: "g",  glyphs: ["ገ","ጉ","ጊ","ጋ","ጌ","ግ","ጎ"], sounds: ["ge","gu","gi","ga","gē","g(i)","go"], note: "Always hard g, as in 'go'.", verified: false },
    { id: "tt", base: "ጠ", consonant: "tʼ", glyphs: ["ጠ","ጡ","ጢ","ጣ","ጤ","ጥ","ጦ"], sounds: ["tʼe","tʼu","tʼi","tʼa","tʼē","tʼ(i)","tʼo"], note: "Ejective t: close your throat and pop the t, with no puff of air.", verified: false }
  ],

  days: [
    {
      day: 1,
      id: "d01",
      title: "Greeting an elder",
      scenario: {
        setting: "You visit a friend's family. Their grandmother is sitting in the living room. You greet her first, before anyone else.",
        goal: "Greet her politely, answer 'how are you', and ask after her in return."
      },
      verified: false,

      phrases: [
        {
          id: "d01-p01",
          fidel: "ሰላም",
          translit: "selam",
          english: "Hello",
          literal: "Peace",
          register: "neutral",
          usage: "An everyday hello. With an elder, follow it with a fuller greeting.",
          words: [
            { fidel: "ሰላም", translit: "selam", gloss: "peace; hello", verified: false }
          ],
          audio: { file: "audio/d01/d01-p01.mp3" },
          verified: false
        },
        {
          id: "d01-p02",
          fidel: "ጤና ይስጥልኝ",
          translit: "tʼēna yistʼilliñ",
          english: "Hello (respectful)",
          literal: "May [God] give you health for me",
          register: "formal",
          usage: "A warm, respectful greeting. Good for elders, strangers and phone calls.",
          words: [
            { fidel: "ጤና", translit: "tʼēna", gloss: "health", verified: false },
            { fidel: "ይስጥልኝ", translit: "yistʼilliñ", gloss: "may he give (it) for me", verified: false }
          ],
          audio: { file: "audio/d01/d01-p02.mp3" },
          verified: false
        },
        {
          id: "d01-p03",
          fidel: "እንዴት ነዎት?",
          translit: "indēt newot?",
          english: "How are you? (formal)",
          literal: "How are you (respectful)?",
          register: "formal",
          usage: "ነዎት is the respectful 'you are'. Use it with elders and anyone you'd call 'sir' or 'ma'am'.",
          words: [
            { fidel: "እንዴት", translit: "indēt", gloss: "how", verified: false },
            { fidel: "ነዎት", translit: "newot", gloss: "you are (respectful)", verified: false }
          ],
          audio: { file: "audio/d01/d01-p03.mp3" },
          verified: false
        },
        {
          id: "d01-p04",
          fidel: "ደህና ነኝ",
          translit: "dehna neñ",
          english: "I'm fine",
          literal: "Well I am",
          register: "neutral",
          usage: "The standard answer. Usually followed by 'thank God'.",
          words: [
            { fidel: "ደህና", translit: "dehna", gloss: "well, fine", verified: false },
            { fidel: "ነኝ", translit: "neñ", gloss: "I am", verified: false }
          ],
          audio: { file: "audio/d01/d01-p04.mp3" },
          verified: false
        },
        {
          id: "d01-p05",
          fidel: "እግዚአብሔር ይመስገን",
          translit: "igziʾabhēr yimesgen",
          english: "Thank God",
          literal: "May God be thanked",
          register: "neutral",
          usage: "Said by people of all faiths in greetings, even when things aren't perfect.",
          words: [
            { fidel: "እግዚአብሔር", translit: "igziʾabhēr", gloss: "God", verified: false },
            { fidel: "ይመስገን", translit: "yimesgen", gloss: "may (he) be thanked", verified: false }
          ],
          audio: { file: "audio/d01/d01-p05.mp3" },
          verified: false
        },
        {
          id: "d01-p06",
          fidel: "እርስዎስ?",
          translit: "irswos?",
          english: "And you? (formal)",
          literal: "And you (respectful)?",
          register: "formal",
          usage: "እርስዎ is the respectful 'you'. The ending -ስ means 'what about…?'.",
          words: [
            { fidel: "እርስዎስ", translit: "irswos", gloss: "and you? (respectful)", verified: false }
          ],
          audio: { file: "audio/d01/d01-p06.mp3" },
          verified: false
        },
        {
          id: "d01-p07",
          fidel: "አመሰግናለሁ",
          translit: "ameseginalehu",
          english: "Thank you",
          literal: "I thank (you)",
          register: "neutral",
          usage: "Works with anyone, formal or informal.",
          words: [
            { fidel: "አመሰግናለሁ", translit: "ameseginalehu", gloss: "I thank", verified: false }
          ],
          audio: { file: "audio/d01/d01-p07.mp3" },
          verified: false
        }
      ],

      cultureNote: {
        title: "Formal 'you'",
        body: [
          "Amharic has a respectful 'you', እርስዎ (irswo), for elders, in-laws, officials and people you don't know well. The verb changes too: እንዴት ነዎት? (indēt newot?) instead of the informal እንዴት ነህ? (indēt neh?) to a man or እንዴት ነሽ? (indēt nesh?) to a woman.",
          "Using the informal form with an elder sounds rude. When in doubt, use the formal one: nobody minds being shown too much respect.",
          "Expect greetings to go back and forth for a while, with several rounds of 'how are you?' and 'thank God'. Rushing through them is impolite."
        ],
        verified: false
      },

      practice: {
        // Listen-and-choose: hear the phrase, pick its meaning.
        listen: ["d01-p02", "d01-p03", "d01-p04", "d01-p05", "d01-p07"],

        // Build-the-sentence: arrange word tiles. `answer` is the correct order;
        // `distractors` are extra tiles that don't belong.
        build: [
          {
            id: "d01-b01",
            english: "Hello, how are you? (to an elder)",
            answer: ["ጤና ይስጥልኝ", "እንዴት", "ነዎት?"],
            distractors: ["ደህና", "ነኝ"],
            verified: false
          },
          {
            id: "d01-b02",
            english: "I'm fine, thank God.",
            answer: ["ደህና", "ነኝ", "እግዚአብሔር", "ይመስገን"],
            distractors: ["ነዎት?", "ሰላም"],
            verified: false
          },
          {
            id: "d01-b03",
            english: "Thank God. And you? (to an elder)",
            answer: ["እግዚአብሔር", "ይመስገን", "እርስዎስ?"],
            distractors: ["እንዴት", "አመሰግናለሁ"],
            verified: false
          }
        ],

        // Read-the-word: shown in Fidel only, pick the transliteration.
        readWords: ["ሰላም", "ጤና", "ደህና", "ነኝ", "እንዴት", "አመሰግናለሁ"],

        // Read-the-character: single characters from today's words.
        readChars: ["ሰ", "ላ", "ም", "ና", "ደ", "ት"]
      }
    }
  ]
};
