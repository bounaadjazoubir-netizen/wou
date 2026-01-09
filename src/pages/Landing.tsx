import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Sparkles, 
  BarChart3, 
  Search, 
  Zap, 
  TrendingUp,
  FileText,
  ArrowRight,
  CheckCircle2,
  Target,
  Brain,
  Lightbulb
} from 'lucide-react';

export default function Landing() {
  const features = [
    {
      icon: Brain,
      title: 'AI Content Generation',
      description: 'Create SEO-optimized content using free Gemini and GPT models',
    },
    {
      icon: BarChart3,
      title: 'SEO Analysis',
      description: 'Real-time scoring with actionable optimization suggestions',
    },
    {
      icon: Search,
      title: 'Keyword Research',
      description: 'Discover high-value keywords with semantic clustering',
    },
    {
      icon: Target,
      title: 'Keyword Density',
      description: 'Track and optimize keyword usage automatically',
    },
    {
      icon: FileText,
      title: 'Content Structure',
      description: 'Analyze headings, paragraphs, and readability scores',
    },
    {
      icon: Lightbulb,
      title: 'Smart Suggestions',
      description: 'Get personalized recommendations to improve rankings',
    },
  ];

  const benefits = [
    '100% free AI models (Gemini & GPT)',
    'No credit card required',
    'Real-time SEO analysis',
    'Keyword density tracking',
    'Readability scoring',
    'Content optimization tips',
    'Article management',
    'Semantic keyword clusters',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center mr-2 sm:mr-3">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <span className="text-lg sm:text-xl font-bold text-gray-900">SEO Pro</span>
            </div>
            <div className="flex items-center gap-2 sm:space-x-4">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="sm:size-default">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button size="sm" className="sm:size-default">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-emerald-50 border border-emerald-200 rounded-full text-emerald-700 text-xs sm:text-sm font-medium mb-6 sm:mb-8">
              <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
              100% Free AI-Powered SEO Platform
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 sm:mb-6 px-4">
              Optimize Your Content with
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600"> AI-Powered SEO</span>
            </h1>
            
            <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 max-w-3xl mx-auto px-4">
              Generate SEO-optimized content, analyze keyword density, get structure recommendations, 
              and track performance—all powered by free AI models.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mb-8 sm:mb-12 px-4">
              <Link to="/register" className="w-full sm:w-auto">
                <Button size="lg" className="gap-2 text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 w-full sm:w-auto">
                  Start Optimizing Free
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 w-full sm:w-auto">
                  Sign In
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-x-4 sm:gap-x-8 gap-y-2 sm:gap-y-4 text-xs sm:text-sm text-gray-600 px-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                No credit card needed
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Free AI models
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Unlimited articles
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
                Everything You Need for SEO Success
              </h2>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
                Professional SEO tools powered by cutting-edge AI, completely free
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Card key={index} className="border-2 hover:border-emerald-300 hover:shadow-lg transition-all">
                    <CardHeader>
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle className="text-xl">{feature.title}</CardTitle>
                      <CardDescription className="text-base">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-emerald-600 to-emerald-700">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div className="text-white">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">
                  Why Choose SEO Pro?
                </h2>
                <div className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-300 flex-shrink-0" />
                      <span className="text-base sm:text-lg">{benefit}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-8">
                  <Link to="/register">
                    <Button size="lg" variant="secondary" className="gap-2">
                      Get Started Now
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <h3 className="text-2xl font-bold text-white mb-6">Free AI Models</h3>
                <div className="space-y-4 text-white">
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-300 mt-1" />
                    <div>
                      <div className="font-semibold">Gemini 3 Flash</div>
                      <div className="text-emerald-100 text-sm">Fast content generation</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-300 mt-1" />
                    <div>
                      <div className="font-semibold">Gemini 2.5 Pro</div>
                      <div className="text-emerald-100 text-sm">Long-form articles</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-300 mt-1" />
                    <div>
                      <div className="font-semibold">GPT-5 Nano</div>
                      <div className="text-emerald-100 text-sm">Quick SEO scoring</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-6">
              Ready to Boost Your SEO?
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 px-4">
              Join thousands of content creators optimizing their articles with AI
            </p>
            <Link to="/register">
              <Button size="lg" className="gap-2 text-lg px-8 py-6">
                Start Free Today
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center text-gray-600">
          <div className="flex items-center justify-center mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">SEO Pro</span>
          </div>
          <p className="text-sm">
            © 2026 SEO Pro. AI-Powered Content Optimization Platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
