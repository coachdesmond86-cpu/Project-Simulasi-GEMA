export type CountryId =
  | 'malaysia'
  | 'japan'
  | 'uk'
  | 'italy'
  | 'egypt'
  | 'australia';

export type VisualKey =
  | 'nasi-lemak'
  | 'twin-towers'
  | 'sushi-chopsticks'
  | 'mount-fuji'
  | 'fish-chips'
  | 'big-ben'
  | 'pizza'
  | 'leaning-tower'
  | 'pyramids'
  | 'camel-sphinx'
  | 'kangaroo'
  | 'opera-house';

export interface TextSegment {
  text: string;
  kind?: 'country' | 'nationality';
}

export interface CountryInfo {
  id: CountryId;
  name: string;
  nationality: string;
  bmName: string;
  bmNationality: string;
  stampTitle: string;
  bmStampTitle: string;
  stampColor: string;
  passportSlotVisual: VisualKey;
}

export interface SuitcaseClue {
  id: string;
  countryId: CountryId;
  category: 'Food' | 'Landmark' | 'Culture';
  bmCategory: string;
  visual: VisualKey;
  itemName: string;
  bmItemName: string;
  prompt: string;
  bmPrompt: string;
  celebration: TextSegment[];
  celebrationSpeech: string;
  bmCelebration: string;
  distractorIds: [CountryId, CountryId];
}

export interface PassportChallenge {
  id: string;
  countryId: CountryId;
  visual: VisualKey;
  clueSentence: string;
  bmClueSentence: string;
  celebration: TextSegment[];
  celebrationSpeech: string;
  bmCelebration: string;
}

export const COUNTRIES: CountryInfo[] = [
  {
    id: 'malaysia',
    name: 'Malaysia',
    nationality: 'Malaysian',
    bmName: 'Malaysia',
    bmNationality: 'Rakyat Malaysia',
    stampTitle: 'KUALA LUMPUR',
    bmStampTitle: 'Cop Malaysia',
    stampColor: '#1D4ED8',
    passportSlotVisual: 'twin-towers',
  },
  {
    id: 'japan',
    name: 'Japan',
    nationality: 'Japanese',
    bmName: 'Jepun',
    bmNationality: 'Rakyat Jepun',
    stampTitle: 'TOKYO · JAPAN',
    bmStampTitle: 'Cop Jepun',
    stampColor: '#DC2626',
    passportSlotVisual: 'mount-fuji',
  },
  {
    id: 'uk',
    name: 'United Kingdom',
    nationality: 'British',
    bmName: 'United Kingdom',
    bmNationality: 'Rakyat British',
    stampTitle: 'LONDON · UK',
    bmStampTitle: 'Cop United Kingdom',
    stampColor: '#1E40AF',
    passportSlotVisual: 'big-ben',
  },
  {
    id: 'italy',
    name: 'Italy',
    nationality: 'Italian',
    bmName: 'Itali',
    bmNationality: 'Rakyat Itali',
    stampTitle: 'ROME · ITALY',
    bmStampTitle: 'Cop Itali',
    stampColor: '#059669',
    passportSlotVisual: 'pizza',
  },
  {
    id: 'egypt',
    name: 'Egypt',
    nationality: 'Egyptian',
    bmName: 'Mesir',
    bmNationality: 'Rakyat Mesir',
    stampTitle: 'CAIRO · EGYPT',
    bmStampTitle: 'Cop Mesir',
    stampColor: '#D97706',
    passportSlotVisual: 'pyramids',
  },
  {
    id: 'australia',
    name: 'Australia',
    nationality: 'Australian',
    bmName: 'Australia',
    bmNationality: 'Rakyat Australia',
    stampTitle: 'SYDNEY · AUS',
    bmStampTitle: 'Cop Australia',
    stampColor: '#0D9488',
    passportSlotVisual: 'kangaroo',
  },
];

export const COUNTRY_MAP: Record<CountryId, CountryInfo> = COUNTRIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<CountryId, CountryInfo>
);

export const SUITCASE_CLUES: SuitcaseClue[] = [
  {
    id: 'clue-pizza',
    countryId: 'italy',
    category: 'Food',
    bmCategory: 'Makanan',
    visual: 'pizza',
    itemName: 'Hot Cheesy Pizza',
    bmItemName: 'Piza Berkeju Panas',
    prompt: 'I am round, cheesy, and baked in a hot oven.',
    bmPrompt: 'Saya bulat, berkeju, dan dibakar di dalam ketuhar panas.',
    celebration: [
      { text: 'Pizza is from ' },
      { text: 'Italy', kind: 'country' },
      { text: '! It is ' },
      { text: 'Italian', kind: 'nationality' },
      { text: ' food.' },
    ],
    celebrationSpeech: 'Pizza is from Italy! It is Italian food.',
    bmCelebration: 'Piza berasal dari Itali! Ia adalah makanan Itali.',
    distractorIds: ['japan', 'malaysia'],
  },
  {
    id: 'clue-nasi-lemak',
    countryId: 'malaysia',
    category: 'Food',
    bmCategory: 'Makanan',
    visual: 'nasi-lemak',
    itemName: 'Nasi Lemak',
    bmItemName: 'Nasi Lemak',
    prompt: 'I am fragrant rice with spicy sambal, egg, and cucumber.',
    bmPrompt: 'Saya nasi wangi dengan sambal pedas, telur, dan timun.',
    celebration: [
      { text: 'Nasi Lemak is from ' },
      { text: 'Malaysia', kind: 'country' },
      { text: '! It is ' },
      { text: 'Malaysian', kind: 'nationality' },
      { text: ' food.' },
    ],
    celebrationSpeech: 'Nasi Lemak is from Malaysia! It is Malaysian food.',
    bmCelebration: 'Nasi Lemak berasal dari Malaysia! Ia adalah makanan Malaysia.',
    distractorIds: ['egypt', 'italy'],
  },
  {
    id: 'clue-sushi',
    countryId: 'japan',
    category: 'Food',
    bmCategory: 'Makanan',
    visual: 'sushi-chopsticks',
    itemName: 'Sushi & Chopsticks',
    bmItemName: 'Sushi & Penyepit',
    prompt: 'People eat this rice roll using two wooden chopsticks.',
    bmPrompt: 'Orang makan gulungan nasi ini menggunakan dua batang penyepit kayu.',
    celebration: [
      { text: 'Sushi is from ' },
      { text: 'Japan', kind: 'country' },
      { text: '! It is ' },
      { text: 'Japanese', kind: 'nationality' },
      { text: ' food.' },
    ],
    celebrationSpeech: 'Sushi is from Japan! It is Japanese food.',
    bmCelebration: 'Sushi berasal dari Jepun! Ia adalah makanan Jepun.',
    distractorIds: ['uk', 'australia'],
  },
  {
    id: 'clue-pyramids',
    countryId: 'egypt',
    category: 'Landmark',
    bmCategory: 'Mercu Tanda',
    visual: 'pyramids',
    itemName: 'Giant Pyramids',
    bmItemName: 'Piramid Gergasi',
    prompt: 'I am a giant stone triangle standing in the hot desert.',
    bmPrompt: 'Saya segi tiga batu gergasi yang berdiri di padang pasir panas.',
    celebration: [
      { text: 'The Pyramids are in ' },
      { text: 'Egypt', kind: 'country' },
      { text: '! They are ' },
      { text: 'Egyptian', kind: 'nationality' },
      { text: ' landmarks.' },
    ],
    celebrationSpeech: 'The Pyramids are in Egypt! They are Egyptian landmarks.',
    bmCelebration: 'Piramid berada di Mesir! Ia adalah mercu tanda Mesir.',
    distractorIds: ['italy', 'uk'],
  },
  {
    id: 'clue-kangaroo',
    countryId: 'australia',
    category: 'Culture',
    bmCategory: 'Haiwan & Budaya',
    visual: 'kangaroo',
    itemName: 'Hopping Kangaroo',
    bmItemName: 'Kanggaru Melompat',
    prompt: 'I hop fast and carry my baby inside a warm pouch.',
    bmPrompt: 'Saya melompat laju dan membawa anak di dalam kantung.',
    celebration: [
      { text: 'Kangaroos live in ' },
      { text: 'Australia', kind: 'country' },
      { text: '! They are ' },
      { text: 'Australian', kind: 'nationality' },
      { text: ' animals.' },
    ],
    celebrationSpeech: 'Kangaroos live in Australia! They are Australian animals.',
    bmCelebration: 'Kanggaru tinggal di Australia! Ia adalah haiwan Australia.',
    distractorIds: ['malaysia', 'egypt'],
  },
  {
    id: 'clue-big-ben',
    countryId: 'uk',
    category: 'Landmark',
    bmCategory: 'Mercu Tanda',
    visual: 'big-ben',
    itemName: 'Big Ben & Red Bus',
    bmItemName: 'Big Ben & Bas Merah',
    prompt: 'I am a famous clock tower next to red double-decker buses.',
    bmPrompt: 'Saya menara jam terkenal di sebelah bas merah dua tingkat.',
    celebration: [
      { text: 'Big Ben is in the ' },
      { text: 'United Kingdom', kind: 'country' },
      { text: '! It is a ' },
      { text: 'British', kind: 'nationality' },
      { text: ' landmark.' },
    ],
    celebrationSpeech: 'Big Ben is in the United Kingdom! It is a British landmark.',
    bmCelebration: 'Big Ben berada di United Kingdom! Ia adalah mercu tanda British.',
    distractorIds: ['japan', 'italy'],
  },
  {
    id: 'clue-twin-towers',
    countryId: 'malaysia',
    category: 'Landmark',
    bmCategory: 'Mercu Tanda',
    visual: 'twin-towers',
    itemName: 'Petronas Twin Towers',
    bmItemName: 'Menara Berkembar Petronas',
    prompt: 'We are two tall silver towers joined by a high skybridge.',
    bmPrompt: 'Kami dua menara perak tinggi yang disambung dengan jambatan udara.',
    celebration: [
      { text: 'The Twin Towers are in ' },
      { text: 'Malaysia', kind: 'country' },
      { text: '! They are a ' },
      { text: 'Malaysian', kind: 'nationality' },
      { text: ' landmark.' },
    ],
    celebrationSpeech: 'The Twin Towers are in Malaysia! They are a Malaysian landmark.',
    bmCelebration: 'Menara Berkembar berada di Malaysia! Ia mercu tanda Malaysia.',
    distractorIds: ['australia', 'japan'],
  },
  {
    id: 'clue-mount-fuji',
    countryId: 'japan',
    category: 'Landmark',
    bmCategory: 'Mercu Tanda',
    visual: 'mount-fuji',
    itemName: 'Mount Fuji',
    bmItemName: 'Gunung Fuji',
    prompt: 'I am a tall snowy mountain surrounded by pink cherry blossoms.',
    bmPrompt: 'Saya gunung bersalji tinggi yang dikelilingi bunga sakura merah jambu.',
    celebration: [
      { text: 'Mount Fuji is in ' },
      { text: 'Japan', kind: 'country' },
      { text: '! It is a ' },
      { text: 'Japanese', kind: 'nationality' },
      { text: ' mountain.' },
    ],
    celebrationSpeech: 'Mount Fuji is in Japan! It is a Japanese mountain.',
    bmCelebration: 'Gunung Fuji berada di Jepun! Ia adalah gunung Jepun.',
    distractorIds: ['malaysia', 'uk'],
  },
  {
    id: 'clue-fish-chips',
    countryId: 'uk',
    category: 'Food',
    bmCategory: 'Makanan',
    visual: 'fish-chips',
    itemName: 'Fish and Chips',
    bmItemName: 'Ikan dan Kentang Goreng',
    prompt: 'I am crispy fried fish served hot with thick potato chips.',
    bmPrompt: 'Saya ikan goreng rangup yang dihidangkan panas dengan kentang goreng.',
    celebration: [
      { text: 'Fish and chips is from the ' },
      { text: 'United Kingdom', kind: 'country' },
      { text: '! It is ' },
      { text: 'British', kind: 'nationality' },
      { text: ' food.' },
    ],
    celebrationSpeech: 'Fish and chips is from the United Kingdom! It is British food.',
    bmCelebration: 'Ikan dan kentang goreng dari United Kingdom! Ia makanan British.',
    distractorIds: ['egypt', 'australia'],
  },
  {
    id: 'clue-leaning-tower',
    countryId: 'italy',
    category: 'Landmark',
    bmCategory: 'Mercu Tanda',
    visual: 'leaning-tower',
    itemName: 'Leaning Tower of Pisa',
    bmItemName: 'Menara Condong Pisa',
    prompt: 'I am a famous white bell tower that tilts to one side.',
    bmPrompt: 'Saya menara loceng putih terkenal yang condong ke satu sisi.',
    celebration: [
      { text: 'The Leaning Tower is in ' },
      { text: 'Italy', kind: 'country' },
      { text: '! It is an ' },
      { text: 'Italian', kind: 'nationality' },
      { text: ' landmark.' },
    ],
    celebrationSpeech: 'The Leaning Tower is in Italy! It is an Italian landmark.',
    bmCelebration: 'Menara Condong berada di Itali! Ia adalah mercu tanda Itali.',
    distractorIds: ['uk', 'egypt'],
  },
  {
    id: 'clue-camel-sphinx',
    countryId: 'egypt',
    category: 'Culture',
    bmCategory: 'Budaya',
    visual: 'camel-sphinx',
    itemName: 'Camel & Sphinx',
    bmItemName: 'Unta & Sfinks',
    prompt: 'Camels walk on golden sand beside an ancient stone statue.',
    bmPrompt: 'Unta berjalan di atas pasir keemasan di sebelah patung batu purba.',
    celebration: [
      { text: 'The Sphinx is in ' },
      { text: 'Egypt', kind: 'country' },
      { text: '! It is an ' },
      { text: 'Egyptian', kind: 'nationality' },
      { text: ' treasure.' },
    ],
    celebrationSpeech: 'The Sphinx is in Egypt! It is an Egyptian treasure.',
    bmCelebration: 'Sfinks berada di Mesir! Ia adalah khazanah Mesir.',
    distractorIds: ['malaysia', 'australia'],
  },
  {
    id: 'clue-opera-house',
    countryId: 'australia',
    category: 'Landmark',
    bmCategory: 'Mercu Tanda',
    visual: 'opera-house',
    itemName: 'Sydney Opera House',
    bmItemName: 'Gedung Opera Sydney',
    prompt: 'My roof looks like big white boat sails beside blue water.',
    bmPrompt: 'Bumbung saya kelihatan seperti layar kapal putih di tepi air biru.',
    celebration: [
      { text: 'The Opera House is in ' },
      { text: 'Australia', kind: 'country' },
      { text: '! It is an ' },
      { text: 'Australian', kind: 'nationality' },
      { text: ' landmark.' },
    ],
    celebrationSpeech: 'The Opera House is in Australia! It is an Australian landmark.',
    bmCelebration: 'Gedung Opera berada di Australia! Ia mercu tanda Australia.',
    distractorIds: ['japan', 'italy'],
  },
];

export const PASSPORT_CHALLENGES: PassportChallenge[] = [
  {
    id: 'pass-malaysia',
    countryId: 'malaysia',
    visual: 'nasi-lemak',
    clueSentence: 'People enjoy Nasi Lemak and visit the Twin Towers here.',
    bmClueSentence: 'Orang menikmati Nasi Lemak dan melawat Menara Berkembar di sini.',
    celebration: [
      { text: 'Welcome to ' },
      { text: 'Malaysia', kind: 'country' },
      { text: '! Say hello to ' },
      { text: 'Malaysian', kind: 'nationality' },
      { text: ' friends.' },
    ],
    celebrationSpeech: 'Welcome to Malaysia! Say hello to Malaysian friends.',
    bmCelebration: 'Selamat datang ke Malaysia! Ucapkan hai kepada rakan Malaysia.',
  },
  {
    id: 'pass-japan',
    countryId: 'japan',
    visual: 'sushi-chopsticks',
    clueSentence: 'People eat fresh sushi with chopsticks near Mount Fuji.',
    bmClueSentence: 'Orang makan sushi segar dengan penyepit berhampiran Gunung Fuji.',
    celebration: [
      { text: 'Welcome to ' },
      { text: 'Japan', kind: 'country' },
      { text: '! Enjoy ' },
      { text: 'Japanese', kind: 'nationality' },
      { text: ' culture.' },
    ],
    celebrationSpeech: 'Welcome to Japan! Enjoy Japanese culture.',
    bmCelebration: 'Selamat datang ke Jepun! Nikmati budaya Jepun.',
  },
  {
    id: 'pass-uk',
    countryId: 'uk',
    visual: 'big-ben',
    clueSentence: 'Red buses drive past Big Ben while people eat fish and chips.',
    bmClueSentence: 'Bas merah lalu di depan Big Ben sambil orang makan ikan dan kentang goreng.',
    celebration: [
      { text: 'Welcome to the ' },
      { text: 'United Kingdom', kind: 'country' },
      { text: '! Explore ' },
      { text: 'British', kind: 'nationality' },
      { text: ' streets.' },
    ],
    celebrationSpeech: 'Welcome to the United Kingdom! Explore British streets.',
    bmCelebration: 'Selamat datang ke United Kingdom! Terokai jalan British.',
  },
  {
    id: 'pass-italy',
    countryId: 'italy',
    visual: 'pizza',
    clueSentence: 'Chefs bake cheesy pizza near a famous leaning white tower.',
    bmClueSentence: 'Cef membakar piza berkeju berhampiran menara putih yang condong.',
    celebration: [
      { text: 'Welcome to ' },
      { text: 'Italy', kind: 'country' },
      { text: '! Taste ' },
      { text: 'Italian', kind: 'nationality' },
      { text: ' food.' },
    ],
    celebrationSpeech: 'Welcome to Italy! Taste Italian food.',
    bmCelebration: 'Selamat datang ke Itali! Rasa makanan Itali.',
  },
  {
    id: 'pass-egypt',
    countryId: 'egypt',
    visual: 'pyramids',
    clueSentence: 'Giant stone pyramids and camels stand in the sunny desert.',
    bmClueSentence: 'Piramid batu gergasi dan unta berdiri di padang pasir yang cerah.',
    celebration: [
      { text: 'Welcome to ' },
      { text: 'Egypt', kind: 'country' },
      { text: '! Discover ' },
      { text: 'Egyptian', kind: 'nationality' },
      { text: ' history.' },
    ],
    celebrationSpeech: 'Welcome to Egypt! Discover Egyptian history.',
    bmCelebration: 'Selamat datang ke Mesir! Terokai sejarah Mesir.',
  },
  {
    id: 'pass-australia',
    countryId: 'australia',
    visual: 'kangaroo',
    clueSentence: 'Friendly kangaroos hop near the white-sailed Opera House.',
    bmClueSentence: 'Kanggaru mesra melompat berhampiran Gedung Opera berlayar putih.',
    celebration: [
      { text: 'Welcome to ' },
      { text: 'Australia', kind: 'country' },
      { text: '! Meet ' },
      { text: 'Australian', kind: 'nationality' },
      { text: ' wildlife.' },
    ],
    celebrationSpeech: 'Welcome to Australia! Meet Australian wildlife.',
    bmCelebration: 'Selamat datang ke Australia! Kenali hidupan liar Australia.',
  },
];
