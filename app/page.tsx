'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import VinniWidget from './components/VinniWidget'

// ── THEMES ──────────────────────────────────────────────────────────────────
const THEMES = [
  { id: 'violet', label: 'Violet', a: '#7c3aed', soft: '#1a0a3d', pill: '#c4b5fd', glow: '#7c3aed40' },
  { id: 'cyan',   label: 'Cyan',   a: '#0891b2', soft: '#083344', pill: '#67e8f9', glow: '#0891b240' },
  { id: 'rose',   label: 'Rose',   a: '#e11d48', soft: '#4c0519', pill: '#fda4af', glow: '#e11d4840' },
  { id: 'amber',  label: 'Amber',  a: '#d97706', soft: '#451a03', pill: '#fcd34d', glow: '#d9770640' },
  { id: 'emerald',label: 'Emerald',a: '#059669', soft: '#022c22', pill: '#6ee7b7', glow: '#05966940' },
]
type Theme = typeof THEMES[0]

// ── PROJECTS ────────────────────────────────────────────────────────────────
const PROJECTS = [
  {
    n: '01', year: '2024–Now', domain: 'robotics',
    title: 'RoWorks AI — iOS Platform',
    desc: 'End-to-end iOS app for robotic workflow analysis. AR bounding box system, adaptive polling, multi-file uploads, ZIP scan uploads to S3.',
    badge: 'Live · TestFlight',
    tags: ['Swift', 'SwiftUI', 'RealityKit', 'ARKit', 'AWS Lambda', 'S3'],
    steps: [
      { label: 'AR Capture System', desc: 'Full RealityKit bounding box with corner drag handles, collision spheres, cyan wireframe. Fixed GPU hang caused by CIContext blocking ARKit\'s frame thread.' },
      { label: 'Scan Upload Pipeline', desc: 'Scans are directories not files — ZIP-compressed before upload. Multi-file uploader with retry logic, progress tracking, draft session management.' },
      { label: 'Adaptive Polling', desc: 'Results polling backoff 5s → 15s → 30s → 60s. Consecutive auth failure counter prevents forced logout from Lambda throttle 401s.' },
      { label: 'Post-Capture Flow', desc: 'PostCaptureSheet with shared CaptureSession observable. Fixed ARSession blocking text field focus by calling stopPreview() before presenting.' },
    ],
    tech: ['Swift 5.9', 'SwiftUI', 'RealityKit', 'ARKit', 'URLSession', 'AWS S3', 'Lambda', 'SQS'],
    impact: 'Production iOS app used in real manufacturing facilities. Full scan-to-recommendation pipeline operational end to end.',
    links: [{ label: 'GitHub ↗', href: '#' }],
  },
  {
    n: '02', year: '2024–Now', domain: 'robotics',
    title: 'AI Perception Pipeline',
    desc: 'Two-stage CV pipeline on AWS EC2/CUDA. GroundingDINO detects equipment, SAMURAI tracks across frames, Gemini generates robot config recommendations.',
    badge: '',
    tags: ['Python', 'GroundingDINO', 'SAMURAI', 'PyTorch', 'EC2/CUDA'],
    steps: [
      { label: 'Stage 1 — Detection', desc: 'GroundingDINO detects equipment using text prompts. Outputs bounding boxes per object class across facility video frames.' },
      { label: 'Stage 2 — Tracking', desc: 'SAMURAI tracks detected objects across frames using memory-based SAM. Fixed YUV/BGRA pixel buffer mismatch causing empty spatial video files.' },
      { label: 'AI Recommendations', desc: 'Results fed to Gemini AI for chat-based analysis. Generates robot configuration recommendations from detected workflow patterns.' },
    ],
    tech: ['Python', 'PyTorch', 'GroundingDINO', 'SAMURAI', 'EC2', 'CUDA', 'Gemini API', 'SQS'],
    impact: 'Powers the core AI analysis feature of RoWorks. Processes real facility scan videos to generate actionable robot configuration recommendations.',
    links: [{ label: 'GitHub ↗', href: '#' }],
  },
  {
    n: '03', year: '2024–Now', domain: 'robotics',
    title: 'RoWorks Web Dashboard',
    desc: 'Full customer + integrator dashboard from scratch. DocuSign NDA, AI chat, admin panel, 4 microservices on Docker/EC2 behind Nginx.',
    badge: 'Live · Production',
    tags: ['React', 'Node.js', 'PostgreSQL', 'MongoDB', 'Lambda', 'Docker'],
    steps: [
      { label: 'Auth System', desc: 'Unified iOS + web registration, email verification (6-digit codes), forgot/change password, company search, JWT sessions.' },
      { label: 'DocuSign NDA + Invites', desc: 'Embedded DocuSign signing before project access. Role-based routing — customer vs integrator dashboards. Email-delivered invitations.' },
      { label: '4 Docker Microservices', desc: 'Auth (3010), projects (3006), catalog (3002), data lake (3012). Nginx reverse proxy, SSL via certbot, AWS Amplify + ALB routing.' },
      { label: 'AI Chat Migration', desc: 'Migrated from Bedrock/Claude to Gemini. Fixed CORS, CSP, mixed content, load balancer routing across staging and production.' },
    ],
    tech: ['React', 'Node.js', 'PostgreSQL', 'MongoDB', 'Docker', 'Nginx', 'AWS Amplify', 'DocuSign'],
    impact: 'Production platform used by real customers and integrators. Full lifecycle from onboarding to AI analysis results.',
    links: [{ label: 'Live ↗', href: '#' }, { label: 'GitHub ↗', href: '#' }],
  },
  {
    n: '04', year: '2024', domain: 'robotics',
    title: 'Boostlet.js — Open Source Research Tool',
    desc: 'JS plugin system for scientific image visualization via browser injection. OSDMeasure + OSDGrid for biomedical imaging. Published at IEEE VIS 2024.',
    badge: 'Published · IEEE VIS 2024',
    tags: ['JavaScript', 'WebGL', 'OpenSeaDragon', 'Open Source'],
    steps: [
      { label: 'Plugin Architecture', desc: 'JS injection adding image processing to any browser viewer — no installation, no backend changes needed.' },
      { label: 'OSDMeasure', desc: 'Distance measurement tool for zoomable images. Real-time measurement, export functionality. Used in axolotl regeneration research.' },
      { label: 'OSDGrid', desc: 'Precision grid overlay with multi-grid support and customizable parameters. Used in mammography studies.' },
    ],
    tech: ['JavaScript', 'WebGL', 'OpenSeaDragon', 'Browser APIs', 'Open Source'],
    impact: 'Published IEEE VIS 2024. Co-authored OMAMA-DB (Journal of Medical Imaging, accepted). Actively used in biomedical research.',
    links: [{ label: 'arxiv ↗', href: 'https://arxiv.org/abs/2405.07868' }, { label: 'Try it ↗', href: 'https://haehn.github.io/axo/web/' }, { label: 'GitHub ↗', href: '#' }],
  },
  {
    n: '05', year: '2024', domain: 'fullstack',
    title: 'ReFiViz — Refinance Visualizer',
    desc: 'Full-stack Rails 7 app visualizing auto loan refinancing benefits. Animated savings thermometer, Chart.js. Zero React — pure Hotwire Stimulus.',
    badge: 'Live · Demo',
    tags: ['Ruby on Rails 7', 'Hotwire', 'Stimulus', 'Chart.js', 'Tailwind'],
    steps: [
      { label: 'Rails Monolith', desc: 'Deliberately no React. ERB views + Hotwire Turbo for DOM updates, Stimulus for JS interactivity — full Rails 7 monolith.' },
      { label: 'Savings Visualization', desc: 'Animated looping thermometer bar, bar chart comparing original vs refinanced costs, line chart for cumulative savings. APR toggle slider.' },
    ],
    tech: ['Ruby on Rails 7', 'Hotwire', 'Stimulus', 'Turbo', 'Chart.js', 'Tailwind', 'PostgreSQL'],
    impact: 'Demonstrates full-stack Rails monolith architecture without client-side rendering. Built to deeply understand Hotwire migration from React.',
    links: [{ label: 'Demo ↗', href: '#' }, { label: 'GitHub ↗', href: '#' }],
  },
  {
    n: '06', year: '2024', domain: 'fullstack',
    title: 'AI Compliance Training Game',
    desc: 'Immersive 3D HR compliance game. Players investigate harassment as a detective. AI-powered NPC interactions, evidence collection, real-time scoring.',
    badge: 'Demo Ready',
    tags: ['Three.js', 'WebGL', 'OpenAI API', 'Node.js', 'MongoDB'],
    steps: [
      { label: '3D Office Environment', desc: 'Full 3D workplace in Three.js/WebGL. Players navigate as a detective, collect evidence from CCTV feeds, emails, system logs.' },
      { label: 'AI-Powered NPCs', desc: 'OpenAI GPT drives NPC dialogue based on collected evidence. NPCs respond differently per evidence found.' },
      { label: 'Compliance Scoring', desc: 'AI-generated investigation reports score player decisions against actual HR policy throughout the game.' },
    ],
    tech: ['Three.js', 'WebGL', 'OpenAI API', 'Node.js', 'Express', 'MongoDB'],
    impact: 'Replaces traditional HR quizzes with immersive scenario-based gameplay. AI dynamically adapts to player decisions.',
    links: [{ label: 'Demo Video ↗', href: '#' }, { label: 'GitHub ↗', href: 'https://github.com/VidhyaSree-N/AI_Driven_Compliance_Training_Game' }],
  },
  {
    n: '07', year: '2023', domain: 'fullstack',
    title: 'CAMS — Capstone Management Portal',
    desc: 'MERN stack web app for managing student capstone projects. Clients submit proposals, students browse and select, auto-assigned via Gale-Shapley.',
    badge: '',
    tags: ['MongoDB', 'Express', 'React', 'Node.js', 'JWT'],
    steps: [
      { label: 'Full MERN Stack', desc: 'JWT auth, modular APIs, role-based access for clients, students, and instructors.' },
      { label: 'Python in Node.js', desc: 'Integrated Python-based Gale-Shapley matching algorithm into Node.js backend — the main technical challenge.' },
    ],
    tech: ['MongoDB', 'Express', 'React', 'Node.js', 'JWT', 'Python'],
    impact: 'Streamlined project assignment for capstone courses. Improved client-student communication across the department.',
    links: [{ label: 'GitHub ↗', href: 'https://github.com/VidhyaSree-N/Capstone-Project-Management-Portal' }],
  },
  {
    n: '08', year: '2023', domain: 'fullstack',
    title: 'Student-Faculty Matching Algorithm',
    desc: 'Modified Gale-Shapley for student-faculty matching. Handles capacities and preference ties. Processes Excel client-side. Live on GitHub Pages.',
    badge: 'Live · Try it',
    tags: ['JavaScript', 'Gale-Shapley', 'GitHub Pages'],
    steps: [
      { label: 'Client-Side Only', desc: 'Processes Excel (3 sheets: Faculty Capacities, Faculty Preferences, Student Preferences) entirely in browser — no server.' },
      { label: 'Modified Gale-Shapley', desc: 'Extended to handle faculty capacity constraints and tied preference scores. Produces stable matches in seconds.' },
    ],
    tech: ['JavaScript', 'Gale-Shapley', 'SheetJS', 'GitHub Pages'],
    impact: 'Significantly reduced manual workload of student-faculty pairing at UMass Boston. Deployed and actively used.',
    links: [{ label: 'Try it ↗', href: 'https://vidhyasree-n.github.io/Matching_Algorithm/GS.html' }, { label: 'GitHub ↗', href: 'https://github.com/VidhyaSree-N/Matching_Algorithm' }],
  },
  {
    n: '09', year: '2024', domain: 'fullstack',
    title: 'React vs Hotwire Migration Guide',
    desc: 'Side-by-side real working code comparison of React and Hotwire Stimulus in a Rails monolith. Forms, routing, state, rendering — not theory.',
    badge: 'Live · Guide',
    tags: ['React', 'Rails 7', 'Hotwire', 'Vite', 'Tailwind'],
    steps: [
      { label: 'Dual Frontend', desc: 'Same Rails backend serves two frontends: React (Vite) and Hotwire. Both call the same /api/loan_offers endpoint.' },
      { label: 'Split Comparison Page', desc: 'Static HTML guide on GitHub Pages. Split layout shows identical features built both ways.' },
    ],
    tech: ['React', 'Ruby on Rails 7', 'Hotwire', 'Stimulus', 'Vite', 'Tailwind', 'GitHub Pages'],
    impact: 'Built to understand Hotwire and help developers migrating from React to Rails monolith understand the tradeoffs.',
    links: [{ label: 'Live Guide ↗', href: 'https://vidhyasree-n.github.io/loan_comparison_tool/comparison_page/' }, { label: 'GitHub ↗', href: '#' }],
  },
  {
    n: '10', year: '2023', domain: 'fullstack',
    title: 'Mammogram Classifier',
    desc: 'Two CNN classifiers: cancer detection and real vs synthetic mammogram classification. TensorFlow/Keras, grayscale preprocessing, early stopping.',
    badge: '',
    tags: ['Python', 'TensorFlow', 'Keras', 'OpenCV', 'CNN'],
    steps: [
      { label: 'Two CNN Models', desc: 'Classifier 1: cancerous vs non-cancerous. Classifier 2: real vs synthetic. Both trained on OMAMA-DB dataset.' },
      { label: 'Data Pipeline', desc: 'Grayscale preprocessing, augmentation from .png + .npz. Adadelta optimizer, binary crossentropy, dropout, early stopping.' },
    ],
    tech: ['Python', 'TensorFlow', 'Keras', 'OpenCV', 'CNN', 'NumPy'],
    impact: 'Part of the OMAMA-DB research project at UMass Boston. Robust accuracy and effective class separation for medical imaging AI.',
    links: [{ label: 'GitHub ↗', href: 'https://github.com/VidhyaSree-N/classifier_synthetic_original_mammograms' }],
  },
]

// ── EXPERIENCE ───────────────────────────────────────────────────────────────
const EXP = [
  {
    co: 'RoWorks AI', role: 'Full Stack Software Engineer', period: 'Jan 2024 – Present', loc: 'Boston, MA',
    tags: ['iOS', 'React', 'AWS', 'AI/ML', 'Docker', 'Node.js'],
    bullets: [
      'Primary engineer across iOS, web dashboard, and AWS backend for robotics automation platform',
      'AR scanning with RealityKit — bounding box detection, spatial video, ZIP scan uploads to S3',
      'Event-driven Lambda/SQS through two-stage AI perception (GroundingDINO + SAMURAI on EC2/CUDA)',
    ],
    sections: [
      {
        label: 'iOS',
        points: [
          'Built complete AR scanning system — RealityKit bounding boxes, corner drag handles, spatial video capture',
          'Adaptive polling (5s→60s backoff) preventing forced logout from Lambda throttle 401s',
          'Multi-file upload with retry, ZIP scan directories, draft session management',
          'PostCaptureSheet with shared CaptureSession observable, fixed ARSession threading conflicts',
        ],
      },
      {
        label: 'Backend & Web',
        points: [
          '4 Docker microservices (auth, projects, catalog, data lake) behind Nginx + Certbot SSL',
          'Admin dashboard at admin.roworks.ai, DocuSign NDA, push notifications (APNs/SNS)',
          'Migrated AI chat from Bedrock/Claude to Gemini, fixed scan mislabeling and routing bugs',
          'Fixed equipment scan misrouting, payload image routing, S3 key fallback bugs',
        ],
      },
    ],
  },
  {
    co: 'Target Corporation', role: 'Software Engineer', period: 'Aug 2020 – Jan 2023', loc: 'India',
    tags: ['Java', 'Spring Boot', '.NET Core', 'C#', 'Docker', 'AWS'],
    bullets: [
      'Java (Spring Boot) + .NET Core/C# microservices for inventory workflows — millions of SKUs daily',
      'Reduced downtime 15%, cut AWS costs 10% via Airflow + Rundeck orchestration with LDAP auth',
      'Containerized services with Docker, streamlined CI/CD. Excellence Twine Mentor award.',
    ],
    sections: [
      {
        label: 'Backend Engineering',
        points: [
          'Built RESTful microservices in Java (Spring Boot) and .NET Core/C# for high-volume inventory workflows',
          'Developed APIs reducing workflow times by 20%, customized Rundeck improving productivity by 25%',
          'Implemented enterprise LDAP authentication across Airflow and Rundeck orchestration pipelines',
        ],
      },
      {
        label: 'Infrastructure & DevOps',
        points: [
          'Containerized microservices with Docker, enabling faster CI/CD and improved deployment reliability',
          'Reduced AWS infrastructure costs by 10% through orchestration optimization and resource rightsizing',
          'Reduced operational downtime by 15% through proactive pipeline monitoring and automation',
        ],
      },
    ],
  },
  {
    co: 'Machine Psychology Lab, UMass Boston', role: 'Graduate Research Assistant + Teaching Assistant', period: 'Jul 2023 – Dec 2024', loc: 'Boston, MA',
    tags: ['JavaScript', 'Python', 'React', 'Node.js', 'Research', 'Open Source'],
    bullets: [
      'Published Boostlet.js at IEEE VIS 2024. Co-authored OMAMA-DB (Journal of Medical Imaging). Student of the Month.',
      'Built student-faculty Gale-Shapley matching algorithm, gamified participation tracker (team of 3)',
      'TA for CS460 Graphics + CS617 Visualizing Boston — 40+ students, 95% project success rate',
    ],
    sections: [
      {
        label: 'Research & Open Source',
        points: [
          'Published Boostlet.js at IEEE VIS 2024 — JS image processing plugin system via browser injection',
          'Built OSDMeasure and OSDGrid plugins used in axolotl and mammography research at UMass',
          'Co-authored OMAMA-DB accepted in Journal of Medical Imaging. Student of the Month.',
        ],
      },
      {
        label: 'Teaching & Projects',
        points: [
          'TA for CS460 (WebGL, Three.js) and CS617 (D3.js, Tableau, Python) — 40+ students, 95% success rate',
          'Built student-faculty matching system using modified Gale-Shapley — deployed on GitHub Pages',
          'Led team of 3 to build gamified participation tracker with React/Node.js and ML behavioral classifier',
        ],
      },
    ],
  },
]

// ── SKILLS ───────────────────────────────────────────────────────────────────
const SKILLS = [
  { cat: 'Mobile',    items: [{ n: 'Swift', l: 'exp' }, { n: 'SwiftUI', l: 'exp' }, { n: 'RealityKit', l: 'exp' }, { n: 'ARKit', l: 'exp' }, { n: 'UIKit', l: 'prof' }, { n: 'React Native', l: 'work' }] },
  { cat: 'Frontend',  items: [{ n: 'React', l: 'exp' }, { n: 'TypeScript', l: 'exp' }, { n: 'JavaScript', l: 'exp' }, { n: 'Next.js', l: 'prof' }, { n: 'Tailwind CSS', l: 'prof' }, { n: 'Redux', l: 'prof' }, { n: 'Three.js', l: 'prof' }, { n: 'D3.js', l: 'prof' }, { n: 'WebGL', l: 'work' }, { n: 'Hotwire', l: 'work' }] },
  { cat: 'Backend',   items: [{ n: 'Node.js', l: 'exp' }, { n: 'Express', l: 'exp' }, { n: 'Python', l: 'prof' }, { n: 'Java (Spring Boot)', l: 'prof' }, { n: '.NET Core / C#', l: 'prof' }, { n: 'Ruby on Rails', l: 'work' }, { n: 'GraphQL', l: 'work' }] },
  { cat: 'Cloud & DevOps', items: [{ n: 'AWS Lambda', l: 'exp' }, { n: 'S3', l: 'exp' }, { n: 'EC2', l: 'exp' }, { n: 'SQS', l: 'exp' }, { n: 'Docker', l: 'exp' }, { n: 'Nginx', l: 'exp' }, { n: 'AWS Amplify', l: 'prof' }, { n: 'SNS', l: 'prof' }, { n: 'GitHub Actions', l: 'prof' }, { n: 'Kubernetes', l: 'work' }, { n: 'Azure', l: 'work' }] },
  { cat: 'Database',  items: [{ n: 'PostgreSQL', l: 'exp' }, { n: 'MongoDB', l: 'exp' }, { n: 'MySQL', l: 'prof' }, { n: 'Oracle', l: 'prof' }, { n: 'Redis', l: 'work' }] },
  { cat: 'AI / ML',   items: [{ n: 'Gemini API', l: 'exp' }, { n: 'Claude API', l: 'exp' }, { n: 'GroundingDINO', l: 'prof' }, { n: 'SAMURAI', l: 'prof' }, { n: 'PyTorch', l: 'prof' }, { n: 'TensorFlow', l: 'prof' }, { n: 'OpenAI API', l: 'prof' }, { n: 'Keras', l: 'work' }, { n: 'Scikit-learn', l: 'work' }, { n: 'LangChain', l: 'learn' }, { n: 'RAG', l: 'learn' }] },
]

// ── PUBLICATIONS ─────────────────────────────────────────────────────────────
const PUBS = [
  { venue: 'IEEE VIS 2024 — Short Papers', title: 'Boostlet.js: Image processing plugins for the web via JavaScript injection', href: 'https://arxiv.org/abs/2405.07868', desc: 'Plugin system enabling scientific image processing in any browser — no installation, no backend. OSDMeasure and OSDGrid for OpenSeaDragon. Narayanappa V. et al.' },
  { venue: 'Journal of Medical Imaging — Accepted', title: 'OMAMA-DB: The Oregon-Massachusetts Mammography Database', href: '', desc: 'Large-scale mammography database for AI/ML research. Co-authored and accepted for publication. Narayanappa V. et al.' },
  { venue: 'Springer 2019', title: 'Apprenticeship Learning Based Load Balancing for Cloud Environments', href: 'https://link.springer.com/chapter/10.1007/978-3-030-30465-2_74', desc: 'Novel load balancing approach using apprenticeship learning for cloud infrastructure optimization.' },
  { venue: 'Open Source', title: 'OSDMeasure · OSDGrid · Student-Faculty Matching Algorithm', href: '', desc: 'Published open-source tools actively used in biomedical research and deployed at UMass Boston.' },
]

// ── CHIP COLOR ───────────────────────────────────────────────────────────────
const chip = (l: string, a: string): React.CSSProperties => {
  if (l === 'exp')  return { color: a, background: `${a}18`, border: `1px solid ${a}50` }
  if (l === 'prof') return { color: '#67e8f9', background: '#0891b218', border: '1px solid #0891b245' }
  if (l === 'work') return { color: '#fcd34d', background: '#d9770618', border: '1px solid #d9770645' }
  return { color: '#888', background: '#1e1e1e', border: '1px solid #2a2a2a' }
}

// ── GRAIN ────────────────────────────────────────────────────────────────────
const Grain = () => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 998, pointerEvents: 'none', opacity: .042,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    backgroundSize: '180px' }} />
)

// ── CURSOR ───────────────────────────────────────────────────────────────────
const Cursor = ({ t }: { t: Theme }) => {
  const [p, setP] = useState({ x: -100, y: -100 })
  const [big, setBig] = useState(false)
  useEffect(() => {
    const mv = (e: MouseEvent) => setP({ x: e.clientX, y: e.clientY })
    const ov = (e: MouseEvent) => setBig(!!(e.target as HTMLElement).closest('a,button,[data-h]'))
    window.addEventListener('mousemove', mv); window.addEventListener('mouseover', ov)
    return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseover', ov) }
  }, [])
  const sz = big ? 38 : 8
  return (
    <motion.div animate={{ x: p.x - sz / 2, y: p.y - sz / 2 }} transition={{ type: 'spring', stiffness: 700, damping: 42 }}
      style={{ position: 'fixed', width: sz, height: sz, borderRadius: '50%', zIndex: 9999, pointerEvents: 'none',
        background: big ? 'transparent' : t.a, border: big ? `1.5px solid ${t.a}` : 'none',
        transition: 'width .14s, height .14s', boxShadow: `0 0 ${big ? 14 : 5}px ${t.glow}` }} />
  )
}

// ── NAV ──────────────────────────────────────────────────────────────────────
const Nav = ({ t, setT }: { t: Theme; setT: (x: Theme) => void }) => {
  const [sc, setSc] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => { const fn = () => setSc(window.scrollY > 40); window.addEventListener('scroll', fn); return () => window.removeEventListener('scroll', fn) }, [])
  return (
    <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }}
      style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1.1rem 2.5rem', transition: 'all .35s',
        backdropFilter: sc ? 'blur(20px)' : 'none', background: sc ? 'rgba(6,6,6,.9)' : 'transparent',
        borderBottom: sc ? '1px solid rgba(255,255,255,.05)' : '1px solid transparent' }}>
      <span style={{ fontSize: '.78rem', fontWeight: 700, letterSpacing: '.16em', color: t.a }}>VSN</span>
      <div style={{ display: 'flex', gap: '2rem' }}>
        {['About', 'Projects', 'Experience', 'Skills', 'Publications', 'Contact'].map(l => (
          <a key={l} href={`#${l.toLowerCase()}`} style={{ fontSize: '.7rem', color: '#888', textDecoration: 'none', letterSpacing: '.05em', transition: 'color .2s' }}
            onMouseEnter={e => (e.currentTarget.style.color = t.a)} onMouseLeave={e => (e.currentTarget.style.color = '#888')}>{l}</a>
        ))}
      </div>
      <div style={{ position: 'relative' }}>
        <button data-h onClick={() => setOpen(v => !v)} style={{ display: 'flex', alignItems: 'center', gap: '.45rem', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: '100px', padding: '.38rem .8rem', cursor: 'none', transition: 'border-color .2s' }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,.18)')} onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)')}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.a, boxShadow: `0 0 8px ${t.glow}` }} />
          <span style={{ fontSize: '.62rem', color: '#888' }}>{t.label}</span>
        </button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: .14 }}
              style={{ position: 'absolute', top: 'calc(100% + .5rem)', right: 0, background: '#0c0c0c', border: '1px solid rgba(255,255,255,.07)', borderRadius: '14px', padding: '.4rem', minWidth: '120px', zIndex: 300 }}>
              {THEMES.map(th => (
                <button key={th.id} data-h onClick={() => { setT(th); setOpen(false) }} style={{ display: 'flex', alignItems: 'center', gap: '.55rem', width: '100%', background: th.id === t.id ? 'rgba(255,255,255,.05)' : 'transparent', border: 'none', borderRadius: '9px', padding: '.45rem .65rem', cursor: 'none', transition: 'background .14s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,.06)')} onMouseLeave={e => (e.currentTarget.style.background = th.id === t.id ? 'rgba(255,255,255,.05)' : 'transparent')}>
                  <div style={{ width: 9, height: 9, borderRadius: '50%', background: th.a }} />
                  <span style={{ fontSize: '.66rem', color: '#aaa' }}>{th.label}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  )
}

// ── HERO ─────────────────────────────────────────────────────────────────────
const Hero = ({ t }: { t: Theme }) => {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: true }))
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id)
  }, [])
  const c = (delay: number, col: string, row: string, children: React.ReactNode, extra?: React.CSSProperties) => (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: .65, ease: [.16, 1, .3, 1] as any }}
      style={{ gridColumn: col, gridRow: row, background: 'rgba(255,255,255,.028)', border: '1px solid rgba(255,255,255,.07)', borderRadius: '18px', padding: '1.6rem', ...extra }}>
      {children}
    </motion.div>
  )
  const lbl: React.CSSProperties = { fontSize: '.52rem', color: '#666', letterSpacing: '.2em', textTransform: 'uppercase' }
  return (
    <section id="about" style={{ padding: '8rem 2.5rem 3rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12,1fr)', gap: '.85rem', maxWidth: '1200px', margin: '0 auto' }}>
        {c(.08, '1/8', '1', <>
          <p style={lbl}>Full Stack · iOS · AI Engineer</p>
          <h1 style={{ fontSize: 'clamp(2.4rem,4.5vw,3.8rem)', fontWeight: 700, letterSpacing: '-.04em', lineHeight: 1.05, color: '#fff', margin: '1.2rem 0 .5rem' }}>
            Vidhya Sree<br /><span style={{ color: '#555' }}>Narayanappa</span>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginTop: '.8rem' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e' }} />
            <span style={{ fontSize: '.58rem', color: '#888', letterSpacing: '.06em' }}>Boston, MA · {time} ET · Open to work</span>
          </div>
        </>, { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '190px' })}
        {c(.12, '8/10', '1/3', <>
          <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '320px', overflow: 'hidden', borderRadius: '14px' }}>
            <img src="/photo2.png" alt="Vidhya" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%', display: 'block', filter: 'grayscale(100%) contrast(1.1) brightness(0.85)', transform: 'scale(0.98)', transformOrigin: 'center top' }} />
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, ${t.a}55 0%, ${t.soft}88 100%)`, mixBlendMode: 'multiply' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #060606 0%, transparent 40%)' }} />
          </div>
        </>, { padding: '0', minHeight: '320px', overflow: 'hidden', borderRadius: '18px', border: `1px solid ${t.a}20` })}
        {c(.16, '10/13', '1', <>
          <p style={lbl}>Status</p>
          <div style={{ background: `${t.a}10`, border: `1px solid ${t.a}22`, borderRadius: '10px', padding: '.75rem', margin: '.8rem 0' }}>
            <p style={{ fontSize: '.68rem', color: t.pill, lineHeight: 1.7 }}>Open to full-time full stack, iOS & AI engineering roles. Available now.</p>
          </div>
          <a href="mailto:vidhyasreenarayanappa@gmail.com" data-h style={{ fontSize: '.65rem', color: t.a, textDecoration: 'none' }}>Get in touch ↗</a>
        </>)}
        {c(.2, '1/8', '2', <>
          <p style={{ fontSize: '.88rem', color: '#aaa', lineHeight: 1.9 }}>
            I build things end to end — <span style={{ color: t.a }}>Swift/SwiftUI iOS</span>, <span style={{ color: t.a }}>React dashboards</span>, <span style={{ color: t.a }}>AWS Lambda pipelines</span>, <span style={{ color: t.a }}>AI perception systems</span>. Currently at <span style={{ color: '#ddd' }}>RoWorks AI</span> — robotics automation for manufacturing. Published at <span style={{ color: '#ddd' }}>IEEE VIS 2024</span>. MS CS UMass Boston, GPA 3.8.
          </p>
        </>)}
        {c(.24, '10/13', '2', <>
          <p style={{ ...lbl, marginBottom: '.8rem' }}>Core stack</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.3rem' }}>
            {['Swift', 'React', 'Node.js', 'AWS', 'Python', 'PostgreSQL', 'Docker', 'RealityKit'].map(s => (
              <span key={s} style={{ fontSize: '.6rem', color: '#999', border: '1px solid #2a2a2a', borderRadius: '6px', padding: '.16rem .42rem' }}>{s}</span>
            ))}
          </div>
        </>)}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .28, duration: .55 }}
          style={{ gridColumn: '1/13', display: 'flex', gap: '.6rem', flexWrap: 'wrap' }}>
          {[{ l: 'View Projects', h: '#projects', p: true }, { l: 'Download Resume ↓', h: '#', p: false }, { l: 'GitHub ↗', h: 'https://github.com/vidhyasree-n', p: false }, { l: 'LinkedIn ↗', h: 'https://linkedin.com/in/vidhyasreenarayanappa', p: false }, { l: 'IEEE VIS 2024 ↗', h: 'https://arxiv.org/abs/2405.07868', p: false }].map(b => (
            <a key={b.l} href={b.h} target={b.h.startsWith('http') ? '_blank' : '_self'} rel="noreferrer" data-h
              style={{ fontSize: '.72rem', textDecoration: 'none', padding: '.6rem 1.35rem', borderRadius: '100px', transition: 'all .22s', background: b.p ? t.a : 'transparent', border: b.p ? 'none' : '1px solid rgba(255,255,255,.12)', color: b.p ? '#fff' : '#888', fontWeight: b.p ? 500 : 400 }}
              onMouseEnter={e => { if (!b.p) { e.currentTarget.style.borderColor = 'rgba(255,255,255,.3)'; e.currentTarget.style.color = '#fff' } else e.currentTarget.style.opacity = '.82' }}
              onMouseLeave={e => { if (!b.p) { e.currentTarget.style.borderColor = 'rgba(255,255,255,.12)'; e.currentTarget.style.color = '#888' } else e.currentTarget.style.opacity = '1' }}
            >{b.l}</a>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ── PROJECT ROW — CLICK TO EXPAND ─────────────────────────────────────────────
const ProjectRow = ({ p, t, i }: { p: typeof PROJECTS[0]; t: Theme; i: number }) => {
  const [open, setOpen] = useState(false)
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .04, duration: .5 }}
      style={{ borderTop: '1px solid #1e1e1e', borderLeft: open ? `2px solid ${t.a}` : '2px solid transparent', paddingLeft: open ? '1rem' : '0', background: open ? `${t.a}06` : 'transparent', transition: 'border-left .3s, padding-left .3s, background .3s' }}>
      {/* CLICKABLE HEADER */}
      <div
        data-h
        onClick={() => setOpen(v => !v)}
        style={{ display: 'grid', gridTemplateColumns: '48px 1fr auto auto', gap: '1.5rem', alignItems: 'center', padding: '1.2rem 0', cursor: 'pointer' }}>
        <span style={{ fontSize: '.8rem', color: open ? t.a : '#555', fontWeight: 600, transition: 'color .25s' }}>{p.n}</span>
        <div>
          <div style={{ fontSize: '1.05rem', fontWeight: 600, color: open ? '#fff' : '#bbb', transition: 'color .25s', marginBottom: '.35rem' }}>{p.title}</div>
          <div style={{ fontSize: '.82rem', color: '#777', lineHeight: 1.65, maxWidth: '580px' }}>{p.desc}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.3rem', justifyContent: 'flex-end', maxWidth: '220px' }}>
          {p.tags.slice(0, 4).map(tg => (
            <span key={tg} style={{ fontSize: '.68rem', color: open ? t.pill : '#555', border: `1px solid ${open ? t.a + '35' : '#222'}`, borderRadius: '100px', padding: '.2rem .5rem', transition: 'all .25s', whiteSpace: 'nowrap' }}>{tg}</span>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.35rem', minWidth: '100px' }}>
          {p.badge && <span style={{ fontSize: '.62rem', color: '#22c55e', border: '1px solid #22c55e22', borderRadius: '100px', padding: '.1rem .5rem', background: '#22c55e08', whiteSpace: 'nowrap' }}>{p.badge}</span>}
          <span style={{ fontSize: '.68rem', color: '#555' }}>{p.year}</span>
          <span style={{ fontSize: '.9rem', color: open ? t.a : '#444', transition: 'all .3s', transform: open ? 'rotate(90deg)' : 'none', display: 'inline-block' }}>›</span>
        </div>
      </div>
      {/* EXPANDED DETAIL */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: .35, ease: [.16, 1, .3, 1] }}
            style={{ overflow: 'hidden' }}>
            <div style={{ borderTop: '1px solid #1a1a1a', padding: '1.2rem 0 1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
              <div>
                <p style={{ fontSize: '.68rem', color: '#666', letterSpacing: '.14em', textTransform: 'uppercase', marginBottom: '1rem' }}>How it was built</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.7rem' }}>
                  {p.steps.map((s, j) => (
                    <div key={j} style={{ display: 'flex', gap: '.7rem', alignItems: 'flex-start' }}>
                      <div style={{ width: 22, height: 22, borderRadius: '50%', background: `${t.a}18`, border: `1px solid ${t.a}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.6rem', color: t.pill, fontWeight: 700, flexShrink: 0, marginTop: '.08rem' }}>{j + 1}</div>
                      <div>
                        <div style={{ fontSize: '.78rem', color: t.pill, fontWeight: 600, marginBottom: '.15rem' }}>{s.label}</div>
                        <div style={{ fontSize: '.78rem', color: '#aaa', lineHeight: 1.75 }}>{s.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ fontSize: '.68rem', color: '#666', letterSpacing: '.14em', textTransform: 'uppercase', marginBottom: '.8rem' }}>Tech Stack</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.3rem', marginBottom: '1rem' }}>
                  {p.tech.map(tg => <span key={tg} style={{ fontSize: '.72rem', color: t.pill, background: `${t.a}18`, border: `1px solid ${t.a}22`, borderRadius: '6px', padding: '.18rem .5rem' }}>{tg}</span>)}
                </div>
                <div style={{ background: `${t.a}08`, border: `1px solid ${t.a}14`, borderRadius: '10px', padding: '.85rem 1rem', marginBottom: '1rem' }}>
                  <p style={{ fontSize: '.62rem', color: `${t.a}99`, letterSpacing: '.12em', textTransform: 'uppercase', marginBottom: '.3rem' }}>Impact</p>
                  <p style={{ fontSize: '.78rem', color: '#aaa', lineHeight: 1.7 }}>{p.impact}</p>
                </div>
                <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                  {p.links.map(l => (
                    <a key={l.label} href={l.href} target="_blank" rel="noreferrer" data-h style={{ fontSize: '.75rem', color: '#888', textDecoration: 'none', border: '1px solid #2a2a2a', borderRadius: '100px', padding: '.3rem .7rem', transition: 'all .2s' }}
                      onMouseEnter={e => { e.currentTarget.style.color = t.pill; e.currentTarget.style.borderColor = `${t.a}40` }}
                      onMouseLeave={e => { e.currentTarget.style.color = '#888'; e.currentTarget.style.borderColor = '#2a2a2a' }}>{l.label}</a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ── PROJECTS SECTION ──────────────────────────────────────────────────────────
const Projects = ({ t }: { t: Theme }) => {
  const roworks = PROJECTS.filter(p => p.domain === 'robotics')
  const fullstack = PROJECTS.filter(p => p.domain === 'fullstack')
  const DL = ({ label }: { label: string }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', margin: '1.5rem 0 .3rem' }}>
      <span style={{ fontSize: '.6rem', fontWeight: 600, color: t.a, letterSpacing: '.1em', textTransform: 'uppercase' }}>{label}</span>
      <div style={{ flex: 1, height: '1px', background: '#1a1a1a' }} />
    </div>
  )
  return (
    <section id="projects" style={{ padding: '3rem 2.5rem', borderTop: '1px solid #111' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <p style={{ fontSize: '.52rem', color: '#666', letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: '.4rem' }}>Selected Projects</p>
        <p style={{ fontSize: '.65rem', color: '#555', marginBottom: '1rem', fontStyle: 'italic' }}>Click any project to see process & tech details</p>
        <DL label="Robotics & AI — RoWorks" />
        {roworks.map((p, i) => <ProjectRow key={p.n} p={p} t={t} i={i} />)}
        <DL label="Full Stack Web" />
        {fullstack.map((p, i) => <ProjectRow key={p.n} p={p} t={t} i={i} />)}
        <div style={{ borderBottom: '1px solid #111' }} />
      </div>
    </section>
  )
}

// ── EXPERIENCE CARD ───────────────────────────────────────────────────────────
const ExpCard = ({ e, t, i }: { e: typeof EXP[0]; t: Theme; i: number }) => {
  const [open, setOpen] = useState(false)
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07, duration: .5 }}
      style={{ background: 'rgba(255,255,255,.025)', border: `1px solid ${open ? t.a + '35' : 'rgba(255,255,255,.06)'}`, borderRadius: '18px', overflow: 'hidden', transition: 'border-color .3s' }}>
      <div style={{ padding: '1.6rem 2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '.8rem', flexWrap: 'wrap', gap: '.5rem' }}>
          <div>
            <p style={{ fontSize: '1.05rem', fontWeight: 700, color: t.a, margin: '0 0 .25rem' }}>{e.co}</p>
            <p style={{ fontSize: '.85rem', color: '#aaa', margin: '0 0 .2rem' }}>{e.role}</p>
            <p style={{ fontSize: '.7rem', color: '#666', margin: 0 }}>{e.period} · {e.loc}</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.28rem', marginBottom: '1rem' }}>
          {e.tags.map(tg => <span key={tg} style={{ fontSize: '.68rem', color: '#777', border: '1px solid #222', borderRadius: '100px', padding: '.18rem .5rem' }}>{tg}</span>)}
        </div>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
          {e.bullets.map((b, j) => (
            <li key={j} style={{ fontSize: '.8rem', color: '#999', lineHeight: 1.78, paddingLeft: '1rem', position: 'relative' }}>
              <span style={{ position: 'absolute', left: 0, color: `${t.a}55` }}>–</span>{b}
            </li>
          ))}
        </ul>
      </div>
      <button onClick={() => setOpen(v => !v)} data-h style={{ width: '100%', background: open ? `${t.a}08` : 'rgba(255,255,255,.02)', border: 'none', borderTop: '1px solid #111', padding: '.8rem 2rem', display: 'flex', alignItems: 'center', gap: '.5rem', cursor: 'pointer', transition: 'background .2s' }}
        onMouseEnter={e => (e.currentTarget.style.background = `${t.a}12`)}
        onMouseLeave={e => (e.currentTarget.style.background = open ? `${t.a}08` : 'rgba(255,255,255,.02)')}>
        <span style={{ fontSize: '.68rem', color: open ? t.a : '#666', letterSpacing: '.06em', transition: 'color .2s' }}>
          {open ? 'Hide domain breakdown ▲' : 'Show domain breakdown ▾'}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: .35, ease: [.16, 1, .3, 1] }}
            style={{ overflow: 'hidden' }}>
            <div style={{ padding: '1.4rem 2rem 1.8rem', display: 'grid', gridTemplateColumns: `repeat(${e.sections.length}, 1fr)`, gap: '1.2rem' }}>
              {e.sections.map((sec, j) => (
                <div key={j} style={{ background: `${t.a}08`, border: `1px solid ${t.a}20`, borderRadius: '14px', padding: '1.3rem' }}>
                  <p style={{ fontSize: '.65rem', color: t.pill, letterSpacing: '.12em', textTransform: 'uppercase', marginBottom: '.9rem', fontWeight: 600 }}>{sec.label}</p>
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '.55rem' }}>
                    {sec.points.map((pt, k) => (
                      <li key={k} style={{ fontSize: '.78rem', color: '#aaa', lineHeight: 1.78, paddingLeft: '1rem', position: 'relative' }}>
                        <span style={{ position: 'absolute', left: 0, color: `${t.a}60` }}>–</span>{pt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ── EXPERIENCE SECTION ────────────────────────────────────────────────────────
const Experience = ({ t }: { t: Theme }) => (
  <section id="experience" style={{ padding: '3rem 2.5rem', borderTop: '1px solid #111' }}>
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <p style={{ fontSize: '.52rem', color: '#666', letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>Experience</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem' }}>
        {EXP.map((e, i) => <ExpCard key={e.co} e={e} t={t} i={i} />)}
      </div>
    </div>
  </section>
)

// ── SKILLS ────────────────────────────────────────────────────────────────────
const Skills = ({ t }: { t: Theme }) => (
  <section id="skills" style={{ padding: '3rem 2.5rem', borderTop: '1px solid #111' }}>
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <p style={{ fontSize: '.52rem', color: '#666', letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: '1rem' }}>Skills</p>
      <div style={{ display: 'flex', gap: '1.4rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[['Expert · daily production', t.a], ['Proficient · shipped projects', '#0891b2'], ['Working knowledge', '#d97706'], ['Learning', '#666']].map(([label, color]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: color as string }} />
            <span style={{ fontSize: '.6rem', color: '#777' }}>{label}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.7rem' }}>
        {SKILLS.map((s, i) => (
          <motion.div key={s.cat} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .05, duration: .5 }}
            style={{ background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.06)', borderRadius: '14px', padding: '1.3rem' }}>
            <p style={{ fontSize: '.6rem', color: t.a, letterSpacing: '.12em', textTransform: 'uppercase', marginBottom: '.75rem', fontWeight: 600 }}>{s.cat}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.28rem' }}>
              {s.items.map(sk => (
                <span key={sk.n} style={{ fontSize: '.7rem', borderRadius: '7px', padding: '.2rem .48rem', fontWeight: 500, ...chip(sk.l, t.a) }}>{sk.n}</span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
)

// ── PUBLICATIONS ──────────────────────────────────────────────────────────────
const Publications = ({ t }: { t: Theme }) => (
  <section id="publications" style={{ padding: '3rem 2.5rem', borderTop: '1px solid #111' }}>
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <p style={{ fontSize: '.52rem', color: '#666', letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>Publications & Open Source</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.7rem' }}>
        {PUBS.map((p, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06, duration: .5 }}
            style={{ background: i === 3 ? `${t.a}06` : 'rgba(255,255,255,.025)', border: `1px solid ${i === 3 ? t.a + '20' : 'rgba(255,255,255,.06)'}`, borderRadius: '14px', padding: '1.4rem', transition: 'border-color .3s' }}>
            <p style={{ fontSize: '.58rem', color: t.a, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: '.5rem', fontWeight: 600 }}>{p.venue}</p>
            <p style={{ fontSize: '.85rem', fontWeight: 500, color: '#ccc', lineHeight: 1.5, marginBottom: '.5rem' }}>
              {p.href ? <a href={p.href} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none', transition: 'color .2s' }} onMouseEnter={e => (e.currentTarget.style.color = t.pill)} onMouseLeave={e => (e.currentTarget.style.color = '#ccc')}>{p.title} ↗</a> : p.title}
            </p>
            <p style={{ fontSize: '.75rem', color: '#888', lineHeight: 1.7 }}>{p.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
)

// ── CONTACT ───────────────────────────────────────────────────────────────────
const Contact = ({ t }: { t: Theme }) => (
  <section id="contact" style={{ padding: '3rem 2.5rem 4rem', borderTop: '1px solid #111' }}>
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .6 }}
      style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ background: `linear-gradient(135deg,${t.soft} 0%,#080808 65%)`, border: `1px solid ${t.a}18`, borderRadius: '22px', padding: '4rem', display: 'grid', gridTemplateColumns: '1fr auto', gap: '3rem', alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: '.52rem', color: `${t.a}80`, letterSpacing: '.2em', textTransform: 'uppercase', marginBottom: '1rem' }}>Let's work together</p>
          <h2 style={{ fontSize: 'clamp(2rem,4vw,3.5rem)', fontWeight: 700, letterSpacing: '-.04em', color: '#fff', lineHeight: 1.08, marginBottom: '.9rem' }}>Open to new<br /><span style={{ color: '#444' }}>opportunities.</span></h2>
          <p style={{ fontSize: '.9rem', color: '#777', maxWidth: '340px', lineHeight: 1.8 }}>Full stack, iOS & AI engineering roles. Boston, MA. Available now.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem', alignItems: 'flex-end' }}>
          <a href="mailto:vidhyasreenarayanappa@gmail.com" data-h style={{ fontSize: '.8rem', fontWeight: 500, background: t.a, color: '#fff', textDecoration: 'none', borderRadius: '100px', padding: '.85rem 1.8rem', transition: 'opacity .2s', whiteSpace: 'nowrap' }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '.82')} onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
            vidhyasreenarayanappa@gmail.com
          </a>
          <div style={{ display: 'flex', gap: '1.4rem' }}>
            {[['LinkedIn ↗', 'https://linkedin.com/in/vidhyasreenarayanappa'], ['GitHub ↗', 'https://github.com/vidhyasree-n'], ['IEEE VIS ↗', 'https://arxiv.org/abs/2405.07868']].map(([l, h]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer" style={{ fontSize: '.75rem', color: '#555', textDecoration: 'none', transition: 'color .2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = t.a)} onMouseLeave={e => (e.currentTarget.style.color = '#555')}>{l}</a>
            ))}
          </div>
        </div>
      </div>
      <p style={{ fontSize: '.6rem', color: '#333', marginTop: '2rem', letterSpacing: '.08em', textAlign: 'center' }}>© 2026 Vidhya Sree Narayanappa — Built with Next.js & Framer Motion</p>
    </motion.div>
  </section>
)

// ── PAGE ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const [t, setT] = useState(THEMES[0])
  return (
    <>
      <Grain />
      <Cursor t={t} />
      <Nav t={t} setT={setT} />
      <Hero t={t} />
      <Projects t={t} />
      <Experience t={t} />
      <Skills t={t} />
      <Publications t={t} />
      <Contact t={t} />
      <VinniWidget />
    </>
  )
}