import type { Interest, InterestCategory } from '../types';

// Over 130 interests, grouped by 50+ categories.
// Each entry is a tappable tag on the Discover / Profile screens.
export const ALL_INTERESTS: Interest[] = [
  { id: 'int_indie', name: 'Indie Rock', emoji: '🎸', category: 'music' },
  { id: 'int_lofi', name: 'Lofi Beats', emoji: '🎧', category: 'music' },
  { id: 'int_kpop', name: 'K-Pop', emoji: '💿', category: 'music' },
  { id: 'int_jazz', name: 'Jazz Nights', emoji: '🎷', category: 'music' },
  { id: 'int_edm', name: 'EDM Festivals', emoji: '🎛️', category: 'music' },
  { id: 'int_classical', name: 'Classical', emoji: '🎻', category: 'music' },
  { id: 'int_hiphop', name: 'Hip Hop', emoji: '🎤', category: 'music' },
  { id: 'int_vinyl', name: 'Vinyl Collecting', emoji: '🪩', category: 'music' },

  { id: 'int_a24', name: 'A24 Movies', emoji: '🎬', category: 'movies' },
  { id: 'int_ghibli', name: 'Studio Ghibli', emoji: '🐉', category: 'movies' },
  { id: 'int_scifi', name: 'Sci-Fi Films', emoji: '🚀', category: 'movies' },
  { id: 'int_rom', name: 'Rom-Coms', emoji: '💘', category: 'movies' },
  { id: 'int_noir', name: 'Neo-Noir', emoji: '🕵️', category: 'movies' },
  { id: 'int_marvel', name: 'Marvel/DC', emoji: '🦸', category: 'movies' },
  { id: 'int_bollywood', name: 'Bollywood', emoji: '💃', category: 'movies' },
  { id: 'int_documentaries', name: 'Documentaries', emoji: '🎥', category: 'movies' },

  { id: 'int_sushi', name: 'Sushi Nights', emoji: '🍣', category: 'food' },
  { id: 'int_ramen', name: 'Ramen', emoji: '🍜', category: 'food' },
  { id: 'int_pizza', name: 'Wood-Fire Pizza', emoji: '🍕', category: 'food' },
  { id: 'int_tacos', name: 'Taco Tuesdays', emoji: '🌮', category: 'food' },
  { id: 'int_vegan', name: 'Plant-Based', emoji: '🥗', category: 'food' },
  { id: 'int_streetfood', name: 'Street Food', emoji: '🌭', category: 'food' },
  { id: 'int_biryani', name: 'Biryani Obsession', emoji: '🍛', category: 'food' },
  { id: 'int_dosa', name: 'Masala Dosa', emoji: '🥞', category: 'food' },
  { id: 'int_matcha', name: 'Matcha', emoji: '🍵', category: 'food' },
  { id: 'int_brunch', name: 'Sunday Brunch', emoji: '🥞', category: 'food' },

  { id: 'int_iceland', name: 'Iceland', emoji: '🏔️', category: 'travel' },
  { id: 'int_goa', name: 'Goa Weekends', emoji: '🏖️', category: 'travel' },
  { id: 'int_kashmir', name: 'Kashmir Valleys', emoji: '🌲', category: 'travel' },
  { id: 'int_tokyo', name: 'Tokyo Alleys', emoji: '🗼', category: 'travel' },
  { id: 'int_paris', name: 'Paris Walks', emoji: '🗼', category: 'travel' },
  { id: 'int_roadtrip', name: 'Road Trips', emoji: '🚗', category: 'travel' },
  { id: 'int_backpacking', name: 'Backpacking', emoji: '🎒', category: 'travel' },
  { id: 'int_campervan', name: 'Campervan Life', emoji: '🚐', category: 'travel' },

  { id: 'int_football', name: 'Football', emoji: '⚽', category: 'sports' },
  { id: 'int_cricket', name: 'Cricket', emoji: '🏏', category: 'sports' },
  { id: 'int_basketball', name: 'Basketball', emoji: '🏀', category: 'sports' },
  { id: 'int_tennis', name: 'Tennis', emoji: '🎾', category: 'sports' },
  { id: 'int_f1', name: 'Formula 1', emoji: '🏎️', category: 'sports' },
  { id: 'int_badminton', name: 'Badminton', emoji: '🏸', category: 'sports' },

  { id: 'int_gym', name: 'Gym', emoji: '🏋️', category: 'fitness' },
  { id: 'int_crossfit', name: 'CrossFit', emoji: '💪', category: 'fitness' },
  { id: 'int_pilates', name: 'Pilates', emoji: '🤸', category: 'fitness' },
  { id: 'int_boxing', name: 'Boxing', emoji: '🥊', category: 'fitness' },
  { id: 'int_hiit', name: 'HIIT', emoji: '🔥', category: 'fitness' },
  { id: 'int_marathon', name: 'Marathon Training', emoji: '🏃', category: 'fitness' },

  { id: 'int_painting', name: 'Painting', emoji: '🎨', category: 'art' },
  { id: 'int_sketching', name: 'Sketching', emoji: '✏️', category: 'art' },
  { id: 'int_museums', name: 'Museum Hops', emoji: '🏛️', category: 'art' },
  { id: 'int_pottery', name: 'Pottery', emoji: '🏺', category: 'art' },
  { id: 'int_calligraphy', name: 'Calligraphy', emoji: '🖋️', category: 'art' },

  { id: 'int_fantasy', name: 'Fantasy Novels', emoji: '🐉', category: 'reading' },
  { id: 'int_poetry', name: 'Poetry', emoji: '📖', category: 'reading' },
  { id: 'int_scifi_books', name: 'Sci-Fi Books', emoji: '📚', category: 'reading' },
  { id: 'int_manga', name: 'Manga', emoji: '📖', category: 'reading' },
  { id: 'int_memoirs', name: 'Memoirs', emoji: '📘', category: 'reading' },

  { id: 'int_valorant', name: 'Valorant', emoji: '🎮', category: 'gaming' },
  { id: 'int_minecraft', name: 'Minecraft', emoji: '⛏️', category: 'gaming' },
  { id: 'int_ff', name: 'Final Fantasy', emoji: '🗡️', category: 'gaming' },
  { id: 'int_elden', name: 'Elden Ring', emoji: '⚔️', category: 'gaming' },
  { id: 'int_csgo', name: 'Counter-Strike', emoji: '🔫', category: 'gaming' },
  { id: 'int_switch', name: 'Nintendo Switch', emoji: '🎮', category: 'gaming' },

  { id: 'int_swe', name: 'Software Dev', emoji: '💻', category: 'tech' },
  { id: 'int_react', name: 'React / RN', emoji: '⚛️', category: 'tech' },
  { id: 'int_ai', name: 'AI & ML', emoji: '🤖', category: 'ai' },
  { id: 'int_crypto', name: 'Crypto', emoji: '🪙', category: 'crypto' },
  { id: 'int_startups', name: 'Startups', emoji: '🚀', category: 'startups' },
  { id: 'int_design', name: 'Product Design', emoji: '🎨', category: 'design' },

  { id: 'int_dogs', name: 'Dog Lover', emoji: '🐶', category: 'pets' },
  { id: 'int_cats', name: 'Cat Whisperer', emoji: '🐱', category: 'pets' },
  { id: 'int_aquarium', name: 'Aquariums', emoji: '🐠', category: 'pets' },
  { id: 'int_birds', name: 'Birdwatching', emoji: '🦜', category: 'nature' },
  { id: 'int_plants', name: 'Plant Parent', emoji: '🪴', category: 'nature' },
  { id: 'int_hiking', name: 'Hiking', emoji: '🥾', category: 'hiking' },
  { id: 'int_camping', name: 'Camping', emoji: '🏕️', category: 'outdoor' },

  { id: 'int_meditation', name: 'Meditation', emoji: '🧘', category: 'meditation' },
  { id: 'int_yoga', name: 'Yoga', emoji: '🧘‍♀️', category: 'yoga' },
  { id: 'int_journaling', name: 'Journaling', emoji: '📓', category: 'wellness' },
  { id: 'int_breathwork', name: 'Breathwork', emoji: '🌬️', category: 'wellness' },
  { id: 'int_astrology', name: 'Astrology', emoji: '✨', category: 'spirituality' },
  { id: 'int_tarot', name: 'Tarot', emoji: '🔮', category: 'spirituality' },

  { id: 'int_streetstyle', name: 'Streetwear', emoji: '🧢', category: 'fashion' },
  { id: 'int_vintage', name: 'Vintage Fits', emoji: '🧥', category: 'fashion' },
  { id: 'int_thrifting', name: 'Thrifting', emoji: '👚', category: 'fashion' },

  { id: 'int_speakeasy', name: 'Speakeasies', emoji: '🥃', category: 'nightlife' },
  { id: 'int_karaoke', name: 'Karaoke', emoji: '🎤', category: 'nightlife' },
  { id: 'int_rave', name: 'Raves', emoji: '🪩', category: 'nightlife' },

  { id: 'int_film_photo', name: 'Film Photography', emoji: '📷', category: 'photography' },
  { id: 'int_drone', name: 'Drone Flights', emoji: '🛸', category: 'photography' },
  { id: 'int_street_photo', name: 'Street Photo', emoji: '📸', category: 'photography' },

  { id: 'int_baking', name: 'Baking', emoji: '🧁', category: 'cooking' },
  { id: 'int_sourdough', name: 'Sourdough', emoji: '🍞', category: 'cooking' },
  { id: 'int_homechef', name: 'Home Chef', emoji: '👩‍🍳', category: 'cooking' },

  { id: 'int_salsa', name: 'Salsa', emoji: '💃', category: 'dance' },
  { id: 'int_kathak', name: 'Kathak', emoji: '👣', category: 'dance' },
  { id: 'int_hiphop_dance', name: 'Hip Hop Dance', emoji: '🕺', category: 'dance' },

  { id: 'int_french', name: 'Learning French', emoji: '🇫🇷', category: 'languages' },
  { id: 'int_japanese', name: 'Learning Japanese', emoji: '🇯🇵', category: 'languages' },
  { id: 'int_spanish', name: 'Learning Spanish', emoji: '🇪🇸', category: 'languages' },

  { id: 'int_ngo', name: 'Volunteering', emoji: '🤝', category: 'volunteering' },
  { id: 'int_climate', name: 'Climate Action', emoji: '🌍', category: 'volunteering' },

  { id: 'int_cars', name: 'Car Enthusiast', emoji: '🚗', category: 'cars' },
  { id: 'int_motorcycles', name: 'Motorcycles', emoji: '🏍️', category: 'cars' },

  { id: 'int_bgg', name: 'Board Games', emoji: '🎲', category: 'board-games' },
  { id: 'int_ttrpg', name: 'D&D / TTRPG', emoji: '🐉', category: 'board-games' },
  { id: 'int_chess', name: 'Chess', emoji: '♟️', category: 'board-games' },

  { id: 'int_coffee_snob', name: 'Specialty Coffee', emoji: '☕', category: 'coffee' },
  { id: 'int_espresso', name: 'Espresso Lover', emoji: '☕', category: 'coffee' },
  { id: 'int_chai', name: 'Masala Chai', emoji: '🫖', category: 'tea' },
  { id: 'int_matcha_snob', name: 'Matcha Lover', emoji: '🍵', category: 'tea' },
  { id: 'int_wine', name: 'Wine Tasting', emoji: '🍷', category: 'wine' },

  { id: 'int_diy', name: 'DIY & Crafts', emoji: '🧵', category: 'craft' },
  { id: 'int_knitting', name: 'Knitting', emoji: '🧶', category: 'craft' },

  { id: 'int_running', name: 'Running', emoji: '🏃‍♀️', category: 'running' },
  { id: 'int_cycling', name: 'Cycling', emoji: '🚴', category: 'cycling' },
  { id: 'int_swimming', name: 'Swimming', emoji: '🏊', category: 'swimming' },
  { id: 'int_climbing', name: 'Rock Climbing', emoji: '🧗', category: 'climbing' },
  { id: 'int_surfing', name: 'Surfing', emoji: '🏄', category: 'surfing' },
  { id: 'int_skating', name: 'Skateboarding', emoji: '🛹', category: 'skating' },
  { id: 'int_skiing', name: 'Skiing', emoji: '🎿', category: 'skiing' },
  { id: 'int_diving', name: 'Scuba Diving', emoji: '🤿', category: 'diving' },

  { id: 'int_astronomy', name: 'Astronomy', emoji: '🔭', category: 'astronomy' },
  { id: 'int_history', name: 'History Buff', emoji: '📜', category: 'history' },
  { id: 'int_science', name: 'Pop Science', emoji: '🧪', category: 'science' },
  { id: 'int_politics', name: 'Politics', emoji: '🏛️', category: 'politics' },
  { id: 'int_economics', name: 'Economics', emoji: '💱', category: 'economics' },
  { id: 'int_philosophy', name: 'Philosophy', emoji: '🤔', category: 'philosophy' },
  { id: 'int_psychology', name: 'Psychology', emoji: '🧠', category: 'psychology' },
];

export const INTEREST_CATEGORIES: { key: InterestCategory; label: string; emoji: string }[] = [
  { key: 'music', label: 'Music', emoji: '🎵' },
  { key: 'movies', label: 'Movies & TV', emoji: '🎬' },
  { key: 'food', label: 'Food', emoji: '🍜' },
  { key: 'travel', label: 'Travel', emoji: '✈️' },
  { key: 'sports', label: 'Sports', emoji: '🏆' },
  { key: 'fitness', label: 'Fitness', emoji: '🏋️' },
  { key: 'art', label: 'Art', emoji: '🎨' },
  { key: 'reading', label: 'Reading', emoji: '📚' },
  { key: 'gaming', label: 'Gaming', emoji: '🎮' },
  { key: 'tech', label: 'Tech', emoji: '💻' },
  { key: 'ai', label: 'AI', emoji: '🤖' },
  { key: 'crypto', label: 'Crypto', emoji: '🪙' },
  { key: 'startups', label: 'Startups', emoji: '🚀' },
  { key: 'design', label: 'Design', emoji: '🎨' },
  { key: 'pets', label: 'Pets', emoji: '🐾' },
  { key: 'nature', label: 'Nature', emoji: '🌿' },
  { key: 'wellness', label: 'Wellness', emoji: '🧘' },
  { key: 'spirituality', label: 'Spirituality', emoji: '✨' },
  { key: 'fashion', label: 'Fashion', emoji: '👗' },
  { key: 'nightlife', label: 'Nightlife', emoji: '🪩' },
  { key: 'photography', label: 'Photography', emoji: '📷' },
  { key: 'cooking', label: 'Cooking', emoji: '🍳' },
  { key: 'dance', label: 'Dance', emoji: '💃' },
  { key: 'languages', label: 'Languages', emoji: '🗣️' },
  { key: 'volunteering', label: 'Volunteering', emoji: '🤝' },
  { key: 'cars', label: 'Cars', emoji: '🚗' },
  { key: 'outdoor', label: 'Outdoors', emoji: '🏕️' },
  { key: 'board-games', label: 'Board Games', emoji: '🎲' },
  { key: 'coffee', label: 'Coffee', emoji: '☕' },
  { key: 'tea', label: 'Tea', emoji: '🫖' },
  { key: 'wine', label: 'Wine', emoji: '🍷' },
  { key: 'craft', label: 'Craft', emoji: '🧵' },
  { key: 'yoga', label: 'Yoga', emoji: '🧘‍♀️' },
  { key: 'meditation', label: 'Meditation', emoji: '🧘' },
  { key: 'running', label: 'Running', emoji: '🏃‍♀️' },
  { key: 'cycling', label: 'Cycling', emoji: '🚴' },
  { key: 'swimming', label: 'Swimming', emoji: '🏊' },
  { key: 'hiking', label: 'Hiking', emoji: '🥾' },
  { key: 'climbing', label: 'Climbing', emoji: '🧗' },
  { key: 'surfing', label: 'Surfing', emoji: '🏄' },
  { key: 'skating', label: 'Skating', emoji: '🛹' },
  { key: 'skiing', label: 'Skiing', emoji: '🎿' },
  { key: 'diving', label: 'Diving', emoji: '🤿' },
  { key: 'astronomy', label: 'Astronomy', emoji: '🔭' },
  { key: 'history', label: 'History', emoji: '📜' },
  { key: 'science', label: 'Science', emoji: '🧪' },
  { key: 'politics', label: 'Politics', emoji: '🏛️' },
  { key: 'economics', label: 'Economics', emoji: '💱' },
  { key: 'philosophy', label: 'Philosophy', emoji: '🤔' },
  { key: 'psychology', label: 'Psychology', emoji: '🧠' },
];

export const INTERESTS_BY_ID = new Map(ALL_INTERESTS.map((i) => [i.id, i]));

export function interestsByCategory(category: InterestCategory): Interest[] {
  return ALL_INTERESTS.filter((i) => i.category === category);
}

export function randomInterests(count: number, seed: number): Interest[] {
  const arr: Interest[] = [];
  const used = new Set<number>();
  let cursor = Math.abs(seed);
  while (arr.length < count && used.size < ALL_INTERESTS.length) {
    cursor = (cursor * 9301 + 49297) % 233280;
    const idx = cursor % ALL_INTERESTS.length;
    if (!used.has(idx)) {
      used.add(idx);
      arr.push(ALL_INTERESTS[idx]!);
    }
  }
  return arr;
}
