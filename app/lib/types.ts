/**
 * GitHub GraphQL API Response Types
 */

export interface GitHubUser {
  login: string;
  name: string;
  avatarUrl: string;
  bio?: string;
  company?: string;
  location?: string;
  websiteUrl?: string;
  twitterUsername?: string;
}

export interface ContributionDay {
  date: string;
  contributionCount: number;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface ContributionCalendar {
  totalContributions: number;
  weeks: ContributionWeek[];
}

export interface ContributionCollection {
  contributionCalendar: ContributionCalendar;
}

export interface GitHubRepository {
  name: string;
  description: string | null;
  url: string;
  stargazerCount: number;
  forkCount: number;
  primaryLanguage: {
    name: string;
    color: string;
  } | null;
  updatedAt: string;
}

export interface GitHubLanguageStat {
  name: string;
  color: string;
  count: number;
  percent: number;
}

export interface GitHubActivityStats {
  thisWeek: number;
  bestDay: number;
  bestDayDate: string | null;
  averagePerDay: number;
  currentStreak: number;
  longestStreak: number;
  totalCommits: number;
  totalPRs: number;
  totalIssues: number;
}

export interface GitHubContributionData {
  user: GitHubUser;
  totalContributions: number;
  followers: number;
  following: number;
  publicRepos?: number;
  totalStars?: number;
  totalForks?: number;
  repositoriesContributedTo?: number;
  stats?: GitHubActivityStats;
  topLanguages?: GitHubLanguageStat[];
  topRepositories?: GitHubRepository[];
  contributionCollection: ContributionCollection;
}

/**
 * API Response Types
 */

export interface APISuccessResponse<T> {
  data: T;
  timestamp: string;
}

export interface APIErrorResponse {
  error: string;
  details?: unknown;
  timestamp: string;
}

/**
 * Component Props Types
 */

export interface GitHubCardProps {
  isLoading?: boolean;
  isError?: boolean;
  data?: GitHubContributionData;
}

export interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
  rounded?: boolean;
}
