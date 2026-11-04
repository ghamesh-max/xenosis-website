export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  techStack: string[];
  featured?: boolean;
}

export const servicesData: ServiceItem[] = [
  {
    id: 'ai-web-apps',
    title: 'AI-Based Web Applications',
    subtitle: 'Full-stack web software with deeply integrated machine learning models',
    description:
      'We build production web platforms with real AI capabilities: semantic search, predictive analytics, intelligent classification, and model-driven user experiences that scale reliably on modern cloud infrastructure.',
    deliverables: [
      'Custom React/Next.js and Vue frontends with responsive performance',
      'Scalable Python (FastAPI) and Node.js backend microservices',
      'Integration of proprietary models or open-weights hosted on your cloud',
      'Secure database schemas and asynchronous job queues'
    ],
    techStack: ['React', 'TypeScript', 'FastAPI', 'Node.js', 'PostgreSQL', 'Redis'],
    featured: true,
  },
  {
    id: 'aeo-seo',
    title: 'AEO & SEO Optimization',
    subtitle: 'Get found on Google and cited by ChatGPT, Gemini, and Perplexity',
    description:
      'Traditional SEO is no longer enough. We implement Answer Engine Optimization (AEO) alongside technical SEO, structuring your data, schema graphs, and content so AI engines reference and quote your business when users ask conversational queries.',
    deliverables: [
      'Schema.org structured graphs (JSON-LD) and knowledge graph mapping',
      'Core Web Vitals tuning for sub-second page performance',
      'Answer engine readiness audits for AI retrieval crawlers',
      'Clear, authoritative content architecture with semantic hierarchy'
    ],
    techStack: ['Schema.org', 'JSON-LD', 'Core Web Vitals', 'Sitemap Protocols', 'Semantic HTML'],
  },
  {
    id: 'mobile-apps',
    title: 'Android & iOS Mobile Apps',
    subtitle: 'High-performance mobile applications engineered for native feel',
    description:
      'From hardware-accelerated interfaces to reliable offline data synchronization, we develop native Kotlin/Swift and cross-platform Flutter/React Native mobile applications tailored for stability and high responsiveness.',
    deliverables: [
      'Native Android (Kotlin) and iOS (Swift) architectures',
      'Cross-platform Flutter & React Native development',
      'Offline-first data sync with local SQLite/Room caches',
      'Push notification pipelines and background task handling'
    ],
    techStack: ['Flutter', 'Kotlin', 'Swift', 'React Native', 'SQLite', 'Firebase Cloud Messaging'],
  },
  {
    id: 'agentic-ai',
    title: 'Agentic AI Development',
    subtitle: 'Autonomous agents that handle real business workflows',
    description:
      'We build goal-directed AI agents capable of planning, utilizing private APIs, querying internal databases, and executing structured multi-step tasks with deterministic verification gates and human-in-the-loop oversight.',
    deliverables: [
      'Multi-step workflow planning with automated execution loops',
      'Safe API tool calling with parameter validation and fallbacks',
      'Audit logging and step-by-step reasoning traceability',
      'Human-in-the-loop approval gates for critical actions'
    ],
    techStack: ['LangGraph', 'Python', 'Vector DBs', 'REST APIs', 'Docker', 'OpenTelemetry'],
    featured: true,
  },
  {
    id: 'dev-to-deployment',
    title: 'Development to Deployment',
    subtitle: 'Including Google Play Store and Apple App Store publishing',
    description:
      'We take full engineering ownership until your product is live and accessible to end users. That includes CI/CD automation, cloud provisioning, security audits, and navigating the strict review guidelines of both major app stores.',
    deliverables: [
      'Automated GitHub Actions and GitLab CI/CD deployment pipelines',
      'Google Play Console and Apple Developer portal setup and compliance',
      'App Store privacy labels, store listings, and review guidelines approval',
      'Production monitoring, crash analytics, and zero-downtime releases'
    ],
    techStack: ['GitHub Actions', 'Google Cloud', 'AWS', 'Play Console', 'App Store Connect', 'Docker'],
  },
  {
    id: 'training-certifications',
    title: 'Career Guidance, Workshops, Training & Certifications',
    subtitle: 'Hands-on practical training for students and early professionals',
    description:
      'We provide industry-aligned technical education, live project mentorship, and skill certification for aspiring engineers. Our programs focus on production codebases, real pull requests, and software fundamentals.',
    deliverables: [
      'Structured workshops in Full-Stack Web, Python, and AI Development',
      'Hands-on project work simulating actual engineering team sprints',
      'Resume reviews, technical mock interviews, and portfolio construction',
      'Verified certificates of completion issued directly by Xenosis'
    ],
    techStack: ['Git & GitHub', 'Full-Stack Web', 'Python', 'Database Systems', 'Code Review Practices'],
  },
];
