import React from 'react';
import { FadeIn } from './FadeIn';
import { Portrait } from './Portrait';
import { Magnet } from './Magnet';
import { ContactButton } from './ContactButton';
import { FiverrIcon, InstagramIcon, YoutubeIcon } from './BrandIcons';

interface HeroSectionProps {
  onContactClick: () => void;
  onNavigate: (sectionId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onContactClick,
  onNavigate,
}) => {
  const navLinks = [
    { label: 'About', id: 'about' },
    { label: 'Services', id: 'services' },
    { label: 'Projects', id: 'projects' },
    { label: 'Contact', id: 'contact', isContact: true },
  ];

  const socialLinks = [
    { label: 'Instagram', href: 'https://www.instagram.com/_hvsedits_/', icon: <InstagramIcon size={20} /> },
    { label: 'YouTube', href: 'https://www.youtube.com/@HVS_EDITS', icon: <YoutubeIcon size={20} /> },
    { label: 'Fiverr', href: 'https://www.fiverr.com/s/Vro8lpB', icon: <FiverrIcon size={28} /> },
  ];

  return (
    <section
      id="hero"
      className="relative h-screen min-h-[640px] w-full flex flex-col justify-between overflow-x-clip bg-[#0C0C0C]"
    >
      {/* 1. Navbar */}
      <FadeIn delay={0} y={-20} className="w-full z-20">
        <nav
          className="flex items-center justify-between px-6 md:px-10 pt-6 md:pt-8 w-full"
          aria-label="Main Navigation"
        >
          {navLinks.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => {
                if (link.isContact) {
                  onContactClick();
                } else {
                  onNavigate(link.id);
                }
              }}
              className="text-[#D7E2EA] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] hover:opacity-70 transition-opacity duration-200 cursor-pointer bg-transparent border-none"
            >
              {link.label}
            </button>
          ))}
        </nav>
      </FadeIn>

      {/* 2. Hero Heading */}
      <div className="w-full overflow-x-clip z-0 select-none text-center">
        <FadeIn delay={0.15} y={40} className="w-full">
          <h1 className="hero-heading font-black uppercase tracking-tight leading-none whitespace-nowrap w-full text-[8vw] ">
            Hi, I&apos;m Harshvardhan
          </h1>
          {/* SEO + branding: visible "HVS Portfolio" tagline right under the H1 */}
          <p className="mt-3 sm:mt-4 text-[#D7E2EA]/70 font-light uppercase tracking-[0.3em] text-[0.65rem] sm:text-xs md:text-sm">
             Video Editor &middot; Thumbnail Designer &amp; Website Designer
          </p>
        </FadeIn>
      </div>

      {/* 3. Hero Portrait with Magnet effect */}
      <div className="absolute left-1/2 -translate-x-1/2 z-10 pointer-events-auto top-1/2 -translate-y-1/2 sm:top-auto sm:translate-y-0 sm:bottom-0">
        <FadeIn delay={0.6} y={30}>
          <Magnet
            padding={150}
            strength={3}
            activeTransition="transform 0.3s ease-out"
            inactiveTransition="transform 0.6s ease-in-out"
          >
            <div className="w-[min(98vw,max(300px,49svh),410px)] sm:w-[min(66vw,max(400px,72svh),640px)] lg:w-[min(57vw,660px,max(460px,min(74svh,calc(100svh_-_8vw_-_110px))))] select-none flex items-end justify-center pointer-events-auto">
              <Portrait />
            </div>
          </Magnet>
        </FadeIn>
      </div>

      {/* 4. Bottom bar */}
      <div className="relative z-20 pointer-events-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto flex justify-between items-end pb-7 sm:pb-8 md:pb-10 px-6 md:px-10 mt-auto">
        {/* Left paragraph */}
        <FadeIn delay={0.35} y={20}>
          <div className="mb-4 flex gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                title={social.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D7E2EA]/30 bg-[#0C0C0C]/70 text-[#D7E2EA] transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#0C0C0C]"
              >
                {social.icon}
              </a>
            ))}
          </div>
          <p
            className="text-[#D7E2EA] font-light uppercase tracking-wide leading-snug max-w-[160px] sm:max-w-[220px] md:max-w-[260px]"
            style={{ fontSize: 'clamp(0.75rem, 1.4vw, 1.5rem)' }}
          >
            a creator driven by crafting striking and unforgettable projects
          </p>
        </FadeIn>

        {/* Right contact button */}
        <FadeIn delay={0.5} y={20}>
          <ContactButton onClick={onContactClick} />
        </FadeIn>
      </div>
    </section>
  );
};

export default HeroSection;
