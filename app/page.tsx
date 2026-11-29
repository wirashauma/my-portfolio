'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  ArrowRight,
  LayoutGrid,
  Server,
  Database,
  Wrench,
  User,
  Briefcase,
  MapPin,
  Calendar,
  ChevronDown,
  ChevronUp,
  Building2,
  Globe,
  Laptop,
} from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { ScrollReveal, StaggerContainer, StaggerItem } from './components/ScrollReveal';
import { TypewriterHeading } from './components/ui/TypewriterHeading';
import { useLanguage } from './contexts/LanguageContext';
import { getSkillIcon } from './lib/skillIcons';

// Grouped skills data
const skillGroups = [
  {
    category: 'Frontend',
    icon: LayoutGrid,
    skills: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Flutter', 'Dart', 'React Native'],
  },
  {
    category: 'Backend',
    icon: Server,
    skills: ['Node.js', 'FastAPI', 'Supabase', 'Firebase'],
  },
  {
    category: 'Database',
    icon: Database,
    skills: ['PostgreSQL', 'NoSQL', 'ORM'],
  },
  {
    category: 'Tools',
    icon: Wrench,
    skills: ['GitHub', 'GitLab'],
  },
];

interface Experience {
  id: number;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  period: string;
  duration: string;
  type: 'Full-time' | 'Part-time' | 'Internship' | 'Freelance';
  mode: 'Remote' | 'Onsite' | 'Hybrid';
  description?: string;
  achievements?: string[];
  technologies?: string[];
}

const modeIcons: Record<string, React.ReactNode> = {
  Remote: <Globe className="w-4 h-4" />,
  Onsite: <Building2 className="w-4 h-4" />,
  Hybrid: <Laptop className="w-4 h-4" />,
};

const modeColors: Record<string, string> = {
  Remote: 'bg-blue-100 text-blue-700',
  Onsite: 'bg-emerald-100 text-emerald-700',
  Hybrid: 'bg-purple-100 text-purple-700',
};

const typeColors: Record<string, string> = {
  'Full-time': 'bg-emerald-100 text-emerald-700',
  'Part-time': 'bg-amber-100 text-amber-700',
  Internship: 'bg-blue-100 text-blue-700',
  Freelance: 'bg-purple-100 text-purple-700',
};

function TimelineItem({ exp, index }: { exp: Experience; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      className="relative pl-8 pb-8 last:pb-0"
    >
      {/* Timeline Line */}
      <div className="absolute left-0 top-0 bottom-0 w-px bg-gray-200" />

      {/* Timeline Dot */}
      <div className="absolute -left-2 top-2 w-4 h-4 rounded-full bg-emerald-500 border-4 border-white shadow-md hover:scale-110 transition-transform duration-150" />

      {/* Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md hover:translate-x-1 transition-[transform,box-shadow] duration-200">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{exp.title}</h3>
            <p className="text-emerald-600 font-semibold">{exp.company}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full ${typeColors[exp.type] || 'bg-gray-100 text-gray-700'}`}>
              {exp.type}
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full ${modeColors[exp.mode] || 'bg-gray-100 text-gray-700'}`}>
              {modeIcons[exp.mode]}
              {exp.mode}
            </span>
          </div>
        </div>

        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {exp.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {exp.period}
          </span>
          <span className="text-gray-400">• {exp.duration}</span>
        </div>

        {/* Expand/Collapse Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-emerald-600 transition-colors cursor-pointer"
        >
          {isExpanded ? (
            <>
              {t.about.hideDetails} <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              {t.about.showDetails} <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>

        {/* Expandable Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-gray-100 mt-4">
                {exp.description && (
                  <p className="text-gray-600 mb-4">{exp.description}</p>
                )}

                {exp.achievements && exp.achievements.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <span className="text-emerald-600">★</span> {t.about.keyAchievements}
                    </h4>
                    <ul className="space-y-1">
                      {exp.achievements.map((achievement, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                          {achievement}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {exp.technologies && exp.technologies.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">{t.about.technologies}</h4>
                    <div className="flex flex-wrap gap-2">
                      {exp.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-full"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/**
 * Hero Section
 */
function HeroSection() {
  const { t } = useLanguage();
  const [profileImgError, setProfileImgError] = useState(false);

  return (
    <section className="w-full min-h-[calc(100vh-7.5rem)] lg:min-h-screen px-4 sm:px-8 lg:px-12 bg-linear-to-br from-white via-emerald-50/30 to-white flex items-center py-12 sm:py-20">
      <div className="max-w-6xl mx-auto w-full">
        <ScrollReveal>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col md:flex-row items-center gap-8 md:gap-12 lg:gap-14"
          >
            {/* Circular Profile Photo - Left Side */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 lg:w-72 lg:h-72 shrink-0 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 p-1 shadow-lg"
            >
              <div className="w-full h-full rounded-full bg-(--card-bg) overflow-hidden flex items-center justify-center">
                {profileImgError ? (
                  <span className="text-5xl font-bold text-emerald-600">WS</span>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src="/profile.webp"
                    alt="Wira Shauma Ardhana"
                    className="w-full h-full object-cover"
                    onError={() => setProfileImgError(true)}
                  />
                )}
              </div>
            </motion.div>

            {/* Hero Text Content */}
            <div className="flex-1 text-center md:text-left">
              <TypewriterHeading
                as="h1"
                text={t.home.greeting}
                className="text-3xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight leading-tight mb-5"
              />

              {/* Location & Status */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-base sm:text-lg text-gray-600 mb-6">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  {t.home.location} 🇮🇩
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-gray-400 rounded-full" />
                  {t.home.status}
                </span>
              </div>

              {/* Bio */}
              <p className="text-lg sm:text-xl text-gray-700 mb-5 leading-relaxed max-w-3xl mx-auto md:mx-0">
                {t.home.bio1}
              </p>
              <p className="text-lg sm:text-xl text-gray-700 mb-8 leading-relaxed max-w-3xl mx-auto md:mx-0">
                {t.home.bio2}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
                <motion.div whileHover={{ scale: 1.02 }}>
                  <Link
                    href="/projects"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base sm:text-lg bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    {t.home.viewWork}
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }}>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base sm:text-lg border-2 border-emerald-600 text-emerald-600 rounded-xl font-semibold hover:bg-emerald-50 transition-colors"
                  >
                    {t.home.getInTouch}
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/**
 * About & Career Section (Merged from /about)
 */
function AboutSection() {
  const { t } = useLanguage();

  const experiences = t.about.experiencesList.map((exp) => ({
    ...exp,
    type: exp.type as Experience['type'],
    mode: exp.mode as Experience['mode'],
    technologies: exp.technologies || [
      'Next.js',
      'TypeScript',
      'Flutter',
      'Kotlin',
      'Node.js',
      'PostgreSQL',
      'Supabase',
      'Tailwind CSS',
    ],
  }));

  return (
    <section id="about" className="w-full py-16 px-4 sm:px-8 lg:px-12 bg-gray-50/60 border-t border-gray-100">
      <div className="max-w-6xl mx-auto">
        {/* About Header */}
        <ScrollReveal>
          <div className="flex items-center gap-2.5 mb-3">
            <User className="w-6 h-6 text-emerald-600 shrink-0" />
            <TypewriterHeading
              as="h2"
              text={t.about.title}
              className="text-2xl sm:text-3xl font-bold text-gray-900"
            />
          </div>
          <p className="text-base sm:text-lg text-gray-600 mb-8">{t.about.subtitle}</p>
        </ScrollReveal>

        {/* What I Bring to the Table */}
        <ScrollReveal delay={0.05}>
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs mb-12">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{t.about.whatIBring}</h3>

            <p className="text-gray-700 text-base sm:text-lg leading-relaxed mb-4">
              <span className="font-semibold text-emerald-600">{t.about.mobileDev}</span>{' '}
              {t.about.mobileDevDesc}
            </p>

            <p className="text-gray-700 text-base sm:text-lg leading-relaxed mb-4">
              <span className="font-semibold text-emerald-600">{t.about.webDev}</span>{' '}
              {t.about.webDevDesc}
            </p>

            <p className="text-gray-700 text-base sm:text-lg leading-relaxed mb-8">
              <span className="font-semibold text-emerald-600">{t.about.backendDev}</span>{' '}
              {t.about.backendDevDesc}
            </p>

            {/* Signature */}
            <div className="flex flex-col items-start pt-4 border-t border-dashed border-gray-200">
              <p className="text-gray-600 text-sm mb-1">{t.about.bestRegards}</p>
              <span className="font-signature text-3xl sm:text-4xl text-emerald-600 italic font-bold">
                Wira Shauma Ardhana
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Career Timeline */}
        <ScrollReveal delay={0.1}>
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <Briefcase className="w-6 h-6 text-emerald-600 shrink-0" />
              <TypewriterHeading
                as="h2"
                text={t.about.career}
                className="text-2xl sm:text-3xl font-bold text-gray-900"
              />
            </div>
            <p className="text-base sm:text-lg text-gray-600 mb-8">{t.about.careerSubtitle}</p>

            <div className="relative">
              {experiences.map((exp, index) => (
                <TimelineItem key={exp.id} exp={exp} index={index} />
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/**
 * Skills Section
 */
function SkillsSection() {
  const { t } = useLanguage();

  return (
    <section className="w-full py-16 px-4 sm:px-8 lg:px-12 bg-white border-t border-gray-100">
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="flex items-center gap-2.5 mb-3">
            <Code2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <TypewriterHeading
              as="h2"
              text={t.home.skills}
              className="text-2xl sm:text-3xl font-bold text-gray-900"
            />
          </div>
          <p className="text-base sm:text-lg text-gray-600 mb-8">{t.home.skillsSubtitle}</p>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <div className="space-y-7">
            {skillGroups.map((group) => {
              const CategoryIcon = group.icon;
              return (
                <div key={group.category}>
                  <div className="flex items-center gap-2 mb-3 text-gray-800">
                    <CategoryIcon className="w-4 h-4 text-gray-500 shrink-0" />
                    <h3 className="text-sm font-semibold tracking-wide text-gray-800">
                      {group.category}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {group.skills.map((skillName) => {
                      const iconSrc = getSkillIcon(skillName);
                      return (
                        <span
                          key={skillName}
                          className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-gray-200/90 text-gray-800 text-sm font-medium shadow-xs hover:shadow-md hover:border-emerald-300 hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 cursor-default"
                        >
                          {iconSrc && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={iconSrc}
                              alt={skillName}
                              width={20}
                              height={20}
                              className="w-5 h-5 object-contain shrink-0"
                              loading="lazy"
                              decoding="async"
                            />
                          )}
                          <span>{skillName}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/**
 * Quick Stats Section
 */
function QuickStatsSection() {
  const { t } = useLanguage();
  const stats = [
    { label: t.home.quickStats.experience, value: '3+' },
    { label: t.home.quickStats.projects, value: '20+' },
    { label: t.home.quickStats.achievements, value: '56+' },
    { label: t.home.quickStats.contributions, value: '599+' },
  ];

  return (
    <section className="w-full py-16 px-4 sm:px-8 lg:px-12 bg-white border-t border-gray-100">
      <div className="max-w-6xl mx-auto">
        <StaggerContainer staggerDelay={0.08}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="text-center p-6 bg-linear-to-br from-emerald-50 to-white rounded-xl border border-emerald-100 hover:-translate-y-1 hover:shadow-md transition-[transform,box-shadow] duration-200">
                  <p className="text-3xl font-bold text-emerald-600 mb-1">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </div>
              </StaggerItem>
            ))}
          </div>
        </StaggerContainer>
      </div>
    </section>
  );
}

/**
 * Main Home Page Component (Home + About unified)
 */
export default function Home() {
  return (
    <main className="w-full overflow-x-clip bg-white">
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <QuickStatsSection />
    </main>
  );
}
