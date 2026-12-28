import type { EquipmentItem, Project, SiteSettings, TestimonialItem } from '../types';

export const INITIAL_SETTINGS: SiteSettings = {
  companyName: 'Road Safety Solutions',
  phone: '01710-400780',
  phoneHref: '+8801710400780',
  secondaryPhones: ['01814-464683', '01611-248700'],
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
    image: '/assets/equip-kettle.webp',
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
    image: '/assets/equip-machine.webp',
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
    image: '/assets/equip-blower.webp',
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

export const SEED_PROJECTS: Project[] = [
  {
    "id": "proj-1",
    "title": "Project at Sapahar LGED, Naogaon",
    "slug": "project-at-sapahar-lged-naogaon",
    "summary": "For Sapahar LGED, Naogaon, we delivered a professional thermoplastic road marking service aimed at upgrading the regional road infrastructure. Our work involved a...",
    "description": "For Sapahar LGED, Naogaon, we delivered a professional thermoplastic road marking service aimed at upgrading the regional road infrastructure. Our work involved applying clear and long-lasting markings that help drivers stay within their lanes and navigate safely through the Sapahar area.\n\nThe materials used in this project are designed to withstand local weather conditions and heavy use, ensuring that the LGED roads remain visible and safe for the public for a long period.",
    "location": "Sapahar LGED, Naogaon",
    "district": "Naogaon",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": true,
    "featuredOrder": 4,
    "status": "published",
    "coverImageId": "img-1-1",
    "images": [
      {
        "id": "img-1-1",
        "url": "/assets/projects/project-at-sapahar-lged-naogaon-1.webp",
        "thumbUrl": "/assets/projects/project-at-sapahar-lged-naogaon-1-thumb.webp",
        "sizeKb": 42,
        "caption": "Project at Sapahar LGED, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-1-2",
        "url": "/assets/projects/project-at-sapahar-lged-naogaon-2.webp",
        "thumbUrl": "/assets/projects/project-at-sapahar-lged-naogaon-2-thumb.webp",
        "sizeKb": 71,
        "caption": "Project at Sapahar LGED, Naogaon — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-1-3",
        "url": "/assets/projects/project-at-sapahar-lged-naogaon-3.webp",
        "thumbUrl": "/assets/projects/project-at-sapahar-lged-naogaon-3-thumb.webp",
        "sizeKb": 310,
        "caption": "Project at Sapahar LGED, Naogaon — Site Photo 3",
        "sortOrder": 2
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-2",
    "title": "Project at Dhunat LGED, Bogura",
    "slug": "project-at-dhunat-lged-bogura",
    "summary": "At Dhunat LGED, Bogura, we carried out a comprehensive road marking project to enhance the visibility and discipline of the local road network. We applied premium...",
    "description": "At Dhunat LGED, Bogura, we carried out a comprehensive road marking project to enhance the visibility and discipline of the local road network. We applied premium thermoplastic materials to create bright, long-lasting markings that meet the safety requirements of the LGED.\n\nThese markings are critical for guiding local transport and improving road safety in the Dhunat area. Our team ensured that every line was applied with precision for maximum durability and effectiveness.",
    "location": "Dhunat LGED, Bogura",
    "district": "Bogura",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": true,
    "featuredOrder": 2,
    "status": "published",
    "coverImageId": "img-2-1",
    "images": [
      {
        "id": "img-2-1",
        "url": "/assets/projects/project-at-dhunat-lged-bogura-1.webp",
        "thumbUrl": "/assets/projects/project-at-dhunat-lged-bogura-1-thumb.webp",
        "sizeKb": 101,
        "caption": "Project at Dhunat LGED, Bogura — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-2-2",
        "url": "/assets/projects/project-at-dhunat-lged-bogura-2.webp",
        "thumbUrl": "/assets/projects/project-at-dhunat-lged-bogura-2-thumb.webp",
        "sizeKb": 129,
        "caption": "Project at Dhunat LGED, Bogura — Site Photo 2",
        "sortOrder": 1
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-3",
    "title": "Project at Atrai, Naogaon",
    "slug": "road-marking-thermoplastic-project-at-atrai-naogaon",
    "summary": "We completed a thermoplastic road marking project in Atrai, Naogaon, delivering clear and durable road line markings to support safer traffic movement in the area...",
    "description": "We completed a thermoplastic road marking project in Atrai, Naogaon, delivering clear and durable road line markings to support safer traffic movement in the area. The project included the application of high-quality thermoplastic materials designed for long-lasting performance and excellent night-time visibility.\n\nOur team carried out the work with careful attention to road layout, traffic needs, and surface condition. The completed markings help drivers maintain lane discipline, improve road guidance, and enhance overall road safety for both vehicles and pedestrians.",
    "location": "Atrai, Naogaon",
    "district": "Naogaon",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-3-1",
    "images": [
      {
        "id": "img-3-1",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-1.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-1-thumb.webp",
        "sizeKb": 67,
        "caption": "Project at Atrai, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-3-2",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-2.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-2-thumb.webp",
        "sizeKb": 47,
        "caption": "Project at Atrai, Naogaon — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-3-3",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-3.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-3-thumb.webp",
        "sizeKb": 248,
        "caption": "Project at Atrai, Naogaon — Site Photo 3",
        "sortOrder": 2
      },
      {
        "id": "img-3-4",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-4.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-atrai-naogaon-4-thumb.webp",
        "sizeKb": 50,
        "caption": "Project at Atrai, Naogaon — Site Photo 4",
        "sortOrder": 3
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-4",
    "title": "Project at Tin Matha, Bogra",
    "slug": "road-marking-thermoplastic-project-at-tin-matha-bogra",
    "summary": "At Tin Matha, Bogra, we completed a road marking thermoplastic project in a busy traffic zone where clear road markings are essential for smooth vehicle movement....",
    "description": "At Tin Matha, Bogra, we completed a road marking thermoplastic project in a busy traffic zone where clear road markings are essential for smooth vehicle movement. This project was designed to improve traffic control, guide drivers more effectively, and reduce confusion at key road points.\n\nUsing premium thermoplastic road marking materials, we applied strong and visible lines that can withstand regular traffic pressure. The project contributes to better lane management and supports a safer driving experience in one of Bogra’s important road areas.",
    "location": "Tin Matha, Bogra",
    "district": "Bogura",
    "clientType": "RHD",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-4-1",
    "images": [
      {
        "id": "img-4-1",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-1.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-1-thumb.webp",
        "sizeKb": 248,
        "caption": "Project at Tin Matha, Bogra — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-4-2",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-2.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-2-thumb.webp",
        "sizeKb": 304,
        "caption": "Project at Tin Matha, Bogra — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-4-3",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-3.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-3-thumb.webp",
        "sizeKb": 131,
        "caption": "Project at Tin Matha, Bogra — Site Photo 3",
        "sortOrder": 2
      },
      {
        "id": "img-4-4",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-4.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-4-thumb.webp",
        "sizeKb": 370,
        "caption": "Project at Tin Matha, Bogra — Site Photo 4",
        "sortOrder": 3
      },
      {
        "id": "img-4-5",
        "url": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-5.webp",
        "thumbUrl": "/assets/projects/road-marking-thermoplastic-project-at-tin-matha-bogra-5-thumb.webp",
        "sizeKb": 102,
        "caption": "Project at Tin Matha, Bogra — Site Photo 5",
        "sortOrder": 4
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-5",
    "title": "Kusumba Mosque, Naogaon",
    "slug": "kusumba-mosque-naogaon",
    "summary": "We carried out a thermoplastic road marking project near Kusumba Mosque, Naogaon, an important location that attracts both local visitors and tourists. In this ar...",
    "description": "We carried out a thermoplastic road marking project near Kusumba Mosque, Naogaon, an important location that attracts both local visitors and tourists. In this area, well-planned road markings are necessary to improve traffic order and ensure safer movement around the site.\n\nThe project involved applying durable thermoplastic markings that offer strong adhesion, long service life, and high reflectivity. These markings help create better road organization, improve navigation, and support safer access around the surrounding area.",
    "location": "Kusumba Mosque, Naogaon",
    "district": "Naogaon",
    "clientType": "Municipality",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-5-1",
    "images": [
      {
        "id": "img-5-1",
        "url": "/assets/projects/kusumba-mosque-naogaon-1.webp",
        "thumbUrl": "/assets/projects/kusumba-mosque-naogaon-1-thumb.webp",
        "sizeKb": 310,
        "caption": "Kusumba Mosque, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-5-2",
        "url": "/assets/projects/kusumba-mosque-naogaon-2.webp",
        "thumbUrl": "/assets/projects/kusumba-mosque-naogaon-2-thumb.webp",
        "sizeKb": 168,
        "caption": "Kusumba Mosque, Naogaon — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-5-3",
        "url": "/assets/projects/kusumba-mosque-naogaon-3.webp",
        "thumbUrl": "/assets/projects/kusumba-mosque-naogaon-3-thumb.webp",
        "sizeKb": 199,
        "caption": "Kusumba Mosque, Naogaon — Site Photo 3",
        "sortOrder": 2
      },
      {
        "id": "img-5-4",
        "url": "/assets/projects/kusumba-mosque-naogaon-4.webp",
        "thumbUrl": "/assets/projects/kusumba-mosque-naogaon-4-thumb.webp",
        "sizeKb": 129,
        "caption": "Kusumba Mosque, Naogaon — Site Photo 4",
        "sortOrder": 3
      },
      {
        "id": "img-5-5",
        "url": "/assets/projects/kusumba-mosque-naogaon-5.webp",
        "thumbUrl": "/assets/projects/kusumba-mosque-naogaon-5-thumb.webp",
        "sizeKb": 59,
        "caption": "Kusumba Mosque, Naogaon — Site Photo 5",
        "sortOrder": 4
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-6",
    "title": "Project at Dhunat, Bogra",
    "slug": "project-at-dhunat-bogra",
    "summary": "Our team completed a road marking thermoplastic project in Dhunat, Bogra, aimed at improving the safety and visibility of road infrastructure in the area. The pro...",
    "description": "Our team completed a road marking thermoplastic project in Dhunat, Bogra, aimed at improving the safety and visibility of road infrastructure in the area. The project was completed using reliable thermoplastic materials that provide bright, clean, and durable road markings.\n\nThese road markings play an important role in guiding traffic, especially in areas where vehicle movement needs better direction and lane control. With this project, we helped support safer roads and improved traffic flow for the local community.",
    "location": "Dhunat, Bogra",
    "district": "Bogura",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-6-1",
    "images": [
      {
        "id": "img-6-1",
        "url": "/assets/projects/project-at-dhunat-bogra-1.webp",
        "thumbUrl": "/assets/projects/project-at-dhunat-bogra-1-thumb.webp",
        "sizeKb": 87,
        "caption": "Project at Dhunat, Bogra — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-6-2",
        "url": "/assets/projects/project-at-dhunat-bogra-2.webp",
        "thumbUrl": "/assets/projects/project-at-dhunat-bogra-2-thumb.webp",
        "sizeKb": 63,
        "caption": "Project at Dhunat, Bogra — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-6-3",
        "url": "/assets/projects/project-at-dhunat-bogra-3.webp",
        "thumbUrl": "/assets/projects/project-at-dhunat-bogra-3-thumb.webp",
        "sizeKb": 129,
        "caption": "Project at Dhunat, Bogra — Site Photo 3",
        "sortOrder": 2
      },
      {
        "id": "img-6-4",
        "url": "/assets/projects/project-at-dhunat-bogra-4.webp",
        "thumbUrl": "/assets/projects/project-at-dhunat-bogra-4-thumb.webp",
        "sizeKb": 74,
        "caption": "Project at Dhunat, Bogra — Site Photo 4",
        "sortOrder": 3
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-7",
    "title": "Project at Sapahar, Naogaon",
    "slug": "project-at-sapahar-naogaon",
    "summary": "We successfully completed a thermoplastic road marking project in Sapahar, Naogaon, providing effective and durable road line solutions for improved traffic manag...",
    "description": "We successfully completed a thermoplastic road marking project in Sapahar, Naogaon, providing effective and durable road line solutions for improved traffic management. The project was carried out with a focus on visibility, road user safety, and long-lasting performance.\n\nBy using quality thermoplastic application methods, we ensured the markings remain clear and effective even with regular road use. The completed work helps improve driver awareness, supports lane discipline, and contributes to a safer road environment.",
    "location": "Sapahar, Naogaon",
    "district": "Naogaon",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-7-1",
    "images": [
      {
        "id": "img-7-1",
        "url": "/assets/projects/project-at-sapahar-naogaon-1.webp",
        "thumbUrl": "/assets/projects/project-at-sapahar-naogaon-1-thumb.webp",
        "sizeKb": 50,
        "caption": "Project at Sapahar, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-7-2",
        "url": "/assets/projects/project-at-sapahar-naogaon-2.webp",
        "thumbUrl": "/assets/projects/project-at-sapahar-naogaon-2-thumb.webp",
        "sizeKb": 67,
        "caption": "Project at Sapahar, Naogaon — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-7-3",
        "url": "/assets/projects/project-at-sapahar-naogaon-3.webp",
        "thumbUrl": "/assets/projects/project-at-sapahar-naogaon-3-thumb.webp",
        "sizeKb": 87,
        "caption": "Project at Sapahar, Naogaon — Site Photo 3",
        "sortOrder": 2
      },
      {
        "id": "img-7-4",
        "url": "/assets/projects/project-at-sapahar-naogaon-4.webp",
        "thumbUrl": "/assets/projects/project-at-sapahar-naogaon-4-thumb.webp",
        "sizeKb": 248,
        "caption": "Project at Sapahar, Naogaon — Site Photo 4",
        "sortOrder": 3
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-8",
    "title": "Project at Sathmatha, Bogra",
    "slug": "project-at-sathmatha-bogra",
    "summary": "At Sathmatha, Bogra, we completed a thermoplastic road marking project in one of the city’s most recognized and active traffic points. Due to the high traffic vol...",
    "description": "At Sathmatha, Bogra, we completed a thermoplastic road marking project in one of the city’s most recognized and active traffic points. Due to the high traffic volume and road complexity in this location, accurate and visible road markings are essential for maintaining safe and organized vehicle movement.\n\nThe project involved applying durable thermoplastic markings that provide strong visibility during both day and night. These markings help direct traffic more effectively, support safer crossing and turning movement, and improve the overall road experience for commuters.",
    "location": "Sathmatha, Bogra",
    "district": "Bogura",
    "clientType": "RHD",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-8-1",
    "images": [
      {
        "id": "img-8-1",
        "url": "/assets/projects/project-at-sathmatha-bogra-1.webp",
        "thumbUrl": "/assets/projects/project-at-sathmatha-bogra-1-thumb.webp",
        "sizeKb": 129,
        "caption": "Project at Sathmatha, Bogra — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-8-2",
        "url": "/assets/projects/project-at-sathmatha-bogra-2.webp",
        "thumbUrl": "/assets/projects/project-at-sathmatha-bogra-2-thumb.webp",
        "sizeKb": 87,
        "caption": "Project at Sathmatha, Bogra — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-8-3",
        "url": "/assets/projects/project-at-sathmatha-bogra-3.webp",
        "thumbUrl": "/assets/projects/project-at-sathmatha-bogra-3-thumb.webp",
        "sizeKb": 102,
        "caption": "Project at Sathmatha, Bogra — Site Photo 3",
        "sortOrder": 2
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-9",
    "title": "Project at Tanore LGED, Rajshahi",
    "slug": "project-at-tanore-lged-rajshahi",
    "summary": "At Tanore LGED, Rajshahi, we successfully executed a road marking project designed to improve the safety of the local road network. The application included preci...",
    "description": "At Tanore LGED, Rajshahi, we successfully executed a road marking project designed to improve the safety of the local road network. The application included precise lane markings and safety signs using premium thermoplastic materials to ensure the roads remain safe for all types of vehicles.\n\nThis project supports the regional development goals of the LGED by providing clear, reflective lines that are essential for night-time driving and overall traffic discipline in the Tanore area.",
    "location": "Tanore LGED, Rajshahi",
    "district": "Rajshahi",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-9-1",
    "images": [
      {
        "id": "img-9-1",
        "url": "/assets/projects/project-at-tanore-lged-rajshahi-1.webp",
        "thumbUrl": "/assets/projects/project-at-tanore-lged-rajshahi-1-thumb.webp",
        "sizeKb": 56,
        "caption": "Project at Tanore LGED, Rajshahi — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-9-2",
        "url": "/assets/projects/project-at-tanore-lged-rajshahi-2.webp",
        "thumbUrl": "/assets/projects/project-at-tanore-lged-rajshahi-2-thumb.webp",
        "sizeKb": 248,
        "caption": "Project at Tanore LGED, Rajshahi — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-9-3",
        "url": "/assets/projects/project-at-tanore-lged-rajshahi-3.webp",
        "thumbUrl": "/assets/projects/project-at-tanore-lged-rajshahi-3-thumb.webp",
        "sizeKb": 74,
        "caption": "Project at Tanore LGED, Rajshahi — Site Photo 3",
        "sortOrder": 2
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-10",
    "title": "Project at Rani Nagor LGED, Naogaon",
    "slug": "project-at-rani-nagor-lged-naogaon",
    "summary": "We carried out a thermoplastic road marking project at Rani Nagor LGED, Naogaon, delivering high-quality line markings for improved road safety. The project was c...",
    "description": "We carried out a thermoplastic road marking project at Rani Nagor LGED, Naogaon, delivering high-quality line markings for improved road safety. The project was completed with a focus on creating a well-organized road environment that supports safer vehicle movement across the sub-district.\n\nUsing heat-applied thermoplastic paint, we ensured that the markings offer excellent adhesion and resistance to heavy traffic. This project contributes significantly to the safety and visibility of the roads managed by the local government.",
    "location": "Rani Nagor LGED, Naogaon",
    "district": "Naogaon",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": true,
    "featuredOrder": 6,
    "status": "published",
    "coverImageId": "img-10-1",
    "images": [
      {
        "id": "img-10-1",
        "url": "/assets/projects/project-at-rani-nagor-lged-naogaon-1.webp",
        "thumbUrl": "/assets/projects/project-at-rani-nagor-lged-naogaon-1-thumb.webp",
        "sizeKb": 136,
        "caption": "Project at Rani Nagor LGED, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-10-2",
        "url": "/assets/projects/project-at-rani-nagor-lged-naogaon-2.webp",
        "thumbUrl": "/assets/projects/project-at-rani-nagor-lged-naogaon-2-thumb.webp",
        "sizeKb": 102,
        "caption": "Project at Rani Nagor LGED, Naogaon — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-10-3",
        "url": "/assets/projects/project-at-rani-nagor-lged-naogaon-3.webp",
        "thumbUrl": "/assets/projects/project-at-rani-nagor-lged-naogaon-3-thumb.webp",
        "sizeKb": 67,
        "caption": "Project at Rani Nagor LGED, Naogaon — Site Photo 3",
        "sortOrder": 2
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-11",
    "title": "Project In front of BRTC Market, Bogura",
    "slug": "project-in-front-of-brtc-market-bogura",
    "summary": "We completed a vital road marking project in front of the BRTC Market, Bogura, an area known for high pedestrian and vehicle activity. In such a busy commercial z...",
    "description": "We completed a vital road marking project in front of the BRTC Market, Bogura, an area known for high pedestrian and vehicle activity. In such a busy commercial zone, clear and durable thermoplastic markings are essential to manage parking, pedestrian crossings, and traffic flow effectively.\n\nThe project focused on maximizing visibility and reducing congestion in front of the market. Our team applied strong, bright markings that help guide drivers and ensure a safer environment for shoppers and commuters.",
    "location": "BRTC Market, Bogura",
    "district": "Bogura",
    "clientType": "Municipality",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": true,
    "featuredOrder": 5,
    "status": "published",
    "coverImageId": "img-11-1",
    "images": [
      {
        "id": "img-11-1",
        "url": "/assets/projects/project-in-front-of-brtc-market-bogura-1.webp",
        "thumbUrl": "/assets/projects/project-in-front-of-brtc-market-bogura-1-thumb.webp",
        "sizeKb": 74,
        "caption": "Project In front of BRTC Market, Bogura — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-11-2",
        "url": "/assets/projects/project-in-front-of-brtc-market-bogura-2.webp",
        "thumbUrl": "/assets/projects/project-in-front-of-brtc-market-bogura-2-thumb.webp",
        "sizeKb": 50,
        "caption": "Project In front of BRTC Market, Bogura — Site Photo 2",
        "sortOrder": 1
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-12",
    "title": "Project at Atrai LGED, Naogaon",
    "slug": "project-at-atrai-lged-naogaon",
    "summary": "We completed a specialized thermoplastic road marking project for Atrai LGED, Naogaon, focusing on enhancing the quality and safety of local government engineerin...",
    "description": "We completed a specialized thermoplastic road marking project for Atrai LGED, Naogaon, focusing on enhancing the quality and safety of local government engineering roads. This project involved applying high-visibility markings that meet official standards for regional road safety and traffic management.\n\nBy using durable thermoplastic materials, we provided a solution that ensures long-term performance and clarity. These markings help organize traffic flow and improve the overall infrastructure for the local community in Atrai.",
    "location": "Atrai LGED, Naogaon",
    "district": "Naogaon",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-12-1",
    "images": [
      {
        "id": "img-12-1",
        "url": "/assets/projects/project-at-atrai-lged-naogaon-1.webp",
        "thumbUrl": "/assets/projects/project-at-atrai-lged-naogaon-1-thumb.webp",
        "sizeKb": 111,
        "caption": "Project at Atrai LGED, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-12-2",
        "url": "/assets/projects/project-at-atrai-lged-naogaon-2.webp",
        "thumbUrl": "/assets/projects/project-at-atrai-lged-naogaon-2-thumb.webp",
        "sizeKb": 59,
        "caption": "Project at Atrai LGED, Naogaon — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-12-3",
        "url": "/assets/projects/project-at-atrai-lged-naogaon-3.webp",
        "thumbUrl": "/assets/projects/project-at-atrai-lged-naogaon-3-thumb.webp",
        "sizeKb": 248,
        "caption": "Project at Atrai LGED, Naogaon — Site Photo 3",
        "sortOrder": 2
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-13",
    "title": "Project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon",
    "slug": "project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon",
    "summary": "We completed a major thermoplastic road marking project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon, covering an important road network area with tr...",
    "description": "We completed a major thermoplastic road marking project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon, covering an important road network area with traffic movement that requires clear and dependable markings. This project was completed to improve traffic safety, lane organization, and road usability.\n\nOur team used high-performance thermoplastic road marking materials to create visible and lasting road lines suited for busy road conditions. The finished work helps improve traffic guidance, supports safer transport movement, and adds value to the road infrastructure in the area.",
    "location": "Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon",
    "district": "Naogaon",
    "clientType": "RHD",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-24",
    "isBookmarked": false,
    "featuredOrder": 99,
    "status": "published",
    "coverImageId": "img-13-1",
    "images": [
      {
        "id": "img-13-1",
        "url": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-1.webp",
        "thumbUrl": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-1-thumb.webp",
        "sizeKb": 59,
        "caption": "Project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-13-2",
        "url": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-2.webp",
        "thumbUrl": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-2-thumb.webp",
        "sizeKb": 71,
        "caption": "Project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon — Site Photo 2",
        "sortOrder": 1
      },
      {
        "id": "img-13-3",
        "url": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-3.webp",
        "thumbUrl": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-3-thumb.webp",
        "sizeKb": 79,
        "caption": "Project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon — Site Photo 3",
        "sortOrder": 2
      },
      {
        "id": "img-13-4",
        "url": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-4.webp",
        "thumbUrl": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-4-thumb.webp",
        "sizeKb": 78,
        "caption": "Project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon — Site Photo 4",
        "sortOrder": 3
      },
      {
        "id": "img-13-5",
        "url": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-5.webp",
        "thumbUrl": "/assets/projects/project-at-bot-toli-gc-gabtoli-hat-rh-road-niamotpur-naogaon-5-thumb.webp",
        "sizeKb": 81,
        "caption": "Project at Bot Toli GC, Gabtoli Hat, R&H Road, Niamotpur, Naogaon — Site Photo 5",
        "sortOrder": 4
      }
    ],
    "createdAt": "2026-04-24T09:00:00Z",
    "updatedAt": "2026-04-24T09:00:00Z"
  },
  {
    "id": "proj-14",
    "title": "Project at Niyamotpur LGED, Naogaon",
    "slug": "project-at-niyamotpur-lged-naogaon",
    "summary": "We successfully completed a thermoplastic road marking project at Niyamotpur LGED, Naogaon. This project was executed to provide clear traffic direction and impro...",
    "description": "We successfully completed a thermoplastic road marking project at Niyamotpur LGED, Naogaon. This project was executed to provide clear traffic direction and improve road safety standards for the local government-managed roads in the Niyamotpur region.\n\nUsing high-performance thermoplastic application techniques, we provided durable and reflective lines that help minimize traffic risks. The project ensures that the road surface is well-organized and easy to navigate for all road users.",
    "location": "Niyamotpur LGED, Naogaon",
    "district": "Naogaon",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-25",
    "isBookmarked": true,
    "featuredOrder": 3,
    "status": "published",
    "coverImageId": "img-14-1",
    "images": [
      {
        "id": "img-14-1",
        "url": "/assets/projects/project-at-niyamotpur-lged-naogaon-1.webp",
        "thumbUrl": "/assets/projects/project-at-niyamotpur-lged-naogaon-1-thumb.webp",
        "sizeKb": 112,
        "caption": "Project at Niyamotpur LGED, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-14-2",
        "url": "/assets/projects/project-at-niyamotpur-lged-naogaon-2.webp",
        "thumbUrl": "/assets/projects/project-at-niyamotpur-lged-naogaon-2-thumb.webp",
        "sizeKb": 50,
        "caption": "Project at Niyamotpur LGED, Naogaon — Site Photo 2",
        "sortOrder": 1
      }
    ],
    "createdAt": "2026-04-25T09:00:00Z",
    "updatedAt": "2026-04-25T09:00:00Z"
  },
  {
    "id": "proj-15",
    "title": "Project at Manda, Naogaon",
    "slug": "project-at-manda-naogaon",
    "summary": "We completed a road marking thermoplastic project in Manda, Naogaon, providing effective traffic solutions for a safer road environment. This project involved the...",
    "description": "We completed a road marking thermoplastic project in Manda, Naogaon, providing effective traffic solutions for a safer road environment. This project involved the application of high-quality, reflective thermoplastic lines to help guide traffic and improve driver awareness throughout the Manda area.\n\nThe project contributes to the overall safety of the road network by ensuring that lane divisions and road edges are clearly visible, especially during low-light conditions and bad weather.",
    "location": "Manda, Naogaon",
    "district": "Naogaon",
    "clientType": "LGED",
    "serviceType": "Thermoplastic Road Marking",
    "completedDate": "2026-04-30",
    "isBookmarked": true,
    "featuredOrder": 1,
    "status": "published",
    "coverImageId": "img-15-1",
    "images": [
      {
        "id": "img-15-1",
        "url": "/assets/projects/project-at-manda-naogaon-1.webp",
        "thumbUrl": "/assets/projects/project-at-manda-naogaon-1-thumb.webp",
        "sizeKb": 102,
        "caption": "Project at Manda, Naogaon — Site Photo 1",
        "sortOrder": 0
      },
      {
        "id": "img-15-2",
        "url": "/assets/projects/project-at-manda-naogaon-2.webp",
        "thumbUrl": "/assets/projects/project-at-manda-naogaon-2-thumb.webp",
        "sizeKb": 310,
        "caption": "Project at Manda, Naogaon — Site Photo 2",
        "sortOrder": 1
      }
    ],
    "createdAt": "2026-04-30T09:00:00Z",
    "updatedAt": "2026-04-30T09:00:00Z"
  }
];
