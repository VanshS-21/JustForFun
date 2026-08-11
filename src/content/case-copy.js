export const CHARGES = Object.freeze([
  {
    code: 'A-01',
    title: 'Possession of suspicious quantities of ice cream',
    detail: 'Claims it was “just one scoop.” Investigators remain unconvinced.',
  },
  {
    code: 'A-02',
    title: 'Operating an unlicensed reel distribution network',
    detail: 'Frequency: yes. Operating hours: whenever I unlock my phone. Retirement plan: send even more reels.',
    disclosure: 'Investigator complaint status: secretly loves it.',
  },
  {
    code: 'A-03',
    title: 'Repeated Bandariya behavior',
    detail: 'Evidence is overwhelming. Further explanation would be redundant.',
  },
]);

export const QUESTIONS = Object.freeze({
  iceCream: {
    prompt: 'Could you survive seven days without ice cream?',
    options: { obviously: 'Obviously', 'no-chance': 'No chance' },
    responses: {
      obviously: 'Confidence detected. Evidence not detected.',
      'no-chance': 'Finally, honest testimony.',
    },
  },
  reels: {
    prompt: 'Why do you send so many reels?',
    options: {
      'public-service': 'Public service',
      love: 'Because you love them',
      'cannot-stop': 'I cannot stop',
    },
    responses: {
      'public-service': 'An unlicensed public service.',
      love: 'Accurate. Complaint withdrawn.',
      'cannot-stop': 'Reel dependence confirmed.',
    },
  },
  bandariya: {
    prompt: 'Are you actually a Bandariya?',
    options: { no: 'No', maybe: 'Maybe', absolutely: 'Absolutely' },
    responses: {
      no: 'Denial recorded.',
      maybe: 'Partial confession accepted.',
      absolutely: 'Case closed early.',
    },
  },
});

export const JAIL_MESSAGES = Object.freeze([
  'Rejected: excessive Bandariya activity.',
  'Appeal reviewed by the same biased investigator. Rejected again.',
  'Release approved.',
]);

export const VERDICT = Object.freeze({
  heading: 'GUILTY ON ALL COUNTS',
  sentence: 'Continue sending reels for life, remain obsessed with ice cream, and tolerate being called Bandariyaaaaah forever.',
});

export const SINCERE_ENDING = Object.freeze({
  warning: 'WARNING · SINCERITY DETECTED · SYSTEM MALFUNCTION',
  troll: 'Unfortunately, being this annoying is not grounds for ending a friendship.',
  message: 'Anamika, jokes apart, I’m genuinely grateful for every reel, every ridiculous conversation, and all the chaos you bring into my life. You’ll always be my Bandariyaaaaah, and I’m lucky to call you my best friend.',
  close: 'THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.',
});
