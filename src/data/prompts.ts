export const PROMPT_QUESTIONS: string[] = [
  'A shower thought I had recently…',
  'My simple pleasures',
  'The way to win me over is…',
  'I’m weirdly attracted to…',
  'The last show I binged in one weekend',
  'Together, we could…',
  'My most controversial opinion',
  'I go crazy for…',
  'My love language is…',
  'Green flags I look for…',
  'First round’s on me if…',
  'Typical Sunday morning',
  'Dating me is like…',
  'My perfect first date',
  'Two truths and a lie',
  'I take pride in…',
  'I’m looking for…',
  'My biggest red flag is probably…',
  'Ask me about…',
  'A life goal of mine is…',
  'My comfort movie',
  'If loving ___ is wrong, I don’t want to be right',
  'I’m known for…',
  'A random fact I love is…',
  'The key to my heart is…',
  'My most irrational fear is…',
  'I geek out on…',
  'I quote too much from…',
  'My happy place is…',
  'One thing I’ll never do again',
  'My superpower would be…',
  'The last thing that made me laugh',
  'My dream dinner party guests',
  'A book that changed me',
  'Best advice I’ve received',
  'The moment I knew I was an adult',
  'My favorite spot in my city',
  'I would be friends with my pet if…',
  'The most spontaneous thing I’ve done',
  'Best meal I’ve ever had',
  'The song that defines me today',
  'A skill I’m secretly proud of',
  'My go-to karaoke song',
  'What I learned the hard way',
  'My weirdest talent',
  'Three things I couldn’t live without',
  'The compliment that sticks with me',
  'My productivity hack',
  'My favorite decade of music',
  'I’m a sucker for…',
];

export const DEFAULT_ANSWERS: string[] = [
  '…that the mirror is just your phone camera humbling you.',
  'Warm bread, unmade beds, soft rain, and bad handwriting.',
  '…showing me a song you listened to on repeat at 16.',
  'Soft confidence + a very specific niche obsession.',
  'A K-drama I promised I wouldn’t cry to (and then did).',
  'Drag our dogs to every pet-friendly café in the city.',
  'Cold pasta is a love language.',
  'Tiny secondhand bookstores with handwritten staff picks.',
  'Quality time, then sending each other unhinged memes.',
  'Replies in full sentences. Low drama. Owns a plant that’s alive.',
  '…you bring me a story instead of a pickup line.',
  'Coffee, newspaper, a soft-boiled egg, a cat I don’t own.',
  '…a really patient tour of my favorite brain corners.',
  'A wine walk, then stealing fries from each other.',
  'I can juggle. I’ve met a llama. I hate coffee mornings.',
  'Building tiny internet things that make one person laugh.',
  'Someone who still gets excited about ordinary things.',
  'Oversharing after 10pm in a group chat I opened by mistake.',
  'Mountains, machine learning, or midnight hotline cafés.',
  'Walking across a bridge I designed — any kind.',
  'Before Sunrise, obviously. Don’t come for me.',
  '…strong espresso and slow jazz, I guess I’m just wrong.',
  'Opening jars, defending villains, and over-seasoning things.',
  'Otters hold hands while sleeping so they don’t drift apart.',
  '…a playlist where you introduce me to songs I’ll love.',
  'Empty parking lots at night with no signal.',
  'Climate tech, competitive trivia, and bread science.',
  'Succession. Any excuse. “You can’t make a Tomelette…”',
  'The last corner of a bookstore on a Tuesday afternoon.',
  'Replying to emails between 11pm and 2am.',
  'Stopping time to reread books the first time, forever.',
  'A meme of a capybara looking profoundly disappointed.',
  'Anthony Bourdain, Lin-Manuel Miranda, Anoushka Shankar.',
  '“The Midnight Library” — reset my whole year.',
  '“You will not regret the risks you took for love.”',
  'The day I fixed my own bike chain in the rain.',
  'The hidden staircase at Kala Ghoda, no one goes there.',
  '…he started paying half the rent. He will not.',
  'Booked a solo trip to Ladakh 12 hours before takeoff.',
  'Curd rice at a roadside dhaba outside Coimbatore.',
  'Golden hour — Kacey Musgraves (sorry, obvious).',
  'I can taste cilantro-soap on the very first sip.',
  '“Mr. Brightside,” every single time.',
  'Don’t text “we need to talk” as a teaser.',
  'I can whistle with my fingers. Loud.',
  'Audiobooks, good earbuds, a spouse-grade water bottle.',
  '“You’re the easiest person to be around.”',
  'Mondays are for admin. No calls before 11.',
  '90s R&B. Forever. No notes.',
  'Someone with a very specific, very weird hobby.',
];

export interface PromptSeed {
  question: string;
  answer: string;
}

export function buildPromptSet(seed: number, count = 3): PromptSeed[] {
  const out: PromptSeed[] = [];
  const used = new Set<number>();
  let cursor = seed;
  while (out.length < count && used.size < PROMPT_QUESTIONS.length) {
    cursor = (cursor * 1103515245 + 12345) % 2147483647;
    const idx = Math.abs(cursor) % PROMPT_QUESTIONS.length;
    if (used.has(idx)) continue;
    used.add(idx);
    const aIdx = (idx + Math.abs(cursor) % DEFAULT_ANSWERS.length) % DEFAULT_ANSWERS.length;
    out.push({
      question: PROMPT_QUESTIONS[idx]!,
      answer: DEFAULT_ANSWERS[aIdx]!,
    });
  }
  return out;
}
