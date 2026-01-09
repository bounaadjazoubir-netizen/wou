# SEO Pro - AI-Powered Content Optimization Platform

A 100% **free-stack AI SEO platform** built with React, TypeScript, and OnSpace Cloud. Generate SEO-optimized content, analyze keyword density, get structure recommendations, and track performance using free AI models (Gemini & GPT).

## 🎯 Features

### ✅ Core Functionality
- **AI Content Generation** - Create articles, outlines, introductions, and conclusions
- **SEO Analysis** - Real-time scoring with actionable suggestions
- **Keyword Research** - Discover high-value keywords with semantic clustering
- **Keyword Density Tracking** - Automated keyword usage optimization
- **Readability Analysis** - Flesch reading ease scoring
- **Content Structure Analysis** - Track headings, paragraphs, images
- **Article Management** - Draft, edit, and organize content
- **Performance Metrics** - Track SEO scores over time

### 🤖 AI Models (Free Tier)
- **google/gemini-3-flash-preview** - Fast content generation
- **google/gemini-2.5-pro** - Long-form articles
- **google/gemini-2.5-flash** - Balanced speed and quality

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for lightning-fast development
- **TailwindCSS** for styling
- **shadcn/ui** for UI components
- **Recharts** for data visualization
- **React Query** for data fetching
- **Zustand** for state management

### Backend
- **OnSpace Cloud** (Supabase-compatible)
- **PostgreSQL** database
- **Edge Functions** (Deno runtime)
- **Row Level Security** (RLS)

### AI Integration
- **OnSpace AI** service
- Compatible with OpenRouter API
- Free Gemini and GPT models

## 📁 Project Structure

```
seo-platform/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── layout/          # Layout components
│   │   └── features/        # Feature-specific components
│   ├── pages/               # Page components
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities and configurations
│   ├── stores/              # Zustand state stores
│   ├── types/               # TypeScript definitions
│   └── App.tsx              # Main app component
├── supabase/
│   └── functions/           # Edge Functions
│       ├── analyze-seo/     # SEO analysis function
│       ├── generate-content/# AI content generation
│       └── research-keywords/# Keyword research
└── index.html               # Entry HTML with SEO meta tags
```

## 🚀 Getting Started

### Prerequisites
- OnSpace account (free)
- Node.js 18+ or Bun

### Setup

1. **Clone or create** this project in OnSpace

2. **Backend is pre-configured** via OnSpace Cloud:
   - Database tables created
   - Edge Functions deployed
   - Environment variables set

3. **Start developing**:
   ```bash
   # Development server runs automatically in OnSpace
   # Preview updates in real-time
   ```

4. **Authentication**:
   - Users can register with email + OTP
   - Password authentication enabled
   - Session management handled automatically

## 📊 Database Schema

### Tables

**articles**
- `id` - UUID primary key
- `user_id` - Foreign key to user_profiles
- `title` - Article title
- `content` - Article content (Markdown)
- `meta_description` - SEO meta description
- `target_keyword` - Primary keyword
- `seo_score` - SEO score (0-100)
- `readability_score` - Readability score (0-100)
- `keyword_density` - JSON object of keyword frequencies
- `suggestions` - Array of optimization suggestions
- `status` - draft | published | archived
- `created_at`, `updated_at` - Timestamps

**keywords**
- `id` - UUID primary key
- `user_id` - Foreign key to user_profiles
- `keyword` - Keyword phrase
- `search_volume` - Estimated monthly searches
- `difficulty` - Ranking difficulty (0-100)
- `related_keywords` - Array of related terms
- `created_at` - Timestamp

**analytics**
- `id` - UUID primary key
- `user_id` - Foreign key to user_profiles
- `article_id` - Foreign key to articles (optional)
- `metric_type` - Type of metric
- `metric_value` - Numeric value
- `recorded_at` - Timestamp

## 🔧 Edge Functions

### analyze-seo
Analyzes content and calculates:
- SEO score (0-100)
- Readability score (Flesch Reading Ease)
- Keyword density
- Content statistics
- Optimization suggestions

**Endpoint**: `POST /analyze-seo`

**Request**:
```json
{
  "content": "Article content...",
  "targetKeyword": "SEO optimization",
  "title": "Article title"
}
```

**Response**:
```json
{
  "seoScore": 85,
  "readabilityScore": 72,
  "keywordDensity": {
    "seo": 2.5,
    "optimization": 1.8
  },
  "suggestions": ["Add more headings", "..."],
  "stats": {
    "wordCount": 1200,
    "paragraphCount": 8,
    "headingCount": 5,
    "imageCount": 2
  }
}
```

### generate-content
Generates SEO-optimized content using AI.

**Endpoint**: `POST /generate-content`

**Request**:
```json
{
  "targetKeyword": "content marketing",
  "contentType": "outline" | "introduction" | "section" | "conclusion",
  "sectionTitle": "Optional section title",
  "additionalContext": "Optional context"
}
```

### research-keywords
Discovers related keywords and semantic clusters.

**Endpoint**: `POST /research-keywords`

**Request**:
```json
{
  "seedKeyword": "digital marketing"
}
```

**Response**:
```json
{
  "results": [
    {
      "keyword": "digital marketing strategy",
      "searchVolume": 3400,
      "difficulty": 65,
      "relatedKeywords": []
    }
  ],
  "clusters": {
    "How-to": ["how to digital marketing", "..."],
    "Informational": ["what is digital marketing", "..."]
  }
}
```

## 🎨 Design System

### Colors
- **Primary**: Emerald (SEO success, CTAs)
- **Secondary**: Blue (informational, metrics)
- **Success**: Green (high scores)
- **Warning**: Yellow (medium scores)
- **Destructive**: Red (low scores)

### Components
- Built with shadcn/ui
- Consistent spacing (8px grid)
- Accessible (WCAG 2.1 AA)
- Responsive (mobile-first)

## 📈 SEO Optimization

### Meta Tags
All pages include:
- Title tags
- Meta descriptions
- Open Graph tags
- Twitter Card tags
- Schema.org JSON-LD

### Best Practices
- Semantic HTML
- Fast loading (Vite optimization)
- Mobile-friendly
- Accessible navigation
- Clean URLs

## 🔒 Security

### Authentication
- Email + OTP verification
- Password hashing (bcrypt)
- JWT session tokens
- Automatic token refresh

### Authorization
- Row Level Security (RLS)
- User data isolation
- Service role for Edge Functions

## 📱 User Workflow

1. **Register** → Email + OTP verification
2. **Login** → Access dashboard
3. **Create Article** → Write or generate with AI
4. **Analyze SEO** → Get instant score + suggestions
5. **Optimize** → Improve based on recommendations
6. **Research Keywords** → Discover opportunities
7. **Track Progress** → Monitor scores over time

## 🎯 Production Deployment

### OnSpace Publishing
1. Click **Publish** button in OnSpace
2. Get `.onspace.app` URL
3. Optional: Add custom domain

### Environment Variables
Automatically configured:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `ONSPACE_AI_API_KEY` (Edge Functions)
- `ONSPACE_AI_BASE_URL` (Edge Functions)

## 🚧 Roadmap

### V1.0 (Current)
- ✅ AI content generation
- ✅ SEO analysis
- ✅ Keyword research
- ✅ Article management

### Future Enhancements
- [ ] Competitor analysis
- [ ] Rank tracking
- [ ] Content calendar
- [ ] Team collaboration
- [ ] Export to WordPress
- [ ] Chrome extension
- [ ] API access

## 🤝 Contributing

This is an OnSpace template project. To customize:

1. Fork the project in OnSpace
2. Make your changes
3. Test in preview mode
4. Publish your version

## 📄 License

Free to use and modify. Built for the OnSpace community.

## 🆘 Support

- **Documentation**: [OnSpace Docs](https://docs.onspace.ai)
- **Email**: contact@onspace.ai
- **Community**: OnSpace Discord

## 🙏 Acknowledgments

- **OnSpace** - Platform and AI services
- **Gemini** - Free AI models
- **shadcn/ui** - Component library
- **Supabase** - Open-source backend inspiration

---

**Built with ❤️ using OnSpace AI**
