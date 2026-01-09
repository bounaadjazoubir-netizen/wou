import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

interface GenerateRequest {
  targetKeyword: string;
  secondaryKeywords?: string[];
  articleType?: 'pillar' | 'cluster' | 'snippet' | 'howto' | 'listicle' | 'comparison' | 'review';
  contentType: 'outline' | 'introduction' | 'section' | 'conclusion' | 'faq' | 'meta-description';
  sectionTitle?: string;
  additionalContext?: string;
  title?: string;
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

    const { targetKeyword, secondaryKeywords, articleType, contentType, sectionTitle, additionalContext, title }: GenerateRequest = await req.json();

    console.log('Generating content for user:', user.id, 'Type:', contentType);

    // Call OnSpace AI
    const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');
    const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');

    if (!baseUrl || !apiKey) {
      throw new Error('OnSpace AI not configured');
    }

    const prompt = buildPrompt(targetKeyword, contentType, sectionTitle, additionalContext, secondaryKeywords, articleType, title);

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
            role: 'system',
            content: 'You are an expert SEO content writer. Create high-quality, engaging content optimized for search engines while maintaining natural readability.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OnSpace AI error: ${errorText}`);
    }

    const data = await response.json();
    const generatedContent = data.choices[0].message.content;

    return new Response(
      JSON.stringify({ content: generatedContent }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Content generation error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Generation failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function buildPrompt(keyword: string, type: string, sectionTitle?: string, context?: string, secondaryKeywords?: string[], articleType?: string, title?: string): string {
  const contextStr = context ? `\n\nAdditional context: ${context}` : '';
  const secondaryStr = secondaryKeywords && secondaryKeywords.length > 0 ? `\n\nSecondary keywords to include naturally: ${secondaryKeywords.join(', ')}` : '';
  const articleTypeStr = articleType ? `\n\nArticle type: ${articleType}` : '';
  
  switch (type) {
    case 'outline':
      return `Create a detailed SEO-optimized article outline for the topic: "${keyword}"${articleTypeStr}

Requirements:
- Main title (H1) with the keyword
- 5-7 section headings (H2) using proper SEO heading hierarchy
- 2-3 subheadings (H3) under each H2
- Brief description of what each section should cover
- Focus on search intent and user value
- Include secondary keywords naturally in headings${secondaryStr}

Format as markdown with proper heading levels (# H1, ## H2, ### H3).${contextStr}`;

    case 'introduction':
      return `Write an engaging introduction (150-200 words) for an article about: "${keyword}"${articleTypeStr}

Requirements:
- Hook the reader in the first sentence
- Include the target keyword naturally
- Address the reader's problem/question
- Preview what the article will cover
- Use active voice and conversational tone${secondaryStr}${contextStr}`;

    case 'section':
      return `Write a comprehensive section for an article about "${keyword}"${articleTypeStr}

Section title: ${sectionTitle || 'Main Content'}

Requirements:
- 200-300 words
- Include the keyword naturally 1-2 times
- Use short paragraphs (2-3 sentences)
- Include specific examples or data points
- End with a transition to the next section
- Use proper HTML semantic headings (<h2>, <h3>, <h4>)${secondaryStr}${contextStr}`;

    case 'conclusion':
      return `Write a compelling conclusion (150-200 words) for an article about: "${keyword}"${articleTypeStr}

Requirements:
- Summarize key takeaways (3-4 bullet points)
- Include the keyword once
- End with a clear call-to-action
- Leave the reader with actionable next steps${secondaryStr}${contextStr}`;

    case 'faq':
      return `Generate a comprehensive FAQ section with JSON-LD Schema markup for: "${keyword}"${articleTypeStr}

Requirements:
- Create 5-8 frequently asked questions related to the topic
- Provide detailed, helpful answers (50-100 words each)
- Include the target keyword and secondary keywords naturally
- Format as HTML with proper semantic markup
- Include valid JSON-LD Schema.org FAQPage markup${secondaryStr}

Provide both:
1. HTML markup with <h2> for section title and <h3> for each question
2. Complete JSON-LD schema code to paste in <head>${contextStr}`;

    case 'meta-description':
      return `Write a compelling SEO meta description for an article about: "${keyword}"${articleTypeStr}

Article Title: ${title || keyword}

Requirements:
- Exactly 150-160 characters (very important)
- Include the target keyword naturally
- Make it compelling and click-worthy
- Clearly describe what the article covers
- Include a benefit or value proposition
- Use active voice${secondaryStr}${contextStr}

Provide ONLY the meta description text, nothing else.`;

    default:
      return `Create SEO-optimized content about: "${keyword}"${articleTypeStr}${secondaryStr}${contextStr}`;
  }
}
