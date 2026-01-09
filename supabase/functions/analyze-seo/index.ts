import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

interface AnalysisRequest {
  content: string;
  targetKeyword: string;
  title: string;
}

interface SEOAnalysis {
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

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Get user from JWT
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { content, targetKeyword, title }: AnalysisRequest = await req.json();

    console.log('Analyzing SEO for user:', user.id);

    // Perform SEO analysis
    const analysis = await analyzeSEO(content, targetKeyword, title);

    return new Response(
      JSON.stringify(analysis),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('SEO analysis error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Analysis failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function analyzeSEO(content: string, targetKeyword: string, title: string): Promise<SEOAnalysis> {
  const text = content.toLowerCase();
  const keyword = targetKeyword.toLowerCase();
  
  // Basic stats
  const words = content.split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  const paragraphs = content.split(/\n\n+/).filter(p => p.trim().length > 0);
  const paragraphCount = paragraphs.length;
  
  // Count headings (markdown format)
  const headingMatches = content.match(/^#{1,6}\s+.+$/gm) || [];
  const headingCount = headingMatches.length;
  
  // Count images (markdown format)
  const imageMatches = content.match(/!\[.*?\]\(.*?\)/g) || [];
  const imageCount = imageMatches.length;
  
  // Keyword density calculation
  const keywordDensity: Record<string, number> = {};
  const keywordOccurrences = (text.match(new RegExp(keyword, 'g')) || []).length;
  const density = (keywordOccurrences / wordCount) * 100;
  keywordDensity[targetKeyword] = parseFloat(density.toFixed(2));
  
  // Extract top keywords (simple frequency analysis)
  const stopWords = new Set(['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their']);
  
  const wordFreq: Record<string, number> = {};
  words.forEach(word => {
    const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
    if (cleaned.length > 3 && !stopWords.has(cleaned)) {
      wordFreq[cleaned] = (wordFreq[cleaned] || 0) + 1;
    }
  });
  
  const topKeywords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .reduce((acc, [word, count]) => {
      acc[word] = parseFloat(((count / wordCount) * 100).toFixed(2));
      return acc;
    }, {} as Record<string, number>);
  
  Object.assign(keywordDensity, topKeywords);
  
  // Calculate sentences for readability analysis
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = Math.max(sentences.length, 1);
  const avgWordsPerSentence = wordCount / sentenceCount;
  
  // Calculate Readability Score (Flesch Reading Ease approximation)
  const totalSyllables = estimateSyllables(words.join(' '));
  const avgSyllablesPerWord = totalSyllables / Math.max(wordCount, 1);
  const avgSentenceLength = wordCount / sentenceCount;
  
  const fleschScore = Math.max(0, Math.min(100,
    206.835 - 1.015 * avgSentenceLength - 84.6 * avgSyllablesPerWord
  ));
  const readabilityScore = Math.round(fleschScore);
  
  // Generate AI-powered suggestions
  let suggestions: string[] = [];
  
  try {
    const aiSuggestions = await generateAISuggestions(content, targetKeyword, {
      wordCount,
      headingCount,
      imageCount,
      keywordDensity: density,
      avgWordsPerSentence
    });
    suggestions = aiSuggestions;
  } catch (error) {
    console.error('AI suggestions failed, using rule-based:', error);
    // Fallback to rule-based suggestions
    suggestions = generateBasicSuggestions(wordCount, density, targetKeyword, title, headingCount, imageCount, paragraphCount, avgWordsPerSentence);
  }
  
  // Calculate SEO Score (0-100)
  let seoScore = 0;
  
  // Word count score (max 20 points)
  if (wordCount >= 800) seoScore += 20;
  else if (wordCount >= 500) seoScore += 15;
  else if (wordCount >= 300) seoScore += 10;
  else seoScore += 5;
  
  // Keyword optimization (max 25 points)
  if (density >= 1 && density <= 2) seoScore += 25;
  else if (density >= 0.5 && density < 1) seoScore += 15;
  else if (density > 2 && density <= 3) seoScore += 10;
  else seoScore += 5;
  
  // Title optimization (max 15 points)
  if (title.toLowerCase().includes(keyword)) seoScore += 15;
  
  // Structure score (max 20 points)
  if (headingCount >= 5) seoScore += 20;
  else if (headingCount >= 3) seoScore += 15;
  else if (headingCount >= 1) seoScore += 10;
  else seoScore += 5;
  
  // Media score (max 10 points)
  if (imageCount >= 3) seoScore += 10;
  else if (imageCount >= 1) seoScore += 5;
  
  // Readability score (max 10 points)
  if (avgWordsPerSentence <= 20) seoScore += 10;
  else if (avgWordsPerSentence <= 25) seoScore += 5;
  
  return {
    seoScore,
    readabilityScore,
    keywordDensity,
    suggestions,
    stats: {
      wordCount,
      paragraphCount,
      headingCount,
      imageCount
    }
  };
}

function estimateSyllables(text: string): number {
  const words = text.toLowerCase().split(/\s+/);
  let syllables = 0;
  
  words.forEach(word => {
    const cleaned = word.replace(/[^a-z]/g, '');
    if (cleaned.length === 0) return;
    
    // Simple syllable estimation
    const vowels = cleaned.match(/[aeiouy]+/g);
    syllables += vowels ? vowels.length : 1;
    
    // Adjust for silent e
    if (cleaned.endsWith('e')) syllables--;
    if (syllables === 0) syllables = 1;
  });
  
  return syllables;
}

function generateBasicSuggestions(
  wordCount: number,
  density: number,
  targetKeyword: string,
  title: string,
  headingCount: number,
  imageCount: number,
  paragraphCount: number,
  avgWordsPerSentence: number
): string[] {
  const suggestions: string[] = [];
  const keyword = targetKeyword.toLowerCase();
  
  if (wordCount < 300) {
    suggestions.push('Content is too short. Aim for at least 500 words for better SEO.');
  } else if (wordCount < 500) {
    suggestions.push('Consider adding more content. 800-1500 words is ideal for SEO.');
  }
  
  if (density === 0) {
    suggestions.push(`Target keyword "${targetKeyword}" not found in content. Include it naturally.`);
  } else if (density < 0.5) {
    suggestions.push(`Keyword density is low (${density.toFixed(2)}%). Aim for 1-2%.`);
  } else if (density > 3) {
    suggestions.push(`Keyword density is too high (${density.toFixed(2)}%). Reduce to avoid keyword stuffing.`);
  }
  
  if (!title.toLowerCase().includes(keyword)) {
    suggestions.push('Include target keyword in the title for better SEO.');
  }
  
  if (headingCount === 0) {
    suggestions.push('Add headings (H1, H2, H3) to improve content structure.');
  } else if (headingCount < 3) {
    suggestions.push('Add more subheadings to break up content and improve readability.');
  }
  
  if (imageCount === 0) {
    suggestions.push('Add relevant images to enhance user engagement.');
  }
  
  if (paragraphCount > 0 && wordCount / paragraphCount > 100) {
    suggestions.push('Some paragraphs are too long. Break them into smaller chunks.');
  }
  
  if (avgWordsPerSentence > 25) {
    suggestions.push('Sentences are too long. Simplify for better readability.');
  }
  
  return suggestions;
}

async function generateAISuggestions(
  content: string,
  targetKeyword: string,
  stats: {
    wordCount: number;
    headingCount: number;
    imageCount: number;
    keywordDensity: number;
    avgWordsPerSentence: number;
  }
): Promise<string[]> {
  const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');
  const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');

  if (!baseUrl || !apiKey) {
    throw new Error('OnSpace AI not configured');
  }

  const prompt = `As an SEO expert, analyze this content and provide 5-8 specific, actionable SEO improvement suggestions.

Target Keyword: "${targetKeyword}"

Current Stats:
- Word count: ${stats.wordCount}
- Headings: ${stats.headingCount}
- Images: ${stats.imageCount}
- Keyword density: ${stats.keywordDensity.toFixed(2)}%
- Avg words per sentence: ${stats.avgWordsPerSentence.toFixed(1)}

Content preview (first 500 chars):
${content.substring(0, 500)}...

Provide specific suggestions for:
1. Keyword optimization (placement, density, LSI keywords)
2. Content structure (headings, sections, formatting)
3. Readability improvements
4. On-page SEO elements
5. User engagement enhancements

Format as a JSON array of strings. Each suggestion should be one clear, actionable sentence.`;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'google/gemini-3-flash-preview',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 800
    })
  });

  if (!response.ok) {
    throw new Error(`AI request failed: ${response.status}`);
  }

  const data = await response.json();
  const aiResponse = data.choices[0].message.content;

  // Parse JSON array from AI response
  try {
    const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
    const suggestions = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponse);
    return Array.isArray(suggestions) ? suggestions.slice(0, 8) : [];
  } catch (parseError) {
    console.error('Failed to parse AI suggestions:', parseError);
    // Try to extract suggestions from text format
    const lines = aiResponse.split('\n').filter((line: string) => line.trim().length > 10);
    return lines.slice(0, 8).map((line: string) => line.replace(/^[-*\d.]+\s*/, '').trim());
  }
}
