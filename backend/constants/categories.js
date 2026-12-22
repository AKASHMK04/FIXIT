const SERVICE_CATEGORIES = [
  'Plumbing',
  'Electrical Services',
  'Home Cleaning',
  'Appliance Repair',
  'Painting',
  'Carpentry',
  'AC Repair',
  'Pest Control',
];

const WORKING_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const BOOKING_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'In Progress',
  'Completed',
  'Cancelled',
];

const PERMITTED_STATUS_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected', 'Cancelled'],
  Accepted: ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
  Rejected: [],
  Completed: [],
  Cancelled: [],
};

module.exports = {
  SERVICE_CATEGORIES,
  WORKING_DAYS,
  BOOKING_STATUSES,
  PERMITTED_STATUS_TRANSITIONS,
};
