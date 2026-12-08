export type VerificationStatus = 'verified' | 'in-progress' | 'pilot';

export type BusinessCategory = 'health' | 'retail' | 'food' | 'bank';

export const CATEGORIES: { id: BusinessCategory; label: string }[] = [
  { id: 'health', label: 'Clinic / Pharmacy' },
  { id: 'retail', label: 'Retail / M-Pesa Shop' },
  { id: 'food', label: 'Café / Restaurant' },
  { id: 'bank', label: 'Bank / Service Desk' },
];

/** Older links and saved data used five categories; map them to the four. */
export function normaliseCategory(value: unknown): BusinessCategory {
  switch (value) {
    case 'health':
    case 'retail':
    case 'food':
    case 'bank':
      return value;
    case 'Clinic':
    case 'Pharmacy':
      return 'health';
    case 'Bank branch':
      return 'bank';
    default:
      return 'retail';
  }
}

export interface Business {
  slug: string;
  name: string;
  category: BusinessCategory;
  area: string;
  services: string[];
  status: VerificationStatus;
  summary: string;
  auditRequestedAt?: string;
  verifiedAt?: string;
  lastAudit?: { score: number; auditor: string; notes: string; date: string };
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const STATUS_META: Record<
  VerificationStatus,
  { label: string; description: string }
> = {
  verified: {
    label: 'Deaf-Verified',
    description: 'Passed an on-site audit led by Deaf reviewers.',
  },
  'in-progress': {
    label: 'In progress',
    description:
      'Working towards the badge: counter training and fixes are under way after a Deaf-led audit.',
  },
  pilot: {
    label: 'Pilot',
    description:
      'Joined the sample pilot and is waiting for its first Deaf-led audit.',
  },
};

export const AUDIT_CRITERIA: { id: string; text: string }[] = [
  {
    id: 'written-unprompted',
    text: 'Staff offered written communication without being asked',
  },
  {
    id: 'faced-and-gestured',
    text: 'Staff faced the customer and gestured clearly',
  },
  {
    id: 'visual-cues',
    text: 'Visual cues were available (menus, numbers, screens)',
  },
  {
    id: 'patience',
    text: 'Staff were patient and did not shout',
  },
  {
    id: 'no-intermediary',
    text: 'No hearing relative or friend was needed to speak for the customer',
  },
];

export interface Phrase {
  id: string;
  english: string;
  kiswahili: string;
  /** Short label for small tiles. */
  short: string;
}

export const phrases: Phrase[] = [
  { id: 'hello', english: 'Hello', kiswahili: 'Habari', short: 'Hello' },
  { id: 'i-need-help', english: 'I need help', kiswahili: 'Nahitaji msaada', short: 'I need help' },
  { id: 'how-much', english: 'How much?', kiswahili: 'Ni pesa ngapi?', short: 'How much?' },
  { id: 'pay-by-mpesa', english: 'Pay by M-Pesa', kiswahili: 'Lipa na M-Pesa', short: 'Pay by M-Pesa' },
  { id: 'please-write-it-down', english: 'Please write it down', kiswahili: 'Tafadhali andika', short: 'Write it down' },
  { id: 'where-is-the-toilet', english: 'Where is the toilet?', kiswahili: 'Choo kiko wapi?', short: 'Toilet?' },
  { id: 'i-am-waiting', english: 'I am waiting', kiswahili: 'Nasubiri', short: 'I am waiting' },
  { id: 'thank-you', english: 'Thank you', kiswahili: 'Asante', short: 'Thank you' },
];

/** One-tap replies staff can show back without typing. */
export const staffReplies: { english: string; kiswahili: string }[] = [
  { english: 'One moment please', kiswahili: 'Subiri kidogo tafadhali' },
  { english: 'Enter PIN on till', kiswahili: 'Weka PIN kwenye till' },
  { english: 'Follow me', kiswahili: 'Nifuate' },
];

export const CATEGORY_META: Record<BusinessCategory, string> = {
  health: 'Clinic / Pharmacy',
  retail: 'Retail / M-Pesa Shop',
  food: 'Café / Restaurant',
  bank: 'Bank / Service Desk',
};

// Explicit icon per service label, chosen by meaning. Never position-based.
export const SERVICE_ICONS: Record<string, string> = {
  // Prescribed meanings
  Prescription: 'Pill',
  'Ask a question': 'MessageCircleQuestion',
  'Pick up medicine': 'PackageCheck',
  Pay: 'Wallet',
  'Book an appointment': 'CalendarDays',
  'See a doctor': 'Stethoscope',
  'Lab results': 'FlaskConical',
  Haircut: 'Scissors',
  'Open an account': 'UserPlus',
  Deposit: 'PiggyBank',
  'Withdraw cash': 'Banknote',
  'Buy an item': 'ShoppingBag',
  'Return an item': 'RotateCcw',
  Delivery: 'Truck',
  // Clinic tiles and services
  Register: 'ClipboardList',
  'Lab test': 'FlaskConical',
  Pharmacy: 'Pill',
  'General consultations': 'Stethoscope',
  'Lab tests': 'FlaskConical',
  Vaccinations: 'Syringe',
  // Pharmacy services
  'Prescription refills': 'Pill',
  'Over-the-counter advice': 'MessageCircleQuestion',
  Deliveries: 'Truck',
  // Salon tiles and services
  'Book a style': 'CalendarDays',
  'Choose a style': 'Scissors',
  'Change style': 'RotateCcw',
  'Hair styling': 'Scissors',
  Braiding: 'Sparkles',
  'Manicure and pedicure': 'Hand',
  // Bank tiles and services
  'Open account': 'UserPlus',
  Withdraw: 'Banknote',
  'Account opening': 'UserPlus',
  'Deposits and withdrawals': 'Banknote',
  'Loan enquiries': 'MessageCircleQuestion',
  // Café tiles and services
  'Order food': 'UtensilsCrossed',
  'See the menu': 'BookOpen',
  'Bill please': 'Receipt',
  Takeaway: 'ShoppingBag',
  Coffee: 'Coffee',
  Breakfast: 'UtensilsCrossed',
  Lunch: 'UtensilsCrossed',
  // Shop tiles and services
  'Browse items': 'Store',
  'Ask a price': 'MessageCircleQuestion',
  'Buy item': 'ShoppingBag',
  Groceries: 'ShoppingBasket',
  'Mobile money': 'Wallet',
  'Airtime top-ups': 'Smartphone',
};

export function iconForService(label: string): string {
  return SERVICE_ICONS[label] ?? 'MessageCircle';
}

export const seedBusinesses: Business[] = [
  {
    slug: 'afya-bora-clinic',
    name: 'Afya Bora Clinic',
    category: 'health',
    area: 'Westlands, Nairobi',
    services: ['General consultations', 'Lab tests', 'Vaccinations'],
    status: 'verified',
    verifiedAt: '2026-05-04',
    summary:
      'Reception uses a written triage card and a visual queue screen so patients who sign are seen without shouting across the room.',
  },
  {
    slug: 'dawa-mtaani-pharmacy',
    name: 'Dawa Mtaani Pharmacy',
    category: 'health',
    area: 'Karen, Nairobi',
    services: ['Prescription refills', 'Over-the-counter advice', 'Deliveries'],
    status: 'verified',
    verifiedAt: '2026-06-19',
    summary:
      'The chemist keeps dosage instructions pre-printed and confirms every order on a shared tablet before handing over medicine.',
  },
  {
    slug: 'nuru-cafe',
    name: 'Nuru Café',
    category: 'food',
    area: 'Kilimani, Nairobi',
    services: ['Coffee', 'Breakfast', 'Lunch'],
    status: 'in-progress',
    summary:
      'Staff are learning KSL greetings and keep a picture menu at the till so customers can point to exactly what they want.',
  },
  {
    slug: 'pesa-branch-cbd',
    name: 'Pesa Bora Bank, CBD Branch',
    category: 'bank',
    area: 'Central Business District, Nairobi',
    services: ['Account opening', 'Deposits and withdrawals', 'Loan enquiries'],
    status: 'pilot',
    summary:
      'The branch has booked a Deaf-led audit of its teller counters and waiting-area announcements.',
  },
  {
    slug: 'duka-la-karo',
    name: 'Duka La Karo',
    category: 'retail',
    area: 'Eastleigh, Nairobi',
    services: ['Groceries', 'Mobile money', 'Airtime top-ups'],
    status: 'pilot',
    summary:
      'A neighbourhood shop preparing for its first audit, starting with a written price list and a signature-friendly checkout. "Karo" means "counter" in Sheng.',
  },
];

export const categoryTiles: Record<BusinessCategory, string[]> = {
  health: ['Register', 'See a doctor', 'Prescription', 'Pay'],
  retail: ['Ask a price', 'Buy item', 'Mobile money', 'Return an item'],
  food: ['Order food', 'See the menu', 'Bill please', 'Takeaway'],
  bank: ['Deposit', 'Withdraw', 'Open account', 'Ask a question'],
};
