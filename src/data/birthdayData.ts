import photoClassroomCelebration from '../assets/photos/memory-classroom-celebration.webp';
import photoWarmSmiles from '../assets/photos/memory-warm-smiles.webp';
import photoTogetherAlways from '../assets/photos/memory-together-always.webp';
import photoCampusDays from '../assets/photos/memory-campus-days.webp';

export interface MemoryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  subtitle: string;
  width: number;
  height: number;
  rotation: number;
  tapeSide: 'left' | 'right' | 'center';
  isWide?: boolean;
}

export const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 'celebration',
    src: photoClassroomCelebration,
    alt: 'Classroom celebration with classmates dressed in festive traditional attire smiling together',
    caption: 'Festive Classroom Moments',
    subtitle: 'Traditional colors, laughter, and memories worth keeping',
    width: 1024,
    height: 768,
    rotation: -2.4,
    tapeSide: 'center',
  },
  {
    id: 'warm-smiles',
    src: photoWarmSmiles,
    alt: 'Group selfie with friends smiling warmly in traditional outfits inside the classroom',
    caption: 'All Smiles Together',
    subtitle: 'The kind of warmth that turns ordinary days golden',
    width: 1024,
    height: 768,
    rotation: 2.1,
    tapeSide: 'left',
  },
  {
    id: 'together-always',
    src: photoTogetherAlways,
    alt: 'Joyful full group selfie of college friends celebrating together',
    caption: 'Moments That Stay',
    subtitle: 'Good company, bright faces, and shared milestones',
    width: 1024,
    height: 768,
    rotation: -1.6,
    tapeSide: 'right',
  },
  {
    id: 'campus-days',
    src: photoCampusDays,
    alt: 'Campus photo in front of the classroom whiteboard with a Karnaugh map diagram and smartboard',
    caption: 'Logic, Labs & Bright Minds',
    subtitle: 'B.Tech CSE days — from K-maps to endless possibilities',
    width: 1024,
    height: 460,
    rotation: 1.3,
    tapeSide: 'center',
    isWide: true,
  },
];

export interface SceneItem {
  id: string;
  label: string;
}

export const SCENES: SceneItem[] = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'intro', label: 'Introduction' },
  { id: 'memories', label: 'Memories' },
  { id: 'gift', label: '3D Gift' },
  { id: 'letter', label: 'Letter' },
  { id: 'ending', label: 'Ending' },
];

export const LETTER_SALUTATION = 'Dear Anshika,';

export const LETTER_PARAGRAPHS: string[] = [
  'Happy Birthday!',
  'May this new chapter bring you confidence to chase your dreams, courage for every new challenge, and plenty of little reasons to smile.',
  "Wishing you success in your B.Tech CSE journey, wonderful friendships, exciting opportunities, and memories you'll look back on fondly.",
  'Keep learning, keep growing, and keep being yourself.',
  'Have the loveliest birthday and an amazing year ahead!',
];

export const LETTER_CLOSING = 'With warm wishes ❤️';

export const GIFT_WISH_HIGHLIGHTS = [
  { label: 'Confidence', text: 'to turn bold ideas into reality' },
  { label: 'Curiosity', text: 'that guides every line of code and new discovery' },
  { label: 'Joy', text: 'in the quiet moments and loud celebrations alike' },
];
