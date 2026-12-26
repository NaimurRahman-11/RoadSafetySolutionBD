import fs from 'node:fs';

const scraped = JSON.parse(fs.readFileSync('src/data/scrapedProjects.json', 'utf8'));

const fix = (s) =>
  (s || '')
    .replace(/\u00e2\u20ac\u2122/g, '\u2019')
    .replace(/\u00e2\u20ac\u201c/g, '\u2013')
    .replace(/\u00e2\u20ac\u201d/g, '\u2014')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const featuredOrder = [
  'project-at-manda-naogaon',
  'project-at-dhunat-lged-bogura',
  'project-at-niyamotpur-lged-naogaon',
  'project-at-sapahar-lged-naogaon',
  'project-in-front-of-brtc-market-bogura',
  'project-at-rani-nagor-lged-naogaon',
];

const projects = scraped.map((p, idx) => {
  const title = fix(p.title);
  const cleanParas = p.paragraphs
    .map(fix)
    .filter((t) => !t.startsWith('Home About Us') && !t.startsWith('Home Projects') && t.length > 35)
    .map((t) => (t.startsWith(title) ? t.slice(title.length).trim() : t))
    .filter((t) => t.length > 25);

  const description =
    cleanParas.join('\n\n') ||
    `Professional thermoplastic road marking service delivered for ${title}, enhancing night visibility, lane discipline, and long-term road safety.`;

  const firstPara = description.split('\n\n')[0];
  const summary = firstPara.length > 165 ? firstPara.slice(0, 162).trim() + '...' : firstPara;

  const lower = (p.slug + ' ' + title).toLowerCase();
  const district =
    lower.includes('bogra') || lower.includes('bogura')
      ? 'Bogura'
      : lower.includes('rajshahi') || lower.includes('tanore')
        ? 'Rajshahi'
        : 'Naogaon';

  const clientType =
    lower.includes('r&h') || lower.includes('rh-road') || lower.includes('sathmatha') || lower.includes('tin-matha')
      ? 'RHD'
      : lower.includes('mosque') || lower.includes('brtc')
        ? 'Municipality'
        : 'LGED';

  const location = title.replace(/^Project\s+(?:at|in front of)\s+/i, '').trim();
  const featuredIdx = featuredOrder.indexOf(p.slug);
  const isBookmarked = featuredIdx !== -1;

  const images = p.images.map((url, j) => ({
    id: `img-${idx + 1}-${j + 1}`,
    url,
    thumbUrl: url,
    caption: `${title} — Site Photo ${j + 1}`,
    sortOrder: j,
  }));

  return {
    id: `proj-${idx + 1}`,
    title,
    slug: p.slug,
    summary,
    description,
    location,
    district,
    clientType,
    serviceType: 'Thermoplastic Road Marking',
    completedDate: p.lastmod || '2026-04-24',
    isBookmarked,
    featuredOrder: isBookmarked ? featuredIdx + 1 : 99,
    status: 'published',
    coverImageId: images[0]?.id,
    images,
    createdAt: `${p.lastmod || '2026-04-24'}T09:00:00Z`,
    updatedAt: `${p.lastmod || '2026-04-24'}T09:00:00Z`,
  };
});

const content = `import type { EquipmentItem, Project, SiteSettings, TestimonialItem } from '../types';

export const INITIAL_SETTINGS: SiteSettings = {
  companyName: 'Road Safety Solutions',
  phone: '01710-400780',
  phoneHref: '+8801710400780',
  whatsappNumber: '8801710400780',
  email: 'roadsafetysolutions.milon@gmail.com',
  office1: 'Kashinathpur, Aminpur, Pabna',
  office2: 'Holding 4509-5073, Jail Intersection, Bypass Road, Naogaon',
  completedProjectsLabel: '50+',
  yearsExperienceLabel: '8+',
  districtsCoveredLabel: '12+',
  clientSatisfactionLabel: '100%',
  featuredLimit: 6,
};

export const INITIAL_EQUIPMENTS: EquipmentItem[] = [
  {
    id: 'eq-1',
    name: 'Single Cylinder Hot-Melt Kettle',
    nameBn: 'সিঙ্গেল সিলিন্ডার হট-মেল্ট কেটল',
    category: 'Pre-Heating & Melting',
    categoryBn: 'প্রি-হিটিং ও মেল্টিং',
    description:
      'Heavy-duty thermoplastic pre-heater maintaining consistent melting temperature (180°C–210°C) for strong road adhesion and uniform reflective brightness.',
    descriptionBn:
      'সঠিক তাপমাত্রায় (১৮০°C–২১০°C) থার্মোপ্লাস্টিক গলানোর জন্য হেভি-ডিউটি হট-মেল্ট কেটল, যা সড়কে মজবুত সংযোজন নিশ্চিত করে।',
    specs: ['Consistent temperature control', 'High batch output for highways', 'Uniform agitator mixing'],
    image: '/assets/equip-kettle.jpg',
  },
  {
    id: 'eq-2',
    name: 'Thermoplastic Road Marking Machine',
    nameBn: 'থার্মোপ্লাস্টিক রোড মার্কিং মেশিন',
    category: 'Line Application',
    categoryBn: 'লাইন মার্কিং অ্যাপ্লিকেশন',
    description:
      'Precision hand-push screed applicator with integrated glass-bead dispenser for crisp lane lines, zebra crossings, and directional arrows.',
    descriptionBn:
      'গ্লাস-বিড ডিসপেন্সারযুক্ত নিখুঁত রোড মার্কিং মেশিন, যা পরিচ্ছন্ন লেন লাইন ও জেব্রা ক্রসিং তৈরি করে।',
    specs: ['Adjustable line width shoes', 'Integrated reflective bead spreader', 'Clean sharp-edge finishing'],
    image: '/assets/equip-machine.jpg',
  },
  {
    id: 'eq-3',
    name: 'High-Power Cordless Surface Blower',
    nameBn: 'হাই-পাওয়ার কর্ডলেস ব্লোয়ার',
    category: 'Surface Preparation',
    categoryBn: 'সারফেস প্রস্তুতি',
    description:
      'Removes dust, loose gravel, and moisture from asphalt before primer and thermoplastic application to guarantee maximum bonding durability.',
    descriptionBn:
      'মার্কিংয়ের আগে রাস্তা থেকে ধুলা ও আলগা কণা পরিষ্কার করে থার্মোপ্লাস্টিকের স্থায়িত্ব বৃদ্ধি করে।',
    specs: ['Cordless field mobility', 'Fast pre-marking dust clearing', 'Improved adhesive bond life'],
    image: '/assets/equip-blower.jpg',
  },
];

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    name: 'Abdul Barek',
    role: 'LGED Stakeholder',
    roleBn: 'এলজিইডি স্টেকহোল্ডার',
    organization: 'LGED',
    quote:
      'Road Safety Solutions has consistently delivered high-quality road marking work across our LGED projects. Their team maintains excellent standards in reflectivity, durability, and timely execution. We appreciate their professionalism and commitment to improving road safety in our project areas.',
    quoteBn:
      'রোড সেফটি সলিউশনস আমাদের এলজিইডি প্রজেক্টগুলোতে ধারাবাহিকভাবে উচ্চমানের রোড মার্কিং কাজ সম্পন্ন করেছে। তাদের রিফ্লেক্টিভিটি, স্থায়িত্ব ও সময়মতো কাজ সম্পন্ন করার দক্ষতা অত্যন্ত প্রশংসনীয়।',
  },
  {
    id: 'test-2',
    name: 'Mostofa Kamal',
    role: 'RHD Stakeholder',
    roleBn: 'সওজ (RHD) স্টেকহোল্ডার',
    organization: 'RHD',
    quote:
      'We are highly satisfied with the performance of Road Safety Solutions in our RHD assignments. Their markings are clear, long-lasting, and compliant with required specifications. The team is responsive, well-organized, and dedicated to ensuring safer highways for the public.',
    quoteBn:
      'সওজ (RHD) প্রজেক্টে রোড সেফটি সলিউশনসের কাজে আমরা অত্যন্ত সন্তুষ্ট। তাদের মার্কিং স্পষ্ট, দীর্ঘস্থায়ী ও স্পেসিফিকেশন সম্মত। টিমটি অত্যন্ত সুসংগঠিত ও দায়িত্বশীল।',
  },
];

export const SEED_PROJECTS: Project[] = ${JSON.stringify(projects, null, 2)};
`;

fs.writeFileSync('src/data/seedProjects.ts', content, 'utf8');
fs.unlinkSync('src/data/scrapedProjects.json');
console.log('Seed generated:', projects.length, 'projects,', projects.filter((p) => p.isBookmarked).length, 'bookmarked');
