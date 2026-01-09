import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { articleService } from '../lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { FileText, TrendingUp, Search, Plus, ArrowRight } from 'lucide-react';
import { Article } from '../types';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: () => articleService.getAll(),
  });

  const stats = {
    totalArticles: articles.length,
    avgScore: articles.length > 0
      ? Math.round(articles.reduce((sum, a) => sum + a.seo_score, 0) / articles.length)
      : 0,
    draftCount: articles.filter(a => a.status === 'draft').length,
  };

  const recentArticles = articles.slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Welcome to your SEO command center</p>
        </div>
        <Button onClick={() => navigate('/dashboard/articles/new')} className="gap-2 w-full sm:w-auto">
          <Plus className="w-4 h-4" />
          New Article
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Total Articles</CardTitle>
              <FileText className="w-5 h-5 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.totalArticles}</div>
            <p className="text-sm text-gray-500 mt-1">{stats.draftCount} drafts in progress</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Avg SEO Score</CardTitle>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.avgScore}/100</div>
            <p className="text-sm text-gray-500 mt-1">
              {stats.avgScore >= 80 ? 'Excellent' : stats.avgScore >= 60 ? 'Good' : 'Needs work'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-600">Keywords Tracked</CardTitle>
              <Search className="w-5 h-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {articles.filter(a => a.target_keyword).length}
            </div>
            <p className="text-sm text-gray-500 mt-1">Active monitoring</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Recent Articles</CardTitle>
              <CardDescription>Your latest SEO content</CardDescription>
            </div>
            <Button variant="ghost" onClick={() => navigate('/dashboard/articles')}>
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Loading articles...</div>
          ) : recentArticles.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No articles yet</h3>
              <p className="text-gray-500 mb-4">Create your first SEO-optimized article</p>
              <Button onClick={() => navigate('/dashboard/articles/new')}>
                <Plus className="w-4 h-4 mr-2" />
                Create Article
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentArticles.map((article) => (
                <div
                  key={article.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer"
                  onClick={() => navigate(`/dashboard/articles/${article.id}`)}
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 mb-1 truncate">{article.title}</h4>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-500">
                      <span className="whitespace-nowrap">{new Date(article.created_at).toLocaleDateString()}</span>
                      {article.target_keyword && (
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded truncate max-w-[120px]">
                          {article.target_keyword}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded ${
                        article.status === 'published' 
                          ? 'bg-green-50 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {article.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${
                        article.seo_score >= 80 ? 'text-green-600' :
                        article.seo_score >= 60 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {article.seo_score}
                      </div>
                      <div className="text-xs text-gray-500">SEO Score</div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
          <CardHeader>
            <CardTitle className="text-white">AI Content Generator</CardTitle>
            <CardDescription className="text-emerald-50">
              Create SEO-optimized content in seconds
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="secondary"
              onClick={() => navigate('/dashboard/articles/new')}
              className="bg-white text-emerald-700 hover:bg-emerald-50"
            >
              Start Writing
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardHeader>
            <CardTitle className="text-white">Keyword Research</CardTitle>
            <CardDescription className="text-blue-50">
              Discover high-value keywords for your content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="secondary"
              onClick={() => navigate('/dashboard/keywords')}
              className="bg-white text-blue-700 hover:bg-blue-50"
            >
              Explore Keywords
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
