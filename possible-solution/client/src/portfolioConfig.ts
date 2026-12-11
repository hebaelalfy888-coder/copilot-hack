/**
 * ============================================================================
 * CENTRALIZED PORTFOLIO CONFIGURATION — HEBA ELALFY
 * ============================================================================
 * This is the single place to customize every section of your portfolio.
 *
 * HOW TO EDIT THIS FILE:
 * - Change text inside single quotes ('...'). Keep the quotes intact!
 * - For lists like `items: [...]`, `technologies: [...]`, or `skillsCovered: [...]`,
 *   put each entry inside quotes separated by commas, e.g. ['Python', 'C++'].
 *
 * HOW TO REPLACE IMAGES:
 * 1. Put your image file inside the `public/images/` folder:
 *    - Profile photo:       `public/images/profile.jpg`
 *    - Project screenshot:  `public/images/project-1.jpg`
 *    - Certificate image:   `public/images/cisco-certificate.jpg`
 * 2. Set the matching `profilePhotoUrl` or `imageUrl` field below to:
 *    `'/images/your-file-name.jpg'` (or paste any `https://...` image URL).
 * 3. Leave `''` if you have not uploaded an image yet.
 * ============================================================================
 */

export interface SkillChamberGroup {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  artifactShape: 'octahedron' | 'torus' | 'icosahedron' | 'prism';
  items: string[];
}

export interface ProjectPortalItem {
  id: string;
  roman: string;
  title: string;
  category: string;
  statusNote: string;
  summary: string;
  details: string;
  technologies: string[];
  /** Path in public/images/ (e.g. '/images/project-1.jpg') or image URL */
  imageUrl: string;
  /** GitHub repository URL */
  repositoryUrl: string;
  /** Live demo URL */
  liveUrl: string;
  accentHue: number;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  courseDetails: string;
  skillsCovered: string[];
  credentialUrl: string;
  /** Path in public/images/ (e.g. '/images/cisco-certificate.jpg') or image URL */
  imageUrl: string;
}

export interface ContactLinkItem {
  id: string;
  label: string;
  value: string;
  href: string;
}

export interface PortfolioProfile {
  /** 1. PERSONAL PROFILE */
  name: string;
  role: string;
  tagline: string;
  email: string;
  /** Path in public/images/ (e.g. '/images/profile.jpg') or image URL */
  profilePhotoUrl: string;
  location: string;

  /** 2. EDUCATION */
  university: string;
  department: string;
  academicFocus: string;

  /** 3. ABOUT ME */
  bioHeading: string;
  bioParagraphs: string[];

  /** 4. SKILLS (ONLY ADD SKILLS YOU HAVE ENTERED YOURSELF) */
  skillGroups: SkillChamberGroup[];

  /** 5. PROJECTS (EDIT THIS CONFIG TO UPDATE THE PUBLISHED PORTFOLIO) */
  projects: ProjectPortalItem[];

  /** 6. CERTIFICATES & COURSES */
  certificates: CertificateItem[];

  /** 7. CONTACT & SOCIAL MEDIA LINKS */
  contactLinks: ContactLinkItem[];
}

export const PORTFOLIO_CONFIG: PortfolioProfile = {
  /* ------------------------------------------------------------------------
     1. PERSONAL PROFILE
     ------------------------------------------------------------------------ */
  name: 'Heba Elalfy',
  role: 'Computer Science Student',
  tagline: 'Exploring the space between logic and imagination.',
  email: 'hebaelalfy286@gmail.com',
  profilePhotoUrl: '/images/profile.jpg',
  location: 'Innovation University · Computer Science Student',

  /* ------------------------------------------------------------------------
     2. EDUCATION
     ------------------------------------------------------------------------ */
  university: 'Innovation University',
  department: '',
  academicFocus: 'Computer Science · Problem Solving · Digital Systems',

  /* ------------------------------------------------------------------------
     3. ABOUT ME
     ------------------------------------------------------------------------ */
  bioHeading: 'Curiosity, Logic & Continuous Growth',
  bioParagraphs: [
    'I’m Heba Elalfy, a Computer Science student at Innovation University, driven by curiosity, ambition, and a passion for technology.',
    'I see Computer Science as more than just programming — it’s a way of thinking, solving problems, and turning ideas into meaningful digital experiences. I’m passionate about exploring new technologies, strengthening my technical foundation, and continuously challenging myself to grow.',
    'I believe that real progress comes from curiosity, consistency, and the courage to think differently. As I continue my journey, I’m focused on building my skills, creating meaningful projects, and developing into a professional who brings both creativity and logic to every challenge.',
    'I’m not just learning how technology works; I’m preparing to be part of what comes next.',
  ],

  /* ------------------------------------------------------------------------
     4. SKILLS (ADD YOUR OWN LANGUAGES, TOOLS & TECHNICAL SKILLS)
     ------------------------------------------------------------------------ */
  skillGroups: [
    {
      id: 'programming-languages',
      roman: '01',
      title: 'Programming Languages',
      subtitle: 'Languages you have studied or practiced',
      artifactShape: 'octahedron',
      items: [],
    },
    {
      id: 'tools-technologies',
      roman: '02',
      title: 'Tools & Technologies',
      subtitle: 'Software, editors, and development tools you use',
      artifactShape: 'icosahedron',
      items: [],
    },
    {
      id: 'technical-skills',
      roman: '03',
      title: 'Technical Skills',
      subtitle: 'Core computer science and problem-solving skills',
      artifactShape: 'torus',
      items: [],
    },
    {
      id: 'currently-exploring',
      roman: '04',
      title: 'Currently Learning',
      subtitle: 'Topics and areas you are actively exploring',
      artifactShape: 'prism',
      items: [],
    },
  ],

  /* ------------------------------------------------------------------------
     5. PROJECTS (EDIT THIS CONFIGURATION TO UPDATE THE PUBLISHED PORTFOLIO)
     ------------------------------------------------------------------------ */
  projects: [
    {
      id: 'project-slot-1',
      roman: 'Project 01',
      title: 'Smart Parking System',
      category: 'Hardware & Software · C++ · Introduction to Computers (Team Project)',
      statusNote: 'In development',
      summary:
        'A team-built smart parking system with a C++ application and six sensors: two for the entrance and exit gates and four for parking spaces. It tracks availability for four cars in real time to make parking easier and reduce unnecessary traffic.',
      details: 'Currently under development.',
      technologies: ['C++', 'Sensors', 'Hardware Integration', 'Embedded Systems'],
      imageUrl: '/images/project-1.jpg',
      repositoryUrl: '',
      liveUrl: '',
      accentHue: 272,
    },
  ],

  /* ------------------------------------------------------------------------
     6. CERTIFICATES & COURSES (CISCO SLOT PREPARED — LEFT EMPTY FOR UPLOAD)
     ------------------------------------------------------------------------ */
  certificates: [
    {
      id: 'cert-cisco',
      title: 'Computer Hardware Basics',
      issuer: 'Cisco',
      date: '5 Dec 2026',
      courseDetails:
        'Completed Cisco Networking Academy’s Computer Hardware Basics course, covering PC assembly, laptops, mobile devices, and hardware safety.',
      skillsCovered: [],
      credentialUrl: 'https://www.netacad.com/recognitions/verify/b87994c2-6fb9-4fa4-b47e-b7a86f465026',
      imageUrl: '/images/cisco-certificate.jpg',
    },
  ],

  /* ------------------------------------------------------------------------
     7. CONTACT & SOCIAL MEDIA LINKS
     ------------------------------------------------------------------------ */
  contactLinks: [
    {
      id: 'email',
      label: 'Email',
      value: 'hebaelalfy286@gmail.com',
      href: 'mailto:hebaelalfy286@gmail.com',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'linkedin.com/in/heba-elalfy-600372401',
      href: 'https://www.linkedin.com/in/heba-elalfy-600372401',
    },
  ],
};
