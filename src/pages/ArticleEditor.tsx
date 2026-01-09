import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { articleService, aiService } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { useToast } from '../hooks/use-toast';
import { 
  Save, 
  Sparkles, 
  BarChart3, 
  ArrowLeft,
  Loader2,
  FileText,
  Download,
  Copy,
  FileCode,
  Image as ImageIcon
} from 'lucide-react';
import { SEOAnalysis, ContentFormat } from '../types';
import SEOScorePanel from '../components/features/SEOScorePanel';
import AIGeneratorModal from '../components/features/AIGeneratorModal';

export default function ArticleEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isNew = id === 'new';

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [targetKeyword, setTargetKeyword] = useState('');
  const [analysis, setAnalysis] = useState<SEOAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatingMeta, setGeneratingMeta] = useState(false);

  const { data: article, isLoading } = useQuery({
    queryKey: ['article', id],
    queryFn: () => articleService.getById(id!),
    enabled: !isNew,
  });

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setContent(article.content);
      setMetaDescription(article.meta_description || '');
      setTargetKeyword(article.target_keyword || '');
      if (article.seo_score > 0) {
        setAnalysis({
          seoScore: article.seo_score,
          readabilityScore: article.readability_score,
          keywordDensity: article.keyword_density,
          suggestions: article.suggestions,
          stats: {
            wordCount: article.content.split(/\s+/).length,
            paragraphCount: article.content.split(/\n\n+/).length,
            headingCount: (article.content.match(/^#{1,6}\s+.+$/gm) || []).length,
            imageCount: (article.content.match(/!\[.*?\]\(.*?\)/g) || []).length,
          }
        });
      }
    }
  }, [article]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const data = {
        title,
        content,
        meta_description: metaDescription,
        target_keyword: targetKeyword,
        seo_score: analysis?.seoScore || 0,
        readability_score: analysis?.readabilityScore || 0,
        keyword_density: analysis?.keywordDensity || {},
        suggestions: analysis?.suggestions || [],
      };

      if (isNew) {
        return await articleService.create(data);
      } else {
        return await articleService.update(id!, data);
      }
    },
    onSuccess: (data) => {
      toast({
        title: 'Article saved',
        description: 'Your changes have been saved successfully',
      });
      if (isNew) {
        navigate(`/dashboard/articles/${data.id}`);
      }
    },
    onError: (error: any) => {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message,
      });
    },
  });

  const handleAnalyzeSEO = async () => {
    if (!content || !targetKeyword || !title) {
      toast({
        variant: 'destructive',
        title: 'Missing information',
        description: 'Please fill in title, content, and target keyword',
      });
      return;
    }

    setAnalyzing(true);
    try {
      const result = await articleService.analyzeSEO(content, targetKeyword, title);
      setAnalysis(result);
      toast({
        title: 'Analysis complete',
        description: `SEO Score: ${result.seoScore}/100`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Analysis failed',
        description: error.message,
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAIGenerate = (generatedContent: string) => {
    setContent(prev => prev ? `${prev}\n\n${generatedContent}` : generatedContent);
    setShowAIModal(false);
  };

  const handleGenerateMeta = async () => {
    if (!title && !targetKeyword) {
      toast({
        variant: 'destructive',
        title: 'Missing information',
        description: 'Please provide a title or target keyword',
      });
      return;
    }

    setGeneratingMeta(true);
    try {
      const metaDesc = await aiService.generateContent(
        targetKeyword || title,
        'meta-description',
        undefined,
        undefined,
        undefined,
        undefined,
        title
      );
      setMetaDescription(metaDesc.trim());
      
      toast({
        title: 'Meta description generated',
        description: 'AI-generated meta description added',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Generation failed',
        description: error.message,
      });
    } finally {
      setGeneratingMeta(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!title && !targetKeyword) {
      toast({
        variant: 'destructive',
        title: 'Missing information',
        description: 'Please provide a title or target keyword',
      });
      return;
    }

    setGeneratingImage(true);
    try {
      const prompt = title || targetKeyword;
      const imageUrl = await aiService.generateImage(prompt);
      
      // Insert image markdown at cursor position or end of content
      const imageMarkdown = `\n\n![${prompt}](${imageUrl})\n\n`;
      setContent(prev => prev + imageMarkdown);
      
      toast({
        title: 'Image generated',
        description: 'AI-generated image added to content',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Image generation failed',
        description: error.message,
      });
    } finally {
      setGeneratingImage(false);
    }
  };

  const convertMarkdownToHTML = (markdown: string): string => {
    let html = markdown;
    
    // Convert headings
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
    
    // Convert bold
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    
    // Convert italic
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    
    // Convert links
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
    
    // Convert images
    html = html.replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" />');
    
    // Convert paragraphs
    html = html.split('\n\n').map(para => {
      if (para.trim() && !para.startsWith('<')) {
        return `<p>${para}</p>`;
      }
      return para;
    }).join('\n\n');
    
    return html;
  };

  const handleExport = (format: ContentFormat) => {
    const exportContent = format === 'html' ? convertMarkdownToHTML(content) : content;
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'article'}.${format === 'html' ? 'html' : 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Content exported',
      description: `Downloaded as ${format.toUpperCase()} file`,
    });
  };

  const handleCopy = (format: ContentFormat) => {
    const copyContent = format === 'html' ? convertMarkdownToHTML(content) : content;
    navigator.clipboard.writeText(copyContent);
    
    toast({
      title: 'Copied to clipboard',
      description: `Content copied as ${format.toUpperCase()}`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/dashboard/articles')} size="sm">
            <ArrowLeft className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              {isNew ? 'New Article' : 'Edit Article'}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={handleGenerateImage}
            disabled={generatingImage}
            size="sm"
            className="gap-1 sm:gap-2"
          >
            {generatingImage ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Generating...</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-4 h-4" />
                <span className="hidden sm:inline">AI Image</span>
              </>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowAIModal(true)}
            size="sm"
            className="gap-1 sm:gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">AI Content</span>
          </Button>
          <Button
            variant="outline"
            onClick={handleAnalyzeSEO}
            disabled={analyzing}
            size="sm"
            className="gap-1 sm:gap-2"
          >
            {analyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <BarChart3 className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Analyze</span>
          </Button>
          <div className="hidden sm:flex items-center gap-1 border-l pl-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCopy('text')}
              title="Copy as Text"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCopy('html')}
              title="Copy as HTML"
            >
              <FileCode className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleExport('text')}
              title="Download as TXT"
            >
              <Download className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleExport('html')}
              title="Download as HTML"
            >
              <FileCode className="w-4 h-4" />
              <Download className="w-3 h-3 -ml-1" />
            </Button>
          </div>
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            size="sm"
            className="gap-1 sm:gap-2"
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">{saveMutation.isPending ? 'Saving...' : 'Save'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Article Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter article title"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="keyword">Target Keyword</Label>
                <Input
                  id="keyword"
                  value={targetKeyword}
                  onChange={(e) => setTargetKeyword(e.target.value)}
                  placeholder="e.g., SEO optimization"
                  className="mt-1"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="meta">Meta Description</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleGenerateMeta}
                    disabled={generatingMeta || (!title && !targetKeyword)}
                    className="h-auto py-1 px-2 text-xs gap-1"
                  >
                    {generatingMeta ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3" />
                        AI Generate
                      </>
                    )}
                  </Button>
                </div>
                <Textarea
                  id="meta"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Brief description for search engines (150-160 characters)"
                  rows={2}
                  className="mt-1"
                />
                <p className={`text-xs mt-1 ${
                  metaDescription.length >= 150 && metaDescription.length <= 160
                    ? 'text-green-600'
                    : metaDescription.length > 160
                    ? 'text-red-600'
                    : 'text-gray-500'
                }`}>
                  {metaDescription.length}/160 characters
                  {metaDescription.length >= 150 && metaDescription.length <= 160 && ' ✓ Optimal'}
                  {metaDescription.length > 160 && ' ⚠ Too long'}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="content">Content</Label>
                  <span className="text-xs text-gray-500">
                    {content.split(/\s+/).filter(w => w.length > 0).length} words
                  </span>
                </div>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your article content here... (supports Markdown)"
                  rows={20}
                  className="mt-1 font-mono text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {analysis ? (
            <SEOScorePanel analysis={analysis} />
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-medium text-gray-900 mb-2">No Analysis Yet</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Fill in your content and click Analyze SEO to get insights
                </p>
                <Button
                  onClick={handleAnalyzeSEO}
                  disabled={!content || !targetKeyword || analyzing}
                  variant="outline"
                  size="sm"
                >
                  {analyzing ? 'Analyzing...' : 'Run Analysis'}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <AIGeneratorModal
        open={showAIModal}
        onClose={() => setShowAIModal(false)}
        onGenerate={handleAIGenerate}
        targetKeyword={targetKeyword}
      />
    </div>
  );
}
