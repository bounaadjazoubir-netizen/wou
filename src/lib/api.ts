import { supabase } from '../lib/supabase';
import { Article, SEOAnalysis, KeywordResearchResult, KeywordCluster } from '../types';
import { FunctionsHttpError } from '@supabase/supabase-js';

export const articleService = {
  async getAll(): Promise<Article[]> {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  },

  async getById(id: string): Promise<Article | null> {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async create(article: Partial<Article>): Promise<Article> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('articles')
      .insert({
        ...article,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async update(id: string, updates: Partial<Article>): Promise<Article> {
    const { data, error } = await supabase
      .from('articles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', id);

    if (error) throw new Error(error.message);
  },

  async analyzeSEO(content: string, targetKeyword: string, title: string): Promise<SEOAnalysis> {
    const { data, error } = await supabase.functions.invoke('analyze-seo', {
      body: { content, targetKeyword, title },
    });

    if (error) {
      let errorMessage = error.message;
      if (error instanceof FunctionsHttpError) {
        try {
          const statusCode = error.context?.status ?? 500;
          const textContent = await error.context?.text();
          errorMessage = `[Code: ${statusCode}] ${textContent || error.message || 'Unknown error'}`;
        } catch {
          errorMessage = `${error.message || 'Failed to analyze SEO'}`;
        }
      }
      throw new Error(errorMessage);
    }

    return data;
  },
};

export const aiService = {
  async generateContent(
    targetKeyword: string,
    contentType: 'outline' | 'introduction' | 'section' | 'conclusion' | 'faq' | 'meta-description',
    sectionTitle?: string,
    additionalContext?: string,
    secondaryKeywords?: string[],
    articleType?: string,
    title?: string
  ): Promise<string> {
    const { data, error } = await supabase.functions.invoke('generate-content', {
      body: { targetKeyword, contentType, sectionTitle, additionalContext, secondaryKeywords, articleType, title },
    });

    if (error) {
      let errorMessage = error.message;
      if (error instanceof FunctionsHttpError) {
        try {
          const statusCode = error.context?.status ?? 500;
          const textContent = await error.context?.text();
          errorMessage = `[Code: ${statusCode}] ${textContent || error.message || 'Unknown error'}`;
        } catch {
          errorMessage = `${error.message || 'Failed to generate content'}`;
        }
      }
      throw new Error(errorMessage);
    }

    return data.content;
  },

  async generateImage(prompt: string): Promise<string> {
    const { data, error } = await supabase.functions.invoke('generate-image', {
      body: { prompt },
    });

    if (error) {
      let errorMessage = error.message;
      if (error instanceof FunctionsHttpError) {
        try {
          const statusCode = error.context?.status ?? 500;
          const textContent = await error.context?.text();
          errorMessage = `[Code: ${statusCode}] ${textContent || error.message || 'Unknown error'}`;
        } catch {
          errorMessage = `${error.message || 'Failed to generate image'}`;
        }
      }
      throw new Error(errorMessage);
    }

    return data.imageUrl;
  },
};

export const keywordService = {
  async research(seedKeyword: string): Promise<{ results: KeywordResearchResult[], clusters: KeywordCluster }> {
    const { data, error } = await supabase.functions.invoke('research-keywords', {
      body: { seedKeyword },
    });

    if (error) {
      let errorMessage = error.message;
      if (error instanceof FunctionsHttpError) {
        try {
          const statusCode = error.context?.status ?? 500;
          const textContent = await error.context?.text();
          errorMessage = `[Code: ${statusCode}] ${textContent || error.message || 'Unknown error'}`;
        } catch {
          errorMessage = `${error.message || 'Failed to research keywords'}`;
        }
      }
      throw new Error(errorMessage);
    }

    return data;
  },

  async save(keyword: string, searchVolume: number, difficulty: number, relatedKeywords: string[]): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('keywords')
      .insert({
        user_id: user.id,
        keyword,
        search_volume: searchVolume,
        difficulty,
        related_keywords: relatedKeywords,
      });

    if (error) throw new Error(error.message);
  },

  async getSaved() {
    const { data, error } = await supabase
      .from('keywords')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  },
};
