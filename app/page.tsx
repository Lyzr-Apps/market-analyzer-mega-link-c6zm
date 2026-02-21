'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  RiDashboardLine,
  RiAddLine,
  RiFileTextLine,
  RiSearchLine,
  RiArrowLeftLine,
  RiDeleteBinLine,
  RiCloseLine,
  RiMenuLine,
  RiAddCircleLine,
  RiSubtractLine,
  RiCheckLine,
  RiDownloadLine,
  RiExternalLinkLine,
  RiBarChartBoxLine,
  RiTeamLine,
  RiLightbulbLine,
  RiTargetLine,
  RiLineChartLine,
  RiFileChartLine,
  RiShieldCheckLine,
  RiAlertLine,
  RiArrowUpLine,
  RiArrowRightLine,
  RiTimeLine,
  RiFlagLine,
  RiSpeedLine,
  RiGlobalLine,
  RiRocketLine,
  RiEyeLine,
  RiLoader4Line,
  RiRefreshLine,
  RiInformationLine,
} from 'react-icons/ri'

// ===================== TYPES =====================

const AGENT_ID = '699934cb317f68b98913d91b'

interface CompetitorEntry {
  name: string
  website: string
}

interface ResearchProject {
  id: string
  name: string
  businessIdea: string
  industry: string
  competitors: CompetitorEntry[]
  focusAreas: string[]
  status: 'generating' | 'complete' | 'failed'
  createdAt: string
  reportData?: any
  pdfUrl?: string
}

interface CompetitorAnalysis {
  competitor_name?: string
  social_media?: string
  pricing_strategy?: string
  product_offerings?: string
  market_positioning?: string
  strengths?: string
  weaknesses?: string
}

interface KeyTrend {
  trend_name?: string
  description?: string
  impact?: string
}

interface MarketOverview {
  market_size?: string
  growth_statistics?: string
  key_trends?: KeyTrend[]
  emerging_opportunities?: string
  demographics?: string
}

interface SWOT {
  strengths?: string[]
  weaknesses?: string[]
  opportunities?: string[]
  threats?: string[]
}

interface Recommendation {
  title?: string
  description?: string
  priority?: string
}

interface RoadmapPhase {
  phase?: string
  timeline?: string
  milestones?: string[]
}

interface KPI {
  metric?: string
  target?: string
  measurement?: string
}

interface ReportData {
  executive_summary?: string
  competitor_analysis?: CompetitorAnalysis[]
  market_overview?: MarketOverview
  swot?: SWOT
  recommendations?: Recommendation[]
  roadmap?: RoadmapPhase[]
  kpis?: KPI[]
}

type ViewType = 'dashboard' | 'form' | 'report'

// ===================== CONSTANTS =====================

const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'E-commerce',
  'Finance',
  'Education',
  'Food & Beverage',
  'SaaS',
  'Retail',
  'Real Estate',
  'Other',
]

const FOCUS_AREAS = [
  'Social Media Presence',
  'Pricing Strategies',
  'Market Size & Growth',
  'Product Offerings',
  'Market Positioning',
]

const STORAGE_KEY = 'market_research_projects'

const LOADING_MESSAGES = [
  'Analyzing competitors...',
  'Researching market trends...',
  'Synthesizing strategic report...',
  'Generating PDF report...',
]

const SAMPLE_PROJECTS: ResearchProject[] = [
  {
    id: 'sample-1',
    name: 'AI-Powered Fitness App',
    businessIdea: 'A mobile fitness application that uses AI to create personalized workout plans and nutrition guidance based on user goals, body type, and available equipment.',
    industry: 'Technology',
    competitors: [
      { name: 'Peloton', website: 'peloton.com' },
      { name: 'MyFitnessPal', website: 'myfitnesspal.com' },
      { name: 'Fitbit', website: 'fitbit.com' },
    ],
    focusAreas: ['Social Media Presence', 'Pricing Strategies', 'Market Size & Growth'],
    status: 'complete',
    createdAt: '2025-01-15T10:30:00Z',
    reportData: {
      executive_summary: 'The AI-powered fitness app market represents a significant opportunity with the global fitness app market projected to reach $15.96 billion by 2028. Key differentiators include personalized AI workout plans, real-time form correction, and integrated nutrition tracking. The competitive landscape is dominated by established players like Peloton and MyFitnessPal, but there remains an unmet need for truly personalized, adaptive fitness solutions that combine workout and nutrition guidance in a single platform.',
      competitor_analysis: [
        {
          competitor_name: 'Peloton',
          social_media: 'Strong presence across Instagram (2.1M followers), YouTube (500K subscribers), and TikTok. Active community engagement with user-generated content campaigns.',
          pricing_strategy: 'Premium subscription at $12.99/month (app only) to $44/month (all-access). Hardware bundles from $1,445 to $2,495.',
          product_offerings: 'Connected fitness equipment, live and on-demand classes across cycling, running, strength, yoga, and meditation.',
          market_positioning: 'Premium connected fitness brand targeting affluent, fitness-conscious consumers who value community and instructor-led experiences.',
          strengths: 'Strong brand loyalty, extensive content library with 10,000+ classes, celebrity instructor roster, integrated hardware ecosystem.',
          weaknesses: 'High price point limits market reach, hardware dependency creates barriers, recent quality control issues and product recalls.',
        },
        {
          competitor_name: 'MyFitnessPal',
          social_media: 'Active on Facebook (2.8M followers) and Instagram (850K). Focus on nutritional education content and success stories.',
          pricing_strategy: 'Freemium model with Premium at $19.99/month or $79.99/year. Free tier includes basic calorie tracking.',
          product_offerings: 'Calorie counting, food diary with 14M+ food database, barcode scanner, recipe importer, macro tracking.',
          market_positioning: 'The go-to nutrition tracking app for health-conscious consumers, from beginners to advanced athletes.',
          strengths: 'Massive food database (14M+ items), strong brand recognition, large user base (200M+ users), extensive third-party integrations.',
          weaknesses: 'Limited workout functionality, aging UI/UX, aggressive ad placement in free tier, no AI personalization.',
        },
        {
          competitor_name: 'Fitbit',
          social_media: 'Active across all major platforms with 1.5M Instagram followers. Focus on health data insights and community challenges.',
          pricing_strategy: 'Hardware-first model ($99-$329 for devices). Fitbit Premium at $9.99/month or $79.99/year.',
          product_offerings: 'Wearable fitness trackers, smartwatches, health metrics tracking (heart rate, sleep, stress), guided workouts, challenges.',
          market_positioning: 'Accessible health and wellness tracking for mainstream consumers, now integrated into Google ecosystem.',
          strengths: 'Google backing, strong wearable ecosystem, comprehensive health tracking, mainstream brand recognition.',
          weaknesses: 'App experience secondary to hardware, limited AI features, subscription value unclear vs. free tier, competitive smartwatch market.',
        },
      ],
      market_overview: {
        market_size: 'The global fitness app market was valued at $1.3 billion in 2023 and is projected to reach $15.96 billion by 2028, growing at a CAGR of 21.6%.',
        growth_statistics: 'Mobile health app downloads increased by 46% year-over-year. AI in fitness market expected to grow at 35.2% CAGR through 2030. Wearable device integration drives 28% higher retention rates.',
        key_trends: [
          {
            trend_name: 'AI Personalization',
            description: 'Machine learning algorithms creating adaptive, personalized workout and nutrition plans that evolve with user progress.',
            impact: 'High - Users with personalized plans show 3x higher engagement and 2.5x better retention rates.',
          },
          {
            trend_name: 'Hybrid Fitness Models',
            description: 'Combining digital content with in-person experiences, allowing seamless transitions between home and gym workouts.',
            impact: 'Medium - 67% of gym members also use fitness apps, creating cross-platform opportunities.',
          },
          {
            trend_name: 'Wearable Integration',
            description: 'Deep integration with smartwatches and fitness trackers for real-time biometric data and automated workout detection.',
            impact: 'High - Apps with wearable integration see 40% higher daily active usage.',
          },
        ],
        emerging_opportunities: 'Corporate wellness programs ($61B market), senior fitness segment (fastest growing demographic), mental health integration (meditation + fitness), gamification with social challenges.',
        demographics: 'Primary: 25-40 year olds (52% of fitness app users). Gender: 55% female, 45% male. Income: $50K-$100K household income. Urban-suburban split: 70/30. Key motivator: convenience and personalization.',
      },
      swot: {
        strengths: [
          'AI-driven personalization creates unique value proposition',
          'Combined workout + nutrition platform reduces app fatigue',
          'Lower barrier to entry vs. hardware-dependent competitors',
          'Scalable technology stack with low marginal cost per user',
        ],
        weaknesses: [
          'No existing brand recognition or user base',
          'AI model accuracy dependent on training data quality',
          'High customer acquisition costs in saturated market',
          'Technical complexity of real-time form correction feature',
        ],
        opportunities: [
          'Corporate wellness partnership revenue stream',
          'Wearable device integration for enhanced data collection',
          'Expansion into physical therapy and rehabilitation market',
          'White-label licensing to gyms and fitness chains',
        ],
        threats: [
          'Apple Fitness+ expanding AI capabilities rapidly',
          'Established players could replicate AI features quickly',
          'Economic downturn may reduce discretionary fitness spending',
          'Data privacy regulations may limit AI personalization capabilities',
        ],
      },
      recommendations: [
        {
          title: 'Launch with Freemium Model',
          description: 'Offer a compelling free tier with basic AI workout generation to build user base rapidly, then convert with premium nutrition tracking and advanced AI features.',
          priority: 'high',
        },
        {
          title: 'Partner with Wearable Manufacturers',
          description: 'Establish early integrations with Apple Watch, Garmin, and Samsung Galaxy Watch to leverage biometric data for superior AI personalization.',
          priority: 'high',
        },
        {
          title: 'Build Community Features',
          description: 'Implement social challenges, leaderboards, and group workouts to drive retention and organic growth through network effects.',
          priority: 'medium',
        },
        {
          title: 'Target Corporate Wellness',
          description: 'Develop B2B offering for corporate wellness programs, providing bulk licensing and admin dashboards for HR teams.',
          priority: 'medium',
        },
        {
          title: 'Content Creator Program',
          description: 'Launch a certified trainer program allowing fitness professionals to create and monetize AI-enhanced workout programs on the platform.',
          priority: 'low',
        },
      ],
      roadmap: [
        {
          phase: 'Phase 1: MVP Launch',
          timeline: 'Q1-Q2 2025',
          milestones: [
            'Core AI workout generation engine',
            'Basic nutrition tracking and meal suggestions',
            'iOS and Android app launch',
            'Freemium pricing model implementation',
          ],
        },
        {
          phase: 'Phase 2: Growth & Integration',
          timeline: 'Q3-Q4 2025',
          milestones: [
            'Apple Watch and Garmin integration',
            'Social features and community challenges',
            'Advanced AI form correction (beta)',
            'Reach 100K active users milestone',
          ],
        },
        {
          phase: 'Phase 3: Scale & Monetize',
          timeline: 'Q1-Q2 2026',
          milestones: [
            'Corporate wellness B2B product launch',
            'Content creator marketplace',
            'International expansion (EU, APAC)',
            'Series A fundraising targeting $10M',
          ],
        },
      ],
      kpis: [
        {
          metric: 'Monthly Active Users (MAU)',
          target: '100,000 by end of Year 1',
          measurement: 'Tracked via analytics dashboard, counted as users with 1+ sessions per month',
        },
        {
          metric: 'Free-to-Paid Conversion Rate',
          target: '8-12% within first 90 days',
          measurement: 'Percentage of free users upgrading to premium subscription',
        },
        {
          metric: 'User Retention (Day 30)',
          target: '40% D30 retention',
          measurement: 'Cohort analysis tracking percentage of users active 30 days after signup',
        },
        {
          metric: 'Customer Acquisition Cost (CAC)',
          target: 'Under $15 per acquired user',
          measurement: 'Total marketing spend divided by new user signups per period',
        },
        {
          metric: 'Net Promoter Score (NPS)',
          target: '50+ NPS score',
          measurement: 'Quarterly in-app surveys with standard NPS methodology',
        },
      ],
    },
    pdfUrl: '',
  },
  {
    id: 'sample-2',
    name: 'Sustainable Fashion Marketplace',
    businessIdea: 'An online marketplace connecting eco-conscious consumers with verified sustainable and ethical fashion brands.',
    industry: 'E-commerce',
    competitors: [
      { name: 'ThredUp', website: 'thredup.com' },
      { name: 'Reformation', website: 'thereformation.com' },
    ],
    focusAreas: ['Market Size & Growth', 'Product Offerings', 'Market Positioning'],
    status: 'complete',
    createdAt: '2025-02-01T14:20:00Z',
    reportData: {
      executive_summary: 'The sustainable fashion market is experiencing rapid growth, driven by increasing consumer awareness of environmental impact. The market is projected to reach $8.25 billion by 2027 with strong demand from Gen Z and Millennials.',
      competitor_analysis: [
        {
          competitor_name: 'ThredUp',
          social_media: 'Strong Instagram presence (600K followers) with user style showcases.',
          pricing_strategy: 'Marketplace model with items 50-90% off retail. Clean Out Kit for sellers.',
          product_offerings: 'Secondhand clothing marketplace with quality verification and branded sections.',
          market_positioning: 'Leading online resale platform making thrifting accessible and mainstream.',
          strengths: 'Large inventory, brand partnerships, strong logistics infrastructure.',
          weaknesses: 'Quality inconsistency, long seller payout times, limited international presence.',
        },
      ],
      market_overview: {
        market_size: '$5.87 billion (2023), projected to reach $8.25 billion by 2027.',
        growth_statistics: 'CAGR of 9.7%. Secondhand market growing 25x faster than the broader retail market.',
        key_trends: [
          {
            trend_name: 'Circular Fashion',
            description: 'Brands adopting circular economy models with resale, rental, and recycling programs.',
            impact: 'High - 62% of Gen Z shoppers prefer sustainable brands.',
          },
        ],
        emerging_opportunities: 'Rental fashion, blockchain-verified supply chains, AI-powered sustainable style recommendations.',
        demographics: 'Gen Z and Millennials (18-40), predominantly female (68%), urban, college-educated, household income $40K-$80K.',
      },
      swot: {
        strengths: ['Growing market demand', 'First-mover advantage in verified sustainability'],
        weaknesses: ['Brand verification costs', 'Limited initial brand partnerships'],
        opportunities: ['Corporate ESG mandates', 'Carbon credit integration'],
        threats: ['Fast fashion greenwashing', 'Economic downturn reducing premium spending'],
      },
      recommendations: [
        { title: 'Build Verification Framework', description: 'Create a transparent sustainability scoring system for partner brands.', priority: 'high' },
        { title: 'Influencer Partnerships', description: 'Partner with eco-conscious influencers for authentic marketing.', priority: 'medium' },
      ],
      roadmap: [
        { phase: 'Phase 1: Platform Launch', timeline: 'Q1 2025', milestones: ['Core marketplace MVP', 'Onboard 50 verified brands'] },
      ],
      kpis: [
        { metric: 'Gross Merchandise Value', target: '$1M monthly GMV by Year 1', measurement: 'Total value of goods sold through platform monthly' },
      ],
    },
    pdfUrl: '',
  },
  {
    id: 'sample-3',
    name: 'EdTech Tutoring Platform',
    businessIdea: 'An AI-powered tutoring platform that matches students with expert tutors and provides adaptive learning paths.',
    industry: 'Education',
    competitors: [{ name: 'Chegg', website: 'chegg.com' }],
    focusAreas: ['Pricing Strategies', 'Social Media Presence'],
    status: 'complete',
    createdAt: '2025-02-10T09:15:00Z',
    reportData: null,
  },
]

// ===================== HELPERS =====================

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function loadProjects(): ResearchProject[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveProjects(projects: ResearchProject[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  } catch {
    // ignore quota errors
  }
}

function parseAgentResponse(result: any): ReportData | null {
  const raw = result?.response?.result
  if (!raw) return null

  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }

  if (typeof raw?.text === 'string') {
    try {
      return JSON.parse(raw.text)
    } catch {
      return null
    }
  }

  if (raw?.executive_summary || raw?.competitor_analysis || raw?.swot) {
    return raw
  }

  if (raw?.result && typeof raw.result === 'object') {
    return raw.result
  }

  return raw
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function truncateText(text: string, maxLen: number): string {
  if (!text) return ''
  return text.length > maxLen ? text.slice(0, maxLen) + '...' : text
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'bg-red-500/20 text-red-400 border-red-500/30'
  if (p === 'medium') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  if (p === 'low') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  return 'bg-muted text-muted-foreground'
}

function getStatusColor(status: string): string {
  if (status === 'complete') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  if (status === 'generating') return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  if (status === 'failed') return 'bg-red-500/20 text-red-400 border-red-500/30'
  return 'bg-muted text-muted-foreground'
}

// ===================== MARKDOWN RENDERER =====================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ===================== ERROR BOUNDARY =====================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ===================== SUB-COMPONENTS =====================

function SidebarNav({
  currentView,
  onNavigate,
  sidebarOpen,
  onToggleSidebar,
}: {
  currentView: ViewType
  onNavigate: (view: ViewType) => void
  sidebarOpen: boolean
  onToggleSidebar: () => void
}) {
  const navItems = [
    { id: 'dashboard' as ViewType, label: 'Dashboard', icon: RiDashboardLine },
    { id: 'form' as ViewType, label: 'New Research', icon: RiAddLine },
  ]

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onToggleSidebar} />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full bg-card border-r border-border transition-all duration-300 flex flex-col ${sidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0 lg:w-20'}`}
      >
        <div className="p-4 flex items-center gap-3 border-b border-border min-h-[64px]">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <RiBarChartBoxLine className="w-5 h-5 text-emerald-400" />
          </div>
          <div className={`overflow-hidden transition-all duration-300 ${sidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 lg:opacity-0 lg:w-0'}`}>
            <h1 className="text-sm font-bold whitespace-nowrap">Market Research</h1>
            <p className="text-xs text-muted-foreground whitespace-nowrap">Analyzer</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id)
                if (window.innerWidth < 1024) onToggleSidebar()
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${currentView === item.id ? 'bg-emerald-500/15 text-emerald-400' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className={`whitespace-nowrap transition-all duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 lg:opacity-0 lg:hidden'}`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className={`p-3 border-t border-border ${sidebarOpen ? '' : 'lg:hidden'}`}>
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <RiInformationLine className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-medium">Agent Status</span>
            </div>
            <p className="text-xs text-muted-foreground">Market Research Coordinator</p>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-xs text-emerald-400">Ready</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

function LoadingOverlay({ progress, message }: { progress: number; message: string }) {
  return (
    <div className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center">
      <Card className="w-full max-w-md mx-4 bg-card border-border shadow-2xl">
        <CardContent className="p-8">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-muted" />
              <div className="absolute inset-0 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <RiFileChartLine className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
            <div className="space-y-2 w-full">
              <p className="text-sm font-medium text-foreground">{message}</p>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground">{Math.round(progress)}% complete</p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-2 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function DashboardView({
  projects,
  onNewResearch,
  onViewReport,
  onDeleteProject,
  showSample,
  onToggleSample,
}: {
  projects: ResearchProject[]
  onNewResearch: () => void
  onViewReport: (project: ResearchProject) => void
  onDeleteProject: (id: string) => void
  showSample: boolean
  onToggleSample: (val: boolean) => void
}) {
  const [search, setSearch] = useState('')
  const displayProjects = showSample
    ? [...projects, ...SAMPLE_PROJECTS.filter((sp) => !projects.some((p) => p.id === sp.id))]
    : projects
  const filteredProjects = displayProjects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.industry.toLowerCase().includes(search.toLowerCase()) ||
      p.businessIdea.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your market research projects
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
              Sample Data
            </Label>
            <Switch id="sample-toggle" checked={showSample} onCheckedChange={onToggleSample} />
          </div>
        </div>
      </div>

      <Card
        className="bg-gradient-to-br from-emerald-500/10 via-card to-card border-emerald-500/20 cursor-pointer hover:border-emerald-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/5"
        onClick={onNewResearch}
      >
        <CardContent className="p-6 flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <RiAddLine className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Start New Research</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Analyze competitors, market trends, and build a strategic roadmap
            </p>
          </div>
          <RiArrowRightLine className="w-5 h-5 text-muted-foreground ml-auto hidden sm:block" />
        </CardContent>
      </Card>

      {(displayProjects.length > 0 || search) && (
        <div className="relative">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search projects by name, industry, or idea..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-card border-border"
          />
        </div>
      )}

      {filteredProjects.length === 0 && !search ? (
        <Card className="bg-card border-border">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
              <RiFileTextLine className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No research projects yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
              Start your first market analysis to get competitor insights, market trends, SWOT
              analysis, and strategic recommendations.
            </p>
            <Button
              onClick={onNewResearch}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <RiAddLine className="w-4 h-4 mr-2" />
              Create First Research
            </Button>
          </CardContent>
        </Card>
      ) : filteredProjects.length === 0 && search ? (
        <Card className="bg-card border-border">
          <CardContent className="p-8 text-center">
            <RiSearchLine className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No projects match "{search}"
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project) => (
            <Card
              key={project.id}
              className="bg-card border-border hover:border-emerald-500/30 transition-all duration-200 cursor-pointer group"
              onClick={() => {
                if (project.status === 'complete' && project.reportData) {
                  onViewReport(project)
                }
              }}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="outline" className={getStatusColor(project.status)}>
                    {project.status === 'complete' ? 'Complete' : project.status === 'generating' ? 'Generating' : 'Failed'}
                  </Badge>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteProject(project.id)
                    }}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                    aria-label="Delete project"
                  >
                    <RiDeleteBinLine className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="font-semibold text-sm mb-1 group-hover:text-emerald-400 transition-colors">
                  {project.name}
                </h4>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {truncateText(project.businessIdea, 100)}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs bg-muted/50 border-border">
                    {project.industry}
                  </Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <RiTeamLine className="w-3 h-3" />
                    {project.competitors.length} competitor{project.competitors.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <Separator className="my-3" />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {formatDate(project.createdAt)}
                  </span>
                  {project.status === 'complete' && project.reportData && (
                    <span className="text-xs text-emerald-400 flex items-center gap-1">
                      <RiEyeLine className="w-3 h-3" />
                      View Report
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function ResearchForm({
  onSubmit,
  onBack,
}: {
  onSubmit: (data: {
    businessIdea: string
    industry: string
    competitors: CompetitorEntry[]
    focusAreas: string[]
  }) => void
  onBack: () => void
}) {
  const [businessIdea, setBusinessIdea] = useState('')
  const [industry, setIndustry] = useState('')
  const [customIndustry, setCustomIndustry] = useState('')
  const [competitors, setCompetitors] = useState<CompetitorEntry[]>([
    { name: '', website: '' },
  ])
  const [focusAreas, setFocusAreas] = useState<string[]>([
    'Social Media Presence',
    'Pricing Strategies',
    'Market Size & Growth',
  ])
  const [errors, setErrors] = useState<Record<string, string>>({})

  const addCompetitor = () => {
    if (competitors.length < 5) {
      setCompetitors((prev) => [...prev, { name: '', website: '' }])
    }
  }

  const removeCompetitor = (index: number) => {
    if (competitors.length > 1) {
      setCompetitors((prev) => prev.filter((_, i) => i !== index))
    }
  }

  const updateCompetitor = (index: number, field: 'name' | 'website', value: string) => {
    setCompetitors((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    )
  }

  const toggleFocusArea = (area: string) => {
    setFocusAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    )
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!businessIdea.trim()) newErrors.businessIdea = 'Business idea is required'
    const selectedIndustry = industry === 'Other' ? customIndustry : industry
    if (!selectedIndustry.trim()) newErrors.industry = 'Industry is required'
    const validCompetitors = competitors.filter((c) => c.name.trim())
    if (validCompetitors.length === 0) newErrors.competitors = 'At least one competitor is required'
    if (focusAreas.length === 0) newErrors.focusAreas = 'Select at least one focus area'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    const selectedIndustry = industry === 'Other' ? customIndustry : industry
    const validCompetitors = competitors.filter((c) => c.name.trim())
    onSubmit({
      businessIdea,
      industry: selectedIndustry,
      competitors: validCompetitors,
      focusAreas,
    })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <button
          onClick={onBack}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
        >
          <RiArrowLeftLine className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-bold">New Research Brief</h2>
          <p className="text-sm text-muted-foreground">
            Provide details about your business and competitors
          </p>
        </div>
      </div>

      <Card className="bg-card border-border shadow-lg">
        <CardContent className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="business-idea" className="text-sm font-medium">
              Business Idea <span className="text-red-400">*</span>
            </Label>
            <Textarea
              id="business-idea"
              placeholder="Describe your business idea, product, or service in detail..."
              value={businessIdea}
              onChange={(e) => {
                setBusinessIdea(e.target.value)
                if (errors.businessIdea) setErrors((prev) => ({ ...prev, businessIdea: '' }))
              }}
              rows={4}
              className="bg-muted/30 border-border resize-none"
            />
            {errors.businessIdea && (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <RiAlertLine className="w-3 h-3" />
                {errors.businessIdea}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="industry" className="text-sm font-medium">
              Industry / Sector <span className="text-red-400">*</span>
            </Label>
            <select
              id="industry"
              value={industry}
              onChange={(e) => {
                setIndustry(e.target.value)
                if (errors.industry) setErrors((prev) => ({ ...prev, industry: '' }))
              }}
              className="w-full h-10 px-3 rounded-md border border-border bg-muted/30 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select an industry</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
            {industry === 'Other' && (
              <Input
                placeholder="Enter your industry..."
                value={customIndustry}
                onChange={(e) => {
                  setCustomIndustry(e.target.value)
                  if (errors.industry) setErrors((prev) => ({ ...prev, industry: '' }))
                }}
                className="bg-muted/30 border-border mt-2"
              />
            )}
            {errors.industry && (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <RiAlertLine className="w-3 h-3" />
                {errors.industry}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">
                Competitors <span className="text-red-400">*</span>
                <span className="text-xs text-muted-foreground ml-2">
                  (up to 5)
                </span>
              </Label>
              {competitors.length < 5 && (
                <button
                  onClick={addCompetitor}
                  className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                >
                  <RiAddCircleLine className="w-4 h-4" />
                  Add
                </button>
              )}
            </div>
            <div className="space-y-3">
              {competitors.map((comp, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Input
                      placeholder="Competitor name"
                      value={comp.name}
                      onChange={(e) => {
                        updateCompetitor(idx, 'name', e.target.value)
                        if (errors.competitors) setErrors((prev) => ({ ...prev, competitors: '' }))
                      }}
                      className="bg-muted/30 border-border"
                    />
                    <Input
                      placeholder="Website URL (optional)"
                      value={comp.website}
                      onChange={(e) => updateCompetitor(idx, 'website', e.target.value)}
                      className="bg-muted/30 border-border"
                    />
                  </div>
                  {competitors.length > 1 && (
                    <button
                      onClick={() => removeCompetitor(idx)}
                      className="p-2 rounded-md text-muted-foreground hover:text-red-400 hover:bg-red-500/10 mt-0.5 transition-colors"
                    >
                      <RiSubtractLine className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {errors.competitors && (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <RiAlertLine className="w-3 h-3" />
                {errors.competitors}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Focus Areas <span className="text-red-400">*</span>
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FOCUS_AREAS.map((area) => {
                const isActive = focusAreas.includes(area)
                return (
                  <button
                    key={area}
                    onClick={() => {
                      toggleFocusArea(area)
                      if (errors.focusAreas) setErrors((prev) => ({ ...prev, focusAreas: '' }))
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border text-sm text-left transition-all duration-200 ${isActive ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400' : 'border-border bg-muted/20 text-muted-foreground hover:border-border hover:bg-muted/40'}`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${isActive ? 'bg-emerald-500 border-emerald-500' : 'border-muted-foreground/50'}`}>
                      {isActive && <RiCheckLine className="w-3 h-3 text-white" />}
                    </div>
                    {area}
                  </button>
                )
              })}
            </div>
            {errors.focusAreas && (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <RiAlertLine className="w-3 h-3" />
                {errors.focusAreas}
              </p>
            )}
          </div>

          <Separator />

          <Button
            onClick={handleSubmit}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11 text-sm font-medium"
          >
            <RiRocketLine className="w-4 h-4 mr-2" />
            Generate Research Report
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function ReportView({
  project,
  onBack,
}: {
  project: ResearchProject
  onBack: () => void
}) {
  const report: ReportData = project.reportData ?? {}
  const [activeSection, setActiveSection] = useState('executive_summary')
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const sections = [
    { id: 'executive_summary', label: 'Executive Summary', icon: RiFileTextLine },
    { id: 'competitor_analysis', label: 'Competitor Analysis', icon: RiTeamLine },
    { id: 'market_overview', label: 'Market Overview', icon: RiGlobalLine },
    { id: 'swot', label: 'SWOT Analysis', icon: RiShieldCheckLine },
    { id: 'recommendations', label: 'Recommendations', icon: RiLightbulbLine },
    { id: 'roadmap', label: 'Roadmap', icon: RiTimeLine },
    { id: 'kpis', label: 'KPIs', icon: RiSpeedLine },
  ]

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-100px 0px -60% 0px', threshold: 0.1 }
    )
    const currentRefs = sectionRefs.current
    Object.values(currentRefs).forEach((el) => {
      if (el) observer.observe(el)
    })
    return () => {
      Object.values(currentRefs).forEach((el) => {
        if (el) observer.unobserve(el)
      })
    }
  }, [])

  const scrollToSection = (id: string) => {
    const el = sectionRefs.current[id]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const competitorAnalysis = Array.isArray(report?.competitor_analysis) ? report.competitor_analysis : []
  const marketOverview = report?.market_overview ?? {}
  const keyTrends = Array.isArray(marketOverview?.key_trends) ? marketOverview.key_trends : []
  const swot = report?.swot ?? {}
  const swotStrengths = Array.isArray(swot?.strengths) ? swot.strengths : []
  const swotWeaknesses = Array.isArray(swot?.weaknesses) ? swot.weaknesses : []
  const swotOpportunities = Array.isArray(swot?.opportunities) ? swot.opportunities : []
  const swotThreats = Array.isArray(swot?.threats) ? swot.threats : []
  const recommendations = Array.isArray(report?.recommendations) ? report.recommendations : []
  const roadmap = Array.isArray(report?.roadmap) ? report.roadmap : []
  const kpis = Array.isArray(report?.kpis) ? report.kpis : []

  return (
    <div className="flex gap-6">
      {/* Sticky TOC Sidebar */}
      <div className="hidden lg:block w-56 flex-shrink-0">
        <div className="sticky top-6 space-y-1">
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={onBack}
              className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
            >
              <RiArrowLeftLine className="w-4 h-4" />
            </button>
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              Table of Contents
            </span>
          </div>
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => scrollToSection(section.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-200 text-left ${activeSection === section.id ? 'bg-emerald-500/15 text-emerald-400 font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'}`}
            >
              <section.icon className="w-3.5 h-3.5 flex-shrink-0" />
              {section.label}
            </button>
          ))}

          {project.pdfUrl && (
            <div className="pt-3 mt-3 border-t border-border">
              <a
                href={project.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
              >
                <RiDownloadLine className="w-3.5 h-3.5" />
                Download PDF
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Header */}
      <div className="flex-1 min-w-0 space-y-6">
        <div className="lg:hidden flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            <RiArrowLeftLine className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold truncate">{project.name}</h2>
            <p className="text-xs text-muted-foreground">{project.industry}</p>
          </div>
          {project.pdfUrl && (
            <a
              href={project.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              <RiDownloadLine className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Report Title (Desktop) */}
        <div className="hidden lg:block">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{project.name}</h2>
              <div className="flex items-center gap-3 mt-1">
                <Badge variant="outline" className="text-xs bg-muted/50">
                  {project.industry}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDate(project.createdAt)}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <RiTeamLine className="w-3 h-3" />
                  {project.competitors.length} competitor{project.competitors.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
            {project.pdfUrl && (
              <a
                href={project.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors text-sm font-medium"
              >
                <RiDownloadLine className="w-4 h-4" />
                Download PDF
              </a>
            )}
          </div>
        </div>

        {/* Executive Summary */}
        <div id="executive_summary" ref={(el) => { sectionRefs.current['executive_summary'] = el }}>
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                  <RiFileTextLine className="w-4 h-4 text-emerald-400" />
                </div>
                <CardTitle className="text-lg">Executive Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-foreground/90 leading-relaxed">
                {renderMarkdown(report?.executive_summary ?? 'No executive summary available.')}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Competitor Analysis */}
        <div id="competitor_analysis" ref={(el) => { sectionRefs.current['competitor_analysis'] = el }}>
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
                  <RiTeamLine className="w-4 h-4 text-blue-400" />
                </div>
                <CardTitle className="text-lg">Competitor Analysis</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {competitorAnalysis.length === 0 ? (
                <p className="text-sm text-muted-foreground">No competitor analysis data available.</p>
              ) : (
                competitorAnalysis.map((comp, idx) => (
                  <Card key={idx} className="bg-muted/20 border-border">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400">
                          {(comp?.competitor_name ?? '?').charAt(0).toUpperCase()}
                        </div>
                        {comp?.competitor_name ?? 'Unknown Competitor'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {comp?.social_media && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Social Media</p>
                            <div className="text-sm">{renderMarkdown(comp.social_media)}</div>
                          </div>
                        )}
                        {comp?.pricing_strategy && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pricing Strategy</p>
                            <div className="text-sm">{renderMarkdown(comp.pricing_strategy)}</div>
                          </div>
                        )}
                        {comp?.product_offerings && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Product Offerings</p>
                            <div className="text-sm">{renderMarkdown(comp.product_offerings)}</div>
                          </div>
                        )}
                        {comp?.market_positioning && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Market Positioning</p>
                            <div className="text-sm">{renderMarkdown(comp.market_positioning)}</div>
                          </div>
                        )}
                      </div>
                      <Separator className="my-2" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {comp?.strengths && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                              <RiArrowUpLine className="w-3 h-3" />
                              Strengths
                            </p>
                            <div className="text-sm">{renderMarkdown(comp.strengths)}</div>
                          </div>
                        )}
                        {comp?.weaknesses && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-red-400 uppercase tracking-wider flex items-center gap-1">
                              <RiAlertLine className="w-3 h-3" />
                              Weaknesses
                            </p>
                            <div className="text-sm">{renderMarkdown(comp.weaknesses)}</div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Market Overview */}
        <div id="market_overview" ref={(el) => { sectionRefs.current['market_overview'] = el }}>
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center">
                  <RiGlobalLine className="w-4 h-4 text-purple-400" />
                </div>
                <CardTitle className="text-lg">Market Overview</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {marketOverview?.market_size && (
                  <Card className="bg-muted/20 border-border">
                    <CardContent className="p-4">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Market Size</p>
                      <div className="text-sm">{renderMarkdown(marketOverview.market_size)}</div>
                    </CardContent>
                  </Card>
                )}
                {marketOverview?.growth_statistics && (
                  <Card className="bg-muted/20 border-border">
                    <CardContent className="p-4">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Growth Statistics</p>
                      <div className="text-sm">{renderMarkdown(marketOverview.growth_statistics)}</div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {keyTrends.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <RiLineChartLine className="w-4 h-4 text-purple-400" />
                    Key Trends
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {keyTrends.map((trend, idx) => (
                      <Card key={idx} className="bg-muted/20 border-border">
                        <CardContent className="p-4 space-y-2">
                          <p className="text-sm font-semibold">{trend?.trend_name ?? 'Unnamed Trend'}</p>
                          {trend?.description && (
                            <p className="text-xs text-muted-foreground leading-relaxed">{trend.description}</p>
                          )}
                          {trend?.impact && (
                            <div className="pt-1">
                              <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-400 border-purple-500/30">
                                Impact: {trend.impact}
                              </Badge>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {marketOverview?.emerging_opportunities && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Emerging Opportunities</p>
                  <div className="text-sm">{renderMarkdown(marketOverview.emerging_opportunities)}</div>
                </div>
              )}

              {marketOverview?.demographics && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Demographics</p>
                  <div className="text-sm">{renderMarkdown(marketOverview.demographics)}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* SWOT Analysis */}
        <div id="swot" ref={(el) => { sectionRefs.current['swot'] = el }}>
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
                  <RiShieldCheckLine className="w-4 h-4 text-amber-400" />
                </div>
                <CardTitle className="text-lg">SWOT Analysis</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-emerald-500/5 border-emerald-500/20">
                  <CardContent className="p-4">
                    <p className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                      <RiArrowUpLine className="w-4 h-4" />
                      Strengths
                    </p>
                    <ul className="space-y-2">
                      {swotStrengths.length === 0 ? (
                        <li className="text-xs text-muted-foreground">No data</li>
                      ) : (
                        swotStrengths.map((item, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                            {item}
                          </li>
                        ))
                      )}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-red-500/5 border-red-500/20">
                  <CardContent className="p-4">
                    <p className="text-sm font-semibold text-red-400 mb-3 flex items-center gap-2">
                      <RiAlertLine className="w-4 h-4" />
                      Weaknesses
                    </p>
                    <ul className="space-y-2">
                      {swotWeaknesses.length === 0 ? (
                        <li className="text-xs text-muted-foreground">No data</li>
                      ) : (
                        swotWeaknesses.map((item, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                            {item}
                          </li>
                        ))
                      )}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-blue-500/5 border-blue-500/20">
                  <CardContent className="p-4">
                    <p className="text-sm font-semibold text-blue-400 mb-3 flex items-center gap-2">
                      <RiLightbulbLine className="w-4 h-4" />
                      Opportunities
                    </p>
                    <ul className="space-y-2">
                      {swotOpportunities.length === 0 ? (
                        <li className="text-xs text-muted-foreground">No data</li>
                      ) : (
                        swotOpportunities.map((item, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                            {item}
                          </li>
                        ))
                      )}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-amber-500/5 border-amber-500/20">
                  <CardContent className="p-4">
                    <p className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
                      <RiAlertLine className="w-4 h-4" />
                      Threats
                    </p>
                    <ul className="space-y-2">
                      {swotThreats.length === 0 ? (
                        <li className="text-xs text-muted-foreground">No data</li>
                      ) : (
                        swotThreats.map((item, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                            {item}
                          </li>
                        ))
                      )}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        <div id="recommendations" ref={(el) => { sectionRefs.current['recommendations'] = el }}>
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/15 flex items-center justify-center">
                  <RiLightbulbLine className="w-4 h-4 text-yellow-400" />
                </div>
                <CardTitle className="text-lg">Recommendations</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendations.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recommendations available.</p>
              ) : (
                recommendations.map((rec, idx) => (
                  <Card key={idx} className="bg-muted/20 border-border">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-full bg-yellow-500/20 flex items-center justify-center text-xs font-bold text-yellow-400 flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="text-sm font-semibold">{rec?.title ?? 'Untitled'}</p>
                            {rec?.priority && (
                              <Badge variant="outline" className={`text-xs ${getPriorityColor(rec.priority)}`}>
                                {rec.priority}
                              </Badge>
                            )}
                          </div>
                          {rec?.description && (
                            <div className="text-sm text-foreground/80">{renderMarkdown(rec.description)}</div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Roadmap */}
        <div id="roadmap" ref={(el) => { sectionRefs.current['roadmap'] = el }}>
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/15 flex items-center justify-center">
                  <RiTimeLine className="w-4 h-4 text-cyan-400" />
                </div>
                <CardTitle className="text-lg">Roadmap</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {roadmap.length === 0 ? (
                <p className="text-sm text-muted-foreground">No roadmap available.</p>
              ) : (
                <div className="space-y-0">
                  {roadmap.map((phase, idx) => {
                    const milestones = Array.isArray(phase?.milestones) ? phase.milestones : []
                    return (
                      <div key={idx} className="relative flex gap-4">
                        {/* Timeline line */}
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-cyan-500/20 border-2 border-cyan-500/50 flex items-center justify-center z-10">
                            <RiFlagLine className="w-3.5 h-3.5 text-cyan-400" />
                          </div>
                          {idx < roadmap.length - 1 && (
                            <div className="w-0.5 flex-1 bg-cyan-500/20 my-1" />
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="text-sm font-semibold">{phase?.phase ?? 'Unknown Phase'}</p>
                            {phase?.timeline && (
                              <Badge variant="outline" className="text-xs bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                                {phase.timeline}
                              </Badge>
                            )}
                          </div>
                          {milestones.length > 0 && (
                            <ul className="mt-2 space-y-1.5">
                              {milestones.map((ms, msIdx) => (
                                <li key={msIdx} className="text-sm text-foreground/80 flex items-start gap-2">
                                  <RiCheckLine className="w-3.5 h-3.5 text-cyan-400 mt-0.5 flex-shrink-0" />
                                  {ms}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* KPIs */}
        <div id="kpis" ref={(el) => { sectionRefs.current['kpis'] = el }}>
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-pink-500/15 flex items-center justify-center">
                  <RiSpeedLine className="w-4 h-4 text-pink-400" />
                </div>
                <CardTitle className="text-lg">Key Performance Indicators</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {kpis.length === 0 ? (
                <p className="text-sm text-muted-foreground">No KPIs available.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {kpis.map((kpi, idx) => (
                    <Card key={idx} className="bg-muted/20 border-border">
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center gap-2">
                          <RiTargetLine className="w-4 h-4 text-pink-400" />
                          <p className="text-sm font-semibold">{kpi?.metric ?? 'Unknown Metric'}</p>
                        </div>
                        {kpi?.target && (
                          <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">Target</p>
                            <p className="text-sm text-emerald-400 font-medium">{kpi.target}</p>
                          </div>
                        )}
                        {kpi?.measurement && (
                          <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">Measurement</p>
                            <p className="text-xs text-foreground/70 leading-relaxed">{kpi.measurement}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Agent Info Card */}
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <RiBarChartBoxLine className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium">Powered by Market Research Coordinator</p>
                <p className="text-xs text-muted-foreground">
                  Agent ID: {AGENT_ID.slice(0, 8)}... | Competitor Analyst, Market Analyst, Strategic Planner
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs text-emerald-400">Active</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ===================== MAIN PAGE =====================

export default function Page() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [projects, setProjects] = useState<ResearchProject[]>([])
  const [showSample, setShowSample] = useState(false)
  const [currentProject, setCurrentProject] = useState<ResearchProject | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [loadingMessage, setLoadingMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Load projects on mount
  useEffect(() => {
    setProjects(loadProjects())
  }, [])

  // Loading animation
  useEffect(() => {
    if (!isLoading) return
    let step = 0
    setLoadingProgress(5)
    setLoadingMessage(LOADING_MESSAGES[0])

    const interval = setInterval(() => {
      step++
      const msgIndex = Math.min(step, LOADING_MESSAGES.length - 1)
      setLoadingMessage(LOADING_MESSAGES[msgIndex])
      // Progress fills up over time but never reaches 100 until done
      setLoadingProgress(Math.min(5 + step * 20, 90))
    }, 8000)

    return () => clearInterval(interval)
  }, [isLoading])

  const handleNewResearch = () => {
    setCurrentView('form')
    setErrorMessage('')
  }

  const handleViewReport = (project: ResearchProject) => {
    setCurrentProject(project)
    setCurrentView('report')
    setErrorMessage('')
  }

  const handleDeleteProject = (id: string) => {
    const updated = projects.filter((p) => p.id !== id)
    setProjects(updated)
    saveProjects(updated)
  }

  const handleFormSubmit = async (data: {
    businessIdea: string
    industry: string
    competitors: CompetitorEntry[]
    focusAreas: string[]
  }) => {
    const projectName =
      data.businessIdea.length > 50
        ? data.businessIdea.substring(0, 50).trim() + '...'
        : data.businessIdea

    const newProject: ResearchProject = {
      id: generateId(),
      name: projectName,
      businessIdea: data.businessIdea,
      industry: data.industry,
      competitors: data.competitors,
      focusAreas: data.focusAreas,
      status: 'generating',
      createdAt: new Date().toISOString(),
    }

    const updated = [newProject, ...projects]
    setProjects(updated)
    saveProjects(updated)
    setCurrentProject(newProject)
    setIsLoading(true)
    setErrorMessage('')
    setActiveAgentId(AGENT_ID)

    const competitorList = data.competitors
      .map((c) => (c.website ? `${c.name} (${c.website})` : c.name))
      .join(', ')

    const message = `Research Brief:
Business Idea: ${data.businessIdea}
Industry: ${data.industry}
Competitors: ${competitorList}
Focus Areas: ${data.focusAreas.join(', ')}

Please provide comprehensive market research analysis including executive summary, competitor analysis, market overview, SWOT analysis, strategic recommendations, roadmap, and KPIs.`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const parsedData = parseAgentResponse(result)
        const files = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs!.artifact_files
          : []
        const pdfUrl = files.length > 0 ? (files[0]?.file_url ?? '') : ''

        const completedProject: ResearchProject = {
          ...newProject,
          status: 'complete',
          reportData: parsedData,
          pdfUrl,
        }

        const updatedProjects = [completedProject, ...projects]
        setProjects(updatedProjects)
        saveProjects(updatedProjects)
        setCurrentProject(completedProject)
        setLoadingProgress(100)
        setLoadingMessage('Report ready!')

        setTimeout(() => {
          setIsLoading(false)
          setCurrentView('report')
        }, 800)
      } else {
        const failedProject: ResearchProject = {
          ...newProject,
          status: 'failed',
        }
        const updatedProjects = [failedProject, ...projects]
        setProjects(updatedProjects)
        saveProjects(updatedProjects)
        setIsLoading(false)
        setErrorMessage(
          result?.error ?? result?.response?.message ?? 'Failed to generate report. Please try again.'
        )
        setCurrentView('dashboard')
      }
    } catch (err) {
      setActiveAgentId(null)
      const failedProject: ResearchProject = {
        ...newProject,
        status: 'failed',
      }
      const updatedProjects = [failedProject, ...projects]
      setProjects(updatedProjects)
      saveProjects(updatedProjects)
      setIsLoading(false)
      setErrorMessage('An unexpected error occurred. Please try again.')
      setCurrentView('dashboard')
    }
  }

  const handleNavigate = (view: ViewType) => {
    if (view === 'form') {
      handleNewResearch()
    } else {
      setCurrentView(view)
      setErrorMessage('')
    }
  }

  const mainContentClasses = `transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans">
        <SidebarNav
          currentView={currentView}
          onNavigate={handleNavigate}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        {isLoading && <LoadingOverlay progress={loadingProgress} message={loadingMessage} />}

        <div className={mainContentClasses}>
          {/* Top bar */}
          <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
            <div className="flex items-center justify-between px-4 sm:px-6 h-14">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  {sidebarOpen ? (
                    <RiCloseLine className="w-5 h-5" />
                  ) : (
                    <RiMenuLine className="w-5 h-5" />
                  )}
                </button>
                <span className="text-sm font-medium text-muted-foreground hidden sm:block">
                  {currentView === 'dashboard' && 'Dashboard'}
                  {currentView === 'form' && 'New Research'}
                  {currentView === 'report' && 'Report'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {activeAgentId && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <RiLoader4Line className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                    <span className="text-xs text-emerald-400 font-medium">Agent Working</span>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Main content */}
          <main className="p-4 sm:p-6 max-w-6xl mx-auto">
            {errorMessage && (
              <Card className="bg-red-500/10 border-red-500/30 mb-6">
                <CardContent className="p-4 flex items-center gap-3">
                  <RiAlertLine className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-red-400 font-medium">Error</p>
                    <p className="text-xs text-red-400/80">{errorMessage}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setErrorMessage('')
                      setCurrentView('form')
                    }}
                    className="text-red-400 border-red-500/30 hover:bg-red-500/10"
                  >
                    <RiRefreshLine className="w-3.5 h-3.5 mr-1" />
                    Retry
                  </Button>
                </CardContent>
              </Card>
            )}

            {currentView === 'dashboard' && (
              <DashboardView
                projects={projects}
                onNewResearch={handleNewResearch}
                onViewReport={handleViewReport}
                onDeleteProject={handleDeleteProject}
                showSample={showSample}
                onToggleSample={setShowSample}
              />
            )}

            {currentView === 'form' && (
              <ResearchForm
                onSubmit={handleFormSubmit}
                onBack={() => setCurrentView('dashboard')}
              />
            )}

            {currentView === 'report' && currentProject && (
              <ReportView
                project={currentProject}
                onBack={() => {
                  setCurrentView('dashboard')
                  setCurrentProject(null)
                }}
              />
            )}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
