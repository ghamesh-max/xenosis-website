/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Process } from './components/Process';
import { Training } from './components/Training';
import { WhyXenosis } from './components/WhyXenosis';
import { Recognition } from './components/Recognition';
import { FAQ } from './components/FAQ';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ConsultationModal } from './components/ConsultationModal';

export default function App() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [selectedProjectType, setSelectedProjectType] = useState('AI-Based Web Applications');

  const handleStartProject = () => {
    setSelectedProjectType('AI-Based Web Applications');
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectService = (serviceTitle: string) => {
    setSelectedProjectType(serviceTitle);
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
    setIsConsultationOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0e0f13] text-[#f3f4f6] font-sans antialiased selection:bg-[#ea1d24] selection:text-white">
      {/* Sticky Navigation Bar */}
      <Navbar onOpenConsultation={handleOpenConsultation} />

      {/* Main Content Area */}
      <main id="main-content">
        {/* Hero Section */}
        <Hero onStartProject={handleStartProject} />

        {/* Technical Services Section */}
        <Services onSelectService={handleSelectService} />

        {/* Engineering Process: Understand -> Design -> Build -> Launch & Support */}
        <Process />

        {/* Training & Certifications */}
        <Training onEnquireTraining={handleEnquireTraining} />

        {/* Why Xenosis: Engineering Principles */}
        <WhyXenosis />

        {/* MSME Udyam Verified Recognition & Certificate Placeholder */}
        <Recognition />

        {/* Frequently Asked Questions */}
        <FAQ />

        {/* Direct Contact Form & Mailto Handlers */}
        <Contact initialProjectType={selectedProjectType} />
      </main>

      {/* Footer */}
      <Footer />

      {/* Free Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultationOpen}
        onClose={() => setIsConsultationOpen(false)}
        defaultProjectType={selectedProjectType}
      />
    </div>
  );
}
