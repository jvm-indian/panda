const CDN_BASE =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

function proxyUrl(filename: string): string {
  const source = encodeURIComponent(`${CDN_BASE}${filename}`);
  return `https://images.higgs.ai/?default=1&output=webp&url=${source}&w=2688&q=85`;
}

export const SCENE_LAYERS = {
  sky: proxyUrl('hf_20261124_032051_b03be317-55bc-49c0-9643-583fc5604213.png'),
  side: proxyUrl('hf_20261124_032150_6a19ddba-1bad-419f-9e29-dca0828c11eb.png'),
  stairs: proxyUrl('hf_20261124_050711_a8f1e754-6cb0-4763-b6a4-e7acd19f6d16.png'),
  hall: proxyUrl('hf_20261124_032131_a39a98b6-be3d-473c-a0a1-5ad2850557e7.png'),
  people: proxyUrl('hf_20261124_050913_015b6505-badf-4834-b44e-dca4af03c966.png'),
  larch: proxyUrl('hf_20261124_032234_5b1a89ba-826e-4bdd-9416-0faf5b650f82.png'),
  pav: proxyUrl('hf_20261124_032301_6b8aa813-522f-412c-b90d-0bfaf40c7590.png'),
  mid: proxyUrl('hf_20261124_032324_f9cb6fb0-9f9d-4f42-adcb-cfeae0e153da.png'),
  near: proxyUrl('hf_20261124_032346_c94ad70e-0a0f-4a4e-99f8-39e0200da791.png'),
  lake: proxyUrl('hf_20261124_032412_9f658303-9bca-4653-a7e8-7fcb3788f887.png'),
  walls: proxyUrl('hf_20261124_032423_d01ee5a9-9ec6-424c-93bb-9972ecf2f3cf.png'),
  arch: proxyUrl('hf_20261124_025152_784dec8b-ad51-476d-9e19-dbca11ca8d01.png'),
  flags: proxyUrl('hf_20261124_032437_291e3d42-e769-437c-abcf-ecf2965a8feb.png'),
} as const;

export const RESUME = {
  name: 'Pravallika M',
  phone: '+91 9739895755',
  email: 'pravallikam31@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pravallika-m-833396279',
  github: 'https://github.com/pravallikam31-spec',
  resumePdf: '/assets/aistudio/Updated_Resume_abe8d599.pdf',
  education: [
    {
      institution: 'SJB Institute of Technology (SJBIT)',
      location: 'Bengaluru, Karnataka',
      period: '2023 – 2027',
      degree: 'Bachelor of Engineering in Information Science & Engineering',
      score: 'CGPA: 8.61/10 · 6th Semester SGPA: 9.26',
      coursework:
        'Data Structures & Algorithms, Object-Oriented Programming, Operating Systems, Computer Networks, DBMS, Software Engineering',
    },
    {
      institution: 'Kumarans PU College',
      location: 'Bengaluru, Karnataka',
      period: '2021 – 2023',
      degree: 'Pre-University (Science)',
      score: 'Percentage: 87.5%',
      coursework: null,
    },
    {
      institution: 'Auden Public School',
      location: 'Bengaluru, Karnataka',
      period: '2021',
      degree: 'SSLC',
      score: 'Percentage: 91.36%',
      coursework: null,
    },
  ],
  skills: [
    {
      category: 'Programming Languages',
      items: 'Java, Python, C, JavaScript',
    },
    {
      category: 'Computer Science',
      items:
        'Data Structures & Algorithms, Object-Oriented Programming, Operating Systems, Computer Networks, DBMS, Software Engineering',
    },
    {
      category: 'Web Technologies',
      items: 'HTML, CSS, React.js, Tailwind CSS',
    },
    {
      category: 'Backend & Database',
      items: 'Firebase, MySQL, Firebase Firestore',
    },
    {
      category: 'Developer Tools',
      items: 'Git, GitHub, VS Code, IntelliJ',
    },
    {
      category: 'Concepts',
      items: 'REST APIs, SDLC, Agile Development, Debugging, Problem Solving',
    },
    {
      category: 'Development Practices',
      items:
        'Object-Oriented Design, REST APIs, Git Version Control, Debugging, SDLC, Agile Methodologies',
    },
  ],
  projects: [
    {
      index: '01',
      title: 'Health Drift AI',
      href: 'https://github.com/pravallikam31-spec',
      points: [
        'Developed an AI-powered health monitoring platform for early lifestyle-based disease risk prediction using a modular frontend and backend architecture.',
        'Built the frontend and backend modules for food tracking, medication reminders, sleep monitoring, and wellness insights.',
      ],
    },
    {
      index: '02',
      title: 'CivicQ',
      href: 'https://github.com/pravallikam31-spec',
      points: [
        'Developed a civic issue reporting platform to enable users to report and track public infrastructure issues.',
        'Independently designed, developed, tested, and deployed the complete application.',
      ],
    },
    {
      index: '03',
      title: 'Temple to Ayurveda',
      href: 'https://github.com/pravallikam31-spec',
      points: [
        'Developed a platform that converts temple floral waste into value-added Ayurvedic products through sustainable waste management and resource optimization.',
        'Designed the frontend, collaborated on solution development, and presented the project during hackathon evaluations.',
      ],
    },
    {
      index: '04',
      title: 'Nayantara',
      href: 'https://github.com/pravallikam31-spec',
      points: [
        'Contributed to the planning and presentation of an AI-based solution for neurodivergent children.',
        'Assisted in documentation, feature planning, and project demonstrations.',
      ],
    },
  ],
  achievements: [
    {
      title: 'Google Developer Groups (GDG) Hackathon 2026',
      detail: 'Secured 3rd Place.',
    },
    {
      title: 'Smart India Hackathon (SIH) 2025',
      detail:
        'Selected among the Top 5 teams from 500+ submitted ideas during the institutional evaluation.',
    },
    {
      title: 'Technex 2026 – IIT (BHU), Varanasi',
      detail:
        'Finalist in both Eco Hackathon and Eureka after qualifying through two competitive online rounds.',
    },
    {
      title: 'Tata Elxsi Hackathon',
      detail: 'Participated in solving industry-oriented software engineering challenges.',
    },
  ],
  certifications: [
    {
      name: 'AWS Cloud Technical Essentials',
      issuer: 'Coursera',
    },
    {
      name: 'Patent Law for Engineers and Scientists',
      issuer: 'NPTEL',
    },
    {
      name: 'Social Networks',
      issuer: 'NPTEL',
    },
  ],
} as const;
