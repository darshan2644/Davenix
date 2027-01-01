// Put files in public/work/ and add them here: { title: 'Name', file: '/work/name.mp4' }
export const work = {
  Reels: [],
  Edits: [],
  Motion: [{ title: 'Davenix logo intro', file: '/intro-wide.mp4' }],
  PPT: [],
  Cards: [1, 2, 3, 4].map(n => ({ title: `Card ${n}`, file: `/work/cards/${n}.jpg` })),
  Designs: [1, 2, 3, 4].map(n => ({ title: `Design ${n}`, file: `/work/designs/${n}.jpg` })),
};
export const about = 'Davenix is where ideas rise. We make edits, motion graphics, presentations, cards and designs.';
export const services = ['Edits', 'Motion', 'PPT', 'Cards', 'Designs'];
export const email = 'davenix.works@gmail.com';
export const instagram = 'davenix2205';



