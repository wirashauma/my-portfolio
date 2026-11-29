const SKILL_ICON_MAP: Record<string, string> = {
  flutter: '/skills/flutter.webp',
  dart: '/skills/dart.webp',
  'react native': '/skills/react.webp',
  react: '/skills/react.webp',
  'react.js': '/skills/react.webp',
  supabase: '/skills/supabase.webp',
  firebase: '/skills/firebase.webp',
  postgresql: '/skills/postgresql.webp',
  nosql: '/skills/nosql.webp',
  orm: '/skills/orm.webp',
  'node.js': '/skills/nodejs.webp',
  nodejs: '/skills/nodejs.webp',
  fastapi: '/skills/fastapi.webp',
  'next.js': '/skills/nextjs.webp',
  typescript: '/skills/typescript.webp',
  'tailwind css': '/skills/tailwindcss.webp',
  git: '/skills/git.webp',
  github: '/skills/github.webp',
  gitlab: '/skills/gitlab.webp',
  'ios/android development': '/skills/android.webp',
  'api design': '/skills/api.webp',
  'desain api': '/skills/api.webp',
  'database optimization': '/skills/database.webp',
  'optimasi database': '/skills/database.webp',
  'stripe integration': '/skills/stripe.webp',
  'integrasi stripe': '/skills/stripe.webp',
};

export function getSkillIcon(skillName: string): string | undefined {
  return SKILL_ICON_MAP[skillName.trim().toLowerCase()];
}
