import { CourseModuleRecord } from '../utils/courseProgress';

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
 * Fallback starter modules used for `free-ai-certification` until custom module
 * documents are created under `courses/free-ai-certification/modules` in Firestore.
 */
export const DEFAULT_STARTER_MODULES: CourseModuleRecord[] = [
  {
    id: 'module-1',
    order: 1,
    title: 'AI Foundations & Modern Landscape',
    summary:
      'Build a clear mental model of how Artificial Intelligence, Machine Learning, and Deep Learning work together in real business products.',
    passPercent: 70,
    content: `# AI Foundations & Modern Landscape

Artificial Intelligence (AI) is the broad field of building systems that can perceive context, reason over patterns, and assist with complex decisions.

## How AI, Machine Learning & Deep Learning Fit Together

- **Artificial Intelligence (AI)**: Any system designed to perform tasks that typically require human intelligence — from speech recognition to route planning.
- **Machine Learning (ML)**: A subset of AI where algorithms learn patterns from historical examples instead of following hand-coded \`if/else\` rules.
- **Deep Learning (DL)**: Multi-layer neural networks that excel at unstructured data like images, audio, and natural language.
- **Generative AI (GenAI)**: Deep learning models trained to synthesize new text, code, images, and structured workflows.

## Where AI Transforms Industries Today

1. **Healthcare**: Medical imaging triage, clinical summarization, and faster drug discovery.
2. **Financial Services**: Real-time fraud detection, document verification, and customer support automation.
3. **Software & Operations**: Code generation, automated QA testing, and intelligent search across internal knowledge bases.

> Key mindset: Start with a clear user problem first, then pick the simplest reliable AI technique — not the flashiest model.

---

### Quick Self-Check Before the Quiz

Make sure you can explain the difference between **rule-based software**, **supervised ML**, and **Generative AI** in your own words before clicking **Mark as read & Take Test**.`,
  },
  {
    id: 'module-2',
    order: 2,
    title: 'Generative AI & Prompt Engineering in Practice',
    summary:
      'Learn how large language models and multimodal tools generate text, code, and visuals — and how to prompt them reliably.',
    passPercent: 70,
    content: `# Generative AI & Prompt Engineering in Practice

Large Language Models (LLMs) process input text as **tokens** (word pieces) and predict the most helpful continuation within a **context window**.

## The 4-Part Prompt Structure

Reliable prompts rarely rely on magic phrases — they give the model clear constraints:

1. **Role & Goal**: State who the assistant is acting as and what decision or artifact you need.
2. **Context**: Paste only the relevant facts, audience, or source data.
3. **Format**: Specify headings, bullet points, JSON fields, or length limits.
4. **Guardrails**: Tell the model what to do when information is missing (e.g., *"Say 'Not specified' instead of guessing"*).

## Practical Example Prompt

\`\`\`text
Role: You are a technical product analyst.
Task: Summarize the customer interview notes below into 3 user pain points.
Format: Markdown bullet list with bold titles (max 25 words per bullet).
Rule: Only cite facts explicitly present in the notes.
\`\`\`

## Evaluating GenAI Outputs Safely

- **Verify facts & citations**: LLMs can hallucinate confident-sounding details when asked about niche or recent facts.
- **Protect sensitive data**: Never paste passwords, API keys, or private customer PII into unapproved public tools.
- **Iterate in small steps**: Break multi-stage tasks (research -> outline -> draft -> review) into separate prompts for higher quality.

> Pro tip: Providing 1–2 concrete input/output examples (**few-shot prompting**) dramatically improves formatting consistency.`,
  },
  {
    id: 'module-3',
    order: 3,
    title: 'Agentic AI, Compute Infrastructure & Real-World Delivery',
    summary:
      'Explore autonomous AI agents, physical AI, GPU computing, and how production teams ship reliable AI systems.',
    passPercent: 70,
    content: `# Agentic AI, Compute Infrastructure & Real-World Delivery

Modern AI is moving beyond single-turn chat interfaces toward **Agentic AI** — systems that can plan multi-step work, invoke tools, and check their own results.

## Beyond Chat: Three Emerging Frontiers

- **Agentic AI**: Models paired with tools (search, databases, APIs, code runners) that iteratively plan and execute tasks with human-in-the-loop approvals.
- **Physical AI**: Intelligent models embodied in robotics, autonomous vehicles, and smart manufacturing that sense and act in the physical world.
- **AI Factories**: Purpose-built data center infrastructure that continuously turns raw data into trained models and low-latency inference.

## Why GPUs Power the AI Revolution

Traditional **CPUs** are optimized for sequential tasks with a few fast cores. **GPUs** contain thousands of parallel cores capable of multiplying massive matrices simultaneously — the exact math neural networks rely on for training and inference.

\`\`\`python
# Conceptual agent loop with a human approval guardrail
def run_agent_step(goal, tools):
    plan = generate_plan(goal)
    if plan.requires_external_action:
        request_human_approval(plan)
    return execute_tool(plan, tools)
\`\`\`

## Shipping AI Responsibly

1. Keep a **human in the loop** for high-stakes actions (billing, medical, legal, or production deployments).
2. Measure real outcomes with a repeatable **evaluation set** rather than relying on one-off demos.
3. Combine strong software fundamentals with AI — clean APIs, validation, and monitoring still determine production reliability.`,
  },
];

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
