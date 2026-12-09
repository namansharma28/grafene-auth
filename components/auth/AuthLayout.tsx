"use client";

import React from "react";
import { GrafeneLogo } from "./GrafeneLogo";
import { motion } from "framer-motion";

interface AuthLayoutProps {
  children: React.ReactNode;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Full-page background image */}
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1551434678-e076c223a692?w=1920&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#09090b] via-[#09090b]/95 to-[#09090b]/90" />
        {/* Subtle grid pattern overlay */}
        <div className="bg-grafene-grid absolute inset-0 opacity-20 pointer-events-none" />
      </div>

      <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 relative">
        {/* Left Side Hero Panel */}
        <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between p-12 relative text-white overflow-hidden border-r border-zinc-800/60">
          <div className="bg-grafene-grid pointer-events-none absolute inset-0 opacity-35" />
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.3, 0.55, 0.3], scale: [1, 1.06, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#FF4B33]/12 blur-[110px]"
          />

          {/* Top Header */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="relative flex items-center gap-3"
          >
            <GrafeneLogo size="lg" />
          </motion.div>

          {/* Center Headline */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
            className="relative my-auto space-y-6 max-w-md"
          >
            <div className="w-12 h-1 bg-[#FF4B33]" />
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight font-[var(--font-poppins)]">
              Unified Identity for<br />
              <span className="text-[#FF4B33]">Grafene</span> Applications
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              One account connects you to Gravitas, Teamlane, and all Grafene ecosystem applications.
            </p>
          </motion.div>

          {/* Bottom Footer */}
          <div className="relative flex items-center justify-between text-xs text-zinc-500">
            <span>grafene.in &middot; Single Sign-On</span>
            <div className="flex items-center gap-4">
              <a
                href="https://grafene.in/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-300 transition-colors"
              >
                Privacy
              </a>
              <a
                href="https://grafene.in/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-zinc-300 transition-colors"
              >
                Terms
              </a>
            </div>
          </div>
        </div>

        {/* Right Side Form Panel — wrapped in a modern card container */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-center items-center px-6 py-12 sm:px-12 lg:px-16 w-full relative">
          {/* Mobile Header Logo */}
          <div className="flex lg:hidden justify-center mb-10">
            <GrafeneLogo size="md" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="w-full max-w-md"
          >
            {/* Auth Card Container - Black background with rounded corners */}
            <div className="relative bg-[#09090b]/95 backdrop-blur-xl border border-zinc-800/60 rounded-3xl shadow-2xl p-8 sm:p-10 lg:p-12 w-full">
              {/* Subtle accent glow at top */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-[#FF4B33]/60 to-transparent rounded-b-full blur-sm" />
              {children}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
