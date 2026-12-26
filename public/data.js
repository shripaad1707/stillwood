// Stillwood: words and line drawings behind the arrows. Everything here is sample content for a concept brand.

export const DRAW = {
  sofa3: 'M32 114C19 114 14 105 14 87 14 61 27 44 56 44H184C213 44 226 61 226 87 226 105 221 114 208 114ZM43 114V93C43 80 51 74 64 74H176C189 74 197 80 197 93V114M43 94H197M120 74V114M74 74 67.500 53.500C66.500 50 68.500 48 72 48.500L92 50.500C95.500 51 97 53 96 56L92 74M92 74 89.500 60.500 106 54.500C109 53.500 111.500 55 112 57.500L116 74M46 114V120H194V114',
  sofa2: 'M58 114C45 114 40 105 40 87 40 61 53 44 78 44H162C187 44 200 61 200 87 200 105 195 114 182 114ZM68 114V93C68 80 76 74 88 74H152C164 74 172 80 172 93V114M68 94H172M94 74 88 54C87 50.500 89 48.500 92.500 49L111 51C114.500 51.500 116 53.500 115 56.500L111 74M72 114V120H168V114',
  daybed: 'M16 92C16 82 22 77 32 77H208C218 77 224 82 224 92V106H16ZM16 95H224M26 106V122M214 106V122M34 77C32 58 38 47 50 45 62 43 70 50 71 60L73 77',
  wing: 'M80 92V50C80 34 90 24 106 24H134C150 24 160 34 160 50V92M80 66C70 62 60 68 60 79 60 87 65 92 71 94L75 110H165L169 94C175 92 180 87 180 79 180 68 170 62 160 66M80 92H160M84 110L77 124M156 110L163 124',
  tub: 'M72 114C50 114 42 102 42 82 42 48 68 26 120 26 172 26 198 48 198 82 198 102 190 114 168 114ZM66 114V88C66 78 74 73 86 73H154C166 73 174 78 174 88V114M66 90H174M72 114V120H168V114',
  dining: 'M88 74V34C88 27 93 22 100 22H140C147 22 152 27 152 34V74M82 74H158V84H82ZM86 84L80 124M154 84L160 124M88 52H152',
  counter: 'M88 34H152C156 34 158 37 158 41V46H82V41C82 37 84 34 88 34ZM92 46L82 124M148 46L158 124M86 96H154M89 70H151',
  bench: 'M20 74H220V86H20ZM36 86L30 124M204 86L210 124M34 104H206',
  pouf: 'M66 74C66 60 84 54 120 54 156 54 174 60 174 74V104C174 116 156 122 120 122 84 122 66 116 66 104ZM66 78C78 86 98 88 120 88 142 88 162 86 174 78',
  round: 'M22 62H218C218 70 214 72 208 72H32C26 72 22 70 22 62ZM84 72V122H156V72M92 72V122M100 72V122M108 72V122M116 72V122M124 72V122M132 72V122M140 72V122M148 72V122',
  coffee: 'M30 76H210V90H30ZM62 90V120H178V90',
  desk: 'M20 58H220V68H20ZM30 68V124M210 68V124M30 68H126V86H30ZM78 68V86M30 116H40M200 116H210',
  dome: 'M120 6V40M60 88C60 60 86 40 120 40 154 40 180 60 180 88ZM60 88H180M84 88C90 96 150 96 156 88',
  arc: 'M60 124H112M86 124V60C86 24 116 12 142 12 162 12 174 24 176 42M150 66C150 52 162 42 176 42 190 42 202 52 202 66ZM150 66H202',
  table: 'M74 66C74 38 94 22 120 22 146 22 166 38 166 66ZM106 66V100C106 112 110 118 120 118 130 118 134 112 134 100V66M96 124H144'
};

export const COLLECTIONS = [
  { id: 'sofas', name: 'Sofas', img: 'c-sofas', line: 'Low, deep and rounded, for evenings that run long.', pieces: [['sofa3', 'Arc, three seats', '242 × 98 × 72 cm', 'Wool bouclé, oak plinth'], ['sofa2', 'Arc, two seats', '178 × 98 × 72 cm', 'Wool bouclé, oak plinth'], ['daybed', 'Long Rest daybed', '210 × 86 × 64 cm', 'Linen, solid ash']] },
  { id: 'chairs', name: 'Armchairs', img: 'c-chairs', line: 'One good chair can hold a whole corner together.', pieces: [['wing', 'Perch wing chair', '78 × 82 × 102 cm', 'Bouclé, turned oak'], ['tub', 'Hollow tub chair', '84 × 80 × 70 cm', 'Velvet, hidden base'], ['dining', 'Plain dining chair', '50 × 54 × 80 cm', 'Oak, paper cord']] },
  { id: 'stools', name: 'Stools', img: 'c-stools', line: 'The seat that is also a table, and a step.', pieces: [['counter', 'Slip counter stool', '42 × 40 × 66 cm', 'Oak veneer, steel'], ['bench', 'Hall bench', '140 × 36 × 45 cm', 'Solid walnut'], ['pouf', 'Pebble pouf', '62 × 62 × 40 cm', 'Wool bouclé']] },
  { id: 'tables', name: 'Tables', img: 'c-tables', line: 'Made round, so nobody has to sit at the end.', pieces: [['round', 'Reed dining table', 'Ø 130 × 74 cm', 'Walnut, reeded base'], ['coffee', 'Drum coffee table', 'Ø 96 × 34 cm', 'Oak, travertine'], ['desk', 'Window desk', '160 × 70 × 74 cm', 'Oak veneer, steel']] },
  { id: 'light', name: 'Lighting', img: 'c-light', line: 'Warm light, kept low and close to where you sit.', pieces: [['dome', 'Dome pendant', 'Ø 60 × 28 cm', 'Spun metal, umber'], ['arc', 'Reading floor lamp', '98 × 30 × 148 cm', 'Brushed brass'], ['table', 'Mushroom table lamp', 'Ø 34 × 42 cm', 'Opal glass, ceramic']] }
];

export const STUDIES = [
  { id: 'lounge', name: 'The Slat Lounge', kind: 'Waiting room', img: 'w-lounge', alt: 'Taupe sofa with rust velvet cushions against a dark slatted wall', x: 'x-lounge', xalt: 'Curved sofa and leather armchair by a tall window', line: 'A waiting room that nobody minds waiting in.', a: 'Concrete, black oak slats and one strip of late sun. We kept the furniture low so the wall could stay tall, then let two rust cushions do all the talking.', b: 'Every seat faces the window. By four in the afternoon, the light does the rest of the decorating.', facts: [['Room', 'Reception, 46 m²'], ['Pieces', 'Two sofas, one low table'], ['Palette', 'Taupe, umber, rust']], tint: '#5b2c14' },
  { id: 'morning', name: 'Morning House', kind: 'Living room', img: 'w-morning', alt: 'Curved cream sofa, round marble tables and a pleated lamp in window light', x: 'x-morning', xalt: 'Plain daybed with linen cushions on a wooden base', line: 'Designed around the hour between eight and nine.', a: 'The owners read here before the house wakes up. So the sofa curves towards the window, and the tables sit close enough to hold a cup without looking.', b: 'Nothing in the room has a sharp corner. It is quieter that way, and safer for small people running through.', facts: [['Room', 'Living room, 32 m²'], ['Pieces', 'Arc sofa, nested tables'], ['Palette', 'Oat, sand, walnut']], tint: '#7a5a3a' },
  { id: 'green', name: 'The Green Alcove', kind: 'Reading corner', img: 'w-green', alt: 'Rounded olive loveseat inside a deep green arched niche', x: 'x-green', xalt: 'Cane chairs and a hanging seat in striped sunlight', line: 'A room within a room, just big enough for two.', a: 'An arch cut into a plain wall, lined with padded ribs in the same green. The loveseat sits half inside it, like a boat in a harbour.', b: 'One lamp, one small table, no television. The brief was a place to finish a chapter.', facts: [['Room', 'Alcove, 6 m²'], ['Pieces', 'Loveseat, arc lamp'], ['Palette', 'Moss, olive, black']], tint: '#23402f' },
  { id: 'stone', name: 'Stone and Smoke', kind: 'Lounge', img: 'w-stone', alt: 'Taupe lounge with travertine tables, a stone ledge and a leather tub chair', x: 'x-stone', xalt: 'Two curved sofas facing a low sideboard', line: 'Rough stone, soft wool, and very little else.', a: 'A split-face ledge runs the length of the wall and carries everything: lamps, books, a good coffee. The tables are travertine, left unfilled so they keep their pores.', b: 'Shelves are thin steel. From the chair they almost disappear, which was the point.', facts: [['Room', 'Lounge, 38 m²'], ['Pieces', 'Tub chair, two stone tables'], ['Palette', 'Smoke, clay, bone']], tint: '#4c4038' },
  { id: 'dusk', name: 'Dusk Loft', kind: 'Double-height living', img: 'w-dusk', alt: 'Deep corner sofa under a double-height window at dusk', x: 'x-dusk', xalt: 'Woven pendant lamp glowing over a bedside table', line: 'Tall windows, low lamps, long conversations.', a: 'Six metres of glass can make a living room feel like a station. A deep corner sofa and a heavy rug bring it back down to earth.', b: 'After sunset only the lamps at seat height come on. The ceiling can look after itself.', facts: [['Room', 'Loft, 54 m²'], ['Pieces', 'Corner sofa, block table'], ['Palette', 'Honey, tobacco, ink']], tint: '#6a4118' }
];

// the twelve photos on the tablet, column by column, and where each one lives on the site
export const TILES = [['work', 1], ['collections', 4], ['collections', 1], ['spaces', 1], ['collections', 0], ['work', 0], ['collections', 2], ['work', 3], ['work', 2], ['rooms', 1], ['collections', 3], ['work', 4]];

// the four rooms: name, the piece to look at, one line, and what Explore opens
export const ROOMS = [
  ['Living Room', 'The Arc Sofa', 'Sculpted form. Lasting comfort.', 'arc'],
  ['Dining Room', 'The Reed Table', 'Round, so nobody sits at the end.', 'tables'],
  ['Bedroom', 'The Dome Pendant', 'Warm light you can reach from bed.', 'light'],
  ['Home Office', 'The Window Desk', 'Plain oak. The view is part of the job.', 'tables']
];

// the shapes on the plain page: last word, colour, outline, and the lines drawn on top
export const FORMS = [
  { w: 'live.', c: '#8a4422', d: 'M120 124H52L50 140H40L38 124H30C21 124 15 118 15 109V77C15 66 22 59 32 59 38 59 44 61 48 66V42C48 29 57 20 70 20H170C183 20 192 29 192 42V66C196 61 202 59 208 59 218 59 225 66 225 77V109C225 118 219 124 210 124H202L200 140H190L188 124Z', k: 'M48 66C50 70 51 75 51 80V98H189V80C189 75 190 70 192 66M120 98V72' },
  { w: 'read.', c: '#5a3520', d: 'M120 116H97L93 140H83L82 113C73 110 68 103 68 94 68 83 76 76 86 77L82 42C80 24 92 10 111 10H129C148 10 160 24 158 42L154 77C164 76 172 83 172 94 172 103 167 110 158 113L157 140H147L143 116Z', k: 'M86 77C91 78 94 82 94 87V94H146V87C146 82 149 78 154 77M94 94V104H146V94' },
  { w: 'gather.', c: '#a4632f', d: 'M120 140H84V86H40C36 86 33 83 33 79.500 33 76 36 73 40 73H103C94 67 90 58 93 49 96 41 104 39 107 34 109 30 108 25 106 20H134C132 25 131 30 133 34 136 39 144 41 147 49 150 58 146 67 137 73H200C204 73 207 76 207 79.500 207 83 204 86 200 86H156V140Z', k: 'M96 92V136M108 92V136M120 92V136M132 92V136M144 92V136M106 73H134' },
  { w: 'rest.', c: '#6f4a2c', d: 'M120 120H40L38 140H28L26 120H24C17 120 13 116 13 109V88C13 81 17 77 24 77H31L30 52C30 41 38 34 49 36L74 42C84 44 90 52 88 62L85 77H214C221 77 227 82 227 89V108C227 115 222 120 215 120H214L212 140H202L200 120Z', k: 'M13 98H227M85 77H31' }
];

export const WORDS = [
  ['The quality, comfort and design are simply outstanding. It completely transformed our living space.', 'Riya Mehta'],
  ['We bought one chair for the bedroom. Within a month, everyone in the house had tried to steal it.', 'Arjun Rao'],
  ['It looks as good on a rainy Tuesday as it did on the day it arrived. That is all I wanted.', 'Meera Iyer']
];

export const FABRICS = [['Oat bouclé', '#d9c9b2', '#8d7a62'], ['Rust velvet', '#8d4522', '#4c2210'], ['Cocoa wool', '#5a4030', '#2c1d13'], ['Moss linen', '#5d6247', '#2f3323'], ['Sand cord', '#b7976e', '#6d5537']];

export const FAQS = [
  ['How long does a piece take?', 'Most pieces are made to order in six to eight weeks. We write to you when the timber is cut, and again when it is ready to leave.'],
  ['Can I see the fabrics first?', 'Yes. Tell us which three you like and we will post you a swatch card. Look at it in the morning and again under your evening lamp.'],
  ['Will it fit through my door?', 'Send us the width of the door and the turn of the stairs. Sofas over two metres can be made in two halves.'],
  ['Do you take on whole rooms?', 'We do, a few at a time. Choose “A whole room” in the inquiry form and tell us how the room is used.'],
  ['What if something goes wrong?', 'Frames are built to be repaired. Covers come off, legs unscrew, and joints can be glued again.']
];

export const CARE = [
  ['Bouclé and wool', 'Vacuum weekly with a soft brush. Blot spills with a dry cloth and never rub. Turn the seat cushions once a month.'],
  ['Oak and walnut', 'Dust along the grain. Feed the wood with hardwax oil once a year, and keep it a hand’s width from radiators.'],
  ['Leather', 'Wipe with a barely damp cloth. Condition twice a year. Small marks are part of it, and they soften with time.'],
  ['Stone', 'Use coasters for wine and citrus. Clean with water and a drop of mild soap, then dry straight away.']
];

const U = 'Unsplash', P = 'Pexels';
export const CREDITS = [
  ['aranprime', U], ['Bilal Mansuri', U], ['Elshan Neymatov', U], ['Jean-Philippe Delberghe', U], ['Kam Idris', U], ['Marcus Loke', U], ['Olena Bohovyk', U], ['Raygar He', U], ['Suher Daa', U],
  ['Ahmed Amir', U], ['Beazy', U], ['Debby Hudson', U], ['Inside Weather', U], ['John Boatile', U], ['Jon Tyson', U], ['Katsia Jazwinska', U], ['Marija Zaric', U], ['Mark Champs', U], ['Martin Pechy', U], ['Mindspace Studio', U], ['Nathan Dumlao', U], ['Roberto Nickson', U], ['Sam Moghadam', U], ['Zane Persaud', U],
  ['Alisson Joan', P], ['Cleyder Duque', P], ['Emre Can Acer', P], ['Esteban Santiago Gonzalez', P], ['Fotografia GMAZG', P], ['Heyho', P], ['Ivan Samkov', P], ['Karolina Grabowska', P], ['Lisa Fotios', P], ['Maksim Goncharenok', P], ['Moii', P], ['Nugroho Wahyu', P], ['Vecislavas Popa', P]
];
