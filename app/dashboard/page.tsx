'use client';

import { useState, useEffect } from 'react';
import {
  Github,
  Clock,
  Calendar,
  TrendingUp,
  Award,
  Activity,
  Code2,
  Timer,
  Star,
  GitFork,
  Users,
  BookMarked,
  Flame,
  GitCommit,
  GitPullRequest,
  CircleDot,
  ExternalLink,
  MapPin,
  Building2,
} from 'lucide-react';
import { GitHubCalendar } from 'react-github-calendar';
import { ScrollReveal } from '../components/ScrollReveal';
import { Skeleton } from '../components/ui/Skeleton';
import { TypewriterHeading } from '../components/ui/TypewriterHeading';
import { useLanguage } from '../contexts/LanguageContext';
import type { GitHubContributionData, APISuccessResponse } from '../lib/types';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  subtitle?: string;
}

function StatCard({ title, value, icon, subtitle }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">{title}</span>
        <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-3">
        <Skeleton width="w-20" height="h-4" />
        <Skeleton width="w-8" height="h-8" className="rounded-lg" />
      </div>
      <Skeleton width="w-16" height="h-7" />
    </div>
  );
}

interface WakaTimeData {
  startDate: string;
  endDate: string;
  averageDailyTime: string;
  totalTime: string;
  languages: { name: string; percent: number; color: string }[];
  dailyActivity: { day: string; hours: number }[];
}

const mockWakaTimeData: WakaTimeData = {
  startDate: 'January 17, 2026',
  endDate: 'January 23, 2026',
  averageDailyTime: '1 hr 34 mins',
  totalTime: '7 hrs 51 mins',
  languages: [
    { name: 'TypeScript', percent: 45, color: '#3178c6' },
    { name: 'JavaScript', percent: 20, color: '#f7df1e' },
    { name: 'Dart', percent: 15, color: '#0175c2' },
    { name: 'Python', percent: 10, color: '#3776ab' },
    { name: 'Other', percent: 10, color: '#6b7280' },
  ],
  dailyActivity: [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 1.2 },
    { day: 'Wed', hours: 0.8 },
    { day: 'Thu', hours: 1.5 },
    { day: 'Fri', hours: 0.5 },
    { day: 'Sat', hours: 0.8 },
    { day: 'Sun', hours: 0.5 },
  ],
};

function WakaTimeBarChart({ data }: { data: WakaTimeData }) {
  const { t } = useLanguage();
  const maxHours = Math.max(...data.dailyActivity.map((d) => d.hours));

  return (
    <div className="flex items-end justify-between h-40 gap-2">
      {data.dailyActivity.map((day) => {
        const heightPercent = (day.hours / maxHours) * 100;
        const dayLabel = t.dashboard.days[day.day as keyof typeof t.dashboard.days] || day.day;
        return (
          <div key={day.day} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
            <div
              className="w-full bg-linear-to-t from-emerald-500 to-emerald-400 rounded-t-md min-h-1 transition-[height] duration-300"
              style={{ height: `${heightPercent}%` }}
            />
            <span className="text-xs text-gray-500">{dayLabel}</span>
          </div>
        );
      })}
    </div>
  );
}

function LanguageBar({ languages }: { languages: WakaTimeData['languages'] }) {
  return (
    <div className="space-y-3">
      {languages.map((lang) => (
        <div key={lang.name} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-gray-700">{lang.name}</span>
            <span className="text-gray-500">{lang.percent}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { t, language } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [githubData, setGithubData] = useState<GitHubContributionData | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  const githubUsername = 'wirashauma';

  const formatDate = (dateStr: string, isIndonesian: boolean) => {
    try {
      const date = new Date(dateStr);
      if (Number.isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString(isIndonesian ? 'id-ID' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatMockDate = (dateStr: string, isIndonesian: boolean) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(isIndonesian ? 'id-ID' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatMockTime = (hours: number, minutes: number) => {
    return t.dashboard.timeFormat
      .replace('{hours}', String(hours))
      .replace('{minutes}', String(minutes));
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadGitHub() {
      try {
        const res = await fetch('/api/github', { signal: controller.signal });
        if (!res.ok) throw new Error('Failed to load GitHub data');
        const json: APISuccessResponse<GitHubContributionData> = await res.json();
        setGithubData(json.data);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('GitHub dashboard fetch error:', err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadGitHub();
    return () => controller.abort();
  }, []);

  const stats = githubData?.stats;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-8">
            <TypewriterHeading
              as="h1"
              text={t.dashboard.title}
              className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2"
            />
            <p className="text-gray-600">{t.dashboard.subtitle}</p>
          </div>
        </ScrollReveal>

        {/* Divider */}
        <div className="border-t border-dashed border-gray-200 my-8" />

        {/* GitHub Contributions Section */}
        <section className="mb-12 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Github className="w-5 h-5 text-gray-700 shrink-0" />
                <TypewriterHeading
                  as="h2"
                  text={t.dashboard.githubContributions}
                  className="text-xl font-bold text-gray-900"
                />
              </div>
              <p className="text-gray-500 text-sm">{t.dashboard.githubSubtitle}</p>
            </div>
            <a
              href={`https://github.com/${githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              <span>@{githubUsername}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* GitHub Profile Summary Card */}
          <div className="bg-linear-to-br from-emerald-50/60 via-white to-white rounded-xl border border-gray-200 p-6 shadow-sm">
            {isLoading ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <Skeleton width="w-16" height="h-16" rounded className="shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton width="w-48" height="h-5" />
                  <Skeleton width="w-full" height="h-4" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-16 h-16 shrink-0 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 p-0.5">
                    <div className="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center">
                      {avatarError ? (
                        <span className="text-xl font-bold text-emerald-600">WS</span>
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src="/profile.webp"
                          alt={githubData?.user.name || 'Wira Shauma Ardhana'}
                          className="w-full h-full object-cover"
                          onError={() => setAvatarError(true)}
                        />
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {githubData?.user.name || 'Wira Shauma Ardhana'}
                      </h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                        @{githubData?.user.login || githubUsername}
                      </span>
                    </div>
                    {githubData?.user.bio && (
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">{githubData.user.bio}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-2">
                      {githubData?.user.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {githubData.user.location}
                        </span>
                      )}
                      {githubData?.user.company && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" />
                          {githubData.user.company}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Profile Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
                  <div className="bg-white rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mb-0.5">
                      <BookMarked className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t.dashboard.publicRepos}</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {githubData?.publicRepos ?? 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mb-0.5">
                      <Star className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t.dashboard.totalStars}</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {githubData?.totalStars ?? 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mb-0.5">
                      <Users className="w-3.5 h-3.5 text-blue-500" />
                      <span>{t.dashboard.followers}</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {githubData?.followers ?? 0}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg border border-gray-200 px-3.5 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mb-0.5">
                      <Flame className="w-3.5 h-3.5 text-orange-500" />
                      <span>{t.dashboard.longestStreak}</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {stats?.longestStreak ?? 0}{' '}
                      <span className="text-xs font-normal text-gray-500">{t.dashboard.daysUnit}</span>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4 Main Contribution Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {isLoading ? (
              <>
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </>
            ) : (
              <>
                <StatCard
                  title={t.dashboard.total}
                  value={(githubData?.totalContributions ?? 0).toLocaleString()}
                  subtitle={`${t.dashboard.currentStreak}: ${stats?.currentStreak ?? 0} ${t.dashboard.daysUnit}`}
                  icon={<TrendingUp className="w-5 h-5" />}
                />
                <StatCard
                  title={t.dashboard.thisWeek}
                  value={(stats?.thisWeek ?? 0).toLocaleString()}
                  icon={<Calendar className="w-5 h-5" />}
                />
                <StatCard
                  title={t.dashboard.best}
                  value={(stats?.bestDay ?? 0).toLocaleString()}
                  subtitle={
                    stats?.bestDayDate
                      ? formatDate(stats.bestDayDate, language === 'id')
                      : undefined
                  }
                  icon={<Award className="w-5 h-5" />}
                />
                <StatCard
                  title={t.dashboard.average}
                  value={`${stats?.averagePerDay ?? 0}`}
                  subtitle={t.dashboard.perDay}
                  icon={<Activity className="w-5 h-5" />}
                />
              </>
            )}
          </div>

          {/* Activity Breakdown & Top GitHub Languages */}
          {!isLoading && githubData && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Contribution Breakdown */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-semibold text-gray-900">Activity Breakdown</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                      <GitCommit className="w-4 h-4 text-emerald-600" />
                      <span>{t.dashboard.commits}</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {(stats?.totalCommits ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                      <GitPullRequest className="w-4 h-4 text-purple-600" />
                      <span>{t.dashboard.pullRequests}</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {(stats?.totalPRs ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                      <CircleDot className="w-4 h-4 text-amber-600" />
                      <span>{t.dashboard.issues}</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {(stats?.totalIssues ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                      <BookMarked className="w-4 h-4 text-blue-600" />
                      <span>{t.dashboard.contributedTo}</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {(githubData.repositoriesContributedTo ?? 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Top GitHub Languages */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Code2 className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-semibold text-gray-900">{t.dashboard.topLanguages}</h3>
                </div>
                {githubData.topLanguages && githubData.topLanguages.length > 0 ? (
                  <div className="space-y-3">
                    {githubData.topLanguages.map((lang) => (
                      <div key={lang.name} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-700 flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block"
                              style={{ backgroundColor: lang.color }}
                            />
                            {lang.name}
                          </span>
                          <span className="text-gray-500">
                            {lang.percent}% ({lang.count} repos)
                          </span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No language statistics available.</p>
                )}
              </div>
            </div>
          )}

          {/* Top / Recent Repositories */}
          {!isLoading && githubData?.topRepositories && githubData.topRepositories.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-semibold text-gray-900">{t.dashboard.topRepos}</h3>
                </div>
                <a
                  href={`https://github.com/${githubUsername}?tab=repositories`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-emerald-600 hover:underline"
                >
                  {t.dashboard.viewProfile} →
                </a>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {githubData.topRepositories.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-4 rounded-xl border border-gray-200 hover:border-emerald-300 hover:shadow-sm transition-[border-color,box-shadow] duration-150 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h4 className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors truncate">
                          {repo.name}
                        </h4>
                        <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-600 shrink-0" />
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2 mb-3">
                        {repo.description || 'No description provided.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      {repo.primaryLanguage && (
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: repo.primaryLanguage.color }}
                          />
                          {repo.primaryLanguage.name}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        {repo.stargazerCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3.5 h-3.5 text-gray-400" />
                        {repo.forkCount}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* GitHub Calendar */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 overflow-x-auto shadow-sm">
            <GitHubCalendar
              username={githubUsername}
              colorScheme="light"
              blockSize={12}
              blockMargin={4}
              fontSize={12}
              theme={{
                light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
              }}
            />
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-dashed border-gray-200 my-8" />

        {/* WakaTime Stats Section */}
        <ScrollReveal delay={0.1}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-700 shrink-0" />
                <TypewriterHeading
                  as="h2"
                  text={t.dashboard.wakatimeStats}
                  className="text-xl font-bold text-gray-900"
                />
              </div>
              <span className="text-sm text-gray-400">
                {t.dashboard.lastUpdate}: 2 {t.dashboard.ago}
              </span>
            </div>
            <p className="text-gray-500 text-sm mb-6">{t.dashboard.wakatimeSubtitle}</p>

            {/* WakaTime Info Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <p className="text-sm text-gray-500">{t.dashboard.startDate}</p>
                </div>
                <p className="font-semibold text-gray-900">
                  {formatMockDate('2026-01-17', language === 'id')}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <p className="text-sm text-gray-500">{t.dashboard.endDate}</p>
                </div>
                <p className="font-semibold text-gray-900">
                  {formatMockDate('2026-01-23', language === 'id')}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200">
                <div className="flex items-center gap-2 mb-2">
                  <Timer className="w-4 h-4 text-gray-400" />
                  <p className="text-sm text-gray-500">{t.dashboard.avgDailyCoding}</p>
                </div>
                <p className="font-semibold text-gray-900">{formatMockTime(1, 34)}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-200">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <p className="text-sm text-gray-500">{t.dashboard.totalThisWeek}</p>
                </div>
                <p className="font-semibold text-gray-900">{formatMockTime(7, 51)}</p>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Daily Activity Bar Chart */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Timer className="w-4 h-4 text-gray-500" />
                  <h3 className="font-semibold text-gray-900">{t.dashboard.dailyActivity}</h3>
                </div>
                <WakaTimeBarChart data={mockWakaTimeData} />
              </div>

              {/* Languages Bar */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Code2 className="w-4 h-4 text-gray-500" />
                  <h3 className="font-semibold text-gray-900">{t.dashboard.languagesUsed}</h3>
                </div>
                <LanguageBar languages={mockWakaTimeData.languages} />
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
