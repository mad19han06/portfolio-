import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  deleteDoc,
  collection,
  query,
  limit,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const OWNER_EMAIL = 'madhansudha2009@gmail.com';
const STATIC_RESUME_URL = '/resume/Madhan_K_Resume.pdf';
const FORMSPREE_ENDPOINT = '';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

function handleFirestoreError(error, operationType, path) {
  const currentUser = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? false,
      isAnonymous: currentUser?.isAnonymous ?? false,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo: (currentUser?.providerData || []).map((p) => ({
        providerId: p.providerId,
        displayName: p.displayName,
        email: p.email,
        photoUrl: p.photoURL,
      })),
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

const DEFAULT_PROFILE = {
  name: 'Madhan K',
  initials: 'MK',
  title: 'UI/UX Designer | Python Developer | Web Developer',
  tagline: '"Creating creative, user-friendly and meaningful digital experiences."',
  shortIntro:
    'B.Sc. Computer Science student passionate about crafting intuitive interfaces, reliable Python applications, and clean responsive websites.',
  location: 'Tamil Nadu, India',
  email: 'madhansudha2009@gmail.com',
  linkedin: 'https://www.linkedin.com/in/madhan-k-167591329',
  photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_9.59.29_AM_42792e12.jpeg',
  aboutText: [
    "Hello! I'm Madhan K, a B.Sc. Computer Science student at Jairam Arts and Science College, Tamil Nadu.",
    'I am passionate about technology, UI/UX design, Python programming, and web development.',
    'I enjoy learning new technologies and developing real-world projects that solve everyday problems.',
    'My goal is to become a skilled professional in the IT industry.',
  ].join('\n\n'),
  educationSummary: 'B.Sc. Computer Science\nJairam Arts and Science College\nTamil Nadu, India · Pursuing',
  objective:
    'To become a skilled IT professional, contribute to innovative projects, improve my technical knowledge, and build user-friendly digital solutions.',
  contactHeading: "Let's Connect!",
  contactDescription:
    "I'm interested in learning opportunities, internships, collaborations, and entry-level opportunities in UI/UX Design and Python Development.",
  resumeUrl: '',
  languages: ['Tamil — Native / Fluent', 'English — Basic communication'],
  interests: [
    'UI/UX Design',
    'Python Development',
    'Web Development',
    'Artificial Intelligence',
    'Cricket',
  ],
};

const DEFAULT_SKILLS = [
  {
    id: 'uiux',
    category: 'UI/UX Design',
    subtitle: 'Designing clear layouts, wireframes, and user-centered flows.',
    items: ['Figma', 'Wireframing', 'Prototyping', 'User Research', 'UI Design'],
    order: 1,
  },
  {
    id: 'programming',
    category: 'Programming',
    subtitle: 'Writing structured scripts and responsive frontend interfaces.',
    items: ['Python', 'HTML', 'CSS', 'JavaScript'],
    order: 2,
  },
  {
    id: 'tools',
    category: 'Tools and Technologies',
    subtitle: 'Modern development environments, cloud platforms, and AI builders.',
    items: [
      'Google AI Studio',
      'Antigravity',
      'Visual Studio Code',
      'Firebase',
      'AI Website Builders',
    ],
    order: 3,
  },
];

const DEFAULT_PROJECTS = [
  {
    id: 'face-recognition-attendance',
    number: 'Project 01',
    title: 'Face Recognition College Attendance System',
    statusLabel: 'Completed',
    category: 'completed',
    description:
      'An AI-powered college attendance management system designed to simplify student attendance tracking using face recognition.',
    technologies: [],
    features: [
      'Face recognition attendance',
      'Admin and faculty login',
      'Student management',
      'User management module',
      'Attendance records',
    ],
    liveUrl: '',
    repoUrl: '',
    order: 1,
  },
  {
    id: 'ai-faq-assistant',
    number: 'Project 02',
    title: 'AI FAQ Assistant',
    statusLabel: 'Built Project',
    category: 'completed',
    description:
      'An AI-powered FAQ platform that helps users find answers through an intelligent question-and-answer system.',
    technologies: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Gemini AI API'],
    features: [
      'AI-generated answers',
      'FAQ management',
      'User authentication',
      'Search functionality',
    ],
    liveUrl: '',
    repoUrl: '',
    order: 2,
  },
  {
    id: 'cloud-emergency-allocation',
    number: 'Project 03',
    title: 'Cloud-Based Emergency Resource Allocation System',
    statusLabel: 'Proposed Concept',
    category: 'concept',
    description:
      'A proposed digital platform for managing emergency resources and improving resource allocation.',
    technologies: [],
    features: [
      'Emergency requests',
      'Resource management',
      'Location-based tracking',
      'Admin dashboard',
    ],
    liveUrl: '',
    repoUrl: '',
    order: 3,
  },
  {
    id: 'smart-fish-market',
    number: 'Project 04',
    title: 'Smart Fish Market',
    statusLabel: 'Concept',
    category: 'concept',
    description:
      'An AI-powered online fish marketplace concept with fish products, nutrition information, and recipe suggestions.',
    technologies: [],
    features: [
      'Online fish shopping',
      'Fish nutrition details',
      'Recipe suggestions',
      'Customer-friendly interface',
    ],
    imageUrl: '',
    liveUrl: '',
    repoUrl: '',
    order: 4,
  },
];

const DEFAULT_EDUCATION = [
  {
    id: 'bsc-cs',
    degree: 'B.Sc. Computer Science',
    institution: 'Jairam Arts and Science College',
    location: 'Tamil Nadu, India',
    status: 'Pursuing',
    focus:
      'Core coursework in computer science fundamentals, Python programming, web technologies, and software engineering principles.',
    order: 1,
  },
];

const DEFAULT_CERTIFICATES = [
  {
    id: 'ibm-ai',
    issuer: 'IBM',
    title: 'Artificial Intelligence',
    description: 'Foundational coursework in artificial intelligence concepts and applications.',
    imageUrl: '',
    order: 1,
  },
  {
    id: 'csc-python',
    issuer: 'CSC',
    title: 'Python',
    description: 'Core Python programming syntax, problem-solving, and structured scripting.',
    imageUrl: '',
    order: 2,
  },
  {
    id: 'csc-web',
    issuer: 'CSC',
    title: 'HTML, CSS and JavaScript',
    description: 'Web page structure, responsive styling, and interactive browser scripting.',
    imageUrl: '',
    order: 3,
  },
];

const state = {
  isOwner: false,
  user: null,
  activeFilter: 'all',
  staticResumeAvailable: false,
  mediaCache: {},
  profile: { ...DEFAULT_PROFILE },
  skills: DEFAULT_SKILLS.map((s) => ({ ...s, items: [...s.items] })),
  projects: DEFAULT_PROJECTS.map((p) => ({
    ...p,
    technologies: [...p.technologies],
    features: [...p.features],
  })),
  education: DEFAULT_EDUCATION.map((e) => ({ ...e })),
  certificates: DEFAULT_CERTIFICATES.map((c) => ({ ...c })),
  cloudSynced: {
    profile: false,
    skills: false,
    projects: false,
    education: false,
    certificates: false,
  },
};

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeUrl(url) {
  const val = String(url ?? '').trim();
  if (!val) return true;
  if (val.length > 500) return false;
  return (
    /^https?:\/\/.+/.test(val) ||
    /^\/[a-zA-Z0-9_\-./]+$/.test(val) ||
    /^media:[a-zA-Z0-9_\-]+$/.test(val)
  );
}

function resolveImageUrl(url) {
  const val = String(url ?? '').trim();
  if (!val || !isSafeUrl(val)) return '';
  if (val.startsWith('media:')) {
    const mediaId = val.slice(6);
    return state.mediaCache[mediaId] || '';
  }
  return val;
}

async function compressImageFile(file, maxDimension = 900) {
  if (!file || !file.type || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Please select an image smaller than 15 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width || 1;
    const srcH = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is unavailable in this browser.');
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const qualities = [0.84, 0.72, 0.58, 0.45];
    const mimeCandidates = ['image/webp', 'image/jpeg'];
    for (const mime of mimeCandidates) {
      for (const q of qualities) {
        const dataUrl = canvas.toDataURL(mime, q);
        if (
          dataUrl.startsWith(`data:${mime};base64,`) &&
          dataUrl.length <= 420000
        ) {
          return { dataUrl, mimeType: mime };
        }
      }
    }

    throw new Error('Compressed image is still too large. Please pick a smaller image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadMediaAsset(mediaId, file, maxDimension = 900) {
  if (!state.isOwner) {
    throw new Error('Only the signed-in owner can upload photos.');
  }
  const cleanId = String(mediaId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 120);
  if (!cleanId) {
    throw new Error('Invalid media identifier.');
  }

  const { dataUrl, mimeType } = await compressImageFile(file, maxDimension);
  try {
    await setDoc(doc(db, 'media', cleanId), {
      dataUrl,
      mimeType,
      updatedAt: serverTimestamp(),
    });
    state.mediaCache[cleanId] = dataUrl;
    return `media:${cleanId}`;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `media/${cleanId}`);
  }
}

async function loadReferencedMedia() {
  const urls = [
    state.profile.photoUrl,
    ...state.projects.map((p) => p.imageUrl),
    ...state.certificates.map((c) => c.imageUrl),
  ];
  const mediaIds = Array.from(
    new Set(
      urls
        .filter((u) => typeof u === 'string' && u.startsWith('media:'))
        .map((u) => u.slice(6))
        .filter((id) => /^[a-zA-Z0-9_-]{1,128}$/.test(id) && !state.mediaCache[id])
    )
  );

  if (mediaIds.length === 0) return;

  await Promise.all(
    mediaIds.map(async (mediaId) => {
      try {
        const snap = await getDoc(doc(db, 'media', mediaId));
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data?.dataUrl === 'string') {
            state.mediaCache[mediaId] = data.dataUrl;
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `media/${mediaId}`);
      }
    })
  );
}

function makeDocId(prefix, label) {
  const clean = String(label || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const stamp = Date.now().toString(36);
  const id = clean ? `${clean}-${stamp}` : `${prefix}-${stamp}`;
  return id.slice(0, 120);
}

function parseLines(raw, maxItems, maxItemLen = 200) {
  return String(raw || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, maxItems)
    .map((line) => line.slice(0, maxItemLen));
}

function parseCommaOrLines(raw, maxItems, maxItemLen = 200) {
  return String(raw || '')
    .split(/[\r\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, maxItems)
    .map((item) => item.slice(0, maxItemLen));
}

function sortByOrder(items) {
  return [...items].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

function formatDisplayUrl(url) {
  return String(url || '').replace(/^https?:\/\/(www\.)?/i, '');
}

function getSchematicMeta(project) {
  const isConcept = project.category === 'concept';
  const titleLower = String(project.title || '').toLowerCase();
  let icon = 'code';
  if (titleLower.includes('face')) icon = 'face';
  else if (titleLower.includes('faq') || titleLower.includes('ai')) icon = 'bot';
  else if (titleLower.includes('cloud') || titleLower.includes('emergency')) icon = 'cloud';
  else if (titleLower.includes('fish') || titleLower.includes('market')) icon = 'fish';

  const techTag =
    project.technologies && project.technologies.length > 0
      ? project.technologies.slice(0, 2).join(' + ')
      : isConcept
        ? 'Proposed Architecture'
        : 'System Design';

  const rightSub =
    project.features && project.features.length > 0
      ? project.features.slice(0, 2).join(' · ')
      : 'Core Workflow';

  return {
    topLeft: isConcept ? 'System Concept Blueprint' : 'System Architecture Preview',
    topRight: techTag,
    leftTitle: project.number || 'Module',
    leftSub: project.statusLabel || (isConcept ? 'Concept' : 'Completed'),
    rightTitle: 'Key Capabilities',
    rightSub,
    bottomLeft: isConcept ? 'Design & Architecture Concept' : 'Implemented Project Scope',
    icon,
  };
}

function getSchematicIconSvg(iconName) {
  if (iconName === 'face') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/></svg>';
  }
  if (iconName === 'bot') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>';
  }
  if (iconName === 'cloud') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>';
  }
  if (iconName === 'fish') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
}

function buildSchematicHtml(project) {
  const isConcept = project.category === 'concept';
  const s = getSchematicMeta(project);
  const dashAttr = isConcept ? ' stroke-dasharray="3 3"' : '';
  return `
    <div class="schematic-box">
      <div class="schematic-top">
        <span>${escapeHtml(s.topLeft)}</span>
        <span>${escapeHtml(s.topRight)}</span>
      </div>
      <div class="schematic-flow">
        <div class="schematic-node${isConcept ? ' is-concept' : ''}">
          ${getSchematicIconSvg(s.icon)}
          <span class="node-title">${escapeHtml(s.leftTitle)}</span>
          <span class="node-sub">${escapeHtml(s.leftSub)}</span>
        </div>
        <svg class="schematic-arrow" viewBox="0 0 32 16" fill="none" aria-hidden="true">
          <path d="M0 8H28M28 8L22 3M28 8L22 13" stroke="currentColor" stroke-width="1.5"${dashAttr} stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <div class="schematic-node${isConcept ? ' is-concept' : ''}">
          <span class="node-title">${escapeHtml(s.rightTitle)}</span>
          <span class="node-sub">${escapeHtml(s.rightSub)}</span>
        </div>
      </div>
      <div class="schematic-bottom">
        <span>${escapeHtml(s.bottomLeft)}</span>
        <span>${isConcept ? 'Concept Blueprint' : 'Portfolio Project'}</span>
      </div>
    </div>
  `;
}

// ---------- Cloud Loading & Baseline Seeding ----------

async function loadPublicPortfolio() {
  try {
    const profileSnap = await getDoc(doc(db, 'portfolio', 'profile'));
    if (profileSnap.exists()) {
      state.profile = { ...DEFAULT_PROFILE, ...profileSnap.data() };
      state.cloudSynced.profile = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'portfolio/profile');
  }

  try {
    const skillsSnap = await getDocs(query(collection(db, 'skills'), limit(50)));
    if (!skillsSnap.empty) {
      state.skills = sortByOrder(skillsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      state.cloudSynced.skills = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'skills');
  }

  try {
    const projectsSnap = await getDocs(query(collection(db, 'projects'), limit(50)));
    if (!projectsSnap.empty) {
      state.projects = sortByOrder(projectsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      state.cloudSynced.projects = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'projects');
  }

  try {
    const eduSnap = await getDocs(query(collection(db, 'education'), limit(50)));
    if (!eduSnap.empty) {
      state.education = sortByOrder(eduSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      state.cloudSynced.education = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'education');
  }

  try {
    const certSnap = await getDocs(query(collection(db, 'certificates'), limit(50)));
    if (!certSnap.empty) {
      state.certificates = sortByOrder(certSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      state.cloudSynced.certificates = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'certificates');
  }

  await loadReferencedMedia();
  renderAll();
}

function buildProfilePayload(profile) {
  return {
    name: String(profile.name || '').trim(),
    initials: String(profile.initials || 'MK').trim(),
    title: String(profile.title || '').trim(),
    tagline: String(profile.tagline || '').trim(),
    shortIntro: String(profile.shortIntro || '').trim(),
    location: String(profile.location || '').trim(),
    email: String(profile.email || '').trim(),
    linkedin: String(profile.linkedin || '').trim(),
    photoUrl: String(profile.photoUrl || '').trim(),
    aboutText: String(profile.aboutText || '').trim(),
    educationSummary: String(profile.educationSummary || '').trim(),
    objective: String(profile.objective || '').trim(),
    contactHeading: String(profile.contactHeading || '').trim(),
    contactDescription: String(profile.contactDescription || '').trim(),
    resumeUrl: String(profile.resumeUrl || '').trim(),
    languages: (profile.languages || []).slice(0, 15).map((s) => String(s).trim().slice(0, 200)).filter(Boolean),
    interests: (profile.interests || []).slice(0, 25).map((s) => String(s).trim().slice(0, 200)).filter(Boolean),
    updatedAt: serverTimestamp(),
  };
}

function buildSkillPayload(skill) {
  return {
    category: String(skill.category || '').trim(),
    subtitle: String(skill.subtitle || '').trim(),
    items: (skill.items || []).slice(0, 25).map((s) => String(s).trim().slice(0, 200)).filter(Boolean),
    order: Number(skill.order) || 1,
  };
}

function buildProjectPayload(project) {
  return {
    number: String(project.number || '').trim(),
    title: String(project.title || '').trim(),
    statusLabel: String(project.statusLabel || '').trim(),
    category: project.category === 'concept' ? 'concept' : 'completed',
    description: String(project.description || '').trim(),
    technologies: (project.technologies || []).slice(0, 20).map((s) => String(s).trim().slice(0, 200)).filter(Boolean),
    features: (project.features || []).slice(0, 20).map((s) => String(s).trim().slice(0, 200)).filter(Boolean),
    imageUrl: String(project.imageUrl || '').trim(),
    liveUrl: String(project.liveUrl || '').trim(),
    repoUrl: String(project.repoUrl || '').trim(),
    order: Number(project.order) || 1,
  };
}

function buildEducationPayload(edu) {
  return {
    degree: String(edu.degree || '').trim(),
    institution: String(edu.institution || '').trim(),
    location: String(edu.location || '').trim(),
    status: String(edu.status || '').trim(),
    focus: String(edu.focus || '').trim(),
    order: Number(edu.order) || 1,
  };
}

function buildCertificatePayload(cert) {
  return {
    issuer: String(cert.issuer || '').trim(),
    title: String(cert.title || '').trim(),
    description: String(cert.description || '').trim(),
    imageUrl: String(cert.imageUrl || '').trim(),
    order: Number(cert.order) || 1,
  };
}

async function ensureCollectionSeeded(key) {
  if (state.cloudSynced[key] || !state.isOwner) return;
  const batch = writeBatch(db);
  if (key === 'profile') {
    batch.set(doc(db, 'portfolio', 'profile'), buildProfilePayload(state.profile));
  } else if (key === 'skills') {
    state.skills.forEach((item) => batch.set(doc(db, 'skills', item.id), buildSkillPayload(item)));
  } else if (key === 'projects') {
    state.projects.forEach((item) => batch.set(doc(db, 'projects', item.id), buildProjectPayload(item)));
  } else if (key === 'education') {
    state.education.forEach((item) => batch.set(doc(db, 'education', item.id), buildEducationPayload(item)));
  } else if (key === 'certificates') {
    state.certificates.forEach((item) => batch.set(doc(db, 'certificates', item.id), buildCertificatePayload(item)));
  }
  try {
    await batch.commit();
    state.cloudSynced[key] = true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, key);
  }
}

async function syncAllDefaultsToCloud() {
  if (!state.isOwner) return;
  const batch = writeBatch(db);
  if (!state.cloudSynced.profile) {
    batch.set(doc(db, 'portfolio', 'profile'), buildProfilePayload(state.profile));
  }
  if (!state.cloudSynced.skills) {
    state.skills.forEach((item) => batch.set(doc(db, 'skills', item.id), buildSkillPayload(item)));
  }
  if (!state.cloudSynced.projects) {
    state.projects.forEach((item) => batch.set(doc(db, 'projects', item.id), buildProjectPayload(item)));
  }
  if (!state.cloudSynced.education) {
    state.education.forEach((item) => batch.set(doc(db, 'education', item.id), buildEducationPayload(item)));
  }
  if (!state.cloudSynced.certificates) {
    state.certificates.forEach((item) => batch.set(doc(db, 'certificates', item.id), buildCertificatePayload(item)));
  }
  try {
    await batch.commit();
    state.cloudSynced.profile = true;
    state.cloudSynced.skills = true;
    state.cloudSynced.projects = true;
    state.cloudSynced.education = true;
    state.cloudSynced.certificates = true;
    renderOwnerChrome();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch-sync');
  }
}

// ---------- Rendering Functions ----------

function renderProfile() {
  const p = state.profile;
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('brand-initials', p.initials || 'MK');
  setText('hero-location', p.location);
  setText('hero-name', p.name);
  setText('hero-role', p.title);
  setText('hero-tagline', p.tagline);
  setText('hero-intro', p.shortIntro);
  setText('hero-email-text', p.email);
  setText('portrait-name', p.name);
  setText('about-objective', p.objective);
  setText('contact-heading', p.contactHeading);
  setText('contact-desc', p.contactDescription);
  setText('contact-email-value', p.email);
  setText('contact-linkedin-value', formatDisplayUrl(p.linkedin) || 'LinkedIn');
  setText('contact-location-value', p.location);
  setText('footer-name', p.name);
  setText('footer-role', p.title);
  setText('footer-copyright-name', p.name);

  const emailHref = `mailto:${p.email}`;
  ['hero-email', 'contact-email-card', 'footer-email'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('href', emailHref);
  });

  ['hero-linkedin', 'contact-linkedin-card', 'footer-linkedin'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (p.linkedin && isSafeUrl(p.linkedin)) {
      el.setAttribute('href', p.linkedin);
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });

  const photoImg = document.getElementById('profile-photo-img');
  const photoFallback = document.getElementById('profile-photo-fallback');
  if (photoImg && photoFallback) {
    const resolvedPhoto = resolveImageUrl(p.photoUrl);
    if (resolvedPhoto) {
      photoImg.src = resolvedPhoto;
      photoImg.alt = `Portrait of ${p.name}`;
      photoImg.hidden = false;
      photoFallback.hidden = true;
    } else {
      photoImg.hidden = true;
      photoFallback.hidden = false;
    }
  }

  const aboutEl = document.getElementById('about-paragraphs');
  if (aboutEl) {
    const paragraphs = String(p.aboutText || '')
      .split(/\n{2,}/)
      .map((para) => para.trim())
      .filter(Boolean);
    aboutEl.innerHTML = paragraphs.map((para) => `<p>${escapeHtml(para)}</p>`).join('');
  }

  const eduSummaryEl = document.getElementById('about-edu-summary');
  if (eduSummaryEl) {
    const lines = String(p.educationSummary || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    eduSummaryEl.innerHTML = lines
      .map((line, idx) => {
        if (idx === 0) return `<p class="edu-degree">${escapeHtml(line)}</p>`;
        if (idx === lines.length - 1 && lines.length > 1) return `<p class="muted-text">${escapeHtml(line)}</p>`;
        return `<p>${escapeHtml(line)}</p>`;
      })
      .join('');
  }

  const langList = document.getElementById('languages-list');
  if (langList) {
    const langs = p.languages || [];
    langList.innerHTML =
      langs.length === 0
        ? '<li class="lang-item"><span class="lang-note">No languages added yet.</span></li>'
        : langs
            .map((entry) => {
              const parts = entry.split(/\s*[—–-]\s*/);
              if (parts.length >= 2) {
                return `<li class="lang-item"><span class="lang-name">${escapeHtml(parts[0])}</span><span class="lang-note">${escapeHtml(parts.slice(1).join(' - '))}</span></li>`;
              }
              return `<li class="lang-item"><span class="lang-name">${escapeHtml(entry)}</span></li>`;
            })
            .join('');
  }

  const interestsList = document.getElementById('interests-list');
  if (interestsList) {
    const items = p.interests || [];
    interestsList.innerHTML =
      items.length === 0
        ? '<li>No interests listed yet.</li>'
        : items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  }
}

function getSkillCategoryIcon(category) {
  const lower = String(category || '').toLowerCase();
  if (lower.includes('design') || lower.includes('ui')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>';
  }
  if (lower.includes('program') || lower.includes('code') || lower.includes('dev')) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>';
}

function renderSkills() {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;

  if (state.skills.length === 0) {
    grid.innerHTML = '<div class="card"><p class="muted-text">No skill categories added yet.</p></div>';
    return;
  }

  const checkSvg =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';

  grid.innerHTML = state.skills
    .map((group) => {
      const itemsHtml = (group.items || [])
        .map((item) => `<li class="skill-item">${checkSvg}<span>${escapeHtml(item)}</span></li>`)
        .join('');

      const ownerControls = state.isOwner
        ? `<div class="card-owner-actions">
             <button type="button" class="btn-small js-owner-edit-skill" data-id="${escapeHtml(group.id)}">Edit</button>
             <button type="button" class="btn-small btn-danger-outline js-owner-delete-skill" data-id="${escapeHtml(group.id)}">Delete</button>
           </div>`
        : '';

      return `
        <article class="card skill-card">
          <div class="card-title-row">
            <span class="icon-badge">${getSkillCategoryIcon(group.category)}</span>
            <h3 class="card-heading">${escapeHtml(group.category)}</h3>
          </div>
          ${group.subtitle ? `<p class="skill-desc">${escapeHtml(group.subtitle)}</p>` : ''}
          <ul class="skill-list">${itemsHtml}</ul>
          ${ownerControls}
        </article>
      `;
    })
    .join('');

  if (state.isOwner) {
    grid.querySelectorAll('.js-owner-edit-skill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const found = state.skills.find((s) => s.id === id);
        if (found) openSkillEditor(found);
      });
    });
    grid.querySelectorAll('.js-owner-delete-skill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (id) handleDeleteItem('skills', id, 'skill group');
      });
    });
  }
}

function updateProjectFilterCounts() {
  const tabsWrap = document.getElementById('projects-filter-tabs');
  if (!tabsWrap) return;
  const total = state.projects.length;
  const completed = state.projects.filter((p) => p.category === 'completed').length;
  const concepts = state.projects.filter((p) => p.category === 'concept').length;

  tabsWrap.querySelectorAll('.filter-tab').forEach((tab) => {
    const filter = tab.getAttribute('data-filter');
    if (filter === 'all') tab.textContent = `All (${total})`;
    else if (filter === 'completed') tab.textContent = `Projects (${completed})`;
    else if (filter === 'concept') tab.textContent = `Concepts (${concepts})`;
  });
}

function openProjectModal(project) {
  const modal = document.getElementById('project-modal');
  const modalMeta = document.getElementById('project-modal-meta');
  const modalTitle = document.getElementById('project-modal-title');
  const modalBody = document.getElementById('project-modal-body');
  if (!modal || !modalMeta || !modalTitle || !modalBody) return;

  const isConcept = project.category === 'concept';
  modalMeta.textContent = `${project.number} · ${project.statusLabel}`;
  modalTitle.textContent = project.title;

  const techHtml =
    project.technologies && project.technologies.length > 0
      ? `<div>
           <h4 class="modal-section-title">Technologies</h4>
           <p class="project-tech">${escapeHtml(project.technologies.join(' · '))}</p>
         </div>`
      : '';

  const featuresHtml = (project.features || [])
    .map((f) => `<li><span>&#10003;</span><span>${escapeHtml(f)}</span></li>`)
    .join('');

  const links = [];
  if (project.liveUrl && isSafeUrl(project.liveUrl)) {
    links.push(
      `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-small btn-small-primary">Open Live Link</a>`
    );
  }
  if (project.repoUrl && isSafeUrl(project.repoUrl)) {
    links.push(
      `<a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-small">View Repository</a>`
    );
  }
  const linksHtml = links.length > 0 ? `<div class="modal-links-row">${links.join('')}</div>` : '';

  const noteText =
    links.length > 0
      ? isConcept
        ? 'This entry is a proposed project concept.'
        : 'Completed portfolio project.'
      : isConcept
        ? 'This entry is an original project concept / proposed architecture. Source repositories and live deployments are not published yet.'
        : 'Source repository and public live deployment links are not published yet. Happy to walk through the architecture and modules during an interview.';

  const projectImage = resolveImageUrl(project.imageUrl);
  const heroMediaHtml = projectImage
    ? `<div class="project-image-box"><img src="${escapeHtml(projectImage)}" alt="${escapeHtml(project.title)}" referrerpolicy="no-referrer" /></div>`
    : buildSchematicHtml(project);

  modalBody.innerHTML = `
    ${heroMediaHtml}
    <div>
      <h4 class="modal-section-title">Overview</h4>
      <p class="modal-text">${escapeHtml(project.description)}</p>
    </div>
    ${techHtml}
    <div>
      <h4 class="modal-section-title">Key Features</h4>
      <ul class="modal-features-grid">${featuresHtml}</ul>
    </div>
    ${linksHtml}
    <div class="modal-note">${escapeHtml(noteText)}</div>
  `;

  modal.hidden = false;
}

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  updateProjectFilterCounts();

  const items = state.projects.filter((p) =>
    state.activeFilter === 'all' ? true : p.category === state.activeFilter
  );

  if (items.length === 0) {
    grid.innerHTML = '<div class="card"><p class="muted-text">No projects in this category yet.</p></div>';
    return;
  }

  grid.innerHTML = items
    .map((project) => {
      const isConcept = project.category === 'concept';
      const statusIcon = isConcept
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';

      const techHtml =
        project.technologies && project.technologies.length > 0
          ? `<p class="project-tech">Technologies: ${escapeHtml(project.technologies.join(' · '))}</p>`
          : '';

      const featuresHtml = (project.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('');

      const liveBtn =
        project.liveUrl && isSafeUrl(project.liveUrl)
          ? `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-small btn-small-primary">Live Demo</a>`
          : '';
      const repoBtn =
        project.repoUrl && isSafeUrl(project.repoUrl)
          ? `<a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-small">Source</a>`
          : '';

      const ownerControls = state.isOwner
        ? `<div class="card-owner-actions">
             <button type="button" class="btn-small js-owner-edit-project" data-id="${escapeHtml(project.id)}">Edit</button>
             <button type="button" class="btn-small btn-danger-outline js-owner-delete-project" data-id="${escapeHtml(project.id)}">Delete</button>
           </div>`
        : '';

      const resolvedProjectImg = resolveImageUrl(project.imageUrl);
      const cardMediaHtml = resolvedProjectImg
        ? `<div class="project-image-box"><img src="${escapeHtml(resolvedProjectImg)}" alt="${escapeHtml(project.title)}" referrerpolicy="no-referrer" /></div>`
        : buildSchematicHtml(project);

      return `
        <article class="card project-card">
          ${cardMediaHtml}
          <div class="project-meta">
            <span>${escapeHtml(project.number)}</span>
            <span aria-hidden="true">·</span>
            <span class="project-status${isConcept ? ' is-concept' : ''}">
              ${statusIcon}
              <span>${escapeHtml(project.statusLabel)}</span>
            </span>
          </div>
          <h3 class="project-title">${escapeHtml(project.title)}</h3>
          <p class="project-desc">${escapeHtml(project.description)}</p>
          ${techHtml}
          <div class="project-features-wrap">
            <p class="features-heading">Key Features</p>
            <ul class="project-features">${featuresHtml}</ul>
          </div>
          <div class="project-actions">
            <button type="button" class="btn-small js-project-details" data-project-id="${escapeHtml(project.id)}">
              <span>Project Details</span>
              <svg class="btn-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M7 17 17 7"/><path d="M7 7h10v10"/>
              </svg>
            </button>
            ${liveBtn}
            ${repoBtn}
          </div>
          ${ownerControls}
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.js-project-details').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-project-id');
      const found = state.projects.find((p) => p.id === id);
      if (found) openProjectModal(found);
    });
  });

  if (state.isOwner) {
    grid.querySelectorAll('.js-owner-edit-project').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const found = state.projects.find((p) => p.id === id);
        if (found) openProjectEditor(found);
      });
    });
    grid.querySelectorAll('.js-owner-delete-project').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (id) handleDeleteItem('projects', id, 'project');
      });
    });
  }
}

function renderEducation() {
  const timeline = document.getElementById('education-timeline');
  if (!timeline) return;

  if (state.education.length === 0) {
    timeline.innerHTML = '<div class="card"><p class="muted-text">No education entries added yet.</p></div>';
    return;
  }

  timeline.innerHTML = state.education
    .map((edu) => {
      const ownerControls = state.isOwner
        ? `<div class="card-owner-actions">
             <button type="button" class="btn-small js-owner-edit-edu" data-id="${escapeHtml(edu.id)}">Edit</button>
             <button type="button" class="btn-small btn-danger-outline js-owner-delete-edu" data-id="${escapeHtml(edu.id)}">Delete</button>
           </div>`
        : '';

      return `
        <div class="timeline-item">
          <span class="timeline-marker" aria-hidden="true"></span>
          <div class="card">
            <div class="edu-meta-row">
              <span class="edu-status">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
                <span>${escapeHtml(edu.status)}</span>
              </span>
              <span class="edu-location">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                <span>${escapeHtml(edu.location)}</span>
              </span>
            </div>
            <h3 class="edu-title">${escapeHtml(edu.degree)}</h3>
            <p class="edu-institution">${escapeHtml(edu.institution)}</p>
            ${edu.focus ? `<p class="edu-focus">${escapeHtml(edu.focus)}</p>` : ''}
            ${ownerControls}
          </div>
        </div>
      `;
    })
    .join('');

  if (state.isOwner) {
    timeline.querySelectorAll('.js-owner-edit-edu').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const found = state.education.find((e) => e.id === id);
        if (found) openEducationEditor(found);
      });
    });
    timeline.querySelectorAll('.js-owner-delete-edu').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (id) handleDeleteItem('education', id, 'education entry');
      });
    });
  }
}

function renderCertificates() {
  const grid = document.getElementById('certificates-grid');
  if (!grid) return;

  if (state.certificates.length === 0) {
    grid.innerHTML = '<div class="card"><p class="muted-text">No certificates added yet.</p></div>';
    return;
  }

  grid.innerHTML = state.certificates
    .map((cert) => {
      const resolvedCertImg = resolveImageUrl(cert.imageUrl);
      const hasImage = Boolean(resolvedCertImg);
      const previewHtml = hasImage
        ? `<img src="${escapeHtml(resolvedCertImg)}" alt="${escapeHtml(`${cert.issuer} ${cert.title} certificate`)}" referrerpolicy="no-referrer" />`
        : `<div class="cert-empty">
             <span class="cert-empty-icon">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                 <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
               </svg>
             </span>
             <span>Credential Verified</span>
           </div>`;

      const viewBtn = hasImage
        ? `<button type="button" class="btn-small btn-small-primary js-cert-view" data-cert-id="${escapeHtml(cert.id)}">View Certificate</button>`
        : '';

      const ownerControls = state.isOwner
        ? `<input type="file" accept="image/*" hidden class="js-owner-cert-file" data-id="${escapeHtml(cert.id)}" aria-label="Upload image for ${escapeHtml(cert.title)}" />
           <button type="button" class="btn-small js-owner-cert-upload" data-id="${escapeHtml(cert.id)}">${hasImage ? 'Change Photo' : 'Upload Photo'}</button>
           <button type="button" class="btn-small js-owner-edit-cert" data-id="${escapeHtml(cert.id)}">Edit</button>
           <button type="button" class="btn-small btn-danger-outline js-owner-delete-cert" data-id="${escapeHtml(cert.id)}">Delete</button>`
        : '';

      const actionsHtml =
        viewBtn || ownerControls
          ? `<div class="cert-actions">${viewBtn}${ownerControls}</div>`
          : '';

      return `
        <article class="card cert-card">
          <div class="cert-preview-box">${previewHtml}</div>
          <div class="cert-body">
            <p class="cert-issuer">${escapeHtml(cert.issuer)}</p>
            <h3 class="cert-title">${escapeHtml(cert.issuer)} – ${escapeHtml(cert.title)}</h3>
            ${cert.description ? `<p class="cert-desc">${escapeHtml(cert.description)}</p>` : ''}
          </div>
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.js-cert-view').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cert-id');
      const cert = state.certificates.find((c) => c.id === id);
      const resolvedUrl = cert ? resolveImageUrl(cert.imageUrl) : '';
      const certModal = document.getElementById('cert-modal');
      const certModalTitle = document.getElementById('cert-modal-title');
      const certModalImg = document.getElementById('cert-modal-img');
      if (!cert || !resolvedUrl || !certModal || !certModalTitle || !certModalImg) return;
      certModalTitle.textContent = `${cert.issuer} – ${cert.title}`;
      certModalImg.src = resolvedUrl;
      certModalImg.alt = `${cert.issuer} ${cert.title} certificate`;
      certModal.hidden = false;
    });
  });

  if (state.isOwner) {
    grid.querySelectorAll('.js-owner-cert-upload').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const fileInput = grid.querySelector(`.js-owner-cert-file[data-id="${id}"]`);
        fileInput?.click();
      });
    });

    grid.querySelectorAll('.js-owner-cert-file').forEach((input) => {
      input.addEventListener('change', async () => {
        const id = input.getAttribute('data-id');
        const file = input.files?.[0];
        if (!id || !file) return;
        const found = state.certificates.find((c) => c.id === id);
        if (!found) return;
        setOwnerStatus(`Uploading photo for ${found.title}...`);
        try {
          await ensureCollectionSeeded('certificates');
          const mediaRef = await uploadMediaAsset(`cert-${id}`, file, 1100);
          const updated = { ...found, imageUrl: mediaRef };
          await setDoc(doc(db, 'certificates', id), buildCertificatePayload(updated));
          state.certificates = state.certificates.map((c) => (c.id === id ? updated : c));
          renderAll();
          setOwnerStatus(`Updated certificate photo for ${found.title}.`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Certificate photo upload failed.';
          setOwnerStatus(msg);
          console.error('Certificate photo upload failed:', err);
        } finally {
          input.value = '';
        }
      });
    });

    grid.querySelectorAll('.js-owner-edit-cert').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const found = state.certificates.find((c) => c.id === id);
        if (found) openCertificateEditor(found);
      });
    });
    grid.querySelectorAll('.js-owner-delete-cert').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (id) handleDeleteItem('certificates', id, 'certificate');
      });
    });
  }
}

function setOwnerStatus(msg) {
  const statusEl = document.getElementById('owner-bar-status');
  if (statusEl) {
    statusEl.textContent = msg || `Signed in as ${OWNER_EMAIL}`;
  }
}

function renderOwnerChrome() {
  const ownerBar = document.getElementById('owner-bar');
  const syncBtn = document.getElementById('owner-sync-btn');
  const accessBtn = document.getElementById('owner-access-btn');
  const portraitOwnerActions = document.getElementById('portrait-owner-actions');
  const aboutActions = document.getElementById('about-owner-actions');
  const skillsActions = document.getElementById('skills-owner-actions');
  const projectsActions = document.getElementById('projects-owner-actions');
  const eduActions = document.getElementById('education-owner-actions');
  const certsActions = document.getElementById('certificates-owner-actions');

  if (accessBtn) {
    accessBtn.textContent = state.isOwner ? 'Owner Active · Sign Out' : 'Owner Login';
  }

  if (ownerBar) {
    ownerBar.hidden = !state.isOwner;
  }

  if (portraitOwnerActions) {
    portraitOwnerActions.hidden = !state.isOwner;
  }

  if (syncBtn) {
    const needsSync =
      state.isOwner &&
      (!state.cloudSynced.profile ||
        !state.cloudSynced.skills ||
        !state.cloudSynced.projects ||
        !state.cloudSynced.education ||
        !state.cloudSynced.certificates);
    syncBtn.hidden = !needsSync;
  }

  const mountInlineBtn = (container, label, handler) => {
    if (!container) return;
    if (!state.isOwner) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }
    container.hidden = false;
    container.innerHTML = `<button type="button" class="btn-small btn-small-primary">${escapeHtml(label)}</button>`;
    const button = container.querySelector('button');
    if (button) button.addEventListener('click', handler);
  };

  mountInlineBtn(aboutActions, 'Edit Profile & About', openProfileEditor);
  mountInlineBtn(skillsActions, '+ Add Skill Group', () => openSkillEditor(null));
  mountInlineBtn(projectsActions, '+ Add Project', () => openProjectEditor(null));
  mountInlineBtn(eduActions, '+ Add Education', () => openEducationEditor(null));
  mountInlineBtn(certsActions, '+ Add Certificate', () => openCertificateEditor(null));
}

function renderAll() {
  renderOwnerChrome();
  renderProfile();
  renderSkills();
  renderProjects();
  renderEducation();
  renderCertificates();
}

// ---------- Owner CRUD Modals ----------

let currentEditorSubmitHandler = null;

function openEditorModal({ title, subtitle, fieldsHtml, submitLabel, onSubmit }) {
  const modal = document.getElementById('admin-editor-modal');
  const titleEl = document.getElementById('admin-editor-title');
  const subtitleEl = document.getElementById('admin-editor-subtitle');
  const fieldsEl = document.getElementById('admin-editor-fields');
  const errorEl = document.getElementById('admin-editor-error');
  const saveBtn = document.getElementById('admin-editor-save-btn');
  if (!modal || !titleEl || !subtitleEl || !fieldsEl || !errorEl || !saveBtn) return;

  titleEl.textContent = title;
  subtitleEl.textContent = subtitle || 'Owner Edit Mode';
  fieldsEl.innerHTML = fieldsHtml;
  saveBtn.textContent = submitLabel || 'Save Changes';
  saveBtn.disabled = false;
  errorEl.textContent = '';
  errorEl.hidden = true;
  currentEditorSubmitHandler = onSubmit;
  modal.hidden = false;
}

function showEditorError(message) {
  const errorEl = document.getElementById('admin-editor-error');
  if (!errorEl) return;
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function closeEditorModal() {
  const modal = document.getElementById('admin-editor-modal');
  if (modal) modal.hidden = true;
  currentEditorSubmitHandler = null;
}

function bindModalImageUpload({
  urlInputId,
  fileInputId,
  uploadBtnId,
  clearBtnId,
  defaultBtnId,
  defaultUrl = '',
  previewId,
  statusId,
  mediaId,
  maxDimension = 900,
}) {
  const urlInput = document.getElementById(urlInputId);
  const fileInput = document.getElementById(fileInputId);
  const uploadBtn = document.getElementById(uploadBtnId);
  const clearBtn = document.getElementById(clearBtnId);
  const defaultBtn = defaultBtnId ? document.getElementById(defaultBtnId) : null;
  const previewImg = document.getElementById(previewId);
  const statusEl = document.getElementById(statusId);
  if (!urlInput || !fileInput || !uploadBtn || !clearBtn || !previewImg || !statusEl) return;

  const syncPreview = () => {
    const resolved = resolveImageUrl(urlInput.value);
    if (resolved) {
      previewImg.src = resolved;
      previewImg.hidden = false;
    } else {
      previewImg.hidden = true;
      previewImg.src = '';
    }
  };

  syncPreview();
  urlInput.addEventListener('input', syncPreview);
  uploadBtn.addEventListener('click', () => fileInput.click());

  clearBtn.addEventListener('click', () => {
    urlInput.value = '';
    statusEl.textContent = 'Photo cleared. Save changes to publish.';
    syncPreview();
  });

  if (defaultBtn) {
    defaultBtn.addEventListener('click', () => {
      urlInput.value = defaultUrl;
      statusEl.textContent = 'Restored default photo. Save changes to publish.';
      syncPreview();
    });
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    uploadBtn.disabled = true;
    statusEl.textContent = 'Compressing and uploading photo...';
    try {
      const targetId = typeof mediaId === 'function' ? mediaId() : mediaId;
      const mediaRef = await uploadMediaAsset(targetId, file, maxDimension);
      urlInput.value = mediaRef;
      statusEl.textContent = 'Photo uploaded! Click Save to update the site.';
      syncPreview();
    } catch (err) {
      statusEl.textContent = err instanceof Error ? err.message : 'Photo upload failed.';
    } finally {
      uploadBtn.disabled = false;
      fileInput.value = '';
    }
  });
}

function openProfileEditor() {
  if (!state.isOwner) return;
  const p = state.profile;
  openEditorModal({
    title: 'Edit Profile, About, Contact & Resume',
    subtitle: 'Updates public portfolio for all visitors',
    submitLabel: 'Save Profile',
    fieldsHtml: `
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-name">Full Name</label>
          <input id="ed-name" type="text" required maxlength="100" value="${escapeHtml(p.name)}" />
        </div>
        <div class="form-field">
          <label for="ed-initials">Logo Initials</label>
          <input id="ed-initials" type="text" required maxlength="6" value="${escapeHtml(p.initials)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-title">Professional Title</label>
        <input id="ed-title" type="text" required maxlength="160" value="${escapeHtml(p.title)}" />
      </div>
      <div class="form-field">
        <label for="ed-tagline">Hero Tagline</label>
        <input id="ed-tagline" type="text" required maxlength="250" value="${escapeHtml(p.tagline)}" />
      </div>
      <div class="form-field">
        <label for="ed-short-intro">Hero Short Introduction</label>
        <textarea id="ed-short-intro" rows="2" required maxlength="500">${escapeHtml(p.shortIntro)}</textarea>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-location">Location</label>
          <input id="ed-location" type="text" required maxlength="120" value="${escapeHtml(p.location)}" />
        </div>
        <div class="form-field">
          <label for="ed-email">Contact Email</label>
          <input id="ed-email" type="email" required maxlength="150" value="${escapeHtml(p.email)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-linkedin">LinkedIn URL</label>
        <input id="ed-linkedin" type="url" maxlength="300" value="${escapeHtml(p.linkedin)}" />
      </div>
      <div class="form-field">
        <label for="ed-photo-url">Profile Photo (Upload Image or Enter URL)</label>
        <input id="ed-photo-url" type="text" maxlength="500" value="${escapeHtml(p.photoUrl)}" />
        <div class="upload-control-box">
          <img id="ed-photo-preview" class="upload-preview-thumb" src="" alt="Profile preview" hidden referrerpolicy="no-referrer" />
          <div class="upload-control-meta">
            <input type="file" id="ed-photo-file" accept="image/*" hidden />
            <div class="upload-control-buttons">
              <button type="button" id="ed-photo-upload-btn" class="btn-small btn-small-primary">Upload Photo</button>
              <button type="button" id="ed-photo-default-btn" class="btn-small">Use Default</button>
              <button type="button" id="ed-photo-clear-btn" class="btn-small btn-danger-outline">Remove</button>
            </div>
            <p id="ed-photo-status" class="upload-status-text">Upload JPG, PNG, or WebP from your device.</p>
          </div>
        </div>
      </div>
      <div class="form-field">
        <label for="ed-resume-url">Resume PDF Link (optional)</label>
        <input id="ed-resume-url" type="text" maxlength="500" placeholder="https://... or /resume/Madhan_K_Resume.pdf" value="${escapeHtml(p.resumeUrl)}" />
        <span class="admin-help-text">Visitors will open or download this PDF when clicking Download Resume.</span>
      </div>
      <div class="form-field">
        <label for="ed-about">About Me Paragraphs (separate paragraphs with a blank line)</label>
        <textarea id="ed-about" rows="5" required maxlength="2500">${escapeHtml(p.aboutText)}</textarea>
      </div>
      <div class="form-field">
        <label for="ed-edu-summary">Education Summary Card (one line per row)</label>
        <textarea id="ed-edu-summary" rows="3" required maxlength="300">${escapeHtml(p.educationSummary)}</textarea>
      </div>
      <div class="form-field">
        <label for="ed-objective">Career Objective</label>
        <textarea id="ed-objective" rows="2" required maxlength="500">${escapeHtml(p.objective)}</textarea>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-languages">Languages (one per line)</label>
          <textarea id="ed-languages" rows="3">${escapeHtml((p.languages || []).join('\n'))}</textarea>
        </div>
        <div class="form-field">
          <label for="ed-interests">Interests (one per line)</label>
          <textarea id="ed-interests" rows="3">${escapeHtml((p.interests || []).join('\n'))}</textarea>
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-contact-heading">Contact Heading</label>
          <input id="ed-contact-heading" type="text" required maxlength="120" value="${escapeHtml(p.contactHeading)}" />
        </div>
        <div class="form-field">
          <label for="ed-contact-desc">Contact Intro</label>
          <input id="ed-contact-desc" type="text" required maxlength="600" value="${escapeHtml(p.contactDescription)}" />
        </div>
      </div>
    `,
    onSubmit: async () => {
      const val = (id) => document.getElementById(id)?.value?.trim() || '';
      const updated = {
        name: val('ed-name'),
        initials: val('ed-initials') || 'MK',
        title: val('ed-title'),
        tagline: val('ed-tagline'),
        shortIntro: val('ed-short-intro'),
        location: val('ed-location'),
        email: val('ed-email'),
        linkedin: val('ed-linkedin'),
        photoUrl: val('ed-photo-url'),
        resumeUrl: val('ed-resume-url'),
        aboutText: val('ed-about'),
        educationSummary: val('ed-edu-summary'),
        objective: val('ed-objective'),
        languages: parseLines(document.getElementById('ed-languages')?.value, 15),
        interests: parseLines(document.getElementById('ed-interests')?.value, 25),
        contactHeading: val('ed-contact-heading'),
        contactDescription: val('ed-contact-desc'),
      };

      if (!updated.name || !updated.title || !updated.email || !updated.aboutText) {
        throw new Error('Name, professional title, email, and About Me text are required.');
      }
      if (!isSafeUrl(updated.linkedin) || !isSafeUrl(updated.photoUrl) || !isSafeUrl(updated.resumeUrl)) {
        throw new Error('URLs must start with https://, http://, /, or media: (or be left empty).');
      }

      try {
        await setDoc(doc(db, 'portfolio', 'profile'), buildProfilePayload(updated));
        state.profile = updated;
        state.cloudSynced.profile = true;
        closeEditorModal();
        renderAll();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'portfolio/profile');
      }
    },
  });

  bindModalImageUpload({
    urlInputId: 'ed-photo-url',
    fileInputId: 'ed-photo-file',
    uploadBtnId: 'ed-photo-upload-btn',
    clearBtnId: 'ed-photo-clear-btn',
    defaultBtnId: 'ed-photo-default-btn',
    defaultUrl: DEFAULT_PROFILE.photoUrl,
    previewId: 'ed-photo-preview',
    statusId: 'ed-photo-status',
    mediaId: 'profile-photo',
    maxDimension: 800,
  });
}

function openSkillEditor(existing) {
  if (!state.isOwner) return;
  const isNew = !existing;
  const nextOrder = state.skills.length + 1;
  const item = existing || {
    id: '',
    category: '',
    subtitle: '',
    items: [],
    order: nextOrder,
  };

  openEditorModal({
    title: isNew ? 'Add Skill Category' : `Edit ${item.category}`,
    subtitle: 'Skills & Technologies',
    submitLabel: isNew ? 'Add Skill Category' : 'Save Skill Category',
    fieldsHtml: `
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-skill-cat">Category Title</label>
          <input id="ed-skill-cat" type="text" required maxlength="80" placeholder="e.g. UI/UX Design" value="${escapeHtml(item.category)}" />
        </div>
        <div class="form-field">
          <label for="ed-skill-order">Display Order</label>
          <input id="ed-skill-order" type="number" min="0" max="1000" required value="${escapeHtml(item.order)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-skill-sub">Short Description (optional)</label>
        <input id="ed-skill-sub" type="text" maxlength="200" value="${escapeHtml(item.subtitle || '')}" />
      </div>
      <div class="form-field">
        <label for="ed-skill-items">Skills (one per line or comma-separated)</label>
        <textarea id="ed-skill-items" rows="5" required>${escapeHtml((item.items || []).join('\n'))}</textarea>
      </div>
    `,
    onSubmit: async () => {
      await ensureCollectionSeeded('skills');
      const category = document.getElementById('ed-skill-cat')?.value?.trim() || '';
      const subtitle = document.getElementById('ed-skill-sub')?.value?.trim() || '';
      const order = Number(document.getElementById('ed-skill-order')?.value || 1);
      const items = parseCommaOrLines(document.getElementById('ed-skill-items')?.value, 25);

      if (!category || items.length === 0) {
        throw new Error('Please enter a category title and at least one skill.');
      }

      const id = isNew ? makeDocId('skill', category) : item.id;
      const payload = buildSkillPayload({ category, subtitle, items, order });

      try {
        await setDoc(doc(db, 'skills', id), payload);
        if (isNew) {
          state.skills.push({ id, ...payload });
        } else {
          state.skills = state.skills.map((s) => (s.id === id ? { id, ...payload } : s));
        }
        state.skills = sortByOrder(state.skills);
        state.cloudSynced.skills = true;
        closeEditorModal();
        renderAll();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `skills/${id}`);
      }
    },
  });
}

function openProjectEditor(existing) {
  if (!state.isOwner) return;
  const isNew = !existing;
  const nextNum = String(state.projects.length + 1).padStart(2, '0');
  const item = existing || {
    id: '',
    number: `Project ${nextNum}`,
    title: '',
    statusLabel: 'Completed',
    category: 'completed',
    description: '',
    technologies: [],
    features: [],
    imageUrl: '',
    liveUrl: '',
    repoUrl: '',
    order: state.projects.length + 1,
  };
  const draftId = isNew ? makeDocId('proj', 'image') : item.id;

  openEditorModal({
    title: isNew ? 'Add Project or Concept' : `Edit ${item.title}`,
    subtitle: 'Projects & Concepts',
    submitLabel: isNew ? 'Add Project' : 'Save Project',
    fieldsHtml: `
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-proj-num">Label / Number</label>
          <input id="ed-proj-num" type="text" required maxlength="40" value="${escapeHtml(item.number)}" />
        </div>
        <div class="form-field">
          <label for="ed-proj-order">Display Order</label>
          <input id="ed-proj-order" type="number" min="0" max="1000" required value="${escapeHtml(item.order)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-proj-title">Project Title</label>
        <input id="ed-proj-title" type="text" required maxlength="150" value="${escapeHtml(item.title)}" />
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-proj-cat">Category</label>
          <select id="ed-proj-cat">
            <option value="completed" ${item.category === 'completed' ? 'selected' : ''}>Completed / Built Project</option>
            <option value="concept" ${item.category === 'concept' ? 'selected' : ''}>Concept / Proposed Design</option>
          </select>
        </div>
        <div class="form-field">
          <label for="ed-proj-status">Status Badge Text</label>
          <input id="ed-proj-status" type="text" required maxlength="50" value="${escapeHtml(item.statusLabel)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-proj-desc">Description</label>
        <textarea id="ed-proj-desc" rows="3" required maxlength="1200">${escapeHtml(item.description)}</textarea>
      </div>
      <div class="form-field">
        <label for="ed-proj-tech">Technologies (comma-separated, optional)</label>
        <input id="ed-proj-tech" type="text" value="${escapeHtml((item.technologies || []).join(', '))}" />
      </div>
      <div class="form-field">
        <label for="ed-proj-features">Key Features (one per line)</label>
        <textarea id="ed-proj-features" rows="4" required>${escapeHtml((item.features || []).join('\n'))}</textarea>
      </div>
      <div class="form-field">
        <label for="ed-proj-img">Project Image / Screenshot (optional)</label>
        <input id="ed-proj-img" type="text" maxlength="500" placeholder="Upload an image or paste https://..." value="${escapeHtml(item.imageUrl || '')}" />
        <div class="upload-control-box">
          <img id="ed-proj-img-preview" class="upload-preview-thumb" src="" alt="Project image preview" hidden referrerpolicy="no-referrer" />
          <div class="upload-control-meta">
            <input type="file" id="ed-proj-img-file" accept="image/*" hidden />
            <div class="upload-control-buttons">
              <button type="button" id="ed-proj-img-upload-btn" class="btn-small btn-small-primary">Upload Image</button>
              <button type="button" id="ed-proj-img-clear-btn" class="btn-small btn-danger-outline">Use Blueprint</button>
            </div>
            <p id="ed-proj-img-status" class="upload-status-text">Optional: upload a real screenshot or keep the architecture blueprint.</p>
          </div>
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-proj-live">Live URL (optional)</label>
          <input id="ed-proj-live" type="url" maxlength="300" placeholder="https://..." value="${escapeHtml(item.liveUrl || '')}" />
        </div>
        <div class="form-field">
          <label for="ed-proj-repo">Repository URL (optional)</label>
          <input id="ed-proj-repo" type="url" maxlength="300" placeholder="https://..." value="${escapeHtml(item.repoUrl || '')}" />
        </div>
      </div>
    `,
    onSubmit: async () => {
      await ensureCollectionSeeded('projects');
      const val = (id) => document.getElementById(id)?.value?.trim() || '';
      const data = {
        number: val('ed-proj-num'),
        title: val('ed-proj-title'),
        category: val('ed-proj-cat') === 'concept' ? 'concept' : 'completed',
        statusLabel: val('ed-proj-status'),
        description: val('ed-proj-desc'),
        technologies: parseCommaOrLines(document.getElementById('ed-proj-tech')?.value, 20),
        features: parseLines(document.getElementById('ed-proj-features')?.value, 20),
        imageUrl: val('ed-proj-img'),
        liveUrl: val('ed-proj-live'),
        repoUrl: val('ed-proj-repo'),
        order: Number(document.getElementById('ed-proj-order')?.value || 1),
      };

      if (!data.number || !data.title || !data.statusLabel || !data.description || data.features.length === 0) {
        throw new Error('Number, title, status, description, and at least one feature are required.');
      }
      if (!isSafeUrl(data.imageUrl) || !isSafeUrl(data.liveUrl) || !isSafeUrl(data.repoUrl)) {
        throw new Error('URLs must start with https://, http://, /, or media: (or be left empty).');
      }

      const id = isNew ? draftId : item.id;
      const payload = buildProjectPayload(data);

      try {
        await setDoc(doc(db, 'projects', id), payload);
        if (isNew) {
          state.projects.push({ id, ...payload });
        } else {
          state.projects = state.projects.map((p) => (p.id === id ? { id, ...payload } : p));
        }
        state.projects = sortByOrder(state.projects);
        state.cloudSynced.projects = true;
        closeEditorModal();
        renderAll();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `projects/${id}`);
      }
    },
  });

  bindModalImageUpload({
    urlInputId: 'ed-proj-img',
    fileInputId: 'ed-proj-img-file',
    uploadBtnId: 'ed-proj-img-upload-btn',
    clearBtnId: 'ed-proj-img-clear-btn',
    previewId: 'ed-proj-img-preview',
    statusId: 'ed-proj-img-status',
    mediaId: `proj-${draftId}`,
    maxDimension: 1100,
  });
}

function openEducationEditor(existing) {
  if (!state.isOwner) return;
  const isNew = !existing;
  const item = existing || {
    id: '',
    degree: '',
    institution: '',
    location: 'Tamil Nadu, India',
    status: 'Pursuing',
    focus: '',
    order: state.education.length + 1,
  };

  openEditorModal({
    title: isNew ? 'Add Education Entry' : `Edit ${item.degree}`,
    subtitle: 'Academic Background',
    submitLabel: isNew ? 'Add Education' : 'Save Education',
    fieldsHtml: `
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-edu-degree">Degree / Course</label>
          <input id="ed-edu-degree" type="text" required maxlength="150" value="${escapeHtml(item.degree)}" />
        </div>
        <div class="form-field">
          <label for="ed-edu-order">Display Order</label>
          <input id="ed-edu-order" type="number" min="0" max="1000" required value="${escapeHtml(item.order)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-edu-inst">Institution</label>
        <input id="ed-edu-inst" type="text" required maxlength="180" value="${escapeHtml(item.institution)}" />
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-edu-loc">Location</label>
          <input id="ed-edu-loc" type="text" required maxlength="120" value="${escapeHtml(item.location)}" />
        </div>
        <div class="form-field">
          <label for="ed-edu-status">Status / Year</label>
          <input id="ed-edu-status" type="text" required maxlength="60" value="${escapeHtml(item.status)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-edu-focus">Highlights / Coursework (optional)</label>
        <textarea id="ed-edu-focus" rows="3" maxlength="600">${escapeHtml(item.focus || '')}</textarea>
      </div>
    `,
    onSubmit: async () => {
      await ensureCollectionSeeded('education');
      const val = (id) => document.getElementById(id)?.value?.trim() || '';
      const data = {
        degree: val('ed-edu-degree'),
        institution: val('ed-edu-inst'),
        location: val('ed-edu-loc'),
        status: val('ed-edu-status'),
        focus: val('ed-edu-focus'),
        order: Number(document.getElementById('ed-edu-order')?.value || 1),
      };

      if (!data.degree || !data.institution || !data.location || !data.status) {
        throw new Error('Degree, institution, location, and status are required.');
      }

      const id = isNew ? makeDocId('edu', data.degree) : item.id;
      const payload = buildEducationPayload(data);

      try {
        await setDoc(doc(db, 'education', id), payload);
        if (isNew) {
          state.education.push({ id, ...payload });
        } else {
          state.education = state.education.map((e) => (e.id === id ? { id, ...payload } : e));
        }
        state.education = sortByOrder(state.education);
        state.cloudSynced.education = true;
        closeEditorModal();
        renderAll();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `education/${id}`);
      }
    },
  });
}

function openCertificateEditor(existing) {
  if (!state.isOwner) return;
  const isNew = !existing;
  const item = existing || {
    id: '',
    issuer: '',
    title: '',
    description: '',
    imageUrl: '',
    order: state.certificates.length + 1,
  };
  const draftId = isNew ? makeDocId('cert', 'image') : item.id;

  openEditorModal({
    title: isNew ? 'Add Certificate' : `Edit ${item.issuer} – ${item.title}`,
    subtitle: 'Credentials',
    submitLabel: isNew ? 'Add Certificate' : 'Save Certificate',
    fieldsHtml: `
      <div class="form-row-2">
        <div class="form-field">
          <label for="ed-cert-issuer">Issuer</label>
          <input id="ed-cert-issuer" type="text" required maxlength="100" placeholder="e.g. IBM or CSC" value="${escapeHtml(item.issuer)}" />
        </div>
        <div class="form-field">
          <label for="ed-cert-order">Display Order</label>
          <input id="ed-cert-order" type="number" min="0" max="1000" required value="${escapeHtml(item.order)}" />
        </div>
      </div>
      <div class="form-field">
        <label for="ed-cert-title">Certificate Title</label>
        <input id="ed-cert-title" type="text" required maxlength="150" value="${escapeHtml(item.title)}" />
      </div>
      <div class="form-field">
        <label for="ed-cert-desc">Description (optional)</label>
        <textarea id="ed-cert-desc" rows="2" maxlength="500">${escapeHtml(item.description || '')}</textarea>
      </div>
      <div class="form-field">
        <label for="ed-cert-img">Certificate Photo (Upload Image or Enter URL)</label>
        <input id="ed-cert-img" type="text" maxlength="500" placeholder="Upload an image or paste https://..." value="${escapeHtml(item.imageUrl || '')}" />
        <div class="upload-control-box">
          <img id="ed-cert-img-preview" class="upload-preview-thumb" src="" alt="Certificate preview" hidden referrerpolicy="no-referrer" />
          <div class="upload-control-meta">
            <input type="file" id="ed-cert-img-file" accept="image/*" hidden />
            <div class="upload-control-buttons">
              <button type="button" id="ed-cert-img-upload-btn" class="btn-small btn-small-primary">Upload Photo</button>
              <button type="button" id="ed-cert-img-clear-btn" class="btn-small btn-danger-outline">Remove</button>
            </div>
            <p id="ed-cert-img-status" class="upload-status-text">Upload JPG, PNG, or WebP from your device.</p>
          </div>
        </div>
      </div>
    `,
    onSubmit: async () => {
      await ensureCollectionSeeded('certificates');
      const val = (id) => document.getElementById(id)?.value?.trim() || '';
      const data = {
        issuer: val('ed-cert-issuer'),
        title: val('ed-cert-title'),
        description: val('ed-cert-desc'),
        imageUrl: val('ed-cert-img'),
        order: Number(document.getElementById('ed-cert-order')?.value || 1),
      };

      if (!data.issuer || !data.title) {
        throw new Error('Issuer and certificate title are required.');
      }
      if (!isSafeUrl(data.imageUrl)) {
        throw new Error('Image URL must start with https://, http://, /, or media: (or be left empty).');
      }

      const id = isNew ? draftId : item.id;
      const payload = buildCertificatePayload(data);

      try {
        await setDoc(doc(db, 'certificates', id), payload);
        if (isNew) {
          state.certificates.push({ id, ...payload });
        } else {
          state.certificates = state.certificates.map((c) => (c.id === id ? { id, ...payload } : c));
        }
        state.certificates = sortByOrder(state.certificates);
        state.cloudSynced.certificates = true;
        closeEditorModal();
        renderAll();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `certificates/${id}`);
      }
    },
  });

  bindModalImageUpload({
    urlInputId: 'ed-cert-img',
    fileInputId: 'ed-cert-img-file',
    uploadBtnId: 'ed-cert-img-upload-btn',
    clearBtnId: 'ed-cert-img-clear-btn',
    previewId: 'ed-cert-img-preview',
    statusId: 'ed-cert-img-status',
    mediaId: `cert-${draftId}`,
    maxDimension: 1100,
  });
}

async function handleDeleteItem(collectionName, id, label) {
  if (!state.isOwner) return;
  await ensureCollectionSeeded(collectionName);
  try {
    await deleteDoc(doc(db, collectionName, id));
    if (collectionName === 'skills') {
      state.skills = state.skills.filter((s) => s.id !== id);
    } else if (collectionName === 'projects') {
      state.projects = state.projects.filter((p) => p.id !== id);
    } else if (collectionName === 'education') {
      state.education = state.education.filter((e) => e.id !== id);
    } else if (collectionName === 'certificates') {
      state.certificates = state.certificates.filter((c) => c.id !== id);
    }
    renderAll();
  } catch (err) {
    console.error(`Failed to delete ${label}:`, err);
    handleFirestoreError(err, OperationType.DELETE, `${collectionName}/${id}`);
  }
}

// ---------- UI Interactions & Auth ----------

function initNavigation() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const desktopLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  const sectionIds = ['home', 'about', 'skills', 'projects', 'education', 'certificates', 'contact'];
  const updateActiveSection = () => {
    const scrollPos = window.scrollY + 120;
    let current = 'home';
    for (let i = sectionIds.length - 1; i >= 0; i -= 1) {
      const el = document.getElementById(sectionIds[i]);
      if (el && el.offsetTop <= scrollPos) {
        current = sectionIds[i];
        break;
      }
    }
    [...desktopLinks, ...mobileLinks].forEach((link) => {
      const target = link.getAttribute('data-section');
      link.classList.toggle('active', target === current);
    });
  };

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  updateActiveSection();
}

function initProfilePhotoFallback() {
  const img = document.getElementById('profile-photo-img');
  const fallback = document.getElementById('profile-photo-fallback');
  if (!img || !fallback) return;

  img.addEventListener('error', () => {
    img.hidden = true;
    fallback.hidden = false;
  });
}

function initProjectFilters() {
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.activeFilter = tab.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => {
        const selected = t === tab;
        t.classList.toggle('active', selected);
        t.setAttribute('aria-selected', String(selected));
      });
      renderProjects();
    });
  });
}

function initResumeReadOnly() {
  const resumeBtns = Array.from(document.querySelectorAll('.js-resume-btn'));
  const modal = document.getElementById('resume-modal');
  const messageEl = document.getElementById('resume-modal-message');

  fetch(STATIC_RESUME_URL, { method: 'HEAD' })
    .then((res) => {
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/pdf')) {
        state.staticResumeAvailable = true;
      }
    })
    .catch(() => {
      state.staticResumeAvailable = false;
    });

  const triggerDownload = (href, filename) => {
    const link = document.createElement('a');
    link.href = href;
    if (href.startsWith('/')) {
      link.download = filename;
    } else {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  resumeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const customResume = state.profile.resumeUrl;
      if (customResume && isSafeUrl(customResume)) {
        triggerDownload(customResume, 'Madhan_K_Resume.pdf');
        return;
      }
      if (state.staticResumeAvailable) {
        triggerDownload(STATIC_RESUME_URL, 'Madhan_K_Resume.pdf');
        return;
      }
      if (modal) {
        if (messageEl) {
          messageEl.textContent =
            'A downloadable resume PDF has not been linked yet. You can reach out directly using the contact section or email below to request a copy.';
        }
        modal.hidden = false;
      }
    });
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const subjectInput = document.getElementById('contact-subject');
  const messageInput = document.getElementById('contact-message');
  const feedbackEl = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('contact-submit-btn');

  if (!form || !nameInput || !emailInput || !subjectInput || !messageInput || !feedbackEl || !submitBtn) {
    return;
  }

  const errorEls = {
    name: document.getElementById('error-name'),
    email: document.getElementById('error-email'),
    subject: document.getElementById('error-subject'),
    message: document.getElementById('error-message'),
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const clearErrors = () => {
    Object.values(errorEls).forEach((el) => {
      if (el) {
        el.textContent = '';
        el.hidden = true;
      }
    });
  };

  const setFieldError = (field, msg) => {
    const el = errorEls[field];
    if (el) {
      el.textContent = msg;
      el.hidden = false;
    }
  };

  const buildMailtoHref = (name, email, subject, message) => {
    const recipient = state.profile.email || OWNER_EMAIL;
    const body = `Hi ${state.profile.name || 'Madhan'},\n\n${message}\n\nFrom: ${name} (${email})`;
    return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const showFeedback = (variant, message, mailtoHref) => {
    feedbackEl.className = `form-feedback ${variant}`;
    const actionHtml = mailtoHref
      ? `<div class="feedback-actions">
           <a href="${escapeHtml(mailtoHref)}" class="btn-small btn-small-primary">Open in Email Client</a>
         </div>`
      : '';
    feedbackEl.innerHTML = `<p>${escapeHtml(message)}</p>${actionHtml}`;
    feedbackEl.hidden = false;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();
    feedbackEl.hidden = true;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    let hasError = false;
    if (name.length < 2) {
      setFieldError('name', 'Please enter your name (at least 2 characters).');
      hasError = true;
    }
    if (!emailRegex.test(email)) {
      setFieldError('email', 'Please enter a valid email address.');
      hasError = true;
    }
    if (subject.length < 3) {
      setFieldError('subject', 'Please enter a subject (at least 3 characters).');
      hasError = true;
    }
    if (message.length < 10) {
      setFieldError('message', 'Please enter a message (at least 10 characters).');
      hasError = true;
    }

    if (hasError) {
      showFeedback('is-error', 'Please fix the highlighted fields before sending.', '');
      return;
    }

    const mailtoHref = buildMailtoHref(name, email, subject, message);

    if (FORMSPREE_ENDPOINT) {
      submitBtn.disabled = true;
      try {
        const response = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, subject, message }),
        });

        if (response.ok) {
          showFeedback('is-success', `Thank you! Your message has been sent to ${state.profile.name}.`, '');
          form.reset();
        } else {
          showFeedback(
            'is-error',
            'The email service could not process your request. You can send your message directly using your email app below.',
            mailtoHref
          );
        }
      } catch {
        showFeedback(
          'is-error',
          'Network error while sending message. You can send your message directly using your email app below.',
          mailtoHref
        );
      } finally {
        submitBtn.disabled = false;
      }
      return;
    }

    showFeedback(
      'is-unconfigured',
      `Your message has been validated. Click "Open in Email Client" below to send it directly to ${state.profile.email || OWNER_EMAIL}.`,
      mailtoHref
    );
  });
}

function initModals() {
  const modals = Array.from(document.querySelectorAll('.modal-backdrop'));

  const closeAllModals = () => {
    modals.forEach((m) => {
      m.hidden = true;
    });
    currentEditorSubmitHandler = null;
  };

  document.querySelectorAll('.js-close-modal').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  modals.forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        modal.hidden = true;
        if (modal.id === 'admin-editor-modal') {
          currentEditorSubmitHandler = null;
        }
      }
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllModals();
    }
  });
}

function initOwnerAuthAndControls() {
  const accessBtn = document.getElementById('owner-access-btn');
  const authModal = document.getElementById('admin-auth-modal');
  const authErrorEl = document.getElementById('admin-auth-error');
  const googleSignInBtn = document.getElementById('google-signin-btn');
  const signOutBtn = document.getElementById('owner-signout-btn');
  const syncBtn = document.getElementById('owner-sync-btn');
  const editProfileBtn = document.getElementById('owner-edit-profile-btn');
  const portraitUploadBtn = document.getElementById('owner-upload-photo-btn');
  const portraitResetBtn = document.getElementById('owner-reset-photo-btn');
  const portraitFileInput = document.getElementById('owner-photo-file-input');
  const editorForm = document.getElementById('admin-editor-form');
  const saveBtn = document.getElementById('admin-editor-save-btn');

  const showAuthError = (msg) => {
    if (!authErrorEl) return;
    authErrorEl.textContent = msg;
    authErrorEl.hidden = !msg;
  };

  const openAuthModal = () => {
    showAuthError('');
    if (authModal) authModal.hidden = false;
  };

  if (accessBtn) {
    accessBtn.addEventListener('click', async () => {
      if (state.isOwner) {
        await signOut(auth);
      } else {
        openAuthModal();
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener('click', async () => {
      await signOut(auth);
    });
  }

  if (syncBtn) {
    syncBtn.addEventListener('click', async () => {
      syncBtn.disabled = true;
      try {
        await syncAllDefaultsToCloud();
      } finally {
        syncBtn.disabled = false;
      }
    });
  }

  if (editProfileBtn) {
    editProfileBtn.addEventListener('click', openProfileEditor);
  }

  if (portraitUploadBtn && portraitFileInput) {
    portraitUploadBtn.addEventListener('click', () => portraitFileInput.click());
    portraitFileInput.addEventListener('change', async () => {
      const file = portraitFileInput.files?.[0];
      if (!file || !state.isOwner) return;
      portraitUploadBtn.disabled = true;
      setOwnerStatus('Uploading profile photo...');
      try {
        const mediaRef = await uploadMediaAsset('profile-photo', file, 800);
        const updatedProfile = { ...state.profile, photoUrl: mediaRef };
        await setDoc(doc(db, 'portfolio', 'profile'), buildProfilePayload(updatedProfile));
        state.profile = updatedProfile;
        state.cloudSynced.profile = true;
        renderAll();
        setOwnerStatus('Profile photo saved for all visitors.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Profile photo upload failed.';
        setOwnerStatus(msg);
        console.error('Profile photo upload failed:', err);
      } finally {
        portraitUploadBtn.disabled = false;
        portraitFileInput.value = '';
      }
    });
  }

  if (portraitResetBtn) {
    portraitResetBtn.addEventListener('click', async () => {
      if (!state.isOwner) return;
      portraitResetBtn.disabled = true;
      setOwnerStatus('Restoring default profile photo...');
      try {
        const updatedProfile = { ...state.profile, photoUrl: DEFAULT_PROFILE.photoUrl };
        await setDoc(doc(db, 'portfolio', 'profile'), buildProfilePayload(updatedProfile));
        state.profile = updatedProfile;
        state.cloudSynced.profile = true;
        renderAll();
        setOwnerStatus('Default profile photo restored.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Reset photo failed.';
        setOwnerStatus(msg);
        console.error('Reset photo failed:', err);
      } finally {
        portraitResetBtn.disabled = false;
      }
    });
  }

  if (googleSignInBtn) {
    googleSignInBtn.addEventListener('click', async () => {
      showAuthError('');
      googleSignInBtn.disabled = true;
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const signedInUser = result.user;
        if (!signedInUser || !signedInUser.emailVerified || signedInUser.email !== OWNER_EMAIL) {
          await signOut(auth);
          showAuthError(
            `Access denied. Only ${OWNER_EMAIL} can unlock owner editing controls.`
          );
          if (authModal) authModal.hidden = false;
          return;
        }
        if (authModal) authModal.hidden = true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.';
        showAuthError(msg);
      } finally {
        googleSignInBtn.disabled = false;
      }
    });
  }

  if (editorForm) {
    editorForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!currentEditorSubmitHandler) return;
      if (saveBtn) saveBtn.disabled = true;
      try {
        await currentEditorSubmitHandler();
      } catch (err) {
        showEditorError(err instanceof Error ? err.message : 'Unable to save changes.');
      } finally {
        if (saveBtn) saveBtn.disabled = false;
      }
    });
  }

  onAuthStateChanged(auth, async (user) => {
    if (user && user.emailVerified && user.email === OWNER_EMAIL) {
      state.user = user;
      state.isOwner = true;
    } else {
      if (user) {
        await signOut(auth);
      }
      state.user = null;
      state.isOwner = false;
    }
    renderAll();
  });

  if (window.location.hash === '#admin' || new URLSearchParams(window.location.search).get('admin') === '1') {
    if (!state.isOwner) {
      openAuthModal();
    }
  }
}

// Initialize Application
initNavigation();
initProfilePhotoFallback();
initProjectFilters();
initResumeReadOnly();
initContactForm();
initModals();
initOwnerAuthAndControls();
renderAll();
testConnection();
loadPublicPortfolio().catch((err) => {
  console.error('Portfolio load error:', err);
});
