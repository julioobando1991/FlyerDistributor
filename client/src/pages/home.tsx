import Header from "@/components/header";
import HeroSection from "@/components/hero-section";
import ServicesSection from "@/components/services-section";
import BenefitsSection from "@/components/benefits-section";
import ProcessSection from "@/components/process-section";
import TestimonialsSection from "@/components/testimonials-section";
import AboutSection from "@/components/about-section";
import CoverageSection from "@/components/coverage-section";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";
import React, { useState } from "react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-main">
      <Header />
      <HeroSection />
      <ServicesSection />
      <BenefitsSection />
      <ProcessSection />
      <TestimonialsSection />
      <AboutSection />
      <CoverageSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
