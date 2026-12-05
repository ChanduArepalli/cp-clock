// The characters shown on the website: [id, name, description, group].
// Pictures come straight from docs/screenshots (the same ones the README uses).
export const CHARACTERS = [
  ['dentist', 'Dentist · Green Scrubs', 'Checks your teeth, brushes a giant tooth, does the floss dance.', 'Health'],
  ['doctor', 'Doctor · White Coat', 'Stethoscope, a wipe of the screen and a happy dance.', 'Health'],
  ['clinic', 'Dental Clinic + Patient', 'Ouch → open wide → drill → tooth out → all better.', 'Health'],
  ['dalmatian', 'Dog · Dalmatian', 'Wags, sits, offers a paw, fetches its ball and naps on its rug.', 'Pets'],
  ['retriever', 'Dog · Golden Retriever', 'A happy golden boy: fetch, sit, a head tilt and zoomies when time is up.', 'Pets'],
  ['cat', 'Cat · Ginger Tabby', 'Grooms, stretches, bats a ball of yarn and curls up for a nap.', 'Pets'],
  ['deer', 'Baby Deer · Garden', 'A young buck grazing, sniffing flowers and chasing a butterfly.', 'Nature'],
  ['civil', 'Civil Engineer · Site', 'Survey instrument, blueprints and a measuring tape.', 'Work'],
  ['software', 'Software Engineer · Desk', 'Codes, debugs, sips coffee and deploys when time is up.', 'Work'],
  ['mechanical', 'Mechanical Engineer · Workshop', 'Turns real gears; the machine runs with steam at the end.', 'Work'],
  ['ai', 'AI Assistant', 'Thinks with orbiting data, answers on a hologram, scans.', 'Work'],
  ['christian', 'Christian · Cross & Dove', 'A cross with candles and a white dove of peace circling above.', 'Faith'],
  ['muslim', 'Muslim · Crescent & Mosque', 'A mosque with a golden crescent and star, glowing lanterns and 786.', 'Faith'],
  ['hindu', 'Hindu · Om', 'A golden Om on a lotus with diyas, petals and an aarti.', 'Faith'],
  ['buddhist', 'Buddhist · Dharma Wheel', 'A turning Dharma wheel with incense and falling Bodhi leaves.', 'Faith'],
  ['venkatesha', 'Om Namo Venkatesaya', 'Chakra, Namam and Shankha on a lotus, with an aarti.', 'Faith'],
  ['christmas', 'Christmas Tree', 'A decorated tree with twinkling lights, presents, Santa, a snowman and snow.', 'Festivals'],
  ['newyear', 'New Year · Fireworks', 'The new year in gold with fireworks, confetti and a champagne toast.', 'Festivals'],
  ['image', 'My Image (PNG)', 'Your own picture as a 3D piece. Try uploading one.', 'Your own'],
  ['model3d', 'My 3D Model (GLB)', 'Any glTF/GLB model, with its own animations. Try uploading one.', 'Your own'],
];

const shots = import.meta.glob('../docs/screenshots/character-*.jpg', { eager: true, query: '?url', import: 'default' });
export const IMG = Object.fromEntries(Object.entries(shots).map(([path, url]) => [path.match(/character-(\w+)\.jpg$/)[1], url]));
export const GROUPS = ['All', 'Health', 'Work', 'Pets', 'Nature', 'Faith', 'Festivals', 'Your own'];
