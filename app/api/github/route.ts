import { NextResponse } from 'next/server';
import type {
  GitHubContributionData,
  GitHubActivityStats,
  GitHubLanguageStat,
  GitHubRepository,
  ContributionWeek,
  APISuccessResponse,
  APIErrorResponse,
} from '@/app/lib/types';

// Revalidate every 1 hour (3600 seconds) for ISR
export const revalidate = 3600;

const GITHUB_USERNAME = 'wirashauma';
const GITHUB_GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

const GITHUB_QUERY = `
  query($login: String!) {
    user(login: $login) {
      login
      name
      avatarUrl
      bio
      company
      location
      websiteUrl
      twitterUsername
      followers {
        totalCount
      }
      following {
        totalCount
      }
      repositoriesContributedTo(first: 1) {
        totalCount
      }
      repositories(
        privacy: PUBLIC
        first: 100
        ownerAffiliations: OWNER
        isFork: false
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        totalCount
        nodes {
          name
          description
          url
          stargazerCount
          forkCount
          updatedAt
          primaryLanguage {
            name
            color
          }
        }
      }
      contributionsCollection {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

function computeCalendarStats(
  weeks: ContributionWeek[],
  totalCommits = 0,
  totalPRs = 0,
  totalIssues = 0
): GitHubActivityStats {
  const days = weeks.flatMap((w) => w.contributionDays);
  const total = days.reduce((sum, d) => sum + d.contributionCount, 0);

  // Last 7 recorded days for "This week"
  const last7 = days.slice(-7);
  const thisWeek = last7.reduce((sum, d) => sum + d.contributionCount, 0);

  let bestDay = 0;
  let bestDayDate: string | null = null;
  let longestStreak = 0;
  let runningStreak = 0;

  for (const day of days) {
    if (day.contributionCount > bestDay) {
      bestDay = day.contributionCount;
      bestDayDate = day.date;
    }
    if (day.contributionCount > 0) {
      runningStreak += 1;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
    } else {
      runningStreak = 0;
    }
  }

  // Current streak: count backwards from latest day (allow today to be 0 if yesterday was active)
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].contributionCount > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      continue;
    } else {
      break;
    }
  }

  const averagePerDay = days.length > 0 ? Number((total / days.length).toFixed(1)) : 0;

  return {
    thisWeek,
    bestDay,
    bestDayDate,
    averagePerDay,
    currentStreak,
    longestStreak,
    totalCommits,
    totalPRs,
    totalIssues,
  };
}

function summarizeRepos(nodes: GitHubRepository[]): {
  totalStars: number;
  totalForks: number;
  topLanguages: GitHubLanguageStat[];
  topRepositories: GitHubRepository[];
} {
  let totalStars = 0;
  let totalForks = 0;
  const langMap = new Map<string, { color: string; count: number }>();

  for (const repo of nodes) {
    totalStars += repo.stargazerCount;
    totalForks += repo.forkCount;
    if (repo.primaryLanguage) {
      const existing = langMap.get(repo.primaryLanguage.name);
      if (existing) {
        existing.count += 1;
      } else {
        langMap.set(repo.primaryLanguage.name, {
          color: repo.primaryLanguage.color || '#10b981',
          count: 1,
        });
      }
    }
  }

  const totalLangRepos = Array.from(langMap.values()).reduce((s, v) => s + v.count, 0) || 1;
  const topLanguages: GitHubLanguageStat[] = Array.from(langMap.entries())
    .map(([name, info]) => ({
      name,
      color: info.color,
      count: info.count,
      percent: Math.round((info.count / totalLangRepos) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const topRepositories = [...nodes]
    .sort((a, b) => b.stargazerCount - a.stargazerCount || b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  return { totalStars, totalForks, topLanguages, topRepositories };
}

async function fetchPublicFallback(): Promise<GitHubContributionData> {
  const [userRes, reposRes, contribRes] = await Promise.all([
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { next: { revalidate: 3600 } }),
    fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=100&type=owner`, {
      next: { revalidate: 3600 },
    }),
    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {
      next: { revalidate: 3600 },
    }),
  ]);

  if (!userRes.ok) {
    throw new Error(`Public GitHub API error: ${userRes.status}`);
  }

  const user = await userRes.json();
  const rawRepos = reposRes.ok ? await reposRes.json() : [];
  const contribJson = contribRes.ok ? await contribRes.json() : null;

  const repoNodes: GitHubRepository[] = (Array.isArray(rawRepos) ? rawRepos : [])
    .filter((r: { fork?: boolean }) => !r.fork)
    .map((r: {
      name: string;
      description: string | null;
      html_url: string;
      stargazers_count: number;
      forks_count: number;
      language: string | null;
      pushed_at: string;
    }) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      stargazerCount: r.stargazers_count ?? 0,
      forkCount: r.forks_count ?? 0,
      updatedAt: r.pushed_at ?? '',
      primaryLanguage: r.language ? { name: r.language, color: '#10b981' } : null,
    }));

  const flatDays: { date: string; count: number }[] = Array.isArray(contribJson?.contributions)
    ? contribJson.contributions
    : [];

  const weeks: ContributionWeek[] = [];
  for (let i = 0; i < flatDays.length; i += 7) {
    weeks.push({
      contributionDays: flatDays.slice(i, i + 7).map((d) => ({
        date: d.date,
        contributionCount: d.count,
      })),
    });
  }

  const totalContributions =
    contribJson?.total?.lastYear ?? flatDays.reduce((sum, d) => sum + d.count, 0);

  const { totalStars, totalForks, topLanguages, topRepositories } = summarizeRepos(repoNodes);
  const stats = computeCalendarStats(weeks);

  return {
    user: {
      login: user.login || GITHUB_USERNAME,
      name: user.name || 'Wira Shauma Ardhana',
      avatarUrl: user.avatar_url || '/profile.webp',
      bio: user.bio || undefined,
      company: user.company || undefined,
      location: user.location || undefined,
      websiteUrl: user.blog || undefined,
      twitterUsername: user.twitter_username || undefined,
    },
    totalContributions,
    followers: user.followers ?? 0,
    following: user.following ?? 0,
    publicRepos: user.public_repos ?? repoNodes.length,
    totalStars,
    totalForks,
    repositoriesContributedTo: repoNodes.length,
    stats,
    topLanguages,
    topRepositories,
    contributionCollection: {
      contributionCalendar: {
        totalContributions,
        weeks,
      },
    },
  };
}

export async function GET(): Promise<
  NextResponse<APISuccessResponse<GitHubContributionData> | APIErrorResponse>
> {
  const timestamp = new Date().toISOString();

  try {
    const token = process.env.GITHUB_TOKEN;
    let contributionData: GitHubContributionData | null = null;

    if (token) {
      const response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: GITHUB_QUERY,
          variables: { login: GITHUB_USERNAME },
        }),
        next: { revalidate: 3600 },
      });

      if (response.ok) {
        const data = await response.json();
        const user = data.data?.user;
        if (user && !data.errors) {
          const calendar = user.contributionsCollection.contributionCalendar;
          const repoNodes: GitHubRepository[] = (user.repositories?.nodes ?? []).map(
            (r: GitHubRepository) => ({
              name: r.name,
              description: r.description,
              url: r.url,
              stargazerCount: r.stargazerCount,
              forkCount: r.forkCount,
              updatedAt: r.updatedAt,
              primaryLanguage: r.primaryLanguage,
            })
          );

          const { totalStars, totalForks, topLanguages, topRepositories } = summarizeRepos(repoNodes);
          const stats = computeCalendarStats(
            calendar.weeks,
            user.contributionsCollection.totalCommitContributions,
            user.contributionsCollection.totalPullRequestContributions,
            user.contributionsCollection.totalIssueContributions
          );

          contributionData = {
            user: {
              login: user.login,
              name: user.name,
              avatarUrl: user.avatarUrl,
              bio: user.bio,
              company: user.company,
              location: user.location,
              websiteUrl: user.websiteUrl,
              twitterUsername: user.twitterUsername,
            },
            totalContributions: calendar.totalContributions,
            followers: user.followers.totalCount,
            following: user.following.totalCount,
            publicRepos: user.repositories.totalCount,
            totalStars,
            totalForks,
            repositoriesContributedTo: user.repositoriesContributedTo.totalCount,
            stats,
            topLanguages,
            topRepositories,
            contributionCollection: {
              contributionCalendar: calendar,
            },
          };
        }
      }
    }

    if (!contributionData) {
      contributionData = await fetchPublicFallback();
    }

    return NextResponse.json(
      {
        data: contributionData,
        timestamp,
      } as APISuccessResponse<GitHubContributionData>,
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch (error) {
    console.error('GitHub API route error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp,
      } as APIErrorResponse,
      { status: 500 }
    );
  }
}
