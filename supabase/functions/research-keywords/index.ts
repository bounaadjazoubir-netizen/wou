import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

interface KeywordResearchRequest {
  seedKeyword: string;
}

interface KeywordResult {
  keyword: string;
  searchVolume: number;
  difficulty: number;
  relatedKeywords: string[];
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

    const { seedKeyword }: KeywordResearchRequest = await req.json();

    console.log('Researching keywords for user:', user.id, 'Seed:', seedKeyword);

    // Use AI to generate related keywords
    const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');
    const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');

    if (!baseUrl || !apiKey) {
      throw new Error('OnSpace AI not configured');
    }

    const prompt = `As an SEO expert, analyze the keyword "${seedKeyword}" and provide:

1. 15 closely related keywords and variations
2. 10 long-tail keywords (3-5 words)
3. 5 question-based keywords
4. Group them into semantic clusters

Format your response as JSON with this structure:
{
  "primary": ["keyword1", "keyword2", ...],
  "longTail": ["long tail keyword 1", ...],
  "questions": ["question keyword 1", ...],
  "clusters": {
    "cluster_name_1": ["keyword1", "keyword2"],
    "cluster_name_2": ["keyword3", "keyword4"]
  }
}`;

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
        temperature: 0.5,
        max_tokens: 1500
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OnSpace AI error: ${errorText}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    // Parse JSON from AI response
    let keywordData;
    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      keywordData = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponse);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Fallback to basic keyword generation
      keywordData = generateFallbackKeywords(seedKeyword);
    }

    // Simulate search volume and difficulty (in production, use real API)
    const results: KeywordResult[] = [];
    
    // Process all keywords and assign estimated metrics
    const allKeywords = [
      ...keywordData.primary || [],
      ...keywordData.longTail || [],
      ...keywordData.questions || []
    ];

    allKeywords.forEach(keyword => {
      // Simulate metrics based on keyword characteristics
      const wordCount = keyword.split(' ').length;
      const baseVolume = Math.floor(Math.random() * 5000) + 100;
      const searchVolume = wordCount > 3 ? Math.floor(baseVolume * 0.3) : baseVolume;
      const difficulty = wordCount > 3 ? Math.floor(Math.random() * 40) + 10 : Math.floor(Math.random() * 60) + 30;

      results.push({
        keyword,
        searchVolume,
        difficulty,
        relatedKeywords: []
      });
    });

    // Sort by search volume
    results.sort((a, b) => b.searchVolume - a.searchVolume);

    return new Response(
      JSON.stringify({
        results: results.slice(0, 30),
        clusters: keywordData.clusters || {}
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Keyword research error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Research failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateFallbackKeywords(seed: string) {
  const variations = [
    `${seed} guide`,
    `${seed} tips`,
    `how to ${seed}`,
    `best ${seed}`,
    `${seed} tutorial`,
    `${seed} examples`,
    `${seed} for beginners`,
    `${seed} strategies`,
    `${seed} tools`,
    `what is ${seed}`
  ];

  return {
    primary: variations.slice(0, 5),
    longTail: variations.slice(5, 8),
    questions: variations.slice(8, 10),
    clusters: {
      'How-to': variations.filter(k => k.includes('how to')),
      'Informational': variations.filter(k => k.includes('what') || k.includes('guide'))
    }
  };
}
