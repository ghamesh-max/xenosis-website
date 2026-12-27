import { RouteMatch, ROUTE_PATHS } from './router';
import { getServiceBySlug, servicesData } from '../data/servicesData';
import { faqData } from '../data/faqData';
import { CERTIFICATION_FAQS } from '../data/certificationData';
import { PYTHON_COURSE_META, PYTHON_FAQS } from '../data/pythonCourseData';

export const SITE_ORIGIN = 'https://www.xenosis.in';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/aistudio/LinkedIn_Banner_Xenosis_10095730.png`;
export const DEFAULT_OG_IMAGE_ALT = 'Xenosis IT Solutions – AI Software, Web & App Development';

export const VERIFIED_SOCIAL_PROFILES = [
  'https://www.linkedin.com/company/xenosis-it-solutions/',
  'https://www.instagram.com/xenosis_itsolutions/',
  'https://www.youtube.com/@XenosisITSolutions',
];

export interface PageSEOConfig {
  title: string;
  description: string;
  canonicalUrl: string;
  noindex: boolean;
  jsonLd: Record<string, unknown>;
}

/**
 * Pure builder returning complete SEO metadata and JSON-LD structured data for any route.
 */
export function buildPageSEO(route: RouteMatch): PageSEOConfig {
  if (route.page === 'home') {
    const url = `${SITE_ORIGIN}/`;
    return {
      title: 'Xenosis | AI Software, Web & App Development',
      description:
        'Xenosis builds AI-powered software, custom websites, mobile apps, and intelligent AI agents. Turn your ideas into scalable digital solutions.',
      canonicalUrl: url,
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${SITE_ORIGIN}/#organization`,
            name: 'Xenosis IT Solutions',
            url,
            logo: `${SITE_ORIGIN}/assets/aistudio/logo_f53aa2a1.png`,
            image: DEFAULT_OG_IMAGE,
            slogan: 'Engineering Excellence, Every Solution, Every Time.',
            description:
              'Xenosis IT Solutions builds AI-powered software, custom web applications, mobile apps, and intelligent AI agents from first idea to live launch.',
            email: 'info@xenosis.in',
            address: {
              '@type': 'PostalAddress',
              addressCountry: 'IN',
            },
            sameAs: VERIFIED_SOCIAL_PROFILES,
            knowsAbout: [
              'AI Software Development',
              'Custom Web Development',
              'Mobile App Development (Android & iOS)',
              'AI Agents and Automation',
              'Search Engine Optimization (SEO)',
              'Answer Engine Optimization (AEO)',
              'Development to Deployment',
            ],
          },
          {
            '@type': 'WebSite',
            '@id': `${SITE_ORIGIN}/#website`,
            url,
            name: 'Xenosis IT Solutions',
            description:
              'Xenosis builds AI-powered software, custom websites, mobile apps, and intelligent AI agents. Turn your ideas into scalable digital solutions.',
            publisher: { '@id': `${SITE_ORIGIN}/#organization` },
            inLanguage: 'en',
          },
          {
            '@type': 'ProfessionalService',
            '@id': `${SITE_ORIGIN}/#service`,
            name: 'Xenosis IT Solutions',
            url,
            image: DEFAULT_OG_IMAGE,
            email: 'info@xenosis.in',
            parentOrganization: { '@id': `${SITE_ORIGIN}/#organization` },
            areaServed: 'Worldwide',
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: 'Software Engineering & IT Services',
              itemListElement: [
                ...servicesData.map((svc) => ({
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: svc.title,
                    description: svc.homeSummary,
                    url: `${SITE_ORIGIN}${svc.route}`,
                  },
                })),
                {
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: 'Career Guidance, Workshops, Training & Certifications',
                    description:
                      'Hands-on engineering workshops, live project mentorship, and verified certificates for students and early-career developers.',
                    url: `${SITE_ORIGIN}${ROUTE_PATHS.WORKSHOP}`,
                  },
                },
              ],
            },
          },
          {
            '@type': 'FAQPage',
            '@id': `${SITE_ORIGIN}/#faq`,
            mainEntity: faqData.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          },
        ],
      },
    };
  }

  if (route.page === 'service') {
    const svc = getServiceBySlug(route.slug);
    const url = `${SITE_ORIGIN}${svc.route}`;
    return {
      title: svc.seo.title,
      description: svc.seo.description,
      canonicalUrl: url,
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            '@id': `${url}#service`,
            name: svc.title,
            serviceType: svc.seo.serviceType,
            description: svc.seo.description,
            url,
            provider: {
              '@type': 'Organization',
              name: 'Xenosis IT Solutions',
              url: `${SITE_ORIGIN}/`,
            },
            areaServed: 'Worldwide',
          },
          {
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: svc.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Services',
                item: `${SITE_ORIGIN}/#services`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: svc.navLabel,
                item: url,
              },
            ],
          },
        ],
      },
    };
  }

  if (route.page === 'workshop') {
    const url = `${SITE_ORIGIN}${ROUTE_PATHS.WORKSHOP}`;
    return {
      title: 'Free Python Workshop & Certifications | Xenosis',
      description:
        'Join our free self-paced Python Certification Course across 8 modules with PDF notes and inline practice exercises. AI Certification track coming soon.',
      canonicalUrl: url,
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            '@id': `${url}#page`,
            name: 'Free Workshops & Certification Courses',
            url,
            description:
              'Free self-paced certification courses in Artificial Intelligence and Python programming by Xenosis IT Solutions.',
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  item: {
                    '@type': 'Course',
                    name: 'AI for All: From Basics to GenAI Practice',
                    url: `${SITE_ORIGIN}${ROUTE_PATHS.FREE_AI_CERTIFICATE}`,
                    isAccessibleForFree: true,
                    provider: {
                      '@type': 'Organization',
                      name: 'Xenosis IT Solutions',
                    },
                  },
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  item: {
                    '@type': 'Course',
                    name: PYTHON_COURSE_META.title,
                    url: `${SITE_ORIGIN}${ROUTE_PATHS.FREE_PYTHON_CERTIFICATE}`,
                    isAccessibleForFree: true,
                    provider: {
                      '@type': 'Organization',
                      name: 'Xenosis IT Solutions',
                    },
                  },
                },
              ],
            },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Workshop',
                item: url,
              },
            ],
          },
        ],
      },
    };
  }

  if (route.page === 'free-ai-certificate') {
    const url = `${SITE_ORIGIN}${ROUTE_PATHS.FREE_AI_CERTIFICATE}`;
    return {
      title: 'Free AI Certification Course | Xenosis',
      description:
        'Self-paced beginner AI course covering AI fundamentals, Generative AI, AI agents, and GPU computing with a downloadable completion certificate.',
      canonicalUrl: url,
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Course',
            '@id': `${url}#course`,
            name: 'AI for All: From Basics to GenAI Practice',
            description:
              'Self-paced beginner course introducing Artificial Intelligence, Generative AI, AI agents, physical AI, AI factories, and GPU computing with an automatic verified PDF completion certificate.',
            url,
            inLanguage: 'en',
            isAccessibleForFree: true,
            educationalLevel: 'Beginner',
            timeRequired: 'PT3H19M',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR',
              category: 'Free Limited Time Offer',
              availability: 'https://schema.org/InStock',
            },
            provider: {
              '@type': 'Organization',
              name: 'Xenosis IT Solutions',
              url: `${SITE_ORIGIN}/`,
            },
          },
          {
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: CERTIFICATION_FAQS.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Free AI Certificate',
                item: url,
              },
            ],
          },
        ],
      },
    };
  }

  if (route.page === 'free-python-certificate') {
    const url = `${SITE_ORIGIN}${ROUTE_PATHS.FREE_PYTHON_CERTIFICATE}`;
    return {
      title: 'Free Python Certification Course | Xenosis',
      description:
        'Master Python across 8 modules from Beginner to OOPs with downloadable Xenosis PDF notes, 28 inline practice exercises, and a completion certificate.',
      canonicalUrl: url,
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Course',
            '@id': `${url}#course`,
            name: PYTHON_COURSE_META.title,
            description: PYTHON_COURSE_META.subtitle,
            url,
            inLanguage: 'en',
            isAccessibleForFree: true,
            educationalLevel: 'Beginner to Intermediate',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR',
              category: 'Free Course',
              availability: 'https://schema.org/InStock',
            },
            provider: {
              '@type': 'Organization',
              name: 'Xenosis IT Solutions',
              url: `${SITE_ORIGIN}/`,
            },
          },
          {
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: PYTHON_FAQS.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Workshop',
                item: `${SITE_ORIGIN}${ROUTE_PATHS.WORKSHOP}`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: 'Python Certification',
                item: url,
              },
            ],
          },
        ],
      },
    };
  }

  if (route.page === 'enroll') {
    return {
      title: 'Enroll in Free AI Certification | Xenosis IT Solutions',
      description: 'Complete your enrollment for the Xenosis IT Solutions Free AI Certification.',
      canonicalUrl: `${SITE_ORIGIN}${route.path}`,
      noindex: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Course Enrollment',
      },
    };
  }

  if (route.page === 'my-courses') {
    return {
      title: 'My Courses | Xenosis IT Solutions',
      description: 'Track your enrolled courses, module progress, and earned certificates.',
      canonicalUrl: `${SITE_ORIGIN}${ROUTE_PATHS.MY_COURSES}`,
      noindex: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'My Courses',
      },
    };
  }

  if (route.page === 'course-detail') {
    return {
      title: 'Course Overview | Xenosis IT Solutions',
      description: 'View course modules, progress, and continue your self-paced AI certification.',
      canonicalUrl: `${SITE_ORIGIN}${route.path}`,
      noindex: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Course Overview',
      },
    };
  }

  if (route.page === 'module-player') {
    return {
      title: 'Module Player | Xenosis IT Solutions',
      description: 'Study self-paced AI certification module lessons.',
      canonicalUrl: `${SITE_ORIGIN}${route.path}`,
      noindex: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Module Player',
      },
    };
  }

  if (route.page === 'module-test') {
    return {
      title: 'Module Assessment | Xenosis IT Solutions',
      description: 'Complete the module assessment to unlock the next stage.',
      canonicalUrl: `${SITE_ORIGIN}${route.path}`,
      noindex: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Module Assessment',
      },
    };
  }

  if (route.page === 'course-certificate') {
    return {
      title: 'Course Certificate | Xenosis IT Solutions',
      description: 'View and download your Xenosis IT Solutions completion certificate.',
      canonicalUrl: `${SITE_ORIGIN}${route.path}`,
      noindex: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Course Certificate',
      },
    };
  }

  if (route.page === 'verify-certificate') {
    return {
      title: 'Verify Certificate | Xenosis IT Solutions',
      description: 'Verify the authenticity of a Xenosis IT Solutions completion certificate.',
      canonicalUrl: `${SITE_ORIGIN}${route.path}`,
      noindex: true,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Certificate Verification',
      },
    };
  }

  if (route.page === 'terms') {
    const url = `${SITE_ORIGIN}${ROUTE_PATHS.TERMS}`;
    return {
      title: 'Terms & Conditions | Xenosis IT Solutions',
      description:
        'Plain-language Terms & Conditions for software engineering, AI development, and deployment services provided by Xenosis IT Solutions.',
      canonicalUrl: url,
      noindex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${url}#webpage`,
            name: 'Terms & Conditions',
            url,
            isPartOf: { '@id': `${SITE_ORIGIN}/#organization` },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${SITE_ORIGIN}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Terms & Conditions',
                item: url,
              },
            ],
          },
        ],
      },
    };
  }

  // 404 Not Found
  return {
    title: 'Page Not Found (404) | Xenosis IT Solutions',
    description: 'The requested page could not be found on Xenosis IT Solutions.',
    canonicalUrl: `${SITE_ORIGIN}${route.path}`,
    noindex: true,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Page Not Found',
    },
  };
}

/**
 * Applies SEO tags and JSON-LD to document.head on route changes.
 */
export function applyDocumentSEO(route: RouteMatch): void {
  if (typeof document === 'undefined') return;
  const seo = buildPageSEO(route);

  document.title = seo.title;

  const setMetaByName = (name: string, content: string) => {
    let el = document.head.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  const setMetaByProp = (property: string, content: string) => {
    let el = document.head.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('property', property);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMetaByName('description', seo.description);
  setMetaByProp('og:site_name', 'Xenosis IT Solutions');
  setMetaByProp('og:title', seo.title);
  setMetaByProp('og:description', seo.description);
  setMetaByProp('og:url', seo.canonicalUrl);
  setMetaByProp('og:type', 'website');
  setMetaByProp('og:image', DEFAULT_OG_IMAGE);
  setMetaByProp('og:image:alt', DEFAULT_OG_IMAGE_ALT);
  setMetaByName('twitter:card', 'summary_large_image');
  setMetaByName('twitter:title', seo.title);
  setMetaByName('twitter:description', seo.description);
  setMetaByName('twitter:image', DEFAULT_OG_IMAGE);

  // Canonical link
  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', seo.canonicalUrl);

  // Robots meta: only add noindex on 404 / placeholder pages
  const existingRobots = document.head.querySelector('meta[name="robots"]');
  if (seo.noindex) {
    setMetaByName('robots', 'noindex, nofollow');
  } else if (existingRobots) {
    existingRobots.remove();
  }

  // Replace dynamic JSON-LD script
  const existingJsonLd = document.head.querySelector('script[type="application/ld+json"]');
  if (existingJsonLd) {
    existingJsonLd.textContent = JSON.stringify(seo.jsonLd);
  } else {
    const script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(seo.jsonLd);
    document.head.appendChild(script);
  }
}
