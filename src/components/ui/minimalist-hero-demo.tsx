"use client";

import { Mail } from "lucide-react";

import { MinimalistHero } from "@/components/ui/minimalist-hero";
import {
  GitHubIcon,
  LinkedInIcon,
  XSocialIcon,
} from "@/components/public/brand-icons";

const MinimalistHeroDemo = () => {
  const navLinks = [
    { label: "HOME", href: "#" },
    { label: "WORK", href: "#projects" },
    { label: "ABOUT", href: "#about" },
    { label: "CONTACT", href: "#contact" },
  ];

  const socialLinks = [
    { icon: GitHubIcon, href: "https://github.com/ramduth-rajesh" },
    { icon: LinkedInIcon, href: "https://www.linkedin.com/in/ramduth-rajesh" },
    { icon: XSocialIcon, href: "#" },
    { icon: Mail, href: "mailto:ramduthrajesh1@gmail.com" },
  ];

  return (
    <MinimalistHero
      logoText="mnmlst."
      navLinks={navLinks}
      mainText="Building modern, scalable and user-focused web applications with clean architecture and powerful technologies."
      readMoreLink="#about"
      imageSrc="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&h=1000&q=80"
      imageAlt="Portrait of a developer in a neutral studio setting."
      overlayText={{
        part1: "less is",
        part2: "more.",
      }}
      socialLinks={socialLinks}
      locationText="Available Worldwide (Remote)"
    />
  );
};

export default MinimalistHeroDemo;
