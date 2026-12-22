export const SERVICE_CATEGORIES = [
  {
    name: 'Plumbing',
    shortDesc: 'Leak repairs, pipe fittings, taps, water tanks & bathroom fixtures.',
    startingPrice: 300,
    iconName: 'Wrench',
  },
  {
    name: 'Electrical Services',
    shortDesc: 'Switchboards, wiring, MCB faults, fans, lighting & inverter setups.',
    startingPrice: 400,
    iconName: 'Zap',
  },
  {
    name: 'Home Cleaning',
    shortDesc: 'Deep home cleaning, kitchen degreasing, bathroom descaling & sofas.',
    startingPrice: 599,
    iconName: 'Sparkles',
  },
  {
    name: 'Appliance Repair',
    shortDesc: 'Washing machines, refrigerators, microwaves & RO water purifiers.',
    startingPrice: 449,
    iconName: 'Cpu',
  },
  {
    name: 'Painting',
    shortDesc: 'Interior & exterior wall painting, waterproofing & putty finishes.',
    startingPrice: 1500,
    iconName: 'Paintbrush',
  },
  {
    name: 'Carpentry',
    shortDesc: 'Door locks, hinges, wardrobe tracks, shelves & furniture assembly.',
    startingPrice: 399,
    iconName: 'Hammer',
  },
  {
    name: 'AC Repair',
    shortDesc: 'Split & window AC jet servicing, gas charging & cooling repairs.',
    startingPrice: 499,
    iconName: 'Wind',
  },
  {
    name: 'Pest Control',
    shortDesc: 'Odorless cockroach gel, termite barrier & bed bug treatments.',
    startingPrice: 799,
    iconName: 'ShieldAlert',
  },
];

export const CATEGORY_NAMES = SERVICE_CATEGORIES.map((c) => c.name);

export const WORKING_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const BOOKING_STATUSES = [
  'All',
  'Pending',
  'Accepted',
  'Rejected',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const generateTimeSlots = (startTime = '09:00', endTime = '18:00') => {
  const parseHour = (t) => {
    const [h] = String(t).split(':').map(Number);
    return Number.isNaN(h) ? 9 : h;
  };
  const startH = parseHour(startTime);
  const endH = parseHour(endTime);
  const slots = [];
  for (let h = startH; h < endH; h++) {
    const from = `${String(h).padStart(2, '0')}:00`;
    const to = `${String(h + 1).padStart(2, '0')}:00`;
    slots.push(`${from} - ${to}`);
  }
  return slots;
};
