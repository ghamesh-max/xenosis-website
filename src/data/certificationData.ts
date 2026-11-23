export const FREE_AI_CERT_COURSE_ID = 'free-ai-certification';

export interface CertificationModulePreview {
  id: string;
  order: number;
  title: string;
  summary: string;
  duration: string;
  topics: string[];
}

export interface CertificationStep {
  step: string;
  title: string;
  description: string;
}

export interface CertificationFaqItem {
  question: string;
  answer: string;
}

export const DEFAULT_CERTIFICATION_COURSE = {
  id: FREE_AI_CERT_COURSE_ID,
  title: 'AI for All: From Basics to GenAI Practice',
  subtitle: 'Master practical AI fundamentals, Generative AI workflows, and real-world deployment — earn a verified certificate from Xenosis IT Solutions.',
  price: 999,
  offerPrice: 0,
  totalModules: 3,
  estimatedHours: 3.5,
};

/**
 * Placeholder module syllabus used until Firestore course modules are supplied.
 */
export const PLACEHOLDER_CERTIFICATION_MODULES: CertificationModulePreview[] = [
  {
    id: 'module-1',
    order: 1,
    title: 'Module 1: AI Foundations & Modern Landscape',
    summary:
      'Build a clear mental model of how Artificial Intelligence, Machine Learning, and Deep Learning work together in real business products.',
    duration: '60 mins · Module Quiz',
    topics: [
      'How AI transforms healthcare, finance, software, and everyday workflows',
      'Core AI terminology explained without heavy math prerequisites',
      'Evolution from rule-based software to neural networks and modern LLMs',
    ],
  },
  {
    id: 'module-2',
    order: 2,
    title: 'Module 2: Generative AI & Prompt Engineering in Practice',
    summary:
      'Learn how large language models and multimodal tools generate text, code, and visuals — and how to prompt them reliably.',
    duration: '75 mins · Module Quiz',
    topics: [
      'Inside Generative AI: tokens, context windows, and model capabilities',
      'Structured prompting patterns for research, analysis, and productivity',
      'Hands-on GenAI demo workflows and evaluating output quality safely',
    ],
  },
  {
    id: 'module-3',
    order: 3,
    title: 'Module 3: Agentic AI, Compute Infrastructure & Real-World Delivery',
    summary:
      'Explore autonomous AI agents, physical AI, GPU computing, and how production teams ship reliable AI systems.',
    duration: '75 mins · Final Assessment',
    topics: [
      'AI Agents, tool execution, human-in-the-loop approvals, and guardrails',
      'Physical AI, AI factories, and why GPUs power modern AI breakthroughs',
      'Applying AI responsibly in your career, projects, or organization',
    ],
  },
];

export const HOW_IT_WORKS_STEPS: CertificationStep[] = [
  {
    step: '01',
    title: 'Sign in',
    description: 'Use quick Google sign-in — no lengthy account creation or passwords to remember.',
  },
  {
    step: '02',
    title: 'Enroll',
    description: 'Confirm your certificate name and quick background details to unlock free access.',
  },
  {
    step: '03',
    title: 'Learn and test',
    description: 'Complete each self-paced module and pass its short quiz (70% pass mark, unlimited retries).',
  },
  {
    step: '04',
    title: 'Get certified',
    description: 'Automatically unlock your verified PDF certificate with QR verification and LinkedIn sharing.',
  },
];

export const CERTIFICATION_FAQS: CertificationFaqItem[] = [
  {
    question: 'Is this AI certification really free?',
    answer:
      'Yes. The regular certification fee is ₹999, and during our limited-time offer window you can enroll, complete all modules and assessments, and download your verified PDF certificate completely free — with no card required.',
  },
  {
    question: 'Do I need coding or math experience to join?',
    answer:
      'No prior coding, mathematics, or data science background is required. The curriculum is designed for students, early-career developers, and working professionals who want a practical foundation in AI and Generative AI.',
  },
  {
    question: 'How long does it take to complete the certification?',
    answer:
      'The course is 100% self-paced with no strict timers. Most learners complete all modules and quizzes in roughly 3 to 4 hours over a weekend or a few evenings.',
  },
  {
    question: 'How do the module tests and certificate verification work?',
    answer:
      'Each module ends with a short multiple-choice quiz requiring a 70% score to unlock the next module, with unlimited retries. Once all modules are passed, your unique Xenosis PDF certificate is generated automatically with a public QR verification link and one-click LinkedIn sharing.',
  },
  {
    question: 'What happens after the limited-time offer ends?',
    answer:
      'Learners who enroll before the offer countdown expires retain full free access to complete their modules and claim their certificate. Once the offer period closes, new enrollments will require the regular ₹999 fee.',
  },
];
