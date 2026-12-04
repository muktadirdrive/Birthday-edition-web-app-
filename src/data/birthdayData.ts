export interface PolaroidMemory {
  id: string;
  photo: string;
  caption: string;
  date: string;
  location: string;
  note: string;
  tiltClass: string;
}

export interface MagazineTab {
  id: 'story' | 'rituals' | 'highlights';
  label: string;
  kicker: string;
  headline: string;
  lead: string;
  paragraphs: string[];
  quote: string;
  photo: string;
  photoCaption: string;
}

export interface CollagePiece {
  id: string;
  photo: string;
  title: string;
  date: string;
  handwrittenNote: string;
  spanClass: string;
  aspectClass: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  role: 'friend' | 'sweety';
  text: string;
  time: string;
}

export const HERO_PHOTO = '/photos/p1.jpg';
export const HERO_PHOTO_ALT =
  'Sweety in a pink saree with jasmine gajra smiling on a sunlit garden path';
export const INTRO_TRACK_COVER =
  '/assets/aistudio/801326416_17987870868116111_2767242430005145612_n_055f602c.webp';
export const INTRO_TRACK_COVER_ALT =
  'Retro portrait of Sweety in a deep crimson saree beside a vintage Bengali cinema poster';
export const CHAT_AVATAR_PHOTO = '/photos/p4.jpg';
export const CHAT_AVATAR_ALT =
  'Sweety in a black floral top and crimson dupatta smiling outdoors';

export const POLAROID_MEMORIES: PolaroidMemory[] = [
  {
    id: 'm1',
    photo: '/photos/p2.jpg',
    caption: 'Slow coffee mornings',
    date: 'Spring 2025',
    location: 'Corner Table',
    note: 'Nobody makes a random Tuesday morning feel like a mini holiday the way you do.',
    tiltClass: '-rotate-2',
  },
  {
    id: 'm2',
    photo: '/photos/p3.jpg',
    caption: 'Golden hour toasts',
    date: 'Summer 2025',
    location: 'The Rooftop',
    note: 'Five minutes after this frame was taken, everyone was laughing so hard we forgot to eat.',
    tiltClass: 'rotate-2',
  },
  {
    id: 'm3',
    photo: '/photos/p4.jpg',
    caption: 'Marigolds for your desk',
    date: 'Autumn 2025',
    location: 'Sunday Market',
    note: 'You always spot the brightest flowers in the whole stall before anyone else even looks.',
    tiltClass: '-rotate-1',
  },
  {
    id: 'm4',
    photo: '/photos/p5.jpg',
    caption: 'Candlelight & cake',
    date: 'Last Year',
    location: 'Home Kitchen',
    note: 'Here is to another year of warm rooms, late-night talks, and wishes that actually come true.',
    tiltClass: 'rotate-3',
  },
];

export const MAGAZINE_TABS: MagazineTab[] = [
  {
    id: 'story',
    label: 'Feature Story',
    kicker: 'Issue No. 01 · The Sweety Monograph',
    headline: 'The Quiet Magic of Being Sweety',
    lead: 'Some people walk into a room and demand attention; Sweety walks in and makes everyone else feel like they belong there.',
    paragraphs: [
      'Over the past twelve months, every unforgettable afternoon somehow had her fingerprints on it—the spontaneous playlist queue, the extra pastry saved for later, and the effortless warmth that turns ordinary errands into stories.',
      'This special birthday edition celebrates the laughter lines, the fearless curiosity, and the unmistakable grace she brings into every single season.',
    ],
    quote: '“She carries sunlight the way other people carry keys—always close, always ready to open the room.”',
    photo: '/photos/p6.jpg',
    photoCaption: 'Frame 06 · Late afternoon along the coast',
  },
  {
    id: 'rituals',
    label: 'Golden Rituals',
    kicker: 'Chapter II · Everyday Signatures',
    headline: 'Three Things That Define Her Year',
    lead: 'A close look at the little habits that make Sweety unmistakably herself from sunrise to midnight.',
    paragraphs: [
      '01. First-Light Espresso: Never rushed, always paired with good music and a window seat whenever the sun hits just right.',
      '02. Unfiltered Laughter: The kind that starts quietly and ends up convincing the whole table to stay for one more hour.',
      '03. Thoughtful Details: Remembering everyone’s favorite song, small milestone, or coffee order without ever making a show of it.',
    ],
    quote: '“Joy is not something she waits for on weekends; it is built into how she notices the day.”',
    photo: '/photos/p7.jpg',
    photoCaption: 'Frame 07 · Captured in natural golden light',
  },
  {
    id: 'highlights',
    label: 'Looking Ahead',
    kicker: 'Chapter III · The Next Orbit',
    headline: 'Notes For The Year Ahead',
    lead: 'Every birthday marks a fresh blank page—and this next chapter already looks brighter than the last.',
    paragraphs: [
      'More long walks with no strict itinerary. More sunlit breakfasts that turn into afternoon adventures. More bold leaps into the things that make your eyes light up.',
      'Whatever fills the calendar over the next 365 days, know that you are deeply loved, endlessly admired, and always cheered on.',
    ],
    quote: '“To a year as generous, vivid, and luminous as you have always been to everyone around you.”',
    photo: '/photos/p8.jpg',
    photoCaption: 'Frame 08 · Morning table stillness',
  },
];

export const COLLAGE_PIECES: CollagePiece[] = [
  {
    id: 'c1',
    photo: '/photos/p9.jpg',
    title: 'Sunset Cheers',
    date: 'Frame 09',
    handwrittenNote: 'stay golden always',
    spanClass: 'md:col-span-5 md:row-span-2',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'c2',
    photo: '/photos/p10.jpg',
    title: 'Marigold Light',
    date: 'Frame 10',
    handwrittenNote: 'fresh blooms',
    spanClass: 'md:col-span-4 md:row-span-1',
    aspectClass: 'aspect-square md:aspect-[4/3]',
  },
  {
    id: 'c3',
    photo: '/photos/p11.jpg',
    title: 'Warm Candles',
    date: 'Frame 11',
    handwrittenNote: 'make it count',
    spanClass: 'md:col-span-3 md:row-span-1',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'c4',
    photo: '/photos/p12.jpg',
    title: 'Coastal Walk',
    date: 'Frame 12',
    handwrittenNote: 'favorite horizon',
    spanClass: 'md:col-span-7 md:row-span-1',
    aspectClass: 'aspect-[16/9]',
  },
];

export const ID_CARD_DATA = {
  fullName: 'SWEETY',
  handle: '@sweety.edition',
  citizenCode: 'SWT-2026-VIP',
  issuedOn: 'TODAY · BIRTHDAY EDITION',
  status: 'PERMANENTLY CELEBRATED',
  superpower: 'Turning ordinary days into core memories',
  birthright: 'Unlimited cake, zero chores, permanent front-row seat',
  photo: '/photos/p5.jpg',
  photoAlt:
    'Close-up portrait of Sweety in a pink saree and gold jhumkas in front of an arch',
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'From Us',
    role: 'friend',
    text: 'Happy Birthday, Sweety! You made it all the way to the final page of your mini magazine.',
    time: '09:38 AM',
  },
  {
    id: 'msg-2',
    sender: 'From Us',
    role: 'friend',
    text: 'Thank you for every laugh, every late check-in, and every bright memory from this past year.',
    time: '09:39 AM',
  },
  {
    id: 'msg-3',
    sender: 'From Us',
    role: 'friend',
    text: 'Hope today feels warm, unhurried, and completely yours. Tap a reply below or write your own note!',
    time: '09:39 AM',
  },
];

export const QUICK_REPLIES = [
  'Thank you!! Feeling so loved',
  'Wait, I’m actually smiling so hard',
  'Best birthday surprise ever',
];
