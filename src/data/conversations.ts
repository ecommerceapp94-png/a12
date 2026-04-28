import type { ChatMessage, Profile } from '../types';
import { createSeededRandom, seededPick, seededRangeInt } from '../utils/id';

const ICE_BREAKERS = [
  'Okay, your dog is clearly a Virgo 😅',
  'If we do brunch — eggs or bao?',
  'Which song on your profile should I start with?',
  'On a scale of 1 to Sundays, how’s your Sunday?',
  'Plot twist: I also hate small talk. Big talk?',
  'Your third photo → what’s the story?',
  'You look like someone who makes excellent playlists.',
  'We match on matcha. I’m legally obligated to buy you one.',
  'Have you been to the new Japanese place in Bandra?',
  'Truth: you or the golden retriever in photo 4?',
];

const REPLIES = [
  'Hahaha fair enough 😅',
  'Okay now I have to ask — what’s your go-to order?',
  'You had me at the dog photo, honestly.',
  'Brunch yes. Eggs always. Bao depends on the weather.',
  'I’m obsessed with matcha. Please sell me yours immediately.',
  'Plot twist accepted. Big talk it is.',
  'Sunday’s a 7.5/10. Improve it for me.',
  'That photo is from Ladakh, 2023. Whole trip was chaos.',
  'Third photo? It’s me pretending to be outdoorsy.',
  'I literally went there last week. We should compare notes.',
];

const VOICE_DURATIONS = [3, 5, 7, 9, 12, 15, 21, 30, 45];
const GIFS = [
  'https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif',
  'https://media.giphy.com/media/26BRvpPbYT3TX1MY0/giphy.gif',
  'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
  'https://media.giphy.com/media/3oEjI9YElL9l9Kkk3C/giphy.gif',
];

export function seedConversation(profile: Profile, selfId: string, chatSeed: number): ChatMessage[] {
  const rng = createSeededRandom(chatSeed);
  const count = seededRangeInt(rng, 6, 22);
  const messages: ChatMessage[] = [];
  const start = Date.now() - 1000 * 60 * 60 * seededRangeInt(rng, 1, 96);
  for (let i = 0; i < count; i += 1) {
    const fromMe = i % 2 === 0 ? rng() > 0.45 : rng() > 0.55;
    const senderId = fromMe ? selfId : profile.id;
    const receiverId = fromMe ? profile.id : selfId;
    const useVoice = i > 2 && rng() > 0.9;
    const useGif = i > 1 && rng() > 0.93;
    const useImage = i > 1 && rng() > 0.92;
    messages.push({
      id: `msg_${profile.id}_${chatSeed}_${i}`,
      chatId: `chat_${profile.id}`,
      senderId,
      receiverId,
      text: useVoice || useGif || useImage ? undefined : i === 0 ? seededPick(rng, ICE_BREAKERS) : seededPick(rng, REPLIES),
      imageUri: useImage ? `https://picsum.photos/seed/chat_${profile.id}_${i}/600/400` : undefined,
      gifUri: useGif ? seededPick(rng, GIFS) : undefined,
      voiceUri: useVoice ? 'mock://voice.m4a' : undefined,
      voiceDurationSec: useVoice ? seededPick(rng, VOICE_DURATIONS) : undefined,
      timestamp: start + i * 1000 * 60 * seededRangeInt(rng, 3, 45),
      status: i === count - 1 && fromMe ? 'delivered' : fromMe ? 'read' : 'read',
    });
  }
  return messages;
}

export function inboxSeed(profiles: Profile[], selfId: string): Record<string, ChatMessage[]> {
  const out: Record<string, ChatMessage[]> = {};
  profiles.slice(0, 40).forEach((p, idx) => {
    out[`chat_${p.id}`] = seedConversation(p, selfId, idx * 11 + 3);
  });
  return out;
}
