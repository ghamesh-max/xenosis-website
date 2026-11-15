import { ServiceSlug, ROUTE_PATHS } from '../utils/router';

export interface ServiceWhatItem {
  title: string;
  detail: string;
}

export interface ServiceFAQItem {
  question: string;
  answer: string;
}

export interface ServicePageData {
  id: string;
  slug: ServiceSlug;
  route: string;
  navLabel: string;
  title: string;
  homeSummary: string;
  heroTitle: string;
  heroSubtitle: string;
  visualType: 'browser' | 'search-answer' | 'phones' | 'workflow' | 'pipeline';
  whatSectionTitle: string;
  whatSectionIntro: string;
  whatItems: ServiceWhatItem[];
  honestNote?: string;
  principles?: {
    heading: string;
    items: { title: string; detail: string }[];
  };
  faqs: ServiceFAQItem[];
  seo: {
    title: string;
    description: string;
    serviceType: string;
  };
  techStack: string[];
  featured?: boolean;
}

export const servicesData: ServicePageData[] = [
  {
    id: 'ai-web-apps',
    slug: 'ai-web-applications',
    route: ROUTE_PATHS.AI_WEB_APPS,
    navLabel: 'AI Web Applications',
    title: 'AI Web Applications',
    homeSummary:
      'Custom web portals, internal dashboards, and SaaS platforms with practical AI features built on your own data.',
    heroTitle: 'Web apps with AI built in, made for how your business works.',
    heroSubtitle:
      'We design, build and launch custom web applications, with AI features where they actually help.',
    visualType: 'browser',
    whatSectionTitle: 'What we build',
    whatSectionIntro:
      'Focused web software engineered around your team workflows, data permissions, and daily operations.',
    whatItems: [
      {
        title: 'Customer portals and dashboards',
        detail: 'Clear client-facing interfaces for tracking orders, documents, billing, and account activity.',
      },
      {
        title: 'Internal tools and admin panels',
        detail: 'Role-based operations consoles tailored to replace slow spreadsheets and manual copy-pasting.',
      },
      {
        title: 'AI assistants that work on your own data',
        detail: 'Document search, summaries, and draft generation grounded strictly in your approved records.',
      },
      {
        title: 'Workflow and approval systems',
        detail: 'Multi-step requests, notifications, audit trails, and clear sign-off states for teams.',
      },
      {
        title: 'SaaS products from MVP to launch',
        detail: 'Clean multi-tenant architecture, user accounts, billing integration, and production hosting.',
      },
    ],
    faqs: [
      {
        question: 'How long does a project take?',
        answer:
          'It depends on scope. Simple internal tools or MVPs usually take a few weeks, while larger platforms take a few months. We confirm a realistic timeline and milestone schedule after a short scoping call.',
      },
      {
        question: 'Can you improve an existing product?',
        answer:
          'Yes. We review your current repository, resolve stability or performance bottlenecks, and add new features or AI capabilities without forcing an unnecessary full rewrite.',
      },
      {
        question: 'Who owns the code?',
        answer:
          'You do, as set out in the agreement. Once final agreed payments are settled, ownership of the custom code written for your project transfers to you, while third-party libraries keep their standard licences.',
      },
      {
        question: 'Do you support the app after launch?',
        answer:
          'Yes. We stay available after launch for bug fixes, security patches, dependency updates, and planned feature additions.',
      },
    ],
    seo: {
      title: 'AI Web Applications Development | Xenosis IT Solutions',
      description:
        'We design, build and launch custom web applications with practical AI features—portals, dashboards, internal tools, and SaaS products in India.',
      serviceType: 'Custom AI Web Application Development',
    },
    techStack: ['React', 'TypeScript', 'Node.js', 'FastAPI', 'PostgreSQL'],
    featured: true,
  },
  {
    id: 'aeo-seo',
    slug: 'aeo-seo',
    route: ROUTE_PATHS.AEO_SEO,
    navLabel: 'AEO & SEO',
    title: 'AEO & SEO',
    homeSummary:
      'Technical SEO, structured schema markup, and Answer Engine Optimization so search engines and AI tools cite your business.',
    heroTitle: 'Get found on Google, and named by AI assistants.',
    heroSubtitle:
      'SEO and AEO (Answer Engine Optimization) so people and AI tools find, trust and recommend your business.',
    visualType: 'search-answer',
    whatSectionTitle: 'What we do',
    whatSectionIntro:
      'Practical technical foundations and structured content so search crawlers and AI assistants read your site accurately.',
    honestNote: 'We do not promise rankings. We fix what is in our control and report honestly.',
    whatItems: [
      {
        title: 'Technical SEO audit and fixes',
        detail: 'Resolve crawl blockers, broken links, duplicate metadata, redirect chains, and indexing gaps.',
      },
      {
        title: 'Page structure and FAQ content written for answer engines',
        detail: 'Clear heading hierarchy and direct, plain-language answers that AI assistants can quote reliably.',
      },
      {
        title: 'Schema markup',
        detail: 'Validated JSON-LD structured data for Organization, Service, FAQPage, and BreadcrumbList entities.',
      },
      {
        title: 'Sitemap, robots and llms.txt setup',
        detail: 'Clean XML sitemaps, crawler directives, and machine-readable llms.txt summaries.',
      },
      {
        title: 'Speed and Core Web Vitals',
        detail: 'Asset optimization, caching headers, and layout stability improvements for fast page loads.',
      },
      {
        title: 'Clear monthly reporting',
        detail: 'Plain-English updates covering technical changes completed, crawl health, and traffic trends.',
      },
    ],
    faqs: [
      {
        question: 'What is AEO?',
        answer:
          'Answer Engine Optimization (AEO) is the practice of organizing your website facts, structure, and schema markup so AI assistants like ChatGPT, Gemini, and Perplexity can accurately read, verify, and cite your business.',
      },
      {
        question: 'How is it different from SEO?',
        answer:
          'Traditional SEO focuses on helping your pages rank in search engine result lists on Google. AEO builds on those same technical foundations to make your services and answers easy for AI tools to extract and recommend directly.',
      },
      {
        question: 'How long do results take?',
        answer:
          'Usually weeks to months. Technical fixes and schema changes are indexed in days or weeks, while steady gains in search visibility and AI citations develop over several months depending on your market.',
      },
      {
        question: 'Can you optimise my existing website?',
        answer:
          'Yes. We work directly on existing websites and web apps to fix technical issues, update metadata, and add structured markup without requiring a redesign.',
      },
    ],
    seo: {
      title: 'AEO & SEO Optimization Services | Xenosis IT Solutions',
      description:
        'Technical SEO and Answer Engine Optimization (AEO) for Google search and AI assistants like ChatGPT, Gemini, and Perplexity. Honest reporting, no false guarantees.',
      serviceType: 'Search Engine and Answer Engine Optimization',
    },
    techStack: ['Schema.org', 'JSON-LD', 'Core Web Vitals', 'llms.txt', 'Sitemap XML'],
  },
  {
    id: 'mobile-apps',
    slug: 'mobile-app-development',
    route: ROUTE_PATHS.MOBILE_APPS,
    navLabel: 'Mobile App Development',
    title: 'Mobile App Development',
    homeSummary:
      'Cross-platform Android and iOS apps built with React Native, complete with backend APIs and store publishing.',
    heroTitle: 'Android and iOS apps, built and published for you.',
    heroSubtitle:
      'From first sketch to the Play Store and App Store, with one team handling design, development and release.',
    visualType: 'phones',
    whatSectionTitle: 'What we build',
    whatSectionIntro:
      'Reliable mobile apps with clean architecture, connected backends, and full Play Store and App Store release handling.',
    whatItems: [
      {
        title: 'Cross-platform apps with React Native',
        detail: 'One shared codebase for Android and iOS, keeping design and feature releases consistent.',
      },
      {
        title: 'Backend, APIs and admin panels',
        detail: 'Secure server APIs, databases, and web admin consoles to manage users and content.',
      },
      {
        title: 'Login, payments, maps, notifications',
        detail: 'Practical device integrations including OTP/OAuth sign-in, payment gateways, location, and push alerts.',
      },
      {
        title: 'Store listing and publishing',
        detail: 'Preparation of store assets, privacy declarations, and submission to Google Play and Apple App Store.',
      },
      {
        title: 'Updates and maintenance',
        detail: 'Ongoing OS compatibility updates, crash fixes, and new feature releases after launch.',
      },
    ],
    faqs: [
      {
        question: 'Can you publish the app for me?',
        answer:
          'Yes. We prepare the release builds, store listings, and compliance details and manage the review submission. Developer accounts stay in your name, and Google and Apple charge their own registration fees directly.',
      },
      {
        question: 'Do you build for both platforms?',
        answer:
          'Yes. Using React Native, we build from one shared codebase that runs on both Android and iOS while still supporting native device features.',
      },
      {
        question: 'Can you take over an existing app?',
        answer:
          'Yes. We review your current codebase and build setup, fix dependency or store compliance issues, and handle ongoing development and updates.',
      },
      {
        question: 'Do you offer maintenance?',
        answer:
          'Yes. Because Android, iOS, and store SDK policies change every year, we offer ongoing support plans for compatibility updates, bug fixes, and new releases.',
      },
    ],
    seo: {
      title: 'Mobile App Development (Android & iOS) | Xenosis IT Solutions',
      description:
        'Cross-platform Android and iOS apps built with React Native, complete with backend APIs, payments, and Google Play & App Store publishing.',
      serviceType: 'Mobile Application Development',
    },
    techStack: ['React Native', 'TypeScript', 'Node.js', 'Play Console', 'App Store Connect'],
  },
  {
    id: 'agentic-ai',
    slug: 'agentic-ai-development',
    route: ROUTE_PATHS.AGENTIC_AI,
    navLabel: 'Agentic AI Development',
    title: 'Agentic AI Development',
    homeSummary:
      'Task-focused AI agents connected to your business tools with human approval checkpoints and full action logs.',
    heroTitle: 'AI agents that do real work for your team.',
    heroSubtitle:
      'Custom AI agents that connect to your tools, follow your rules and handle repetitive tasks, with a human in control.',
    visualType: 'workflow',
    whatSectionTitle: 'What we build',
    whatSectionIntro:
      'Practical workflow automation agents designed around clear permissions, verifiable outputs, and human oversight.',
    whatItems: [
      {
        title: 'Customer support agents',
        detail: 'Draft accurate responses using your policies and order data, escalating edge cases to your staff.',
      },
      {
        title: 'Document and data processing',
        detail: 'Extract structured fields from invoices, forms, and PDFs and validate them before database entry.',
      },
      {
        title: 'Reporting and follow-up automation',
        detail: 'Compile routine status summaries, check pending tasks, and prepare scheduled follow-ups.',
      },
      {
        title: 'Lead qualification assistants',
        detail: 'Review inbound inquiries, gather missing context, and route qualified leads to the right person.',
      },
      {
        title: 'Internal knowledge assistants',
        detail: 'Answer staff questions directly from internal SOPs, handbooks, and technical documentation.',
      },
    ],
    principles: {
      heading: 'How we keep AI agents reliable',
      items: [
        {
          title: 'Start small',
          detail: 'Automate one well-defined task first and verify its accuracy before expanding to adjacent workflows.',
        },
        {
          title: 'Keep a human approving important actions',
          detail: 'Any step that sends external messages, alters billing, or changes sensitive records waits for explicit approval.',
        },
        {
          title: 'Log everything',
          detail: 'Every prompt, tool call, data lookup, and output is recorded so your team can audit any decision.',
        },
      ],
    },
    faqs: [
      {
        question: 'What is an AI agent and how is it different from a chatbot?',
        answer:
          'A standard chatbot only replies with text inside a chat box. An AI agent connects to your tools, looks up records, follows multi-step rules, and prepares or executes real tasks under boundaries you set.',
      },
      {
        question: 'Is my data safe?',
        answer:
          'We connect agents using scoped API permissions and enterprise model endpoints that do not train on your business data. Sensitive actions require human confirmation and stay inside your access rules.',
      },
      {
        question: 'Which tasks suit an agent?',
        answer:
          'Repetitive, structured work that takes staff time to read, sort, draft, or cross-check across tools—especially where exceptions can be handed back to a person.',
      },
      {
        question: 'Which AI models do you use?',
        answer:
          'We choose per task. We select models based on the accuracy, speed, privacy rules, and cost each workflow needs rather than locking you into one provider.',
      },
    ],
    seo: {
      title: 'Agentic AI Development Services | Xenosis IT Solutions',
      description:
        'Custom AI agents that connect to your business tools, follow clear rules, and handle repetitive work with human approval and full logging.',
      serviceType: 'Agentic AI Workflow Development',
    },
    techStack: ['Python', 'TypeScript', 'Tool APIs', 'Vector Search', 'Audit Logs'],
    featured: true,
  },
  {
    id: 'dev-to-deployment',
    slug: 'development-to-deployment',
    route: ROUTE_PATHS.DEV_TO_DEPLOYMENT,
    navLabel: 'Development to Deployment',
    title: 'Development to Deployment',
    homeSummary:
      'Testing, CI/CD, cloud hosting, SSL, Play Store and App Store submission, monitoring, and ongoing support.',
    heroTitle: 'From code to live, and kept running.',
    heroSubtitle:
      'We take your product through testing, deployment, store release and ongoing support, so launch day is not a gamble.',
    visualType: 'pipeline',
    whatSectionTitle: 'What is included',
    whatSectionIntro:
      'Everything needed to move software out of local development into a stable, monitored production environment.',
    whatItems: [
      {
        title: 'Environments and automated deployments (CI/CD)',
        detail: 'Separate staging and production environments with repeatable automated build and deploy steps.',
      },
      {
        title: 'Hosting, domain and SSL setup',
        detail: 'DNS configuration, HTTPS certificates, environment variables, and clean server provisioning.',
      },
      {
        title: 'Testing and QA',
        detail: 'Pre-launch checks across devices, edge-case testing, and regression verification before release.',
      },
      {
        title: 'Play Store and App Store submission',
        detail: 'Signing keys, release bundles, compliance forms, and handling reviewer feedback until approved.',
      },
      {
        title: 'Monitoring and error tracking',
        detail: 'Uptime checks and crash reporting so issues are caught quickly rather than heard from users.',
      },
      {
        title: 'Backups and basic security',
        detail: 'Scheduled database backups, access hygiene, and routine security updates for dependencies.',
      },
      {
        title: 'Post-launch support plans',
        detail: 'Structured monthly support for fixes, server maintenance, and small incremental improvements.',
      },
    ],
    faqs: [
      {
        question: 'Can you deploy a project someone else built?',
        answer:
          'Yes. We inspect the repository, fix missing environment configurations or build errors, set up staging and production hosting, and take the project safely live.',
      },
      {
        question: 'Where do you host?',
        answer:
          'We deploy on standard cloud providers in accounts you own—such as AWS, Google Cloud, Vercel, or managed VPS hosts—chosen based on your traffic and budget.',
      },
      {
        question: 'What do you need from me?',
        answer:
          'Access to your source repository, domain registrar, and cloud or app store accounts (kept under your name), along with a quick walkthrough of your launch checklist.',
      },
      {
        question: 'Do you offer ongoing maintenance?',
        answer:
          'Yes. We offer ongoing maintenance plans covering uptime monitoring, backups, security patches, OS updates, and post-launch support.',
      },
    ],
    seo: {
      title: 'Development to Deployment & Launch Support | Xenosis IT Solutions',
      description:
        'CI/CD setup, cloud hosting, QA testing, Play Store and App Store release submission, monitoring, backups, and post-launch support.',
      serviceType: 'Software Deployment and Release Engineering',
    },
    techStack: ['CI/CD', 'Docker', 'AWS / GCP', 'Vercel', 'Play & App Store'],
  },
];

/*
// Held for future re-enablement: Career Guidance, Workshops, Training & Certifications
export const trainingServiceHold = {
  id: 'training-certifications',
  title: 'Career Guidance, Workshops, Training & Certifications',
  subtitle: 'Hands-on practical training for students and early professionals',
  description:
    'We provide industry-aligned technical education, live project mentorship, and skill certification for aspiring engineers.',
};
*/

export function getServiceBySlug(slug: ServiceSlug): ServicePageData {
  return servicesData.find((s) => s.slug === slug) ?? servicesData[0];
}

export function getOtherServices(slug: ServiceSlug): ServicePageData[] {
  return servicesData.filter((s) => s.slug !== slug);
}
