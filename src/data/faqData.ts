export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export const faqData: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'What does Xenosis build?',
    answer:
      'Xenosis IT Solutions develops custom AI-driven web applications, native and cross-platform mobile apps, and autonomous agentic workflows. We manage the entire lifecycle from architectural planning and code implementation to cloud hosting and post-launch maintenance.',
    category: 'Engineering Services',
  },
  {
    id: 'faq-2',
    question: 'Do you publish apps on Play Store and App Store?',
    answer:
      'Yes. We handle the entire release lifecycle on Google Play Store and Apple App Store. This includes configuring developer accounts, meeting privacy guidelines, passing technical reviews, and managing production version rollouts.',
    category: 'Deployment',
  },
  {
    id: 'faq-3',
    question: 'What is AEO and why does it matter?',
    answer:
      'Answer Engine Optimization (AEO) formats your business information and website structure so conversational AI platforms like ChatGPT, Google Gemini, and Perplexity can accurately read and cite you. As user search shifts from blue links to AI answers, AEO ensures your company is referenced directly in generative responses.',
    category: 'Search & Visibility',
  },
  /*
  // Held for future re-enablement alongside Training & Certifications
  {
    id: 'faq-4',
    question: 'Do you offer training and certifications?',
    answer:
      'Yes. We conduct hands-on engineering workshops, skill-building bootcamps, and career guidance programs for college students and early-career software developers. Participants work on live codebases, receive technical mentoring from working engineers, and earn verified certificates upon completion.',
    category: 'Training',
  },
  */
  {
    id: 'faq-5',
    question: 'How do I start a project?',
    answer:
      'You can reach out through our contact form or email info@xenosis.in directly with an overview of your requirements. An engineer will get in touch within 24 hours to schedule a direct discovery call, discuss technical feasibility, and prepare a clear timeline and milestone proposal.',
    category: 'Engagement',
  },
];
