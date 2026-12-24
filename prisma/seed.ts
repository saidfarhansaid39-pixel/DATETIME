import { PrismaClient } from "@prisma/client";
import { languages } from "@/data/languages";
import { countries } from "@/data/countries";
import { cities } from "@/data/cities";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  await prisma.layout.deleteMany();

  const keyboardData: Record<string, { row1: string[]; row2: string[]; row3: string[] }> = {
    en: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    zh: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    hi: {
      row1: ["क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ"],
      row2: ["ट", "ठ", "ड", "ढ", "ण", "त", "थ", "द", "ध", "न"],
      row3: ["प", "फ", "ब", "भ", "म", "य", "र", "ल", "व", "श", "ष", "स", "ह"],
    },
    es: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    fr: {
      row1: ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m"],
      row3: ["w", "x", "c", "v", "b", "n"],
    },
    ar: {
      row1: ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "د"],
      row2: ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط"],
      row3: ["ئ", "ء", "ؤ", "ر", "لا", "ى", "ة", "و", "ز", "ظ"],
    },
    bn: {
      row1: ["ক", "খ", "গ", "ঘ", "ঙ", "চ", "ছ", "জ", "ঝ", "ঞ"],
      row2: ["ট", "ঠ", "ড", "ঢ", "ণ", "ত", "থ", "দ", "ধ", "ন"],
      row3: ["প", "ফ", "ব", "ভ", "ম", "য", "র", "ল", "শ", "ষ", "স", "হ"],
    },
    ru: {
      row1: ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ъ"],
      row2: ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"],
      row3: ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю"],
    },
    pt: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ç"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    ur: {
      row1: ["ا", "ب", "پ", "ت", "ٹ", "ث", "ج", "چ", "ح", "خ", "د"],
      row2: ["ڈ", "ذ", "ر", "ڑ", "ز", "ژ", "س", "ش", "ص", "ض"],
      row3: ["ط", "ظ", "ع", "غ", "ف", "ق", "ک", "گ", "ل", "م", "ن", "و", "ہ", "ی"],
    },
    de: {
      row1: ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
      row3: ["y", "x", "c", "v", "b", "n", "m"],
    },
    ja: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    ko: {
      row1: ["ㅂ", "ㅈ", "ㄷ", "ㄱ", "ㅅ", "ㅛ", "ㅕ", "ㅑ", "ㅐ", "ㅔ"],
      row2: ["ㅁ", "ㄴ", "ㅇ", "ㄹ", "ㅎ", "ㅗ", "ㅓ", "ㅏ", "ㅣ"],
      row3: ["ㅋ", "ㅌ", "ㅊ", "ㅍ", "ㅠ", "ㅜ", "ㅡ"],
    },
    it: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "è"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    tr: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "ı", "o", "p", "ğ", "ü"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ş", "i"],
      row3: ["z", "x", "c", "v", "b", "n", "m", "ö", "ç"],
    },
    nl: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    pl: {
      row1: ["q", "w", "e", "r", "t", "z", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ł"],
      row3: ["x", "c", "v", "b", "n", "m", "ś", "ć", "ń", "ó", "ę", "ą"],
    },
    sv: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    th: {
      row1: ["ๅ", "/", "_", "ภ", "ถ", "ุ", "ึ", "ค", "ต", "จ", "ข", "ช"],
      row2: ["ๆ", "ไ", "ำ", "พ", "ะ", "ั", "ี", "ร", "น", "ย", "บ", "ล", "ฃ"],
      row3: ["ฟ", "ห", "ก", "ด", "เ", "้", "่", "า", "ส", "ว", "ง"],
    },
    vi: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    id: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    ms: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    tl: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    ro: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ă", "î"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ș", "ț"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    hu: {
      row1: ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ő", "ú"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "é", "á", "ű"],
      row3: ["y", "x", "c", "v", "b", "n", "m", "ó", "ü"],
    },
    cs: {
      row1: ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ú"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ů"],
      row3: ["y", "x", "c", "v", "b", "n", "m", "é", "ě", "č", "ř", "ž", "á", "í", "ó"],
    },
    el: {
      row1: [";", "ς", "ε", "ρ", "τ", "υ", "θ", "ι", "ο", "π"],
      row2: ["α", "σ", "δ", "φ", "γ", "η", "ξ", "κ", "λ", "΄"],
      row3: ["ζ", "χ", "ψ", "ω", "β", "ν", "μ"],
    },
    he: {
      row1: ["ק", "ר", "א", "ט", "ו", "ן", "ם", "פ", "ש", "ד"],
      row2: ["ג", "כ", "ע", "י", "ח", "ל", "ך", "פ", "ז", "ס"],
      row3: ["ב", "ה", "נ", "מ", "צ", "ת", "ץ"],
    },
    da: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "æ", "ø"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    fi: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    nb: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "æ", "ø"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    uk: {
      row1: ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ї", "ґ"],
      row2: ["ф", "і", "в", "а", "п", "р", "о", "л", "д", "ж", "є"],
      row3: ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю"],
    },
    ka: {
      row1: ["ქ", "წ", "ე", "რ", "ტ", "ყ", "უ", "ი", "ო", "პ"],
      row2: ["ა", "ს", "დ", "ფ", "გ", "ჰ", "ჯ", "კ", "ლ"],
      row3: ["ზ", "ხ", "ც", "ვ", "ბ", "ნ", "მ"],
    },
    hy: {
      row1: ["յ", "ց", "ւ", "է", "ր", "տ", "ը", "ի", "ո", "պ"],
      row2: ["ա", "ս", "դ", "ֆ", "ք", "հ", "ձ", "կ", "լ"],
      row3: ["զ", "խ", "ծ", "վ", "բ", "ն", "մ"],
    },
    az: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "ü", "ö"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ı", "ə"],
      row3: ["z", "x", "c", "v", "b", "n", "m", "ç", "ş", "ğ"],
    },
    kk: {
      row1: ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ъ"],
      row2: ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"],
      row3: ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю", "ү", "ә", "ң", "ғ", "қ", "ө", "ұ"],
    },
    am: {
      row1: ["ሀ", "ለ", "ሐ", "መ", "ሠ", "ረ", "ሰ", "ሸ", "ቀ", "በ", "ተ"],
      row2: ["ቸ", "ኀ", "ነ", "ኘ", "አ", "ከ", "ኸ", "ወ", "ዐ", "ዘ"],
      row3: ["ዠ", "የ", "ደ", "ጀ", "ገ", "ጠ", "ጨ", "ጰ", "ጸ", "ፀ"],
    },
    sw: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
      row3: ["z", "x", "c", "v", "b", "n", "m"],
    },
    ha: {
      row1: ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
      row2: ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ɓ", "ƙ"],
      row3: ["z", "x", "c", "v", "b", "n", "m", "ƴ"],
    },
    fa: {
      row1: ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "چ"],
      row2: ["ش", "س", "ی", "ب", "ل", "ا", "ت", "ن", "م", "ک", "گ"],
      row3: ["ظ", "ط", "ز", "ر", "ذ", "د", "پ", "و", "ؤ", "ژ"],
    },
    iw: {
      row1: ["ק", "ר", "א", "ט", "ו", "ן", "ם", "פ", "ש", "ד"],
      row2: ["ג", "כ", "ע", "י", "ח", "ל", "ך", "פ", "ז", "ס"],
      row3: ["ב", "ה", "נ", "מ", "צ", "ת", "ץ"],
    },
  };

  const seoContent: Record<string, string> = {
    en: `<h2>About the English Keyboard</h2><p>Type faster and more accurately with the English keyboard - the world's most widely used QWERTY layout. This virtual keyboard puts every letter, number, and symbol right at your fingertips for typing in English.</p><h3>Features</h3><p>The layout follows the traditional US English key arrangement with all twenty-six letters across three rows, plus a space bar, shift key, and backspace for smooth typing. Supports both uppercase and lowercase letters, numbers, and common punctuation marks.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for English learners, writers, professionals, and anyone who needs a reliable typing tool. Use it to practice touch typing, improve your speed, or simply type when your physical keyboard is unavailable.</p>`,
    zh: `<h2>About the Chinese Keyboard</h2><p>Type Chinese characters with ease using the Chinese keyboard, designed for pinyin input. This virtual keyboard follows a QWERTY layout optimized for Mandarin Chinese text entry, allowing you to input pinyin combinations that convert to Chinese characters.</p><h3>Features</h3><p>Includes all twenty-six Latin letters for standard pinyin representation of Mandarin syllables. Supports tone mark input and works seamlessly with common Chinese typing methods for Simplified Chinese characters.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Chinese language students, native speakers living abroad, and professionals communicating in Chinese. The responsive layout works on any screen size, perfect for mobile and tablet use.</p>`,
    hi: `<h2>About the Hindi Keyboard</h2><p>Type in Devanagari script with the Hindi keyboard, featuring the complete set of Hindi consonants and vowels. Arranges Hindi characters in the traditional InScript layout with ka (क), kha (ख), ga (ग), and all other Hindi letters organized for intuitive typing.</p><h3>Features</h3><p>Includes all thirteen Hindi vowels (स्वर) and thirty-three consonants (व्यंजन), plus common conjunct characters. Supports both independent vowels and vowel signs (matras) that attach to consonants.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Hindi speakers, students learning the language, and journalists writing in Hindi. Practice your Hindi typing skills or communicate with Hindi-speaking friends and family.</p>`,
    es: `<h2>About the Spanish Keyboard</h2><p>Type in Spanish with the Spanish QWERTY keyboard that includes all special Spanish characters. Features the distinctive ñ (eñe) key alongside accented vowels like á, é, í, ó, and ú, plus the inverted question mark (¿) and inverted exclamation mark (¡).</p><h3>Features</h3><p>Follows the standard Spanish QWERTY arrangement used across Spain and Latin America, making it familiar to native Spanish speakers worldwide.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for bilingual professionals, Spanish language learners, and native speakers who need a visual reference for Spanish-specific characters.</p>`,
    fr: `<h2>About the French Keyboard</h2><p>Type in French with the French AZERTY keyboard, the standard layout used across France and French-speaking regions. Features dedicated keys for accented characters like é, è, ê, ë, à, â, ç, û, ù, ü, ô, and œ.</p><h3>Features</h3><p>The unique AZERTY arrangement places A where Q is on QWERTY and Z where W is. Includes French ligatures and the Euro sign for complete French typing.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for French language learners, expatriates in French-speaking countries, and native French speakers using a non-French physical keyboard.</p>`,
    ar: `<h2>About the Arabic Keyboard</h2><p>Type in Arabic script from right to left with the Arabic keyboard, featuring the complete set of twenty-eight Arabic letters from alif (ا) to ya (ي). Supports right-to-left text direction for natural Arabic typing.</p><h3>Features</h3><p>Each key displays the native Arabic character covering baa (ب), taa (ت), thaa (ث), jeem (ج), haa (ح), khaa (خ), and all remaining letters of the Arabic alphabet.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Arabic speakers worldwide, students of Arabic, and professionals communicating in Modern Standard Arabic or regional dialects.</p>`,
    bn: `<h2>About the Bengali Keyboard</h2><p>Type in Bengali script with the Bengali keyboard, featuring the complete Bengali alphabet including consonants (ব্যঞ্জনবর্ণ) like ka (ক), kha (খ), ga (গ) and vowels (স্বরবর্ণ) like a (অ), aa (আ), i (ই).</p><h3>Features</h3><p>Includes Bengali numerals and common conjunct characters. The intuitive arrangement helps native speakers and learners find each character quickly.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Bengali authors, students, teachers, and professionals in Bangladesh and West Bengal who need to type in the Bengali language.</p>`,
    ru: `<h2>About the Russian Keyboard</h2><p>Type in Russian with the Russian keyboard, featuring the standard Cyrillic ЙЦУКЕН layout. Displays all thirty-three letters of the Russian alphabet including ten vowels, twenty-one consonants, and the soft sign (ь) and hard sign (ъ).</p><h3>Features</h3><p>Each key shows the native Cyrillic character for easy identification. Organized in the familiar arrangement that Russian speakers know from physical keyboards.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Russian speakers abroad, students learning Russian, and professionals communicating with Russian-speaking colleagues.</p>`,
    pt: `<h2>About the Portuguese Keyboard</h2><p>Type in Portuguese with the Portuguese QWERTY keyboard that includes the cedilla (ç) and accented vowels á, à, â, ã, é, ê, í, ó, ô, õ, and ú essential for correct spelling.</p><h3>Features</h3><p>Follows the standard Portuguese QWERTY arrangement used in both Portugal and Brazil, covering European and Brazilian Portuguese variants.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Portuguese language learners, native speakers using a non-Portuguese keyboard, and professionals in Lusophone markets.</p>`,
    ur: `<h2>About the Urdu Keyboard</h2><p>Type in Urdu script from right to left with the Urdu keyboard, featuring the extended Perso-Arabic alphabet with all thirty-eight characters from alif (ا) to ye (ی).</p><h3>Features</h3><p>Includes additional Urdu-specific letters such as pe (پ), te (ٹ), che (چ), ddal (ڈ), arr (ڑ), zhe (ژ), and gaf (گ). Supports right-to-left text direction.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Urdu speakers, students of the language, and professionals in Pakistan and India who need to type in the Urdu script.</p>`,
    de: `<h2>About the German Keyboard</h2><p>Type in German with the German QWERTZ keyboard, the standard layout in Germany, Austria, and Switzerland. Features dedicated keys for umlauts (ä, ö, ü) and the sharp s (ß).</p><h3>Features</h3><p>Distinctive QWERTZ arrangement where Z and Y are swapped compared to QWERTY. Follows the standard German T2 keyboard specification.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for German language learners, native German speakers using a non-German keyboard, and professionals working with German texts.</p>`,
    ja: `<h2>About the Japanese Keyboard</h2><p>Type in Japanese with the Japanese keyboard, designed for romaji input that converts to Japanese kana and kanji. Type combinations like "ka" to produce か or "shi" to produce し.</p><h3>Features</h3><p>Supports both hiragana (ひらがな) and katakana (カタカナ) character sets, plus kanji (漢字) through standard input methods. Uses the Hepburn romanization system.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Japanese language students, native speakers traveling abroad, and professionals communicating in Japanese without a physical Japanese keyboard.</p>`,
    ko: `<h2>About the Korean Keyboard</h2><p>Type in Korean with the Korean keyboard, featuring the standard Hangul (한글) Dubeolsik (두벌식) layout. Consonants (자음) are on the left and vowels (모음) on the right.</p><h3>Features</h3><p>Includes fourteen basic consonants, five double consonants, ten basic vowels, and eleven compound vowels. Allows efficient typing of Hangul syllables with batchim (final consonants).</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Korean language learners, K-pop and K-drama enthusiasts, Korean speakers abroad, and professionals communicating in Korean.</p>`,
    it: `<h2>About the Italian Keyboard</h2><p>Type in Italian with the Italian QWERTY keyboard featuring accented letters: à, è, é, ì, ò, and ù that appear frequently in Italian vocabulary.</p><h3>Features</h3><p>Follows the standard Italian QWERTY arrangement. Grave accent (à, è, ì, ò, ù) and acute accent (é) are crucial for distinguishing meaning and stress in Italian.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Italian language students, native speakers needing a visual reference, travelers to Italy, and professionals working with Italian documents.</p>`,
    tr: `<h2>About the Turkish Keyboard</h2><p>Type in Turkish with the Turkish QWERTY keyboard featuring Turkish-specific characters: undotted ı, dotted i, ö, ü, ç, ş, and ğ (yumuşak ge).</p><h3>Features</h3><p>Follows the standard Turkish Q keyboard (Q Klavye) arrangement. Supports the İ (capital dotted i) and I (capital undotted i) distinction unique to Turkish.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Turkish speakers abroad, students learning Turkish, and professionals communicating in Turkish markets.</p>`,
    nl: `<h2>About the Dutch Keyboard</h2><p>Type in Dutch with the Dutch QWERTY keyboard, optimized for the Netherlands, Belgium (Flanders), and Suriname. Includes accented characters like ë, é, è, ê and the ij digraph.</p><h3>Features</h3><p>US International layout provides convenient access to the diaeresis (trema) used for vowel separation in words like coëfficiënt.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Dutch language learners, expats in the Netherlands, and native Dutch speakers who need an on-screen reference.</p>`,
    pl: `<h2>About the Polish Keyboard</h2><p>Type in Polish with the Polish programmer QWERTY layout featuring all nine diacritical characters: ą, ć, ę, ł, ń, ó, ś, ź, and ż.</p><h3>Features</h3><p>Follows the Polish QWERTY arrangement commonly used in Poland. Right Alt key (AltGr) provides access to Polish characters.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Polish speakers abroad, students of Polish as a second language, and professionals working with Polish texts.</p>`,
    sv: `<h2>About the Swedish Keyboard</h2><p>Type in Swedish with the Swedish QWERTY keyboard featuring the three extra letters: å, ä, and ö. These distinct letters appear at the end of the Swedish alphabet.</p><h3>Features</h3><p>Follows the standard Swedish QWERTY arrangement used throughout Sweden and Swedish-speaking parts of Finland.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Swedish language learners, Swedish speakers abroad, travelers visiting Scandinavia, and professionals communicating with Swedish clients.</p>`,
    th: `<h2>About the Thai Keyboard</h2><p>Type in Thai script with the Thai keyboard, featuring the standard Ket Manee (แกะมานี) layout. Displays all forty-four Thai consonants (พยัญชนะ), fifteen vowel symbols, four tone marks, and Thai numerals.</p><h3>Features</h3><p>Supports proper Thai text entry with correct vowel placement above, below, before, and after consonants, plus tone mark positioning.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Thai language learners, Thai speakers abroad, and professionals working in Thailand. Works on both desktop and mobile.</p>`,
    vi: `<h2>About the Vietnamese Keyboard</h2><p>Type in Vietnamese with the Vietnamese QWERTY keyboard supporting all Vietnamese characters with diacritical marks: ă, â, đ, ê, ô, ơ, ư, plus all five tone marks.</p><h3>Features</h3><p>Follows the standard Vietnamese QWERTY arrangement (Telex). The Latin script with diacritical marks represents the six tones of Vietnamese.</p><h3>Who Should Use This Keyboard</h3><p>Ideal for Vietnamese speakers abroad, students of Vietnamese, and professionals working in Vietnam.</p>`,
    id: `<h2>About the Indonesian Keyboard</h2><p>Type in Indonesian with the standard QWERTY layout for Bahasa Indonesia. Uses the Latin alphabet without special diacritical marks for straightforward typing.</p><h3>Features</h3><p>Standard US QWERTY arrangement. Indonesian has consistent phonetic spelling, making typing straightforward once you know pronunciation rules.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Indonesian language learners, expats in Indonesia, and professionals working in the Indonesian market.</p>`,
    ms: `<h2>About the Malay Keyboard</h2><p>Type in Malay with the standard QWERTY layout for Bahasa Melayu, the national language of Malaysia and Brunei. Uses the Latin alphabet (Rumi script) without special diacritical marks.</p><h3>Features</h3><p>Standard QWERTY arrangement. Malay uses consistent phonetic spelling, making typing straightforward and intuitive.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Malay language learners, expats in Malaysia, and professionals working in the Malaysian market.</p>`,
    tl: `<h2>About the Tagalog Keyboard</h2><p>Type in Tagalog with the standard QWERTY layout for the Filipino language. Includes the Filipino letters ñ and ng essential for proper Tagalog spelling.</p><h3>Features</h3><p>Standard US QWERTY arrangement with support for Spanish loanwords containing ñ. The modern Filipino alphabet has twenty-eight letters.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Tagalog language learners, Filipino speakers abroad (OFWs), and professionals working in the Philippines.</p>`,
    ro: `<h2>About the Romanian Keyboard</h2><p>Type in Romanian with the Romanian QWERTY layout featuring five special characters: ă (a with breve), â (a with circumflex), î (i with circumflex), ș (s with comma below), and ț (t with comma below).</p><h3>Features</h3><p>Follows the Romanian QWERTY (Programmer's) arrangement used in Romania and Moldova. These diacritical marks are essential for correct Romanian spelling.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Romanian speakers abroad, students of Romanian, and professionals working with Romanian documents.</p>`,
    hu: `<h2>About the Hungarian Keyboard</h2><p>Type in Hungarian with the Hungarian QWERTZ layout featuring extensive diacritical marks: á, é, í, ó, ö, ő, ú, ü, ű, and long variants. The Hungarian alphabet has forty-four letters.</p><h3>Features</h3><p>QWERTZ arrangement places Z next to Y. Includes short and long vowel pairs (a/á, e/é, i/í, o/ó, ö/ő, u/ú, ü/ű).</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Hungarian speakers abroad, students of Hungarian, and professionals working in Hungary.</p>`,
    cs: `<h2>About the Czech Keyboard</h2><p>Type in Czech with the Czech QWERTZ layout featuring extensive diacritical marks: á, č, ď, é, ě, í, ň, ó, ř, š, ť, ú, ů, ý, and ž. The letter ř is unique to Czech.</p><h3>Features</h3><p>Diacritical marks include acute accent (čárka), caron (háček), and ring (kroužek). QWERTZ arrangement is standard for Czech typing.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Czech speakers abroad, students of Czech, and professionals in the Czech Republic.</p>`,
    el: `<h2>About the Greek Keyboard</h2><p>Type in Greek with the standard Greek keyboard layout. Displays all twenty-four Greek letters from alpha (Α α) through omega (Ω ω), including seven vowels and seventeen consonants.</p><h3>Features</h3><p>Supports monotonic Greek with proper accent (τόνος) placement and diaeresis (διαίρεσις) for vowel separation. Sigma appears in both word-internal (σ) and word-final (ς) forms.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Greek language students, Greek speakers abroad, academics studying Hellenic literature, and travelers to Greece.</p>`,
    he: `<h2>About the Hebrew Keyboard</h2><p>Type in Hebrew from right to left with the Hebrew keyboard. Displays all twenty-two letters from aleph (א) to tav (ת), including five final letter forms (ך, ם, ן, ף, ץ).</p><h3>Features</h3><p>Supports right-to-left text direction for natural Hebrew typing. Follows the standard Hebrew keyboard arrangement used in Israel.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Hebrew language students, Israeli speakers abroad, scholars of Jewish texts, and professionals working in Israel.</p>`,
    da: `<h2>About the Danish Keyboard</h2><p>Type in Danish with the Danish QWERTY layout featuring three extra letters: æ, ø, and å. These separate letters appear at the end of the Danish alphabet after z.</p><h3>Features</h3><p>Follows the standard Danish QWERTY arrangement used throughout Denmark, Greenland, and the Faroe Islands.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Danish language learners, Danish speakers abroad, and professionals working with Danish clients.</p>`,
    fi: `<h2>About the Finnish Keyboard</h2><p>Type in Finnish with the Finnish QWERTY layout featuring å, ä, and ö. The Finnish alphabet has twenty-nine letters with ä and ö as essential vowels.</p><h3>Features</h3><p>Follows the standard Finnish QWERTY arrangement. Supports the rich vowel harmony system requiring proper use of front vowels (ä, ö, y) and back vowels (a, o, u).</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Finnish language learners, Finnish speakers abroad, and professionals working with Finnish clients.</p>`,
    nb: `<h2>About the Norwegian Keyboard</h2><p>Type in Norwegian with the Norwegian QWERTY layout featuring three extra letters: æ, ø, and å. These separate letters appear at the end of the alphabet.</p><h3>Features</h3><p>Follows the standard Norwegian QWERTY arrangement used throughout Norway for both Bokmål and Nynorsk.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Norwegian language learners, Norwegian speakers abroad, and professionals working in the Norwegian market.</p>`,
    uk: `<h2>About the Ukrainian Keyboard</h2><p>Type in Ukrainian with the Ukrainian Cyrillic ЙЦУКЕН layout. Displays all thirty-three letters of the Ukrainian alphabet including unique letters: і, ї, є, and ґ.</p><h3>Features</h3><p>Includes complete set of vowels (а, е, є, и, і, ї, о, у, ю, я) and consonants, plus the soft sign (ь).</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Ukrainian speakers abroad, students of Ukrainian, and professionals working in Ukraine.</p>`,
    ka: `<h2>About the Georgian Keyboard</h2><p>Type in Georgian with the standard Georgian QWERTY layout (Mkhedruli script). Displays all thirty-three letters of the modern Georgian alphabet (მხედრული).</p><h3>Features</h3><p>The Georgian script is unicase (no capital/lowercase distinction) with distinctive rounded letterforms. Follows QWERTY pattern with Georgian characters mapped to similar-sounding Latin keys.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Georgian language learners, Georgian speakers abroad, and professionals working in Georgia.</p>`,
    hy: `<h2>About the Armenian Keyboard</h2><p>Type in Armenian with the standard Armenian QWERTY layout. Displays all thirty-nine letters including seven vowels and thirty-two consonants.</p><h3>Features</h3><p>The Armenian script, created by Mesrop Mashtots in 405 AD, is one of the world's original alphabets. Supports both uppercase and lowercase Armenian letters.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Armenian language learners, Armenian speakers in the global diaspora, and professionals working in Armenia.</p>`,
    az: `<h2>About the Azerbaijani Keyboard</h2><p>Type in Azerbaijani with the Latin-script QWERTY layout. Includes nine special letters: ə (schwa), ğ, ı, ö, ş, ü, and ç.</p><h3>Features</h3><p>Follows the standard Azerbaijani QWERTY (Q Klavye) arrangement. The Latin alphabet was reintroduced after the Soviet era as the official script.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Azerbaijani language learners, Azerbaijani speakers abroad, and professionals working in Azerbaijan.</p>`,
    kk: `<h2>About the Kazakh Keyboard</h2><p>Type in Kazakh with the Cyrillic layout featuring forty-two letters including nine Kazakh-specific: ә, ғ, қ, ң, ө, ұ, ү, һ, і.</p><h3>Features</h3><p>Standard Kazakh Cyrillic keyboard arrangement. The language is transitioning to Latin script but Cyrillic remains widely used.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Kazakh language learners, Kazakh speakers abroad, and professionals working in Kazakhstan.</p>`,
    am: `<h2>About the Amharic Keyboard</h2><p>Type in Amharic with the standard Geez (Fidel) script layout. Displays the Amharic syllabary (ፊደል) where each character represents a consonant-vowel combination.</p><h3>Features</h3><p>The script has over 250 basic characters organized by consonant series across seven vowel orders (ä, u, i, a, e, ə, o).</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Amharic language learners, Ethiopian speakers abroad, and professionals working in Ethiopia.</p>`,
    sw: `<h2>About the Swahili Keyboard</h2><p>Type in Swahili with the standard QWERTY layout for Kiswahili, the most widely spoken African language. Uses the Latin alphabet with highly phonetic spelling.</p><h3>Features</h3><p>Standard QWERTY arrangement. Swahili has been influenced by Arabic, Persian, Portuguese, German, and English, with each letter representing one sound.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Swahili language learners, expats in East Africa, and professionals working in the African market.</p>`,
    ha: `<h2>About the Hausa Keyboard</h2><p>Type in Hausa with the Hausa QWERTY layout featuring special characters including glottalized consonants: ɓ (b with hook), ɗ (d with hook), and ƙ (k with hook).</p><h3>Features</h3><p>Written in Latin script (Boko) with a rich system of representing distinctive sounds. One of the most widely spoken African languages with over seventy million speakers.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Hausa language learners, Hausa speakers abroad, and professionals working in West Africa.</p>`,
    fa: `<h2>About the Persian Keyboard</h2><p>Type in Persian (Farsi) from right to left with the Persian keyboard featuring the Perso-Arabic script. Displays all thirty-two letters plus four additional Persian letters: pe (پ), che (چ), zhe (ژ), and gaf (گ).</p><h3>Features</h3><p>Supports right-to-left text direction. Follows the standard Persian keyboard arrangement used in Iran.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Persian language learners, Iranian speakers abroad, and professionals working in Iran or Afghanistan.</p>`,
    iw: `<h2>About the Hebrew Keyboard</h2><p>Type in Hebrew from right to left with the Hebrew keyboard. Displays all twenty-two letters from aleph (א) to tav (ת), including five final letter forms (ך, ם, ן, ף, ץ).</p><h3>Features</h3><p>Supports right-to-left text direction for natural Hebrew typing. Follows the standard Hebrew keyboard arrangement used in Israel.</p><h3>Who Should Use This Keyboard</h3><p>Perfect for Hebrew language students, Israeli speakers abroad, scholars of Jewish texts, and professionals working in Israel.</p>`,
  };

  const faqContent: Record<string, { question: string; answer: string }[]> = {
    en: [
      { question: "How do I use the English keyboard?", answer: "Simply click or tap the keys on the virtual keyboard to type. The standard QWERTY layout works just like a physical English keyboard. Use the shift key for uppercase letters and the space bar for spaces." },
      { question: "Is this English keyboard free to use?", answer: "Yes, it is completely free to use in your browser with no downloads or installations required." },
      { question: "What keyboard layout does it use?", answer: "It uses the standard US English QWERTY layout with all twenty-six letters, numbers, and common punctuation marks." },
    ],
    zh: [
      { question: "How do I type Chinese characters?", answer: "Type pinyin using the Latin letters on the keyboard. For example, type 'ni' and then select the character 你 from the input method. The keyboard supports standard pinyin input for Simplified Chinese characters." },
      { question: "Is this Chinese keyboard free?", answer: "Yes, it is completely free with no downloads or installations required." },
      { question: "Can I type traditional Chinese characters?", answer: "The keyboard supports Simplified Chinese characters through pinyin input. The QWERTY layout provides all Latin letters needed for pinyin representation." },
    ],
    hi: [
      { question: "How do I type in Hindi?", answer: "Click the Devanagari characters on the virtual keyboard. The layout follows the standard InScript arrangement with Hindi consonants and vowels organized intuitively." },
      { question: "Does this keyboard include all Hindi characters?", answer: "Yes, it includes all thirteen Hindi vowels (स्वर) and thirty-three consonants (व्यंजन), plus common conjunct characters." },
      { question: "Is this Hindi keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    es: [
      { question: "How do I type the Spanish ñ?", answer: "Click the Ñ key located on the keyboard. The layout includes dedicated keys for ñ and all accented Spanish vowels like á, é, í, ó, and ú." },
      { question: "Does this keyboard include inverted punctuation?", answer: "Yes, it includes both the inverted question mark (¿) and inverted exclamation mark (¡) essential for proper Spanish writing." },
      { question: "Is this Spanish keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads or installations required." },
    ],
    fr: [
      { question: "How do I type French accents?", answer: "Click the accented keys directly on the AZERTY keyboard. The layout includes dedicated keys for é, è, ê, ë, à, â, ç, û, ù, ü, ô, and œ." },
      { question: "What is the difference between AZERTY and QWERTY?", answer: "AZERTY places A where Q is on QWERTY, Z where W is, and includes dedicated keys for French accented characters. It is the standard layout in France and French-speaking regions." },
      { question: "Is this French keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ar: [
      { question: "How do I type in Arabic?", answer: "Click the Arabic letters on the virtual keyboard. The keyboard supports right-to-left text direction for natural Arabic typing." },
      { question: "Does this keyboard include all Arabic letters?", answer: "Yes, it includes all twenty-eight letters of the Arabic alphabet from alif (ا) to ya (ي)." },
      { question: "Is this Arabic keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    bn: [
      { question: "How do I type in Bengali?", answer: "Click the Bengali characters on the virtual keyboard. The layout includes all Bengali consonants (ব্যঞ্জনবর্ণ) and vowels (স্বরবর্ণ)." },
      { question: "Does this keyboard include Bengali numerals?", answer: "Yes, it includes Bengali numerals along with the full Bengali character set." },
      { question: "Is this Bengali keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ru: [
      { question: "How do I type in Russian?", answer: "Click the Cyrillic letters on the virtual keyboard. The ЙЦУКЕН layout follows the standard Russian keyboard arrangement." },
      { question: "Does this keyboard include all Russian letters?", answer: "Yes, it includes all thirty-three letters of the Russian alphabet including vowels, consonants, and the soft and hard signs." },
      { question: "Is this Russian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    pt: [
      { question: "How do I type Portuguese characters?", answer: "Click the accented keys on the keyboard. The layout includes ç and all accented vowels: á, à, â, ã, é, ê, í, ó, ô, õ, and ú." },
      { question: "Does this work for Brazilian Portuguese?", answer: "Yes, the keyboard follows the standard Portuguese QWERTY arrangement used in both Portugal and Brazil." },
      { question: "Is this Portuguese keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ur: [
      { question: "How do I type in Urdu?", answer: "Click the Urdu characters on the virtual keyboard. The keyboard supports right-to-left text direction with the complete Urdu alphabet." },
      { question: "Does this include all Urdu letters?", answer: "Yes, it includes all thirty-eight Urdu characters including pe (پ), te (ٹ), che (چ), and gaf (گ)." },
      { question: "Is this Urdu keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    de: [
      { question: "How do I type German umlauts?", answer: "Click the ä, ö, ü keys directly on the keyboard. The QWERTZ layout includes dedicated keys for all German umlauts and the ß (Eszett)." },
      { question: "What is QWERTZ layout?", answer: "QWERTZ is the standard German keyboard layout where Z and Y positions are swapped compared to QWERTY, with dedicated keys for umlauts." },
      { question: "Is this German keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ja: [
      { question: "How do I type in Japanese?", answer: "Type romaji (Latin letters) and the keyboard converts your input to Japanese kana. For example, type 'ka' to produce か." },
      { question: "Does this support kanji characters?", answer: "The keyboard supports hiragana, katakana, and provides access to kanji characters through standard Japanese input methods." },
      { question: "Is this Japanese keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ko: [
      { question: "How do I type in Korean?", answer: "Click the Hangul (한글) characters on the virtual keyboard. Consonants are on the left side and vowels on the right side in the Dubeolsik layout." },
      { question: "What is the Dubeolsik layout?", answer: "Dubeolsik (두벌식) is the standard Korean keyboard layout where consonants occupy the left half and vowels the right half of the keyboard." },
      { question: "Is this Korean keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    it: [
      { question: "How do I type Italian accents?", answer: "Click the accented keys directly on the keyboard. The layout includes à, è, é, ì, ò, and ù." },
      { question: "Does this include all Italian special characters?", answer: "Yes, it includes all Italian accented vowels needed for proper Italian spelling." },
      { question: "Is this Italian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    tr: [
      { question: "How do I type Turkish characters?", answer: "Click the Turkish-specific keys: ı, i, ö, ü, ç, ş, and ğ. The QWERTY layout includes all special Turkish letters." },
      { question: "What is the difference between dotted and undotted i?", answer: "Turkish has both dotted i (i/İ) and undotted ı (ı/I) representing distinct vowel sounds. This keyboard includes both." },
      { question: "Is this Turkish keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    nl: [
      { question: "How do I type in Dutch?", answer: "Click the keys on the QWERTY keyboard. The layout includes accented characters like ë, é, è, and ê used in Dutch." },
      { question: "Does this include the ij digraph?", answer: "Yes, the keyboard supports typing the ij digraph which is unique to the Dutch language." },
      { question: "Is this Dutch keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    pl: [
      { question: "How do I type Polish characters?", answer: "Click the Polish diacritical keys: ą, ć, ę, ł, ń, ó, ś, ź, and ż. Use AltGr with the corresponding base letter." },
      { question: "Does this include all Polish diacritics?", answer: "Yes, it includes all nine Polish diacritical characters essential for correct Polish orthography." },
      { question: "Is this Polish keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    sv: [
      { question: "How do I type Swedish letters?", answer: "Click the å, ä, and ö keys directly on the keyboard. These are separate letters in the Swedish alphabet." },
      { question: "What is the difference between ä/ö and regular a/o?", answer: "In Swedish, ä and ö are distinct letters that represent different vowel sounds and appear at the end of the alphabet." },
      { question: "Is this Swedish keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    th: [
      { question: "How do I type in Thai?", answer: "Click the Thai characters on the virtual keyboard. The Ket Manee layout includes consonants, vowels, tone marks, and numerals." },
      { question: "Does this keyboard include Thai tone marks?", answer: "Yes, it includes all four Thai tone marks and proper vowel placement above, below, before, and after consonants." },
      { question: "Is this Thai keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    vi: [
      { question: "How do I type Vietnamese characters?", answer: "Click the accented Vietnamese keys including ă, â, đ, ê, ô, ơ, and ư. The keyboard supports all five Vietnamese tone marks." },
      { question: "Does this support all Vietnamese tones?", answer: "Yes, the keyboard supports all six tones of the Vietnamese language with proper diacritical placement." },
      { question: "Is this Vietnamese keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    id: [
      { question: "How do I type in Indonesian?", answer: "Click the keys on the standard QWERTY layout. Indonesian uses the Latin alphabet with no special characters." },
      { question: "Is Indonesian easy to type?", answer: "Yes, Indonesian has highly consistent phonetic spelling using the standard Latin alphabet, making it very straightforward to type." },
      { question: "Is this Indonesian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ms: [
      { question: "How do I type in Malay?", answer: "Click the keys on the standard QWERTY layout. Malay uses the Latin alphabet (Rumi script) with consistent phonetic spelling." },
      { question: "Does this keyboard support Jawi script?", answer: "This keyboard uses the Latin Rumi script, the standard writing system for modern Malay." },
      { question: "Is this Malay keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    tl: [
      { question: "How do I type in Tagalog?", answer: "Click the keys on the standard QWERTY keyboard. The layout includes ñ for Spanish loanwords and supports the ng digraph." },
      { question: "Does this support Filipino language typing?", answer: "Yes, Tagalog is the basis of the Filipino national language and this keyboard includes all twenty-eight letters of the modern Filipino alphabet." },
      { question: "Is this Tagalog keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ro: [
      { question: "How do I type Romanian characters?", answer: "Click the special Romanian keys: ă, â, î, ș, and ț. These five diacritical marks are essential for correct Romanian spelling." },
      { question: "What is the difference between â and î?", answer: "Both represent the same sound in Romanian. Î is used at the beginning and end of words, while â is used in the middle." },
      { question: "Is this Romanian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    hu: [
      { question: "How do I type Hungarian characters?", answer: "Click the accented Hungarian keys: á, é, í, ó, ö, ő, ú, ü, and ű. The QWERTZ layout includes short and long vowel pairs." },
      { question: "How many letters does Hungarian have?", answer: "The Hungarian alphabet has forty-four letters including short and long vowel pairs and consonant digraphs." },
      { question: "Is this Hungarian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    cs: [
      { question: "How do I type Czech characters?", answer: "Click the Czech diacritical keys: á, č, ď, é, ě, í, ň, ó, ř, š, ť, ú, ů, ý, and ž." },
      { question: "What is unique about the Czech letter ř?", answer: "The letter ř is unique to the Czech language among all world languages and represents a raised alveolar non-sonorant trill." },
      { question: "Is this Czech keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    el: [
      { question: "How do I type in Greek?", answer: "Click the Greek letters on the virtual keyboard. The layout includes all twenty-four letters from alpha to omega." },
      { question: "Does this support monotonic or polytonic Greek?", answer: "The keyboard supports monotonic Greek with proper accent (τόνος) placement as used in modern Greek." },
      { question: "Is this Greek keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    he: [
      { question: "How do I type in Hebrew?", answer: "Click the Hebrew letters on the virtual keyboard. The keyboard supports right-to-left text direction with all twenty-two Hebrew letters." },
      { question: "Does this include final letter forms?", answer: "Yes, it includes all five final letter forms: kaf sofit (ך), mem sofit (ם), nun sofit (ן), pe sofit (ף), and tsadi sofit (ץ)." },
      { question: "Is this Hebrew keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    da: [
      { question: "How do I type Danish letters?", answer: "Click the æ, ø, and å keys directly on the keyboard. These are separate letters in the Danish alphabet." },
      { question: "What is special about Danish vowels?", answer: "Danish has æ, ø, and å as distinct letters that appear after z in the alphabet and represent unique Danish vowel sounds." },
      { question: "Is this Danish keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    fi: [
      { question: "How do I type Finnish letters?", answer: "Click the ä and ö keys on the keyboard. These essential vowels distinguish meaning in Finnish words." },
      { question: "Does Finnish have vowel harmony?", answer: "Yes, Finnish has a rich vowel harmony system requiring proper use of front vowels (ä, ö, y) and back vowels (a, o, u)." },
      { question: "Is this Finnish keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    nb: [
      { question: "How do I type Norwegian letters?", answer: "Click the æ, ø, and å keys directly on the keyboard. These are separate letters in the Norwegian alphabet." },
      { question: "Does this support both Bokmål and Nynorsk?", answer: "Yes, the keyboard works for both written standards of Norwegian using the same character set." },
      { question: "Is this Norwegian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    uk: [
      { question: "How do I type in Ukrainian?", answer: "Click the Cyrillic letters on the virtual keyboard. The ЙЦУКЕН layout includes all thirty-three Ukrainian letters." },
      { question: "What letters are unique to Ukrainian?", answer: "Ukrainian has four unique letters not found in Russian: і, ї, є, and ґ." },
      { question: "Is this Ukrainian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ka: [
      { question: "How do I type in Georgian?", answer: "Click the Georgian (მხედრული) characters on the virtual keyboard. The layout follows the standard Georgian QWERTY arrangement." },
      { question: "Does Georgian have uppercase and lowercase?", answer: "No, the modern Georgian script (Mkhedruli) is unicase with no capital or lowercase distinction." },
      { question: "Is this Georgian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    hy: [
      { question: "How do I type in Armenian?", answer: "Click the Armenian letters on the virtual keyboard. The layout includes all thirty-nine letters of the Armenian alphabet." },
      { question: "How old is the Armenian alphabet?", answer: "The Armenian alphabet was created by Mesrop Mashtots in 405 AD and is one of the world's oldest alphabets still in use." },
      { question: "Is this Armenian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    az: [
      { question: "How do I type in Azerbaijani?", answer: "Click the Latin-script keys including special letters: ə, ğ, ı, ö, ş, ü, and ç." },
      { question: "Does Azerbaijani use Latin or Cyrillic script?", answer: "Azerbaijani officially uses the Latin alphabet, which was reintroduced after the Soviet era." },
      { question: "Is this Azerbaijani keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    kk: [
      { question: "How do I type in Kazakh?", answer: "Click the Cyrillic keys on the virtual keyboard. The layout includes nine Kazakh-specific letters not found in Russian." },
      { question: "Is Kazakh transitioning to Latin script?", answer: "Yes, Kazakhstan has plans to transition from Cyrillic to Latin script, but Cyrillic remains the dominant writing system." },
      { question: "Is this Kazakh keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    am: [
      { question: "How do I type in Amharic?", answer: "Click the Fidel (ፊደል) characters on the virtual keyboard. Each character represents a consonant-vowel combination." },
      { question: "How many characters does Amharic have?", answer: "The Amharic syllabary has over 250 basic characters organized across seven vowel orders." },
      { question: "Is this Amharic keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    sw: [
      { question: "How do I type in Swahili?", answer: "Click the keys on the standard QWERTY layout. Swahili uses the Latin alphabet with highly phonetic spelling." },
      { question: "Is Swahili easy to type?", answer: "Yes, Swahili has highly phonetic spelling where each letter represents one sound, making it very straightforward to type." },
      { question: "Is this Swahili keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    ha: [
      { question: "How do I type Hausa characters?", answer: "Click the special Hausa keys including ɓ (b with hook), ɗ (d with hook), and ƙ (k with hook)." },
      { question: "What script does Hausa use?", answer: "Hausa uses the Latin script (Boko) as its standard writing system with additional characters for unique sounds." },
      { question: "Is this Hausa keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    fa: [
      { question: "How do I type in Persian?", answer: "Click the Persian letters on the virtual keyboard. The keyboard supports right-to-left text direction with all thirty-two Persian letters." },
      { question: "What letters does Persian add to Arabic?", answer: "Persian adds four letters to the Arabic alphabet: pe (پ), che (چ), zhe (ژ), and gaf (گ)." },
      { question: "Is this Persian keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
    iw: [
      { question: "How do I type in Hebrew?", answer: "Click the Hebrew letters on the virtual keyboard. The keyboard supports right-to-left text direction with all twenty-two Hebrew letters." },
      { question: "Does this include final letter forms?", answer: "Yes, it includes all five final letter forms: kaf sofit (ך), mem sofit (ם), nun sofit (ן), pe sofit (ף), and tsadi sofit (ץ)." },
      { question: "Is this Hebrew keyboard free?", answer: "Yes, it is completely free to use in your browser with no downloads required." },
    ],
  };

  for (const lang of languages) {
    if (keyboardData[lang.code]) {
      await prisma.layout.create({
        data: {
          languageCode: lang.code,
          keyMap: keyboardData[lang.code],
          seoContent: seoContent[lang.code] || null,
          faqContent: faqContent[lang.code] || null,
        },
      });
      console.log(`Seeded keyboard layout for: ${lang.name} (${lang.code})`);
    }
  }

  // ── Seed Matrix Mesh: Tools ────────────────────────────
  await prisma.tool.deleteMany();
  await prisma.cityTool.deleteMany();
  await prisma.countryTool.deleteMany();
  await prisma.languageTool.deleteMany();

  const tools = await Promise.all([
    { slug: "world-clock", name: "World Clock", category: "time", path: "/time/world-clock", sortOrder: 1 },
    { slug: "timezone-converter", name: "Timezone Converter", category: "time", path: "/time/timezone-converter", sortOrder: 2 },
    { slug: "meeting-planner", name: "Meeting Planner", category: "time", path: "/time/meeting-planner", sortOrder: 3 },
    { slug: "duration-calculator", name: "Duration Calculator", category: "date", path: "/date/duration-calculator", sortOrder: 4 },
    { slug: "age-calculator", name: "Age Calculator", category: "date", path: "/date/age-calculator", sortOrder: 5 },
    { slug: "business-days", name: "Business Days", category: "date", path: "/date/business-days", sortOrder: 6 },
    { slug: "unit-converter", name: "Unit Converter", category: "converters", path: "/converters/unit", sortOrder: 7 },
    { slug: "currency-converter", name: "Currency Converter", category: "converters", path: "/converters/currency", sortOrder: 8 },
    { slug: "temperature-converter", name: "Temperature Converter", category: "converters", path: "/converters/temperature", sortOrder: 9 },
    { slug: "finance-calculator", name: "Finance Calculator", category: "calculators", path: "/calculators/finance", sortOrder: 10 },
    { slug: "health-calculator", name: "Health Calculator", category: "calculators", path: "/calculators/health", sortOrder: 11 },
    { slug: "math-calculator", name: "Math Calculator", category: "calculators", path: "/calculators/math", sortOrder: 12 },
    { slug: "education-calculator", name: "Education Calculator", category: "calculators", path: "/calculators/education", sortOrder: 13 },
    { slug: "moon-phase", name: "Moon Phase", category: "astronomy", path: "/astronomy/moon-phase", sortOrder: 14 },
    { slug: "weather", name: "Weather", category: "weather", path: "/weather", sortOrder: 15 },
    { slug: "keyboards", name: "Keyboards", category: "keyboards", path: "/keyboards", sortOrder: 16 },
    { slug: "languages", name: "Languages", category: "languages", path: "/languages", sortOrder: 17 },
  ].map(t => prisma.tool.create({ data: t })));
  console.log(`Seeded ${tools.length} tools.`);

  // ── Seed CountryTool relationships ────────────────────
  const toolMap = new Map(tools.map(t => [t.slug, t.id]));

  const geoCoreTools = ["world-clock", "timezone-converter", "weather", "currency-converter", "unit-converter", "moon-phase", "languages", "keyboards"];
  const dateTools = ["duration-calculator", "age-calculator", "business-days"];
  const calcTools = ["finance-calculator", "health-calculator", "math-calculator", "education-calculator"];

  let countryToolCount = 0;
  for (const country of countries) {
    const toolSlugs = [...geoCoreTools, ...dateTools, ...calcTools];
    for (const slug of toolSlugs) {
      const tid = toolMap.get(slug);
      if (tid) {
        await prisma.countryTool.create({ data: { countryCode: country.code, toolId: tid } });
        countryToolCount++;
      }
    }
  }
  console.log(`Seeded ${countryToolCount} country-tool links across ${countries.length} countries.`);

  // ── Seed LanguageTool relationships ──────────────────
  let langToolCount = 0;
  for (const lang of languages) {
    for (const slug of ["keyboards", "languages"]) {
      const tid = toolMap.get(slug);
      if (tid) {
        await prisma.languageTool.create({ data: { langCode: lang.code, toolId: tid } });
        langToolCount++;
      }
    }
  }
  console.log(`Seeded ${langToolCount} language-tool links across ${languages.length} languages.`);

  // ── Seed CityTool relationships (top 100 cities by population) ──
  const topCities = [...cities].sort((a, b) => b.population - a.population).slice(0, 100);
  let cityToolCount = 0;
  for (const city of topCities) {
    const cityToolSlugs = ["world-clock", "timezone-converter", "weather", "moon-phase", "duration-calculator", "age-calculator"];
    for (const slug of cityToolSlugs) {
      const tid = toolMap.get(slug);
      if (tid) {
        await prisma.cityTool.create({ data: { citySlug: city.slug, toolId: tid } });
        cityToolCount++;
      }
    }
  }
  console.log(`Seeded ${cityToolCount} city-tool links across ${topCities.length} static cities.`);

  // ── Seed CityTool for imported Prisma cities (top 500 by population) ──
  const prismaCities = await prisma.city.findMany({
    orderBy: { population: "desc" },
    take: 500,
  });
  let prismaCityToolCount = 0;
  const toolSlugs = ["world-clock", "timezone-converter", "weather", "moon-phase", "duration-calculator", "age-calculator"];
  for (const pc of prismaCities) {
    for (const slug of toolSlugs) {
      const tid = toolMap.get(slug);
      if (tid) {
        await prisma.cityTool.create({ data: { citySlug: pc.id, toolId: tid } }).catch(() => {});
        prismaCityToolCount++;
      }
    }
  }
  console.log(`Seeded ${prismaCityToolCount} city-tool links across ${prismaCities.length} Prisma cities.`);

  const seeded = Object.keys(keyboardData).length;
  const missing = languages.filter((l) => !keyboardData[l.code]).map((l) => `${l.name} (${l.code})`);
  console.log(`\nSeeded ${seeded} languages.`);
  if (missing.length > 0) {
    console.log(`Missing layouts for: ${missing.join(", ")}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
