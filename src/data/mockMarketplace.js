export const PAKISTANI_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Hyderabad',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
];

export const SERVICE_CATEGORIES = [
  {
    id: 'ac-cooling',
    name: 'AC & Cooling',
    slug: 'ac-cooling',
    shortDesc: 'Split AC servicing, gas refilling & compressor diagnostics',
    serviceCountLabel: '18 services',
    iconName: 'Snowflake',
  },
  {
    id: 'electrical',
    name: 'Electrical',
    slug: 'electrical',
    shortDesc: 'Breaker boards, UPS/inverter wiring & fixture installation',
    serviceCountLabel: '22 services',
    iconName: 'Zap',
  },
  {
    id: 'plumbing',
    name: 'Plumbing',
    slug: 'plumbing',
    shortDesc: 'Leak repairs, water motors, mixers & overhead tank piping',
    serviceCountLabel: '16 services',
    iconName: 'Wrench',
  },
  {
    id: 'home-cleaning',
    name: 'Home Cleaning',
    slug: 'home-cleaning',
    shortDesc: 'Deep sanitization, sofa shampooing & move-in cleanups',
    serviceCountLabel: '14 services',
    iconName: 'Sparkles',
  },
  {
    id: 'carpentry',
    name: 'Carpentry',
    slug: 'carpentry',
    shortDesc: 'Door alignment, hinges, wardrobe locks & wood fixtures',
    serviceCountLabel: '11 services',
    iconName: 'Hammer',
  },
  {
    id: 'painting',
    name: 'Painting',
    slug: 'painting',
    shortDesc: 'Interior room touch-ups, dampness sealing & wall finishes',
    serviceCountLabel: '9 services',
    iconName: 'Paintbrush',
  },
  {
    id: 'appliances',
    name: 'Appliance Repair',
    slug: 'appliances',
    shortDesc: 'Washing machines, refrigerators, dispensers & microwaves',
    serviceCountLabel: '15 services',
    iconName: 'Settings',
  },
  {
    id: 'pest-control',
    name: 'Pest Control',
    slug: 'pest-control',
    shortDesc: 'Odorless termite treatment, kitchen gel & fumigation',
    serviceCountLabel: '8 services',
    iconName: 'ShieldCheck',
  },
];

export const FEATURED_SERVICES = [
  {
    id: 'srv-ac-master',
    slug: 'split-ac-master-service-gas-check',
    title: 'Split AC Master Service & Gas Check',
    categoryId: 'ac-cooling',
    categoryName: 'AC & Cooling',
    pricePKR: 2500,
    durationLabel: '60–90 mins',
    cities: ['Karachi', 'Lahore', 'Islamabad'],
    primaryCity: 'Karachi',
    rating: 4.9,
    reviewCount: 142,
    providerId: 'prov-kamran',
    providerName: 'Kamran Siddiqui',
    warrantyLabel: '7-day visit warranty',
    image: '/images/service-ac-repair.jpg',
    summary:
      'Pressure coil wash, drain line flushing, thermostat calibration, and refrigerant PSI verification.',
  },
  {
    id: 'srv-ups-breaker',
    slug: 'ups-inverter-breaker-board-inspection',
    title: 'UPS, Inverter & Breaker Board Inspection',
    categoryId: 'electrical',
    categoryName: 'Electrical',
    pricePKR: 1800,
    durationLabel: '45–75 mins',
    cities: ['Lahore', 'Rawalpindi', 'Islamabad'],
    primaryCity: 'Lahore',
    rating: 4.8,
    reviewCount: 98,
    providerId: 'prov-bilal',
    providerName: 'Bilal Ahmed',
    warrantyLabel: '7-day workmanship cover',
    image: '/images/service-electrical.jpg',
    summary:
      'Safe load testing, burnt terminal replacement, earthing check, and DB breaker fault isolation.',
  },
  {
    id: 'srv-plumbing-leak',
    slug: 'motor-pump-mixer-underground-leak-fix',
    title: 'Motor Pump, Mixer & Leak Repair',
    categoryId: 'plumbing',
    categoryName: 'Plumbing',
    pricePKR: 2200,
    durationLabel: '60 mins',
    cities: ['Karachi', 'Hyderabad', 'Multan'],
    primaryCity: 'Karachi',
    rating: 4.9,
    reviewCount: 116,
    providerId: 'prov-tariq',
    providerName: 'Tariq Mahmood',
    warrantyLabel: '7-day leak guarantee',
    image: '/images/service-plumbing.jpg',
    summary:
      'Donkey pump priming, bathroom mixer cartridge replacement, PPRC joint sealing, and pressure check.',
  },
  {
    id: 'srv-deep-clean',
    slug: 'three-bed-deep-home-kitchen-sanitization',
    title: 'Deep Home & Kitchen Sanitization',
    categoryId: 'home-cleaning',
    categoryName: 'Home Cleaning',
    pricePKR: 6500,
    durationLabel: '3–4 hrs',
    cities: ['Islamabad', 'Lahore', 'Karachi'],
    primaryCity: 'Islamabad',
    rating: 4.8,
    reviewCount: 84,
    providerId: 'prov-zeeshan',
    providerName: 'Zeeshan Raza & Crew',
    warrantyLabel: 'Checklist sign-off',
    image: '/images/service-home-cleaning.jpg',
    summary:
      'Trained 3-person crew with HEPA vacuuming, kitchen degreasing, tile scrubbing, and bathroom steam.',
  },
  {
    id: 'srv-solar-load',
    slug: 'solar-hybrid-inverter-load-balancing',
    title: 'Hybrid Solar & Load Balancing Setup',
    categoryId: 'electrical',
    categoryName: 'Electrical',
    pricePKR: 3800,
    durationLabel: '90 mins',
    cities: ['Lahore', 'Faisalabad', 'Multan'],
    primaryCity: 'Lahore',
    rating: 4.9,
    reviewCount: 73,
    providerId: 'prov-bilal',
    providerName: 'Bilal Ahmed',
    warrantyLabel: '14-day load check',
    image: '/images/hero-home-technician.jpg',
    summary:
      'Heavy-appliance circuit separation, surge protection verification, and inverter battery health test.',
  },
  {
    id: 'srv-tank-clean',
    slug: 'overhead-water-tank-cleaning-valve-tuning',
    title: 'Water Tank Cleaning & Float Valve Tuning',
    categoryId: 'plumbing',
    categoryName: 'Plumbing',
    pricePKR: 3200,
    durationLabel: '90 mins',
    cities: ['Rawalpindi', 'Islamabad', 'Sialkot'],
    primaryCity: 'Rawalpindi',
    rating: 4.7,
    reviewCount: 64,
    providerId: 'prov-tariq',
    providerName: 'Tariq Mahmood',
    warrantyLabel: 'Food-grade scrub',
    image: '/images/provider-verified-pro.jpg',
    summary:
      'Complete sludge dewatering, antibacterial wall wash, overflow float valve calibration, and rinse.',
  },
];

export const VERIFIED_PROVIDERS = [
  {
    id: 'prov-kamran',
    name: 'Kamran Siddiqui',
    specialty: 'Master HVAC & Split AC Specialist',
    city: 'Karachi',
    areas: 'DHA, Clifton, Gulshan-e-Iqbal',
    experienceYears: 9,
    rating: 4.9,
    completedJobsDemo: 310,
    startingPricePKR: 1800,
    verificationBadge: 'CNIC & Trade Verified',
    image: '/images/service-ac-repair.jpg',
  },
  {
    id: 'prov-bilal',
    name: 'Bilal Ahmed',
    specialty: 'Certified Electrician & UPS Tech',
    city: 'Lahore',
    areas: 'DHA, Gulberg, Model Town',
    experienceYears: 8,
    rating: 4.9,
    completedJobsDemo: 245,
    startingPricePKR: 1500,
    verificationBadge: 'CNIC & Safety Verified',
    image: '/images/provider-verified-pro.jpg',
  },
  {
    id: 'prov-tariq',
    name: 'Tariq Mahmood',
    specialty: 'Senior Plumber & Water Systems Pro',
    city: 'Islamabad',
    areas: 'F-6, G-11, Bahria Town',
    experienceYears: 11,
    rating: 4.8,
    completedJobsDemo: 198,
    startingPricePKR: 1600,
    verificationBadge: 'CNIC & Background Checked',
    image: '/images/service-plumbing.jpg',
  },
  {
    id: 'prov-zeeshan',
    name: 'Zeeshan Raza',
    specialty: 'Deep Cleaning & Hygiene Team Lead',
    city: 'Rawalpindi',
    areas: 'Chaklala, Saddar, Bahria Phase 7',
    experienceYears: 6,
    rating: 4.8,
    completedJobsDemo: 162,
    startingPricePKR: 2800,
    verificationBadge: 'CNIC & Crew Verified',
    image: '/images/service-home-cleaning.jpg',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Choose your service & city',
    description:
      'Browse transparent PKR packages across AC, electrical, plumbing, and cleaning tailored to your Pakistani city.',
  },
  {
    step: '02',
    title: 'Pick a verified specialist & slot',
    description:
      'Review CNIC-verified technician ratings, select a convenient date and time window, and lock your booking.',
  },
  {
    step: '03',
    title: 'Track arrival & pay with confidence',
    description:
      'Follow milestone updates from dispatch to completion and pay via Cash on Service or supported digital methods.',
  },
];

export const WHY_CHOOSE_PILLARS = [
  {
    title: 'CNIC-Verified Technicians',
    description:
      'Every provider completes national ID verification and skill screening before listing services on Sahulat.',
    iconName: 'ShieldCheck',
  },
  {
    title: 'Upfront PKR Rates',
    description:
      'Standard inspection and service charges are shown clearly in Pakistani Rupees prior to booking confirmation.',
    iconName: 'Banknote',
  },
  {
    title: '7-Day Service Warranty',
    description:
      'If a repaired issue recurs within seven days, our resolution desk coordinates a follow-up inspection.',
    iconName: 'Award',
  },
  {
    title: 'Flexible City Coverage',
    description:
      'Reliable neighborhood coverage across Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, and 5 more cities.',
    iconName: 'MapPin',
  },
];

export const TESTIMONIALS = [
  {
    id: 'test-1',
    customerName: 'Hina Farooq',
    city: 'DHA Phase 6, Karachi',
    serviceLabel: 'Split AC Master Service',
    rating: 5,
    quote:
      'The technician arrived within the exact 2-hour window with a pressure washer and drop cloth. No surprise charges beyond the quoted Rs. 2,500 rate.',
  },
  {
    id: 'test-2',
    customerName: 'Usman Tariq',
    city: 'Gulberg III, Lahore',
    serviceLabel: 'UPS & Breaker Inspection',
    rating: 5,
    quote:
      'Our main breaker kept tripping during load shedding. Bilal diagnosed a loose phase terminal in 30 minutes and left everything neatly labeled.',
  },
  {
    id: 'test-3',
    customerName: 'Dr. Ayesha Malik',
    city: 'G-11/3, Islamabad',
    serviceLabel: 'Deep Home Sanitization',
    rating: 5,
    quote:
      'Booked for our parents’ house while I was at the hospital. Having verified team details upfront gave our whole family complete peace of mind.',
  },
];

export const PLATFORM_STATS = [
  {
    id: 'stat-bookings',
    label: 'Sample Completed Visits',
    value: '12,400+',
    detail: 'Illustrative marketplace preview across major cities',
  },
  {
    id: 'stat-providers',
    label: 'Vetted Trade Specialists',
    value: '480+',
    detail: 'Sample multi-trade technician roster',
  },
  {
    id: 'stat-cities',
    label: 'Pakistani Cities Covered',
    value: '10',
    detail: 'Karachi, Lahore, Islamabad, Rawalpindi & more',
  },
  {
    id: 'stat-rating',
    label: 'Average Customer Rating',
    value: '4.86 / 5',
    detail: 'Demo preview satisfaction benchmark',
  },
];

export const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'How does Sahulat verify electricians, plumbers, and AC technicians?',
    answer:
      'Service providers submit their CNIC and trade experience for administrator verification before their profiles go active. Verification documents are restricted to internal reviewers and never exposed publicly.',
  },
  {
    id: 'faq-2',
    question: 'Are the PKR prices shown on service cards final?',
    answer:
      'Base service and inspection packages reflect standard labor in PKR. If spare parts or refrigerant top-ups are needed after inspection, your technician quotes part costs for your approval before installing them.',
  },
  {
    id: 'faq-3',
    question: 'Which Pakistani cities are currently supported?',
    answer:
      'Sahulat covers Karachi, Lahore, Islamabad, Rawalpindi, Hyderabad, Faisalabad, Multan, Peshawar, Quetta, and Sialkot.',
  },
  {
    id: 'faq-4',
    question: 'Can I pay in cash after the work is finished?',
    answer:
      'Yes. Sahulat is designed around Cash on Service once work is completed, alongside planned wallet and digital payment options for prepaid convenience.',
  },
  {
    id: 'faq-5',
    question: 'Is this homepage connected to live bookings right now?',
    answer:
      'Service categories and listings come from the backend. Provider profiles, reviews, and marketplace metrics on this homepage are fictional demo content, not real providers, bookings, or live platform statistics.',
  },
];
