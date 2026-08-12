/* ============================================================================
 * ALL THE JOKES LIVE HERE. Nothing else in the codebase invents copy.
 *
 * LANGUAGE RULE: write the Hinglish two friends actually text in. If it is not
 * a word you would type in a WhatsApp message, it does not go in. The
 * bureaucratic flavour comes from words everyone already knows — case file,
 * evidence, appeal, rejected, guilty, charge sheet — never from formal Hindi.
 * No "vishleshan", no "iqbal-e-jurm", no "pramanik dastavej".
 *
 * HARD BOUNDARIES — do not write copy that touches any of these:
 *   · parents, family, home, "ghar jaana", anyone waiting for her
 *   · cars, driving, accidents, travel by road
 *   · appearance, body, skin, weight — the photos are exhibits, never targets
 * The roast lives entirely on behaviour: ice cream, reels, spelling, being
 * confidently wrong, and threatening violence she cannot physically deliver.
 * ========================================================================= */

export const SUSPECT = Object.freeze({
  name: 'Anamika',
  alias: 'BANDARIYAAAAAH',
  caseNumber: 'BIB/2026/001',
  birthMonth: 'January',
});

export const COVER = Object.freeze({
  label: 'Bandariya Investigation Bureau · Top Secret',
  deck: 'Ek bohot serious jaanch. Ilzaam: ice cream ki lat, din bhar reels, spelling ki bezzati, aur 24 ghante bandar-giri.',
  stamp: 'Bohot Suspicious',
  action: 'File kholo',
});

export const FORENSICS = Object.freeze({
  heading: 'Subject ki pehchaan',
  lines: Object.freeze([
    'Scanning subject...',
    'Facial match: 99.7%',
    'Baaki 0.3%: bhola banne ka drama',
    'Alias origin: UNKNOWN',
    'Investigator ko bhi yaad nahi. Naam bas ek din nikal gaya.',
    'Criminal record: mila (dherr lamba hai)',
    'Threat level: maximum',
  ]),
  identified: 'Subject identified · Bandariyaaaaah',
  dossier: Object.freeze([
    { term: 'Naam', value: 'Bandariyaaaaah' },
    { term: 'Naam kahan se aaya', value: 'Pata nahi. Kisi ko yaad nahi.' },
    { term: 'Rehti kahan hai', value: 'PG mein (urf “jail”). Bahar jaane ki permission: nahi.' },
    { term: 'Sabse badi irony', value: 'Flying school ke andar rehti hai. Udne ki permission phir bhi nahi.' },
    { term: 'Bolti kya hai', value: 'Hindi, Hinglish, aur beech beech mein Bangla (“dherr”)' },
    { term: 'Weakness', value: 'Baskin Robbins' },
    { term: 'Khatra level', value: 'Pyaari hai, phir bhi tension hai' },
  ]),
});

/* Each part marked `redacted: true` becomes a black censor bar that pops open
 * when that charge's Declassify control is pressed. */
export const CHARGES = Object.freeze([
  {
    code: 'A-01',
    title: 'Baskin Robbins ke saath suspicious rishta',
    parts: Object.freeze([
      { text: 'Subject ka kehna hai ki woh sirf ' },
      { text: 'ek chhoti si scoop', redacted: true },
      { text: ' thi. Bureau ke paas iska koi proof nahi, kyunki investigator ne aaj tak ' },
      { text: 'favourite flavour poocha hi nahi', redacted: true },
      { text: '. Ye investigator ki galti hai. Ye bhi record mein jaayega.' },
    ]),
  },
  {
    code: 'A-02',
    title: 'Bina licence reel factory chalana',
    parts: Object.freeze([
      { text: 'Roz ' },
      { text: '50 se zyada', redacted: true },
      { text: ' reels. Bureau ke hisaab se inme se sirf ' },
      { text: 'chhah', redacted: true },
      { text: ' actually funny thi. Baaki sab forward the.' },
    ]),
    disclosure: 'Investigator ki complaint ka status: chupke se pasand karta hai.',
  },
  {
    code: 'A-03',
    title: 'January wali reels ka atank',
    parts: Object.freeze([
      { text: '“January mein paida hue log aise hote hain” — is type ki reels ' },
      { text: 'roz, bina ruke', redacted: true },
      { text: ' bhejna. Bureau ko iska koi ' },
      { text: 'scientific proof nahi mila', redacted: true },
      { text: '. Subject ko farak nahi padta.' },
    ]),
  },
  {
    code: 'A-04',
    title: 'Investigator ki single life ka mazaak',
    parts: Object.freeze([
      { text: 'Subject baar baar investigator ki single life ka mazaak udati hai. Bureau ne paaya ki investigator ' },
      { text: 'bilkul wahi karta hai', redacted: true },
      { text: '. Dono doshi. Case complicated ho gaya.' },
    ]),
  },
  {
    code: 'A-05',
    title: 'Aisi dhamki jo possible hi nahi hai',
    parts: Object.freeze([
      { text: '“Maar dungi” — ye dhamki ab tak ' },
      { text: 'sau baar se zyada', redacted: true },
      { text: ' mil chuki hai. Dono kabhi mile hi nahi. Investigator ne phir bhi har baar ' },
      { text: 'darr ke maan liya', redacted: true },
      { text: '.' },
    ]),
  },
]);

/* The best material in the whole case. The bureau treats her spellings as the
 * official standard, so every "correct" answer is marked wrong. */
export const SPELLING = Object.freeze({
  heading: 'Spelling ke jurm',
  intro: 'Bureau ne subject ki chats check ki. Evidence khud bol raha hai.',
  exhibits: Object.freeze([
    { standard: 'beautiful', bandariya: 'butyPhool' },
    { standard: 'good morning', bandariya: 'gom marning' },
  ]),
  note: 'Subject totla bhi bohot acha bolti hai. Bureau ne haar maan li.',
  verdictLine: 'Bureau ki dictionary ab subject ke hisaab se update kar di gayi hai.',
});

export const QUESTIONS = Object.freeze({
  iceCream: {
    prompt: '7 din bina ice cream ke reh sakti ho?',
    options: { obviously: 'Obviously', 'no-chance': 'Bilkul nahi' },
    responses: {
      obviously: 'Confidence detected. Evidence: zero.',
      'no-chance': 'Finally. Sach bolne ke liye thanks.',
    },
  },
  spelling: {
    prompt: 'Sahi spelling choose karo: “beautiful”',
    options: { correct: 'beautiful', bandariya: 'butyPhool', middle: 'byutiful' },
    responses: {
      correct: 'Galat. Bureau ki official spelling hai: butyPhool.',
      bandariya: 'Sahi. Kyunki dictionary tumne hi likhi hai.',
      middle: 'Galat. Aur ye toh kuch bhi nahi hai.',
    },
  },
  reels: {
    prompt: 'Itni saari reels kyun bhejti ho?',
    options: {
      'public-service': 'Public service hai',
      love: 'Tumhe pasand hai',
      'cannot-stop': 'Main ruk nahi sakti',
    },
    responses: {
      'public-service': 'Ek illegal public service.',
      love: 'Sahi jawab. Complaint wapas.',
      'cannot-stop': 'Reel ki lat confirmed. Koi ilaaj nahi.',
    },
  },
  wrong: {
    prompt: 'Us baar jab tum galat thi — thi ya nahi?',
    options: { right: 'Main sahi thi', always: 'Main hamesha sahi hoon', bad: 'Ye sawaal galat hai' },
    responses: {
      right: 'Bureau agree karta hai. Tum sahi thi.',
      always: 'Bureau bilkul agree karta hai. Record theek kar diya gaya.',
      bad: 'Sawaal wapas. Bureau sorry bolta hai.',
    },
  },
  bandariya: {
    prompt: 'Kya tum sach mein ek Bandariya ho?',
    options: { no: 'Nahi', maybe: 'Shayad', absolutely: 'Bilkul' },
    responses: {
      no: 'Mana kar diya. Kisi ne believe nahi kiya.',
      maybe: 'Aadha jurm kabool kar liya.',
      absolutely: 'Case time se pehle band.',
    },
  },
});

export const JAIL = Object.freeze({
  intro: 'Bahar aane se pehle 3 review baaki hain.',
  labels: Object.freeze(['Bail ki application', 'Appeal karo', 'Last review maango']),
  finalLabel: 'Review khatam',
  messages: Object.freeze([
    'Rejected. Reason: bandar-giri bohot zyada hai.',
    'Appeal usi biased investigator ne padhi. Phir se rejected.',
    'Rihai approved. PG ka gate khul raha hai.',
  ]),
  revocation: 'Rihai cancel. Jeb mein Baskin Robbins ka bill mila.',
  innocenceLabel: 'Main innocent hoon',
  innocenceCaught: 'Nice try. Ab ye bhi evidence mein add ho gaya.',
});

export const PROTEST = Object.freeze({
  heading: 'Last protest',
  promptMotion: 'Phone ko zor se hilao aur apna protest darj karo.',
  promptButton: 'Protest darj karne ke liye button dabao.',
  buttonLabel: 'Protest karo',
  detecting: 'Protest darj ho raha hai...',
  registered: 'Protest darj. Protest reject. Thank you.',
  permissionLabel: 'Sensor access do',
});

export const DELIBERATION = Object.freeze([
  'Baskin Robbins ko call kiya... wo tumhe naam se jaante hain...',
  'Aaj ki reels gin rahe hain... abhi tak gin rahe hain...',
  'Spelling database crash ho gaya. Restart kar rahe hain.',
  'Dhamkiyon ki list kholi... saari abhi tak pending hain...',
  'Bandar-giri level calculate kiya ja raha hai...',
  'Faisla taiyaar hai.',
]);

export const VERDICT = Object.freeze({
  eyebrow: 'Final faisla · Koi appeal nahi',
  stamp: 'Doshi',
  heading: 'Guilty on all counts',
  sentence: 'Saza: zindagi bhar dherr saari reels bhejna, Baskin Robbins se pyaar karte rehna, spelling kabhi theek na karna, aur hamesha Bandariyaaaaah kehlana.',
});

/* Printed in the convict's own spelling. That is the joke — do not "fix" it. */
export const CERTIFICATE = Object.freeze({
  eyebrow: 'Bandariya Investigation Bureau',
  heading: 'Parman Pattr',
  subheading: 'Ye sabit karta hai ki tum doshee ho',
  fields: Object.freeze({
    name: 'Doshee',
    caseNumber: 'Kes number',
    date: 'Dinank',
    answers: 'Kabool kiya',
    sentence: 'Sajaa',
  }),
  sentenceValue: 'Zindagi bhar dosti. Koi parole nahin.',
  disclaimer: 'Is certificate ki spelling doshi ke apne hisaab se likhi gayi hai.',
  footer: 'Skreenshot lekar sabko bhejo.',
});

export const ENDING = Object.freeze({
  glitch: 'Warning · Sincerity detected · System malfunction',
  lines: Object.freeze([
    'Bureau ka system kharab ho gaya hai.',
    'Ab asli baat.',
    'Hum kabhi mile nahi hain. Kabhi baat tak nahi ki.',
    'Do shy log, sirf text par ek dusre ko dhamkate hue.',
    'Aur phir bhi — itna annoying hone ke bawajood...',
  ]),
  headline: '...dosti todi nahi ja sakti. Ye rule hai.',
  address: 'Anamika —',
  message: 'Jokes apart, main sach mein grateful hoon. Har ek reel ke liye, har bewakoofi bhari baat ke liye, har “maar dungi” ke liye, aur us saare chaos ke liye jo tum meri life mein laati ho. Tum hamesha meri Bandariyaaaaah rahogi, aur mujhe khushi hai ki tum meri best friend ho.',
  close: 'Case closed. Dosti closed nahi.',
});
