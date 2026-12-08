export type VerificationStatus = 'verified' | 'in-progress' | 'pilot';

export type BusinessCategory =
  | 'Clinic'
  | 'Pharmacy'
  | 'Salon'
  | 'Bank branch'
  | 'Shop';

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
}

export const phrases: Phrase[] = [
  { id: 'hello', english: 'Hello', kiswahili: 'Habari' },
  { id: 'i-need-help', english: 'I need help', kiswahili: 'Nahitaji msaada' },
  { id: 'how-much', english: 'How much?', kiswahili: 'Ni pesa ngapi?' },
  { id: 'pay-by-mpesa', english: 'Pay by M-Pesa', kiswahili: 'Lipa kwa M-Pesa' },
  {
    id: 'please-write-it-down',
    english: 'Please write it down',
    kiswahili: 'Tafadhali andika',
  },
  { id: 'where-is-the-toilet', english: 'Where is the toilet?', kiswahili: 'Choo kiko wapi?' },
  { id: 'i-am-waiting', english: 'I am waiting', kiswahili: 'Nasubiri' },
  { id: 'thank-you', english: 'Thank you', kiswahili: 'Asante' },
];

export const CATEGORY_META: Record<BusinessCategory, string> = {
  Clinic: 'Healthcare',
  Pharmacy: 'Healthcare',
  Salon: 'Personal care',
  'Bank branch': 'Financial services',
  Shop: 'Retail',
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
    category: 'Clinic',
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
    category: 'Pharmacy',
    area: 'Karen, Nairobi',
    services: ['Prescription refills', 'Over-the-counter advice', 'Deliveries'],
    status: 'verified',
    verifiedAt: '2026-06-19',
    summary:
      'The chemist keeps dosage instructions pre-printed and confirms every order on a shared tablet before handing over medicine.',
  },
  {
    slug: 'nuru-salon',
    name: 'Nuru Salon',
    category: 'Salon',
    area: 'Kilimani, Nairobi',
    services: ['Hair styling', 'Braiding', 'Manicure and pedicure'],
    status: 'in-progress',
    summary:
      'Stylists are learning KSL greetings and use a style catalogue at the counter so clients can point to exactly what they want.',
  },
  {
    slug: 'pesa-branch-cbd',
    name: 'Pesa Bora Bank, CBD Branch',
    category: 'Bank branch',
    area: 'Central Business District, Nairobi',
    services: ['Account opening', 'Deposits and withdrawals', 'Loan enquiries'],
    status: 'pilot',
    summary:
      'The branch has booked a Deaf-led audit of its teller counters and waiting-area announcements.',
  },
  {
    slug: 'duka-la-karo',
    name: 'Duka La Karo',
    category: 'Shop',
    area: 'Eastleigh, Nairobi',
    services: ['Groceries', 'Mobile money', 'Airtime top-ups'],
    status: 'pilot',
    summary:
      'A neighbourhood shop preparing for its first audit, starting with a written price list and a signature-friendly checkout. "Karo" means "counter" in Sheng.',
  },
];

export const categoryTiles: Record<BusinessCategory, string[]> = {
  Clinic: ['Register', 'See a doctor', 'Lab test', 'Pharmacy'],
  Pharmacy: ['Prescription', 'Ask a question', 'Pick up medicine', 'Pay'],
  Salon: ['Book a style', 'Choose a style', 'Change style', 'Pay'],
  'Bank branch': ['Open account', 'Deposit', 'Withdraw', 'Ask a question'],
  Shop: ['Browse items', 'Ask a price', 'Buy item', 'Pay'],
};
