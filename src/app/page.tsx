import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { WhatIsGendamSection } from "@/components/WhatIsGendamSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { TypesOfGendamSection } from "@/components/TypesOfGendamSection";
import { PractitionerClaimsSection } from "@/components/PractitionerClaimsSection";
import { ComparisonSection } from "@/components/ComparisonSection";
import { SciencePsychologySection } from "@/components/SciencePsychologySection";
import { BlogSection } from "@/components/BlogSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";
import { getPublishedBlogs } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const articles = await getPublishedBlogs();
  return (
    <>
      <HeroSection />
      <WhatIsGendamSection />
      <HowItWorksSection />
      <TypesOfGendamSection />
      <PractitionerClaimsSection />
      <ComparisonSection />
      <SciencePsychologySection />
      <BlogSection articles={articles} />
      <TestimonialsSection />
      <ContactSection />
    </>
  );
}
