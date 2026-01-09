export interface AuthUser {
  id: string;
  email: string;
  username: string;
  avatar?: string;
}

export interface Article {
  id: string;
  user_id: string;
  title: string;
  content: string;
  meta_description?: string;
  target_keyword?: string;
  seo_score: number;
  readability_score: number;
  keyword_density: Record<string, number>;
  suggestions: string[];
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface Keyword {
  id: string;
  user_id: string;
  keyword: string;
  search_volume: number;
  difficulty: number;
  related_keywords: string[];
  created_at: string;
}

export interface SEOAnalysis {
  seoScore: number;
  readabilityScore: number;
  keywordDensity: Record<string, number>;
  suggestions: string[];
  stats: {
    wordCount: number;
    paragraphCount: number;
    headingCount: number;
    imageCount: number;
  };
}

export interface KeywordResearchResult {
  keyword: string;
  searchVolume: number;
  difficulty: number;
  relatedKeywords: string[];
}

export interface KeywordCluster {
  [clusterName: string]: string[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

export type ArticleType = 'pillar' | 'cluster' | 'snippet' | 'howto' | 'listicle' | 'comparison' | 'review';

export type ContentFormat = 'text' | 'html';
