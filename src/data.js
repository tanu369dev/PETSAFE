export const SPECIES = {
  dog: { label: 'Dog', emoji: '🐕', bg: '#DDF3E6', extra: [['microchip', 'Microchip / tag ID'], ['vet', 'Regular vet']] },
  cat: { label: 'Cat', emoji: '🐈', bg: '#FDE9D2', extra: [['microchip', 'Microchip / tag ID'], ['indoor', 'Indoor or outdoor']] },
  bird: { label: 'Bird', emoji: '🦜', bg: '#E4EBFA', extra: [['ring', 'Leg ring number'], ['cage', 'Cage / aviary notes']] },
  rabbit: { label: 'Rabbit', emoji: '🐇', bg: '#F5E6F0', extra: [['housing', 'Housing (indoor / outdoor)'], ['neutered', 'Neutered / spayed?']] },
  fish: { label: 'Fish', emoji: '🐠', bg: '#D9F0F5', extra: [['tank', 'Tank size (litres)'], ['water', 'Water type (fresh / salt)']] },
  other: { label: 'Other', emoji: '🐾', bg: '#EFE9DA', extra: [['idinfo', 'Identification details']] },
}

export const VETS = [
  { name: 'Greenfield Animal Clinic', dist: '0.8 km', open: '24 h emergency', phone: '+00 000 0100' },
  { name: 'Riverside Pet Hospital', dist: '1.9 km', open: 'Open until 21:00', phone: '+00 000 0101' },
  { name: 'Maple Exotic & Avian Vets', dist: '3.2 km', open: 'Open until 18:00', phone: '+00 000 0102' },
]

export const FEATURES = [
  { id: 'tracking', icon: 'MapPin', title: 'Live Pet Tracking', text: 'Map view, current or last-known location, tracking status and location history.', to: '/tracking' },
  { id: 'zones', icon: 'ShieldCheck', title: 'Safe Zone Alerts', text: 'Create geofences and receive alerts when a pet enters or exits a defined area.', to: '/tracking?tab=zones' },
  { id: 'lost', icon: 'Megaphone', title: 'Lost Pet Alerts', text: 'Publish missing-pet reports with photos, descriptions and last-seen locations; report found pets.', to: '/lost-found' },
  { id: 'health', icon: 'HeartPulse', title: 'Health & Vaccination', text: 'Store medical records and set reminders for vaccines, medicines and vet appointments.', to: '/health' },
  { id: 'sos', icon: 'Siren', title: 'Emergency SOS', text: 'Quick access to saved contacts, emergency details, last-known location and nearby veterinary help.', to: '/dashboard' },
  { id: 'profile', icon: 'PawPrint', title: 'Pet Profile', text: 'Manage multiple pets with photos, species, breed, age, gender, identification and medical details.', to: '/dashboard' },
]

const MIN = 60_000, HOUR = 3_600_000, DAY = 86_400_000
const dateStr = (ms) => new Date(ms).toISOString().slice(0, 10)

export function makeSeed(now = Date.now()) {
  return {
    version: 1,
    user: null,
    contacts: [
      { id: 'c1', name: 'Sam (partner)', phone: '+00 000 0201', selected: true },
      { id: 'c2', name: 'Priya (neighbour)', phone: '+00 000 0202', selected: true },
      { id: 'c3', name: 'Dr. Okafor (vet)', phone: '+00 000 0203', selected: false },
    ],
    pets: [
      { id: 'p1', name: 'Milo', species: 'dog', breed: 'Border Collie mix', age: '3 years', gender: 'Male', photo: '', idTag: 'Microchip 9810 0000 1234', medical: 'Allergic to chicken-based treats.', notes: 'Loves the park. Pulls on the lead near squirrels.', extra: { microchip: '9810 0000 1234', vet: 'Greenfield Animal Clinic' }, hasTracker: true, battery: 78, archived: false },
      { id: 'p2', name: 'Luna', species: 'cat', breed: 'Domestic shorthair', age: '5 years', gender: 'Female', photo: '', idTag: 'Collar tag L-5521', medical: 'Annual booster due soon.', notes: 'Shy with visitors. Hides under the sofa.', extra: { microchip: '9810 0000 5521', indoor: 'Indoor / garden' }, hasTracker: true, battery: 41, archived: false },
      { id: 'p3', name: 'Kiwi', species: 'bird', breed: 'Green-cheeked conure', age: '2 years', gender: 'Unknown', photo: '', idTag: 'Ring KC-2231', medical: 'Wing trim every 4 months.', notes: 'Can mimic the doorbell.', extra: { ring: 'KC-2231', cage: 'Living-room cage, flies free for 1 h daily' }, hasTracker: false, battery: null, archived: false },
      { id: 'p4', name: 'Biscuit', species: 'rabbit', breed: 'Holland Lop', age: '1 year', gender: 'Female', photo: '', idTag: 'None', medical: 'Teeth check every 6 months.', notes: 'Hay-first diet.', extra: { housing: 'Indoor hutch + garden run', neutered: 'Yes' }, hasTracker: false, battery: null, archived: false },
    ],
    positions: {
      p1: { x: 52, y: 36, ts: now - 2 * MIN, hist: [
        { x: 51, y: 34, ts: now - 42 * MIN, label: 'Garden' }, { x: 58, y: 29, ts: now - 31 * MIN, label: 'Lane' },
        { x: 70, y: 22, ts: now - 18 * MIN, label: 'Near Maple Park' }, { x: 62, y: 28, ts: now - 9 * MIN, label: 'Lane' }, { x: 52, y: 36, ts: now - 2 * MIN, label: 'Garden' } ] },
      p2: { x: 30, y: 44, ts: now - 3 * HOUR, hist: [
        { x: 36, y: 40, ts: now - 6 * HOUR, label: 'Back fence' }, { x: 30, y: 44, ts: now - 3 * HOUR, label: 'Neighbour garden' } ] },
    },
    zones: [
      { id: 'z1', name: 'Home garden', petId: 'p1', x: 50, y: 36, r: 9, active: true },
      { id: 'z2', name: 'Maple Park', petId: 'p1', x: 72, y: 20, r: 9, active: true },
      { id: 'z3', name: 'Back garden', petId: 'p2', x: 38, y: 38, r: 8, active: true },
    ],
    reminders: [
      { id: 'r1', petId: 'p2', type: 'vaccine', title: 'Annual booster (FVRCP)', date: dateStr(now + 5 * DAY), time: '10:00', notes: 'Bring vaccination card', done: false },
      { id: 'r2', petId: 'p1', type: 'medicine', title: 'Flea & tick tablet', date: dateStr(now), time: '08:00', notes: '1 tablet with food', done: false },
      { id: 'r3', petId: 'p1', type: 'appointment', title: 'Dental check-up', date: dateStr(now + 12 * DAY), time: '15:30', notes: 'Greenfield Animal Clinic', done: false },
      { id: 'r4', petId: 'p3', type: 'appointment', title: 'Wing trim', date: dateStr(now + 21 * DAY), time: '11:00', notes: 'Maple Exotic & Avian Vets', done: false },
      { id: 'r5', petId: 'p1', type: 'vaccine', title: 'Rabies booster', date: dateStr(now - 20 * DAY), time: '09:00', notes: 'Done at clinic', done: true },
      { id: 'r6', petId: 'p4', type: 'medicine', title: 'Probiotic paste', date: dateStr(now + 1 * DAY), time: '18:00', notes: '0.5 ml', done: false },
    ],
    records: [
      { id: 'm1', petId: 'p1', date: dateStr(now - 20 * DAY), title: 'Rabies booster', note: 'No reaction. Next dose in 12 months.', doc: 'rabies-certificate.pdf' },
      { id: 'm2', petId: 'p2', date: dateStr(now - 120 * DAY), title: 'Routine check-up', note: 'Healthy weight (4.1 kg). Teeth fine.', doc: '' },
      { id: 'm3', petId: 'p1', date: dateStr(now - 200 * DAY), title: 'Skin irritation', note: 'Suspected chicken allergy – switched diet.', doc: '' },
    ],
    lost: [
      { id: 'l1', kind: 'missing', name: 'Bruno', species: 'dog', breed: 'Labrador', colour: 'Golden', desc: 'Friendly, red collar with bell. Responds to his name.', area: 'Oak Street / Riverside area', seenAt: now - 5 * HOUR, status: 'open', mine: false, photo: '' },
      { id: 'l2', kind: 'missing', name: 'Pepper', species: 'cat', breed: 'Tabby', colour: 'Grey striped', desc: 'Microchipped, no collar. Very shy – may be hiding.', area: 'Maple Park, north gate', seenAt: now - 26 * HOUR, status: 'open', mine: false, photo: '' },
      { id: 'l3', kind: 'missing', name: 'Mango', species: 'bird', breed: 'Cockatiel', colour: 'Yellow & grey', desc: 'Escaped through an open window. Whistles a short tune.', area: 'Elm Avenue', seenAt: now - 3 * DAY, status: 'reunited', mine: false, photo: '' },
      { id: 'l4', kind: 'found', name: 'Unknown', species: 'rabbit', breed: 'Unknown', colour: 'White with brown ears', desc: 'Found near the library bike racks. Safe with a volunteer.', area: 'Central Library', seenAt: now - 8 * HOUR, status: 'open', mine: false, photo: '' },
      { id: 'l5', kind: 'found', name: 'Unknown', species: 'dog', breed: 'Beagle type', colour: 'Tricolour', desc: 'Wearing a blue harness, no tag. Waiting at the vet.', area: 'Station Road', seenAt: now - 2 * DAY, status: 'closed', mine: false, photo: '' },
    ],
    alerts: [
      { id: 'a1', ts: now - 40 * MIN, type: 'zone', petId: 'p1', text: 'Milo left “Home garden”', read: false },
      { id: 'a2', ts: now - 18 * MIN, type: 'zone', petId: 'p1', text: 'Milo entered “Maple Park”', read: false },
      { id: 'a3', ts: now - 12 * MIN, type: 'zone', petId: 'p1', text: 'Milo left “Maple Park”', read: true },
      { id: 'a4', ts: now - 5 * MIN, type: 'zone', petId: 'p1', text: 'Milo entered “Home garden”', read: true },
      { id: 'a5', ts: now - 30 * MIN, type: 'lost', petId: null, text: 'New missing dog reported near you: Bruno (Oak Street)', read: false },
    ],
  }
}
