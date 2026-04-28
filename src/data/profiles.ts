import type { Gender, Orientation, Photo, Profile, Zodiac } from '../types';
import { createSeededRandom, seededPick, seededRangeInt, uid } from '../utils/id';
import { randomInterests } from './interests';
import { buildPromptSet } from './prompts';

const FIRST_NAMES_F = [
  'Ananya', 'Isabel', 'Meera', 'Priya', 'Saanvi', 'Tanvi', 'Ira', 'Aarohi', 'Diya', 'Myra',
  'Kiara', 'Nisha', 'Zara', 'Rhea', 'Aditi', 'Sanya', 'Shreya', 'Vanya', 'Aahana', 'Kavya',
  'Naina', 'Ishika', 'Ananya', 'Sophia', 'Olivia', 'Ava', 'Mia', 'Lily', 'Chloe', 'Luna',
  'Emma', 'Nora', 'Aria', 'Ellie', 'Stella', 'Hazel', 'Violet', 'Aurora', 'Layla', 'Maya',
];
const FIRST_NAMES_M = [
  'Arjun', 'Rohan', 'Aditya', 'Kabir', 'Ishaan', 'Aryan', 'Dev', 'Raghav', 'Siddharth', 'Yash',
  'Vihaan', 'Manav', 'Neel', 'Om', 'Parth', 'Reyansh', 'Samar', 'Shaurya', 'Tanmay', 'Viraj',
  'Noah', 'Liam', 'Ethan', 'Leo', 'Miles', 'Jude', 'Finn', 'Ezra', 'Atlas', 'Theo',
  'Kai', 'Mateo', 'Luca', 'Oscar', 'Felix', 'Silas', 'Wyatt', 'Caleb', 'August', 'Rhys',
];
const LAST_NAMES = [
  'Kapoor', 'Mehta', 'Iyer', 'Sharma', 'Khan', 'Rao', 'Nair', 'Patel', 'Gupta', 'Agarwal',
  'Singh', 'Choudhury', 'Malik', 'Reddy', 'Dsouza', 'Fernandes', 'Menon', 'Basu', 'Das', 'Dutta',
  'Roth', 'Vega', 'Park', 'Tan', 'Chen', 'Wilde', 'Bennett', 'Sinclair', 'Brooks', 'Hale',
];

const CITIES = [
  'Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Jaipur', 'Ahmedabad',
  'Goa', 'Chandigarh', 'Kochi', 'Lucknow', 'Indore', 'New York', 'San Francisco', 'Austin',
  'London', 'Berlin', 'Tokyo', 'Seoul', 'Singapore', 'Melbourne', 'Sydney', 'Toronto', 'Paris',
  'Amsterdam', 'Lisbon', 'Bali', 'Bangkok', 'Barcelona', 'Mexico City', 'Buenos Aires', 'Dubai',
];

const JOBS = [
  { job: 'Product Designer', company: 'Notion' },
  { job: 'Software Engineer', company: 'Stripe' },
  { job: 'UX Researcher', company: 'Headspace' },
  { job: 'Neurosurgeon', company: 'Apollo Hospitals' },
  { job: 'Data Scientist', company: 'Razorpay' },
  { job: 'Illustrator', company: 'Freelance' },
  { job: 'Indie Musician', company: 'Self' },
  { job: 'Chef de Partie', company: 'Indian Accent' },
  { job: 'Standup Comic', company: 'Canvas Laugh Club' },
  { job: 'Architect', company: 'Studio Lotus' },
  { job: 'Brand Strategist', company: 'Ogilvy' },
  { job: 'Journalist', company: 'The Ken' },
  { job: 'Game Developer', company: 'Supercell' },
  { job: 'Yoga Instructor', company: 'Soul to Sole' },
  { job: 'Marine Biologist', company: 'CMLRE' },
  { job: 'Climate Researcher', company: 'TERI' },
  { job: 'Startup Founder', company: 'Stealth' },
  { job: 'VC Associate', company: 'Sequoia' },
  { job: 'Film Editor', company: 'Netflix India' },
  { job: 'Poet', company: 'Instagram' },
  { job: 'Pilot', company: 'Vistara' },
  { job: 'Pediatrician', company: 'AIIMS' },
  { job: 'Teacher', company: 'Teach for India' },
  { job: 'Tattoo Artist', company: 'Ink Astronaut' },
  { job: 'Fashion Designer', company: 'Sabyasachi' },
];

const SCHOOLS = [
  'IIT Bombay', 'IIT Delhi', 'IIM Bangalore', 'NIFT Delhi', 'SRCC', 'LSR', 'Stanford',
  'MIT', 'Harvard', 'Oxford', 'Cambridge', 'BITS Pilani', 'Manipal', 'St. Xaviers', 'JNU',
  'Parsons', 'RISD', 'NID Ahmedabad', 'NSD', 'Berklee',
];

const GENDERS: Gender[] = ['female', 'male', 'nonbinary', 'other'];
const ORIENTATIONS: Orientation[] = ['straight', 'bi', 'pan', 'gay', 'lesbian', 'ace'];
const ZODIACS: Zodiac[] = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
];
const DRINKING = ['never', 'socially', 'often'] as const;
const SMOKING = ['never', 'socially', 'often'] as const;
const LANGS = ['English', 'Hindi', 'Tamil', 'Telugu', 'Marathi', 'Bengali', 'French', 'Spanish', 'Japanese', 'Korean'];

const BIO_SEEDS: string[] = [
  'Bibliophile. Coffee snob. Will discuss obscure history at midnight.',
  'Dogs > people, but I’ll make an exception for you.',
  'Half engineer, half poet, full-time overthinker.',
  'Trying to visit every ramen shop in the city. Judge me kindly.',
  'Sunsets, surf breaks, and stupid puns.',
  'Looking for someone who texts back and owns plants.',
  'Startup founder who still sleeps 8 hours. The trick is chai.',
  'I make playlists like I make eye contact — intensely and with theme.',
  'Will trade bad jokes for better ones.',
  'Runs on spreadsheets and sourdough.',
  'Former biologist, current illustrator, future beekeeper.',
  'Midnight cook. I bake when I’m anxious. I’m always anxious.',
  'If you love your job and your dentist, we’ll get along.',
  'I can speak 4 languages but still forget your birthday.',
  'The person your mom texts about.',
  'Lover of small, well-made things. Including myself.',
  'Ask me about my improv troupe or my great-grandmother.',
  'I came here to pet someone’s dog, honestly.',
  'Three types of tired: good tired, bad tired, and this tired.',
  'Reading the same book since 2019, thanks for asking.',
  'Not here for anything casual unless it’s my outfit.',
  'Designer by day, home barista by weekend.',
  'My entire personality is “cousin from abroad”.',
  'Half-marathoner, half-napper.',
  'Obsessed with typography, thunderstorms, and spicy mango.',
  'I will bring you chai in bed and a spreadsheet for the weekend.',
  'Always down for art galleries, bad movies, or good arguments.',
  'Big fan of being wrong about the right things.',
  'Talk to me about food trucks and spacecraft.',
  'Looking for a partner in crime. Actual crime. Kidding. (Sort of.)',
];

function photoUri(seed: number): string {
  // Picsum is deterministic via seed & dimensions, no auth required, works on device & web.
  return `https://picsum.photos/seed/datex_${seed}/900/1200`;
}

function buildPhotos(profileSeed: number, count: number): Photo[] {
  const rng = createSeededRandom(profileSeed);
  const photos: Photo[] = [];
  for (let i = 0; i < count; i += 1) {
    const seed = seededRangeInt(rng, 1, 99999);
    photos.push({
      id: `${profileSeed}_photo_${i}`,
      uri: photoUri(seed * 7 + i),
      width: 900,
      height: 1200,
      caption: ['Rooftop brunch', 'Sunday morning', 'Last summer', 'Airbnb garden', 'That one festival', 'My dog, not me'][i % 6],
      takenAt: `2025-0${((i % 9) + 1)}-1${(i % 9)}`,
      tags: [seededPick(rng, ['sunset', 'brunch', 'hike', 'book', 'art', 'concert', 'travel', 'pet'])],
    });
  }
  return photos;
}

export function generateProfile(seed: number): Profile {
  const rng = createSeededRandom(seed);
  const gender = seededPick(rng, GENDERS);
  const orientation = seededPick(rng, ORIENTATIONS);
  const useFemaleName = gender === 'female' || (gender === 'nonbinary' && rng() > 0.5);
  const first = seededPick(rng, useFemaleName ? FIRST_NAMES_F : FIRST_NAMES_M);
  const last = seededPick(rng, LAST_NAMES);
  const age = seededRangeInt(rng, 21, 39);
  const city = seededPick(rng, CITIES);
  const jobEntry = seededPick(rng, JOBS);
  const school = seededPick(rng, SCHOOLS);
  const zodiac = seededPick(rng, ZODIACS);
  const photos = buildPhotos(seed, seededRangeInt(rng, 4, 7));
  const interests = randomInterests(seededRangeInt(rng, 5, 9), seed);
  const prompts = buildPromptSet(seed, 3).map((p, i) => ({
    id: `${seed}_prompt_${i}`,
    question: p.question,
    answer: p.answer,
  }));
  const bio = seededPick(rng, BIO_SEEDS);
  const distanceMiles = seededRangeInt(rng, 1, 95);
  const height = seededRangeInt(rng, 155, 195);
  const verified = rng() > 0.45;
  const premium = rng() > 0.85;
  const superLikedYou = rng() > 0.93;
  const lastActive = rng() > 0.5 ? 'Online now' : `${seededRangeInt(rng, 1, 59)}m ago`;

  return {
    id: `p_${seed}`,
    name: `${first} ${last}`,
    age,
    bio,
    photos,
    interests,
    prompts,
    job: jobEntry.job,
    company: jobEntry.company,
    school,
    distanceMiles,
    city,
    gender,
    orientation,
    zodiac,
    height,
    drinking: seededPick(rng, DRINKING),
    smoking: seededPick(rng, SMOKING),
    languages: [seededPick(rng, LANGS), seededPick(rng, LANGS)].filter((v, i, arr) => arr.indexOf(v) === i),
    verified,
    premium,
    superLikedYou,
    lastActive,
  };
}

// Build a large, stable catalog of profiles.
// 180 profiles gives us a rich feed for Discover + Matches + Inbox.
export const PROFILES: Profile[] = Array.from({ length: 180 }).map((_, i) => generateProfile(i * 31 + 7));

export function getProfileById(id: string): Profile | undefined {
  return PROFILES.find((p) => p.id === id);
}

export function pickProfileBatch(offset: number, size: number): Profile[] {
  const base = offset % PROFILES.length;
  const slice: Profile[] = [];
  for (let i = 0; i < size; i += 1) {
    slice.push(PROFILES[(base + i) % PROFILES.length]!);
  }
  return slice.map((p, i) => ({
    ...p,
    id: `${p.id}_${offset}_${i}`, // ensure unique ids when repeating
  }));
}

export function makeMe(): Profile {
  const base = generateProfile(2024);
  return {
    ...base,
    id: 'me',
    name: 'You',
    age: 27,
    bio: 'Design nerd, matcha loyalist, tiny-plant hoarder. Let’s trade cities.',
    city: 'Mumbai',
    verified: true,
  };
}

// Mark unused import silencers — keep uid to ensure module not tree-shaken.
void uid;
