import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  BarChart3, 
  FileText, 
  TrendingUp, 
  Book, 
  Image,
  AlertCircle,
  CheckCircle2,
  Brain
} from 'lucide-react';
import { SEOAnalysis } from '../../types';

interface SEOScorePanelProps {
  analysis: SEOAnalysis;
}

export default function SEOScorePanel({ analysis }: SEOScorePanelProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-50 border-green-200';
    if (score >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  const topKeywords = Object.entries(analysis.keywordDensity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <Card className={`border-2 ${getScoreBg(analysis.seoScore)}`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="w-5 h-5" />
            SEO Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`text-5xl font-bold ${getScoreColor(analysis.seoScore)} mb-2`}>
            {analysis.seoScore}/100
          </div>
          <Progress value={analysis.seoScore} className="h-2 mb-2" />
          <p className="text-sm text-gray-600">
            {analysis.seoScore >= 80 && 'Excellent optimization'}
            {analysis.seoScore >= 60 && analysis.seoScore < 80 && 'Good, but can improve'}
            {analysis.seoScore < 60 && 'Needs optimization'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Book className="w-5 h-5" />
            Readability Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`text-3xl font-bold ${getScoreColor(analysis.readabilityScore)} mb-2`}>
            {analysis.readabilityScore}/100
          </div>
          <Progress value={analysis.readabilityScore} className="h-2 mb-2" />
          <p className="text-xs text-gray-500">
            {analysis.readabilityScore >= 60 && 'Easy to read'}
            {analysis.readabilityScore >= 30 && analysis.readabilityScore < 60 && 'Average difficulty'}
            {analysis.readabilityScore < 30 && 'Difficult to read'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5" />
            Content Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Words</span>
            <Badge variant="secondary">{analysis.stats.wordCount}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Paragraphs</span>
            <Badge variant="secondary">{analysis.stats.paragraphCount}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Headings</span>
            <Badge variant="secondary">{analysis.stats.headingCount}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Images</span>
            <Badge variant="secondary">{analysis.stats.imageCount}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="w-5 h-5" />
            Top Keywords
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {topKeywords.map(([keyword, density]) => (
            <div key={keyword} className="flex justify-between items-center">
              <span className="text-sm text-gray-700 truncate flex-1">{keyword}</span>
              <Badge variant="outline" className="ml-2">
                {density}%
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {analysis.suggestions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Brain className="w-5 h-5 text-emerald-600" />
              AI Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {analysis.suggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start space-x-2 text-sm p-2 bg-emerald-50 rounded-lg border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">{suggestion}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
