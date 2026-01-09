import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { keywordService } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { useToast } from '../hooks/use-toast';
import { Search, TrendingUp, BarChart3, Loader2, Bookmark, Network, Copy, Check } from 'lucide-react';
import { KeywordResearchResult, KeywordCluster } from '../types';

export default function Keywords() {
  const [seedKeyword, setSeedKeyword] = useState('');
  const [results, setResults] = useState<KeywordResearchResult[]>([]);
  const [clusters, setClusters] = useState<KeywordCluster>({});
  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);
  const [copiedCluster, setCopiedCluster] = useState<string | null>(null);
  const { toast } = useToast();

  const researchMutation = useMutation({
    mutationFn: (keyword: string) => keywordService.research(keyword),
    onSuccess: (data) => {
      setResults(data.results);
      setClusters(data.clusters);
      toast({
        title: 'Research complete',
        description: `Found ${data.results.length} related keywords`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Research failed',
        description: error.message,
      });
    },
  });

  const handleResearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seedKeyword.trim()) return;
    researchMutation.mutate(seedKeyword);
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 30) return 'bg-green-100 text-green-800';
    if (difficulty < 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty < 30) return 'Easy';
    if (difficulty < 60) return 'Medium';
    return 'Hard';
  };

  const handleCopyKeyword = (keyword: string) => {
    navigator.clipboard.writeText(keyword);
    setCopiedKeyword(keyword);
    setTimeout(() => setCopiedKeyword(null), 2000);
    toast({
      title: 'Copied',
      description: 'Keyword copied to clipboard',
    });
  };

  const handleCopyCluster = (clusterName: string, keywords: string[]) => {
    const text = keywords.join(', ');
    navigator.clipboard.writeText(text);
    setCopiedCluster(clusterName);
    setTimeout(() => setCopiedCluster(null), 2000);
    toast({
      title: 'Copied',
      description: `${keywords.length} keywords copied`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Keyword Research</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">Discover high-value keywords with AI-powered clustering</p>
      </div>

      <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            Research Keywords
          </CardTitle>
          <CardDescription>
            Enter a seed keyword to discover related terms and semantic clusters
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleResearch} className="flex flex-col sm:flex-row gap-2">
            <Input
              value={seedKeyword}
              onChange={(e) => setSeedKeyword(e.target.value)}
              placeholder="e.g., content marketing, SEO tools..."
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={researchMutation.isPending}
              className="gap-2 w-full sm:w-auto"
            >
              {researchMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Researching...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Research
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {Object.keys(clusters).length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Network className="w-5 h-5" />
                Semantic Clusters
              </CardTitle>
            </div>
            <CardDescription>
              Related keywords grouped by topic and intent
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Object.entries(clusters).map(([clusterName, keywords]) => (
                <div
                  key={clusterName}
                  className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      {clusterName}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyCluster(clusterName, keywords)}
                      className="h-8 px-2"
                    >
                      {copiedCluster === clusterName ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {keywords.map((keyword) => (
                      <Badge key={keyword} variant="secondary" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Keyword Results
            </CardTitle>
            <CardDescription>
              {results.length} keywords sorted by search volume
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results.map((result, index) => (
                <div
                  key={`${result.keyword}-${index}`}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-emerald-300 hover:shadow-sm transition-all group gap-3"
                >
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <div className="font-medium text-gray-900 break-words">{result.keyword}</div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopyKeyword(result.keyword)}
                        className="h-6 px-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {copiedKeyword === result.keyword ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm">
                      <span className="text-gray-600 flex items-center gap-1">
                        <Search className="w-3 h-3" />
                        {result.searchVolume.toLocaleString()} searches/mo
                      </span>
                      <Badge className={getDifficultyColor(result.difficulty)}>
                        {getDifficultyLabel(result.difficulty)}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 self-end sm:self-auto">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        {result.difficulty}
                      </div>
                      <div className="text-xs text-gray-500">Difficulty</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {results.length === 0 && !researchMutation.isPending && (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No keywords yet</h3>
            <p className="text-gray-500 mb-6">
              Enter a seed keyword above to discover related terms and opportunities
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {['content marketing', 'SEO tools', 'digital marketing', 'social media'].map((example) => (
                <Button
                  key={example}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSeedKeyword(example);
                    researchMutation.mutate(example);
                  }}
                >
                  Try: {example}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
