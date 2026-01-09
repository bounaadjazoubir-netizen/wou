import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { articleService } from '../lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Plus, FileText, Calendar, TrendingUp, Trash2 } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

export default function Articles() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const { data: articles = [], isLoading, refetch } = useQuery({
    queryKey: ['articles'],
    queryFn: () => articleService.getAll(),
  });

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;

    try {
      await articleService.delete(id);
      toast({
        title: 'Article deleted',
        description: 'The article has been removed',
      });
      refetch();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Articles</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your SEO-optimized content</p>
        </div>
        <Button onClick={() => navigate('/dashboard/articles/new')} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          New Article
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-gray-500">Loading articles...</div>
          </CardContent>
        </Card>
      ) : articles.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">No articles yet</h3>
              <p className="text-gray-500 mb-6">Start creating SEO-optimized content with AI assistance</p>
              <Button onClick={() => navigate('/dashboard/articles/new')}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Article
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {articles.map((article) => (
            <Card
              key={article.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => navigate(`/dashboard/articles/${article.id}`)}
            >
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg sm:text-xl mb-2">{article.title}</CardTitle>
                    <CardDescription className="line-clamp-2 text-sm">
                      {article.meta_description || 'No description'}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-3 self-end sm:self-auto">
                    <div className="text-center">
                      <div className={`text-3xl font-bold ${
                        article.seo_score >= 80 ? 'text-green-600' :
                        article.seo_score >= 60 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {article.seo_score}
                      </div>
                      <div className="text-xs text-gray-500">SEO</div>
                    </div>
                    <div className="text-center">
                      <div className={`text-3xl font-bold ${
                        article.readability_score >= 60 ? 'text-green-600' :
                        article.readability_score >= 40 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {article.readability_score}
                      </div>
                      <div className="text-xs text-gray-500">Read</div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(article.created_at).toLocaleDateString()}
                    </div>
                    <Badge variant={article.status === 'published' ? 'default' : 'secondary'}>
                      {article.status}
                    </Badge>
                    {article.target_keyword && (
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {article.target_keyword}
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(article.id, article.title);
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
