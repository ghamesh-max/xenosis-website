/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Process } from './components/Process';
import { Training } from './components/Training';
import { WhyXenosis } from './components/WhyXenosis';
import { FAQ } from './components/FAQ';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ConsultationModal } from './components/ConsultationModal';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import { TermsAndConditionsPage } from './components/TermsAndConditionsPage';
import { WorkshopPage } from './components/WorkshopPage';
import { FreeAiCertificatePage } from './components/FreeAiCertificatePage';
import { FreePythonCertificatePage } from './components/FreePythonCertificatePage';
import { EnrollPage } from './components/EnrollPage';
import { MyCoursesPage } from './components/MyCoursesPage';
import { CourseDetailPage } from './components/CourseDetailPage';
import { ModulePlayerPage } from './components/ModulePlayerPage';
import { ModuleTestPage } from './components/ModuleTestPage';
import { CertificatePage } from './components/CertificatePage';
import { VerifyCertificatePage } from './components/VerifyCertificatePage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { NotFoundPage } from './components/NotFoundPage';
import { LoadingScreen } from './components/LoadingScreen';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { RevealSection } from './components/RevealSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { matchRoute, normalizePath } from './utils/router';
import { getServiceBySlug } from './data/servicesData';
import { applyDocumentSEO } from './utils/seo';

function AppShell() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [selectedProjectType, setSelectedProjectType] = useState('AI Web Applications');

  const route = matchRoute(currentPath);

  // Apply route-specific title, description, canonical, OG/Twitter, robots, and JSON-LD
  useEffect(() => {
    applyDocumentSEO(route);
  }, [route]);

  // Listen for browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const nextPath = normalizePath(window.location.pathname);
      setCurrentPath(nextPath);
      if (!window.location.hash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, serviceTitle?: string) => {
    if (serviceTitle) {
      setSelectedProjectType(serviceTitle);
    }

    const [rawPath, hashPart] = to.split('#');
    const targetPath = normalizePath(rawPath || '/');
    const fullUrl = hashPart ? `${targetPath}#${hashPart}` : targetPath;

    if (typeof window !== 'undefined') {
      if (window.location.pathname + window.location.hash !== fullUrl) {
        window.history.pushState({}, '', fullUrl);
      }
    }

    setCurrentPath(targetPath);

    if (hashPart) {
      // Wait a tick for Home sections to mount if navigating from an inner page
      window.setTimeout(() => {
        const elem = document.getElementById(hashPart);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleStartProject = () => {
    setSelectedProjectType('AI Web Applications');
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEnquireTraining = () => {
    setSelectedProjectType('Career Guidance, Workshops, Training & Certifications');
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenConsultation = () => {
    if (route.page === 'service') {
      setSelectedProjectType(getServiceBySlug(route.slug).title);
    }
    setIsConsultationOpen(true);
  };

  const handleRequestCourseUpdates = () => {
    setSelectedProjectType('Career Guidance, Workshops, Training & Certifications');
    setIsConsultationOpen(true);
  };

  const handleAppReady = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const targetId = window.location.hash.slice(1);
      window.requestAnimationFrame(() => {
        const elem = document.getElementById(targetId);
        if (elem) {
          elem.scrollIntoView({ behavior: 'auto' });
        }
      });
    }
  }, []);

  return (
    <>
      <LoadingScreen onReady={handleAppReady} />
      {route.page === 'home' && <ScrollProgressBar />}
      <div className="min-h-screen bg-[#0e0f13] text-[#f3f4f6] font-sans antialiased selection:bg-[#ea1d24] selection:text-white flex flex-col">
      {/* Sticky Navigation Bar */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onOpenConsultation={handleOpenConsultation}
      />

      {/* Main Content Area */}
      <main id="main-content" className="flex-1">
        {route.page === 'home' && (
          <>
            {/* Hero Section */}
            <Hero onStartProject={handleStartProject} />

            {/* Technical Services Section (Short cards linking to dedicated service pages) */}
            <RevealSection>
              <Services onNavigate={navigate} />
            </RevealSection>

            {/* Engineering Process: Understand -> Design -> Build -> Launch & Support */}
            <RevealSection>
              <Process />
            </RevealSection>

            {/* Career Guidance, Workshops, Training & Certifications */}
            <RevealSection>
              <Training onEnquireTraining={handleEnquireTraining} onNavigate={navigate} />
            </RevealSection>

            {/* Why Xenosis: Engineering Principles */}
            <RevealSection>
              <WhyXenosis />
            </RevealSection>

            {/* Frequently Asked Questions */}
            <RevealSection>
              <FAQ />
            </RevealSection>

            {/* Direct Contact Form & Mailto Handlers */}
            <RevealSection>
              <Contact initialProjectType={selectedProjectType} />
            </RevealSection>
          </>
        )}

        {route.page === 'service' && (
          <ServiceDetailPage service={getServiceBySlug(route.slug)} onNavigate={navigate} />
        )}

        {route.page === 'workshop' && (
          <WorkshopPage
            onNavigate={navigate}
            onRequestCourseUpdates={handleRequestCourseUpdates}
          />
        )}

        {route.page === 'free-ai-certificate' && <FreeAiCertificatePage onNavigate={navigate} />}

        {route.page === 'free-python-certificate' && (
          <FreePythonCertificatePage onNavigate={navigate} />
        )}

        {route.page === 'enroll' && (
          <ProtectedRoute currentPath={currentPath} onNavigate={navigate}>
            <EnrollPage courseId={route.courseId} onNavigate={navigate} />
          </ProtectedRoute>
        )}

        {route.page === 'my-courses' && (
          <ProtectedRoute currentPath={currentPath} onNavigate={navigate}>
            <MyCoursesPage onNavigate={navigate} />
          </ProtectedRoute>
        )}

        {route.page === 'course-detail' && (
          <ProtectedRoute currentPath={currentPath} onNavigate={navigate}>
            <CourseDetailPage courseId={route.courseId} onNavigate={navigate} />
          </ProtectedRoute>
        )}

        {route.page === 'module-player' && (
          <ProtectedRoute currentPath={currentPath} onNavigate={navigate}>
            <ModulePlayerPage
              courseId={route.courseId}
              moduleId={route.moduleId}
              onNavigate={navigate}
            />
          </ProtectedRoute>
        )}

        {route.page === 'module-test' && (
          <ProtectedRoute currentPath={currentPath} onNavigate={navigate}>
            <ModuleTestPage
              courseId={route.courseId}
              moduleId={route.moduleId}
              onNavigate={navigate}
            />
          </ProtectedRoute>
        )}

        {route.page === 'course-certificate' && (
          <ProtectedRoute currentPath={currentPath} onNavigate={navigate}>
            <CertificatePage courseId={route.courseId} onNavigate={navigate} />
          </ProtectedRoute>
        )}

        {route.page === 'verify-certificate' && (
          <VerifyCertificatePage certId={route.certId} onNavigate={navigate} />
        )}

        {route.page === 'terms' && <TermsAndConditionsPage onNavigate={navigate} />}

        {route.page === 'not-found' && <NotFoundPage onNavigate={navigate} />}
      </main>

      {/* Shared Footer */}
      <Footer onNavigate={navigate} />

      {/* Free Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultationOpen}
        onClose={() => setIsConsultationOpen(false)}
        defaultProjectType={selectedProjectType}
      />
      </div>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
