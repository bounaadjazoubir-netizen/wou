import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useToast } from '../../hooks/use-toast';
import { aiService } from '../../lib/api';
import { ArticleType } from '../../types';
import { Loader2, Sparkles, FileText, List, Type, CheckCircle, HelpCircle, X } from 'lucide-react';

interface AIGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onGenerate: (content: string) => void;
  targetKeyword: string;
}

export default function AIGeneratorModal({
  open,
  onClose,
  targetKeyword,
  onGenerate,
}: AIGeneratorModalProps) {
  const [contentType, setContentType] = useState<'outline' | 'introduction' | 'section' | 'conclusion' | 'faq'>('outline');
  const [articleType, setArticleType] = useState<ArticleType>('pillar');
  const [secondaryKeywords, setSecondaryKeywords] = useState<string[]>([]);
  const [secondaryInput, setSecondaryInput] = useState('');
  const [sectionTitle, setSectionTitle] = useState('');
  const [additionalContext, setAdditionalContext] = useState('');
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!targetKeyword) {
      toast({
        variant: 'destructive',
        title: 'Missing keyword',
        description: 'Please set a target keyword first',
      });
      return;
    }

    setGenerating(true);
    try {
      const content = await aiService.generateContent(
        targetKeyword,
        contentType,
        sectionTitle || undefined,
        additionalContext || undefined,
        secondaryKeywords.length > 0 ? secondaryKeywords : undefined,
        articleType
      );
      onGenerate(content);
      toast({
        title: 'Content generated',
        description: 'AI-generated content added to your article',
      });
      setAdditionalContext('');
      setSectionTitle('');
      setSecondaryInput('');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Generation failed',
        description: error.message,
      });
    } finally {
      setGenerating(false);
    }
  };

  const contentTypes = [
    {
      id: 'outline' as const,
      label: 'Article Outline',
      icon: List,
      description: 'Complete structure with SEO headings',
    },
    {
      id: 'introduction' as const,
      label: 'Introduction',
      icon: Type,
      description: 'Engaging opening paragraph',
    },
    {
      id: 'section' as const,
      label: 'Content Section',
      icon: FileText,
      description: 'Detailed section with HTML headings',
    },
    {
      id: 'conclusion' as const,
      label: 'Conclusion',
      icon: CheckCircle,
      description: 'Summary with call-to-action',
    },
    {
      id: 'faq' as const,
      label: 'FAQ + Schema',
      icon: HelpCircle,
      description: 'FAQ section with JSON-LD markup',
    },
  ];

  const articleTypes = [
    { value: 'pillar' as const, label: 'Pillar Content', desc: 'Comprehensive cornerstone article' },
    { value: 'cluster' as const, label: 'Cluster Content', desc: 'Supporting topic cluster article' },
    { value: 'snippet' as const, label: 'Featured Snippet', desc: 'Optimized for position zero' },
    { value: 'howto' as const, label: 'How-To Guide', desc: 'Step-by-step tutorial' },
    { value: 'listicle' as const, label: 'Listicle', desc: 'List-based article' },
    { value: 'comparison' as const, label: 'Comparison', desc: 'Compare products/services' },
    { value: 'review' as const, label: 'Review', desc: 'Product or service review' },
  ];

  const handleAddSecondaryKeyword = () => {
    if (secondaryInput.trim() && !secondaryKeywords.includes(secondaryInput.trim())) {
      setSecondaryKeywords([...secondaryKeywords, secondaryInput.trim()]);
      setSecondaryInput('');
    }
  };

  const handleRemoveSecondaryKeyword = (keyword: string) => {
    setSecondaryKeywords(secondaryKeywords.filter(k => k !== keyword));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            AI Content Generator
          </DialogTitle>
          <DialogDescription>
            Generate SEO-optimized content for: <span className="font-semibold">{targetKeyword || 'Not set'}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto">
          <div>
            <Label htmlFor="article-type">Article Type</Label>
            <Select value={articleType} onValueChange={(value) => setArticleType(value as ArticleType)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {articleTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div>
                      <div className="font-medium">{type.label}</div>
                      <div className="text-xs text-gray-500">{type.desc}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="mb-2 block">Secondary Keywords (Optional)</Label>
            <div className="flex gap-2 mb-2">
              <Input
                value={secondaryInput}
                onChange={(e) => setSecondaryInput(e.target.value)}
                placeholder="Add secondary keyword"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSecondaryKeyword())}
              />
              <Button type="button" variant="outline" onClick={handleAddSecondaryKeyword}>
                Add
              </Button>
            </div>
            {secondaryKeywords.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {secondaryKeywords.map((kw) => (
                  <div key={kw} className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 rounded-md text-sm">
                    {kw}
                    <button onClick={() => handleRemoveSecondaryKeyword(kw)} className="hover:text-emerald-900">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <Label className="mb-3 block">What do you want to generate?</Label>
            <div className="grid grid-cols-2 gap-3">
              {contentTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setContentType(type.id)}
                    className={`p-3 border-2 rounded-lg text-left transition-all ${
                      contentType === type.id
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mb-1 ${
                      contentType === type.id ? 'text-emerald-600' : 'text-gray-600'
                    }`} />
                    <div className="font-medium text-xs mb-0.5">{type.label}</div>
                    <div className="text-xs text-gray-500">{type.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {contentType === 'section' && (
            <div>
              <Label htmlFor="section-title">Section Title</Label>
              <Input
                id="section-title"
                value={sectionTitle}
                onChange={(e) => setSectionTitle(e.target.value)}
                placeholder="e.g., Benefits of SEO Optimization"
                className="mt-1"
              />
            </div>
          )}

          <div>
            <Label htmlFor="context">Additional Context (Optional)</Label>
            <Textarea
              id="context"
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="Any specific points, tone, or style you want to include..."
              rows={3}
              className="mt-1"
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={generating || !targetKeyword}
              className="gap-2"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
