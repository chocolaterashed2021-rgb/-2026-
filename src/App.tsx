import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { 
  LayoutDashboard, 
  Globe, 
  ShieldAlert, 
  Newspaper, 
  Activity, 
  MessageSquareText, 
  ChevronRight,
  Menu,
  X,
  Bell,
  Search,
  User,
  Send,
  Loader2,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Bug,
  Target,
  Settings,
  Cpu,
  Users,
  Truck,
  Handshake,
  Megaphone,
  Volume2,
  VolumeX,
  Radio,
  PhoneCall,
  Video,
  History,
  FileText,
  Zap,
  Mic,
  Phone,
  Bot,
  Layers,
  MicOff,
  BarChart3,
  Box,
  Home,
  Briefcase,
  CloudLightning,
  Info,
  ShieldCheck,
  MapPin
} from 'lucide-react';
import { 
  RESILIENCE_PILLARS, 
  GLOBAL_NEWS, 
  RISK_POINTS, 
  CUSTOMS_CENTERS,
  CRISIS_PARTICIPANTS
} from './constants';
import RiskGlobe from './components/RiskGlobe';
import DubaiMap from './components/DubaiMap';
import CustomsDocuments from './components/CustomsDocuments';
import { ReadinessLevel, CustomsCenter, NewsItem, ResiliencePillar, CrisisRoomState, ChatMessage, LeadershipCouncilState, RiskPoint } from './types';
import { 
  getSmartAdvisorInsights, 
  generateSpeech, 
  analyzeNewsImpact, 
  fetchRealTimeNews,
  getCrisisExpertInsights,
  generatePostCrisisReport
} from './services/geminiService';
import { translations } from './translations';

// --- Sub-components ---

const PILLAR_ICONS: Record<string, React.ReactNode> = {
  strategic: <Target size={14} />,
  operational: <Settings size={14} />,
  digital: <Cpu size={14} />,
  hr: <Users size={14} />,
  supply_chain: <Truck size={14} />,
  partnerships: <Handshake size={14} />,
  reputation: <Megaphone size={14} />,
};

const VoiceMeetingOverlay = ({ 
  lang, 
  t, 
  onClose, 
  mode,
  summary,
  showScenarios,
  onAskAI,
  onShowScenarios
}: { 
  lang: 'ar' | 'en', 
  t: any, 
  onClose: () => void,
  mode: 'strategic' | 'emergency',
  summary: string | null,
  showScenarios: boolean,
  onAskAI: () => void,
  onShowScenarios: () => void
}) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6"
  >
    <div className="w-full max-w-4xl bg-white/5 border border-white/10 rounded-[40px] overflow-hidden flex flex-col h-[80vh] shadow-[0_0_100px_rgba(16,185,129,0.1)]">
      {/* Header */}
      <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${mode === 'emergency' ? 'bg-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.4)]' : 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)]'}`}>
            <Phone className="text-black" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{mode === 'emergency' ? t.emergencyRoom : t.smartCouncil}</h2>
            <div className="flex items-center gap-2 text-white/40 text-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {lang === 'ar' ? 'مكالمة صوتية ذكية نشطة' : 'Active Smart Voice Call'} • 04:22
            </div>
          </div>
        </div>
        <button onClick={onClose} className="p-3 bg-white/5 rounded-2xl hover:bg-rose-500/20 hover:text-rose-400 transition-all">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Participants */}
        <div className="w-1/3 border-r border-white/10 p-8 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
          <h3 className="text-xs font-bold uppercase tracking-widest opacity-40">{t.activeParticipants}</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
              <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg">
                <Bot className="text-black" size={24} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-amber-400">{t.aiStrategicExpert}</div>
                <div className="text-[10px] opacity-60 uppercase tracking-tighter">{t.voiceParticipant}</div>
              </div>
              <div className="flex gap-1">
                <div className="w-1 h-3 bg-emerald-400 rounded-full animate-[bounce_1s_infinite]" />
                <div className="w-1 h-5 bg-emerald-400 rounded-full animate-[bounce_1.2s_infinite]" />
                <div className="w-1 h-3 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite]" />
              </div>
            </div>
            {CRISIS_PARTICIPANTS.map(p => (
              <div key={p.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/5">
                <img 
                  src={`https://picsum.photos/seed/${p.id}/100/100`} 
                  className="w-12 h-12 rounded-xl object-cover opacity-80"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1">
                  <div className="text-sm font-bold">{lang === 'ar' ? p.nameAr : p.name}</div>
                  <div className="text-[10px] opacity-40 uppercase tracking-tighter">{lang === 'ar' ? p.roleAr : p.role}</div>
                </div>
                <Mic size={14} className="text-emerald-400" />
              </div>
            ))}
          </div>
        </div>

        {/* Right: AI Analysis & Scenarios */}
        <div className="flex-1 p-8 flex flex-col gap-6 overflow-y-auto custom-scrollbar bg-black/40">
          {!summary ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 opacity-40">
              <div className="w-20 h-20 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center">
                <Zap size={32} />
              </div>
              <div>
                <h4 className="text-lg font-bold mb-2">{lang === 'ar' ? 'بانتظار تحليل الخبير الذكي' : 'Waiting for AI Analysis'}</h4>
                <p className="text-sm max-w-xs">{lang === 'ar' ? 'اضغط على الزر أدناه لطلب إيجاز سريع للوضع الحالي.' : 'Click the button below to request a quick briefing of the current situation.'}</p>
              </div>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="glass-panel p-6 bg-emerald-500/5 border-emerald-500/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-emerald-500 rounded-lg text-black">
                    <MessageSquareText size={18} />
                  </div>
                  <h4 className="font-bold text-emerald-400">{t.sixtySecondSummary}</h4>
                </div>
                <p className="text-sm leading-relaxed italic opacity-80">"{summary}"</p>
              </div>

              {showScenarios && (
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest opacity-40">{t.voiceScenarios}</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {[1, 2, 3].map(i => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-emerald-500/30 transition-all cursor-pointer group"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-bold">{t.initialScenarios} {i}</span>
                          <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded">92% {t.expectedSuccessRate}</span>
                        </div>
                        <p className="text-xs opacity-50">Strategic alignment with Vision 2026. Minimal operational friction.</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Actions */}
          <div className="mt-auto pt-8 border-t border-white/10 flex gap-4">
            <button 
              onClick={onAskAI}
              className="flex-1 py-4 bg-emerald-500 text-black rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all shadow-lg"
            >
              <Zap size={20} />
              {t.sixtySecondSummary}
            </button>
            <button 
              onClick={onShowScenarios}
              className="flex-1 py-4 bg-white/5 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-white/10 transition-all border border-white/10"
            >
              <Layers size={20} />
              {t.voiceScenarios}
            </button>
            <button className="p-4 bg-rose-500/20 text-rose-400 rounded-2xl hover:bg-rose-500 hover:text-black transition-all">
              <MicOff size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const ExecutiveChat = ({ 
  lang, 
  t, 
  onClose, 
  chat, 
  query, 
  setQuery, 
  onSubmit, 
  isLoading, 
  onPlaySpeech 
}: { 
  lang: 'ar' | 'en', 
  t: any, 
  onClose: () => void,
  chat: any[],
  query: string,
  setQuery: (q: string) => void,
  onSubmit: (e?: React.FormEvent) => void,
  isLoading: boolean,
  onPlaySpeech: (text: string) => void
}) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
  >
    <div className="w-full max-w-5xl bg-[#0a0a0a] border border-white/10 rounded-[32px] overflow-hidden flex flex-col h-[85vh] shadow-2xl">
      <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
            <MessageSquareText className="text-black" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold">{t.executiveAIChat}</h2>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">{t.sharedChatRoom}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: Participants & Indicators */}
        <div className="w-72 border-r border-white/10 p-6 flex flex-col gap-8 bg-white/2">
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-40">{t.activeParticipants}</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                  <Bot size={16} className="text-black" />
                </div>
                <span className="text-xs font-bold text-amber-400">{t.aiStrategicExpert}</span>
              </div>
              {CRISIS_PARTICIPANTS.slice(0, 3).map(p => (
                <div key={p.id} className="flex items-center gap-3 p-2">
                  <img src={`https://picsum.photos/seed/${p.id}/50/50`} className="w-8 h-8 rounded-lg object-cover" referrerPolicy="no-referrer" />
                  <span className="text-xs opacity-60">{lang === 'ar' ? p.nameAr : p.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-40">{t.liveDashboard}</h3>
            <div className="space-y-3">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-[10px] opacity-40 mb-1">Operational Resilience</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">92%</span>
                  <TrendingUp size={12} className="text-emerald-400" />
                </div>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="text-[10px] opacity-40 mb-1">Trade Pressure</div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Low</span>
                  <Activity size={12} className="text-emerald-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-black/40">
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
            {chat.map((msg, i) => (
              <div key={i} className={`flex flex-col gap-2 ${msg.role === 'user' ? 'self-end items-end' : 'max-w-[85%]'}`}>
                <span className={`text-[10px] font-bold ${msg.senderColor || 'text-white/40'}`}>{msg.sender}</span>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed relative group ${
                  msg.role === 'user' 
                    ? 'bg-white/5 border border-white/10 rounded-tr-none' 
                    : 'bg-emerald-500/10 border border-emerald-500/20 rounded-tl-none italic'
                }`}>
                  {msg.role === 'model' && (
                    <div className="flex items-center gap-3 mb-3 pb-3 border-b border-emerald-500/20">
                      <div className="p-2 bg-emerald-500 rounded-lg text-black">
                        <BarChart3 size={16} />
                      </div>
                      <span className="font-bold text-emerald-400">{t.chartComparison}</span>
                    </div>
                  )}
                  <div className="markdown-body">
                    <Markdown>{msg.text}</Markdown>
                  </div>
                  {msg.role === 'model' && (
                    <button 
                      onClick={() => onPlaySpeech(msg.text)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Volume2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-3 text-emerald-400/60 animate-pulse">
                <Loader2 size={16} className="animate-spin" />
                <span className="text-xs font-mono uppercase tracking-widest">{t.analyzingImpact}</span>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-white/10 bg-white/5">
            <form onSubmit={onSubmit} className="flex gap-4">
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.typeQuery}
                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-emerald-500/50 transition-colors"
                disabled={isLoading}
              />
              <button 
                type="submit"
                disabled={isLoading || !query.trim()}
                className="p-4 bg-emerald-500 text-black rounded-2xl hover:bg-emerald-400 transition-all shadow-lg disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} className={lang === 'ar' ? 'rotate-180' : ''} />}
              </button>
            </form>
            <div className="flex gap-4 mt-4">
              {[
                { label: t.decisionDrafting, query: lang === 'ar' ? 'قم بصياغة مسودة قرار استراتيجي بناءً على الوضع الحالي.' : 'Draft a strategic decision based on the current situation.' },
                { label: t.linkIndicators, query: lang === 'ar' ? 'كيف ترتبط هذه الأزمة بمؤشرات الأداء الرئيسية لجمارك دبي؟' : 'How does this crisis link to Dubai Customs KPIs?' },
                { label: lang === 'ar' ? 'سؤال استراتيجي' : 'Strategic Question', query: lang === 'ar' ? 'ما هو السؤال الاستراتيجي الذي يجب أن نطرحه الآن؟' : 'What is the strategic question we should be asking now?' }
              ].map((btn, i) => (
                <button 
                  key={i}
                  onClick={() => setQuery(btn.query)}
                  className="text-[10px] uppercase tracking-widest px-3 py-1.5 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const StatusBadge = ({ level, lang }: { level: ReadinessLevel, lang: 'ar' | 'en' }) => {
  const config = {
    [ReadinessLevel.HIGH]: { label: 'High Readiness', labelAr: 'جاهزية عالية', class: 'status-green' },
    [ReadinessLevel.MEDIUM]: { label: 'Medium Risk', labelAr: 'مخاطر متوسطة', class: 'status-yellow' },
    [ReadinessLevel.LOW]: { label: 'High Risk', labelAr: 'مخاطر مرتفعة', class: 'status-red' },
  };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${config[level].class}`}>
      {lang === 'ar' ? config[level].labelAr : config[level].label}
    </span>
  );
};

const PillarCard = ({ pillar, lang }: { pillar: ResiliencePillar, lang: 'ar' | 'en' }) => (
  <div className="glass-panel p-4 flex flex-col gap-3 hover:bg-white/10 transition-colors cursor-pointer group">
    <div className="flex justify-between items-start">
      <div className="flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-white/5 text-emerald-400">
          {PILLAR_ICONS[pillar.id]}
        </div>
        <span className="text-xs text-white/50 font-mono uppercase tracking-widest">{pillar.name}</span>
      </div>
      <div className={`w-2 h-2 rounded-full ${pillar.status === ReadinessLevel.HIGH ? 'bg-emerald-400' : 'bg-amber-400'} shadow-[0_0_8px_rgba(52,211,153,0.5)]`} />
    </div>
    <h3 className="text-lg font-bold font-sans">{lang === 'ar' ? pillar.nameAr : pillar.name}</h3>
    <div className="mt-auto">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-white/40">Readiness Index</span>
        <span className="font-mono">{pillar.score}%</span>
      </div>
      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${pillar.score}%` }}
          className={`h-full ${pillar.status === ReadinessLevel.HIGH ? 'bg-emerald-400' : 'bg-amber-400'}`}
        />
      </div>
    </div>
  </div>
);

const NewsCard = ({ item, lang, pillars, centers, detailed = false }: { item: NewsItem, lang: 'ar' | 'en', pillars: ResiliencePillar[], centers: CustomsCenter[], detailed?: boolean }) => {
  const affectedPillars = pillars.filter(p => item.affectedPillarIds?.includes(p.id));
  const affectedCenters = centers.filter(c => item.affectedCenters?.includes(c.id));
  
  return (
    <div className={`border-b border-white/5 py-4 last:border-0 hover:bg-white/5 px-4 -mx-4 transition-colors cursor-pointer ${detailed ? 'p-6 bg-white/5 rounded-2xl mb-4 border-0 mx-0' : ''}`}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-mono text-white/30 uppercase tracking-tighter">{item.source} • {item.date}</span>
        <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-white/60">{item.category}</span>
      </div>
      <h4 className={`${detailed ? 'text-lg' : 'text-sm'} font-bold mb-2 leading-tight`}>{lang === 'ar' ? item.titleAr : item.title}</h4>
      <p className={`text-white/50 leading-relaxed ${detailed ? 'text-sm' : 'text-xs line-clamp-2'}`}>{lang === 'ar' ? item.impactAr : item.impact}</p>
      
      {(affectedPillars.length > 0 || affectedCenters.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {affectedPillars.map(pillar => (
            <div 
              key={pillar.id} 
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
            >
              <span className="opacity-70">{PILLAR_ICONS[pillar.id]}</span>
              <span className="text-[9px] font-bold uppercase tracking-widest">
                {lang === 'ar' ? pillar.nameAr : pillar.name}
              </span>
            </div>
          ))}
          {affectedCenters.map(center => (
            <div 
              key={center.id} 
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20"
            >
              <MapPin size={10} />
              <span className="text-[9px] font-bold uppercase tracking-widest">
                {lang === 'ar' ? center.nameAr : center.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {detailed && (
        <div className="mt-4 pt-4 border-t border-white/5 flex gap-4">
          <div className="flex items-center gap-2 text-[10px] text-emerald-400 uppercase tracking-widest">
            <TrendingUp size={12} /> {lang === 'ar' ? 'تأثير مرتفع' : 'High Impact'}
          </div>
          <div className="flex items-center gap-2 text-[10px] text-white/30 uppercase tracking-widest">
            <Activity size={12} /> {lang === 'ar' ? 'مصدر موثوق' : 'Verified Source'}
          </div>
        </div>
      )}
    </div>
  );
};

const CenterRow = ({ center, lang }: { center: typeof CUSTOMS_CENTERS[0], lang: 'ar' | 'en' }) => (
  <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0 group">
    <div className="flex flex-col">
      <span className="text-sm font-medium group-hover:text-emerald-400 transition-colors">{lang === 'ar' ? center.nameAr : center.name}</span>
      <span className="text-[10px] text-white/30 uppercase tracking-widest">{center.category}</span>
    </div>
    <div className="flex items-center gap-4">
      <div className="text-right">
        <div className="text-xs font-mono">{center.readinessScore}%</div>
        <div className="h-0.5 w-12 bg-white/5 rounded-full overflow-hidden mt-1">
          <div className="h-full bg-emerald-400" style={{ width: `${center.readinessScore}%` }} />
        </div>
      </div>
      <StatusBadge level={center.status} lang={lang} />
    </div>
  </div>
);

// --- Main App Component ---

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [advisorQuery, setAdvisorQuery] = useState('');
  const [advisorResponse, setAdvisorResponse] = useState<string | null>(null);
  const [advisorChat, setAdvisorChat] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [isAdvisorLoading, setIsAdvisorLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>('Sea');
  const [selectedPillar, setSelectedPillar] = useState<ResiliencePillar | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [centers, setCenters] = useState<CustomsCenter[]>(CUSTOMS_CENTERS);
  const [news, setNews] = useState<NewsItem[]>(GLOBAL_NEWS);
  const [isNewsLoading, setIsNewsLoading] = useState(false);
  const [pillars, setPillars] = useState<ResiliencePillar[]>(RESILIENCE_PILLARS);
  const [managementAlerts, setManagementAlerts] = useState<{ en: string, ar: string, id: string }[]>([]);
  const [isBugModalOpen, setIsBugModalOpen] = useState(false);
  const [bugDescription, setBugDescription] = useState('');
  const [isSubmittingBug, setIsSubmittingBug] = useState(false);
  const [selectedRiskPoint, setSelectedRiskPoint] = useState<RiskPoint | null>(null);
  const [showRiskModal, setShowRiskModal] = useState(false);

  const handlePointClick = (point: RiskPoint) => {
    setSelectedRiskPoint(point);
    setShowRiskModal(true);
  };

  const [isVoiceMeetingActive, setIsVoiceMeetingActive] = useState(false);
  const [isExecutiveChatActive, setIsExecutiveChatActive] = useState(false);
  const [executiveChat, setExecutiveChat] = useState<{ role: 'user' | 'model', text: string, sender?: string, senderColor?: string }[]>([
    { 
      role: 'model', 
      text: lang === 'ar' ? 'ما هو تقييمكم لتأثير التوترات في البحر الأحمر على زمن التخليص في جبل علي؟' : 'What is your assessment of the impact of Red Sea tensions on clearance times at Jebel Ali?',
      sender: 'DG',
      senderColor: 'text-emerald-400'
    }
  ]);
  const [executiveQuery, setExecutiveQuery] = useState('');
  const [isExecutiveLoading, setIsExecutiveLoading] = useState(false);

  const handleExecutiveChatSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!executiveQuery.trim()) return;
    
    const userQuery = executiveQuery;
    setExecutiveQuery('');
    
    // Add user message to chat
    const newUserMsg = { role: 'user' as const, text: userQuery, sender: t.adminUser, senderColor: 'text-white/60' };
    setExecutiveChat(prev => [...prev, newUserMsg]);
    
    setIsExecutiveLoading(true);
    
    // Use a specialized prompt for Executive Strategic Chat
    const strategicPrompt = `
      You are the AI Strategic Expert in a Leadership Council meeting for Dubai Customs.
      The user is a high-level executive (Director General or Department Head).
      Provide a strategic, data-driven, and concise response.
      Focus on institutional resilience, trade impact, and strategic recommendations.
      User Question: ${userQuery}
    `;
    
    const response = await getSmartAdvisorInsights(strategicPrompt, lang, executiveChat.map(m => ({ role: m.role, text: m.text })));
    
    if (response) {
      setExecutiveChat(prev => [...prev, { 
        role: 'model' as const, 
        text: response, 
        sender: t.aiStrategicExpert, 
        senderColor: 'text-amber-400' 
      }]);
      await playSpeech(response);
    }
    
    setIsExecutiveLoading(false);
  };

  const [meetingMode, setMeetingMode] = useState<'strategic' | 'emergency'>('strategic');
  const [voiceSummary, setVoiceSummary] = useState<string | null>(null);
  const [showVoiceScenarios, setShowVoiceScenarios] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  const [isEditPillarModalOpen, setIsEditPillarModalOpen] = useState(false);
  const [editingPillar, setEditingPillar] = useState<ResiliencePillar | null>(null);
  const [tempScore, setTempScore] = useState(0);
  const [tempStatus, setTempStatus] = useState<ReadinessLevel>(ReadinessLevel.HIGH);
  const [isConfirmPillarUpdateOpen, setIsConfirmPillarUpdateOpen] = useState(false);

  const [council, setCouncil] = useState<LeadershipCouncilState>({
    isMeetingActive: false,
    meetings: [
      {
        id: 'meeting-1',
        title: 'Strategic Expansion 2026',
        titleAr: 'التوسع الاستراتيجي 2026',
        date: '2026-03-10',
        status: 'upcoming',
        participants: ['DG', 'OD', 'ITD', 'HRD'],
        topic: 'Expanding customs operations to new digital corridors.',
        topicAr: 'توسيع العمليات الجمركية إلى ممرات رقمية جديدة.'
      },
      {
        id: 'meeting-2',
        title: 'Global Supply Chain Resilience',
        titleAr: 'مرونة سلاسل الإمداد العالمية',
        date: '2026-03-15',
        status: 'upcoming',
        participants: ['DG', 'OD'],
        topic: 'Mitigating risks in maritime trade routes.',
        topicAr: 'تخفيف المخاطر في طرق التجارة البحرية.'
      }
    ],
    decisions: [
      {
        id: 'dec-1',
        title: 'Digital Transformation Phase 3',
        titleAr: 'مرحلة التحول الرقمي الثالثة',
        status: 'in_progress',
        progress: 65
      },
      {
        id: 'dec-2',
        title: 'New Security Protocols',
        titleAr: 'بروتوكولات أمنية جديدة',
        status: 'pending',
        progress: 10
      }
    ],
    readinessIndex: 88
  });

  const [crisisRoom, setCrisisRoom] = useState<CrisisRoomState>({
    isActive: false,
    level: ReadinessLevel.HIGH,
    messages: [],
    impactedPillarIds: [],
    decisions: [],
    recommendations: []
  });
  const [isCrisisExpertLoading, setIsCrisisExpertLoading] = useState(false);
  const [isPostCrisisReportOpen, setIsPostCrisisReportOpen] = useState(false);
  const [postCrisisReport, setPostCrisisReport] = useState<string | null>(null);

  // Call & Discussion States
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMicActive, setIsMicActive] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    const loadNews = async () => {
      setIsNewsLoading(true);
      const realTimeNews = await fetchRealTimeNews();
      if (realTimeNews && realTimeNews.length > 0) {
        setNews(realTimeNews);
        // Automatically analyze the top 3 most relevant news items
        await autoAnalyzeNews(realTimeNews.slice(0, 3));
      }
      setIsNewsLoading(false);
    };
    loadNews();
  }, []);

  useEffect(() => {
    const hormuzRisk = RISK_POINTS.find(r => r.id === 'hormuz');
    if (hormuzRisk && hormuzRisk.riskLevel === ReadinessLevel.LOW) {
      setManagementAlerts(prev => [
        {
          id: 'hormuz-alert',
          en: "Strategic Alert: Strait of Hormuz risk level is HIGH. Port Rashid and Al Hamriya readiness adjusted.",
          ar: "تنبيه استراتيجي: مستوى المخاطر في مضيق هرمز مرتفع. تم تعديل جاهزية ميناء راشد والحمرية."
        },
        ...prev
      ].slice(0, 5));
      setCenters(prev => prev.map(c => {
        if (c.id === 'port_rashid' || c.id === 'hamriya') {
          return {
            ...c,
            status: ReadinessLevel.MEDIUM,
            readinessScore: Math.max(0, c.readinessScore - 15),
            currentAlert: "Increased shipping risks due to Strait of Hormuz tensions.",
            currentAlertAr: "زيادة مخاطر الشحن بسبب التوترات في مضيق هرمز."
          };
        }
        return c;
      }));
    }
  }, []);

  const autoAnalyzeNews = async (newsItems: NewsItem[]) => {
    let currentCenters = [...centers];
    let newAlerts: { en: string, ar: string, id: string }[] = [];

    for (const item of newsItems) {
      const impact = await analyzeNewsImpact(item.title, item.impact);
      if (impact) {
        newAlerts.push({ 
          en: impact.managementAlert, 
          ar: impact.managementAlertAr,
          id: item.id 
        });
        
        currentCenters = currentCenters.map(c => {
          if (impact.affectedCenterIds.includes(c.id)) {
            const riskLevel = impact.riskLevel.toUpperCase();
            let newStatus = ReadinessLevel.HIGH;
            let scoreReduction = 0;

            if (riskLevel === 'HIGH') {
              newStatus = ReadinessLevel.LOW;
              scoreReduction = 20;
            } else if (riskLevel === 'MEDIUM') {
              newStatus = ReadinessLevel.MEDIUM;
              scoreReduction = 10;
            } else {
              newStatus = ReadinessLevel.HIGH;
              scoreReduction = 2;
            }

            return {
              ...c,
              status: newStatus,
              readinessScore: Math.max(0, c.readinessScore - scoreReduction),
              currentAlert: impact.managementAlert,
              currentAlertAr: impact.managementAlertAr
            };
          }
          return c;
        });
      }
    }

    setCenters(currentCenters);
    if (newAlerts.length > 0) {
      setManagementAlerts(prev => [...newAlerts, ...prev].slice(0, 5));
    }
  };

  const broadcastAlerts = () => {
    // Simulate broadcasting alerts to all customs administrations
    const alertMsg = lang === 'ar' 
      ? 'تم إرسال التنبيهات الاستراتيجية إلى جميع الإدارات الجمركية بنجاح.' 
      : 'Strategic alerts have been successfully broadcasted to all customs administrations.';
    alert(alertMsg);
  };

  const playSpeech = async (text: string) => {
    if (audio) {
      audio.pause();
    }
    
    const audioUrl = await generateSpeech(text);
    if (audioUrl) {
      const newAudio = new Audio(audioUrl);
      newAudio.onended = () => setIsPlaying(false);
      setAudio(newAudio);
      newAudio.play();
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    // Initial Iranian threat alert
    const timer = setTimeout(() => {
      setManagementAlerts(prev => [
        {
          id: 'iranian-threat-alert',
          en: 'URGENT: Iranian naval exercises detected in the Strait of Hormuz. High alert for maritime customs centers.',
          ar: 'عاجل: رصد مناورات بحرية إيرانية في مضيق هرمز. تأهب عالٍ للمراكز الجمركية البحرية.'
        },
        ...prev
      ]);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleAdvisorSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!advisorQuery.trim()) return;
    
    const userQuery = advisorQuery;
    setAdvisorQuery('');
    
    // Add user message to chat
    const newUserMsg = { role: 'user' as const, text: userQuery };
    setAdvisorChat(prev => [...prev, newUserMsg]);
    
    setIsAdvisorLoading(true);
    const response = await getSmartAdvisorInsights(userQuery, lang, advisorChat);
    
    if (response) {
      setAdvisorChat(prev => [...prev, { role: 'model' as const, text: response }]);
      setAdvisorResponse(response);
      await playSpeech(response);
    }
    
    setIsAdvisorLoading(false);
  };

  const simulateScenario = async () => {
    setIsSimulating(true);
    const simulationPrompt = lang === 'ar' 
      ? `قم بمحاكاة 3 سيناريوهات محتملة للأزمة الحالية: ${crisisRoom.titleAr}. قدم النتائج المتوقعة لكل سيناريو.`
      : `Simulate 3 possible scenarios for the current crisis: ${crisisRoom.title}. Provide expected outcomes for each.`;
    
    const simulationResult = await getCrisisExpertInsights(simulationPrompt, crisisRoom.messages, lang);
    if (simulationResult) {
      const expertMsg: ChatMessage = {
        id: `sim-${Date.now()}`,
        sender: 'expert',
        senderName: 'AI Strategic Expert (Simulation)',
        senderNameAr: 'الخبير الاستراتيجي الذكي (محاكاة)',
        text: simulationResult,
        timestamp: new Date().toLocaleTimeString()
      };
      
      // Extract recommendations from simulation result if possible, or just add a generic one
      const newRec = lang === 'ar' 
        ? 'توصية محاكاة: ' + simulationResult.split('\n')[0].substring(0, 50) + '...'
        : 'Simulation Recommendation: ' + simulationResult.split('\n')[0].substring(0, 50) + '...';

      setCrisisRoom(prev => ({
        ...prev,
        messages: [...prev.messages, expertMsg],
        recommendations: [...prev.recommendations, newRec]
      }));
      playSpeech(simulationResult);
    }
    setIsSimulating(false);
  };

  const activateCrisisRoom = async (title: string, titleAr: string, level: ReadinessLevel, pillarIds: string[]) => {
    const startTime = new Date().toLocaleTimeString();
    setCrisisRoom(prev => ({
      ...prev,
      isActive: true,
      title,
      titleAr,
      level,
      startTime,
      impactedPillarIds: pillarIds,
      messages: [],
      decisions: [],
      recommendations: []
    }));
    setActiveTab('advisor');

    setIsCrisisExpertLoading(true);
    const initialInsight = await getCrisisExpertInsights(title, [], lang);
    if (initialInsight) {
      const expertMsg: ChatMessage = {
        id: `expert-${Date.now()}`,
        sender: 'expert',
        senderName: 'AI Strategic Expert',
        senderNameAr: 'الخبير الاستراتيجي الذكي',
        text: initialInsight,
        timestamp: new Date().toLocaleTimeString()
      };
      setCrisisRoom(prev => ({
        ...prev,
        messages: [expertMsg],
        decisions: lang === 'ar' 
          ? ['تفعيل بروتوكول الاستجابة السريعة (RP-04) في جميع المنافذ البحرية.']
          : ['Activate Rapid Response Protocol (RP-04) in all maritime ports.'],
        recommendations: lang === 'ar'
          ? ['إعادة توجيه الشحنات العاجلة إلى مطار آل مكتوم لضمان استمرارية الإمداد.']
          : ['Reroute urgent shipments to Al Maktoum Airport to ensure supply continuity.']
      }));
      playSpeech(initialInsight);
    }
    setIsCrisisExpertLoading(false);
  };

  const deactivateCrisisRoom = async () => {
    const report = await generatePostCrisisReport(
      lang === 'ar' ? crisisRoom.titleAr || '' : crisisRoom.title || '',
      crisisRoom.messages,
      lang
    );
    setPostCrisisReport(report);
    setIsPostCrisisReportOpen(true);
    
    setCrisisRoom(prev => ({
      ...prev,
      isActive: false
    }));
  };

  const sendCrisisMessage = async (text: string, sender: ChatMessage['sender']) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender,
      senderName: sender === 'management' ? 'Top Management' : sender === 'director' ? 'Department Head' : 'Operational Team',
      senderNameAr: sender === 'management' ? 'الإدارة العليا' : sender === 'director' ? 'مدير إدارة' : 'الفريق التشغيلي',
      text,
      timestamp: new Date().toLocaleTimeString()
    };

    const updatedMessages = [...crisisRoom.messages, userMsg];
    setCrisisRoom(prev => ({
      ...prev,
      messages: updatedMessages
    }));

    setIsCrisisExpertLoading(true);
    const expertInsight = await getCrisisExpertInsights(
      lang === 'ar' ? crisisRoom.titleAr || '' : crisisRoom.title || '',
      updatedMessages,
      lang
    );
    
    if (expertInsight) {
      const expertMsg: ChatMessage = {
        id: `expert-${Date.now()}`,
        sender: 'expert',
        senderName: 'AI Strategic Expert',
        senderNameAr: 'الخبير الاستراتيجي الذكي',
        text: expertInsight,
        timestamp: new Date().toLocaleTimeString()
      };
      
      const newDecision = lang === 'ar' 
        ? 'قرار مقترح: ' + expertInsight.split('\n')[0].substring(0, 50) + '...'
        : 'Suggested Decision: ' + expertInsight.split('\n')[0].substring(0, 50) + '...';

      setCrisisRoom(prev => ({
        ...prev,
        messages: [...updatedMessages, expertMsg],
        decisions: [...prev.decisions, newDecision]
      }));
      playSpeech(expertInsight);
    }
    setIsCrisisExpertLoading(false);
  };

  const refreshNews = async () => {
    setIsNewsLoading(true);
    const realTimeNews = await fetchRealTimeNews();
    if (realTimeNews && realTimeNews.length > 0) {
      setNews(realTimeNews);
      await autoAnalyzeNews(realTimeNews.slice(0, 3));
    }
    setIsNewsLoading(false);
  };

  const handleReadAloud = async () => {
    if (isPlaying && audio) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (!advisorResponse) return;

    setIsAdvisorLoading(true);
    await playSpeech(advisorResponse);
    setIsAdvisorLoading(false);
  };

  const toggleCall = () => {
    if (isCallActive) {
      setIsCallActive(false);
      setIsConnecting(false);
    } else {
      setIsConnecting(true);
      setTimeout(() => {
        setIsConnecting(false);
        setIsCallActive(true);
      }, 2000);
    }
  };

  const simulateNewsAnalysis = async (newsId: string) => {
    const newsItem = news.find(n => n.id === newsId);
    if (!newsItem) return;

    setIsNewsLoading(true);
    await autoAnalyzeNews([newsItem]);
    setIsNewsLoading(false);
  };

  const filteredCenters = selectedCategory 
    ? centers.filter(c => c.category === selectedCategory)
    : centers;

  if (showSplash) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#050505] font-sans text-white selection:bg-emerald-500/30" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <div className="max-w-4xl w-full p-8 flex flex-col items-center">
          <div className="w-24 h-24 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.4)] mb-8">
            <ShieldAlert className="text-black" size={48} />
          </div>
          <h1 className="text-4xl font-bold mb-2 tracking-tight">{t.appName}</h1>
          <p className="text-white/50 uppercase tracking-widest text-sm mb-12">Customs Vision</p>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
            {[
              { id: 'presidency', icon: ShieldAlert, label: 'رؤسة الجمارك', labelEn: 'Customs Presidency', tab: 'dashboard' },
              { id: 'home', icon: Home, label: 'الرئيسية', labelEn: 'Home', tab: 'dashboard' },
              { id: 'dashboard', icon: LayoutDashboard, label: 'لوحة التحكم', labelEn: 'Dashboard', tab: 'dashboard' },
              { id: 'services', icon: Globe, label: 'الخدمات', labelEn: 'Services', tab: 'map' },
              { id: 'statistics', icon: BarChart3, label: 'الاحصائيات', labelEn: 'Statistics', tab: 'readiness' },
              { id: 'settings', icon: Settings, label: 'الاعدادات', labelEn: 'Settings', tab: 'dashboard' },
              { id: 'admin', icon: Users, label: 'مسؤول/مدير', labelEn: 'Admin/Manager', tab: 'council' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.tab);
                  setShowSplash(false);
                }}
                className="flex flex-col items-center justify-center gap-4 p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-400 transition-all duration-300 group"
              >
                <item.icon size={32} className="text-white/50 group-hover:text-emerald-400 transition-colors" />
                <div className="text-center">
                  <div className="font-medium text-lg">{lang === 'ar' ? item.label : item.labelEn}</div>
                  <div className="text-[10px] uppercase tracking-widest opacity-50 mt-1">{lang === 'ar' ? item.labelEn : item.label}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#050505] font-sans text-white selection:bg-emerald-500/30" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="border-l border-white/10 flex flex-col bg-[#080808] z-50"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <ShieldAlert className="text-black" size={24} />
          </div>
          {isSidebarOpen && (
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight">{t.appName}</span>
              <span className="text-[10px] text-white/40 uppercase tracking-widest">Customs Vision</span>
            </div>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', labelAr: t.dashboard },
            { id: 'council', icon: Users, label: 'Leadership Council', labelAr: t.smartCouncil },
            { id: 'emergency', icon: ShieldAlert, label: 'Emergency Room', labelAr: t.emergencyRoom },
            { id: 'map', icon: Globe, label: 'Risk Map', labelAr: t.riskMap },
            { id: 'local-map', icon: MapPin, label: 'Dubai Map', labelAr: t.dubaiMap },
            { id: 'documents', icon: FileText, label: 'Documents', labelAr: t.documents },
            { id: 'readiness', icon: Activity, label: 'Readiness', labelAr: t.readiness },
            { id: 'news', icon: Newspaper, label: 'Global News', labelAr: t.globalNews },
            { id: 'advisor', icon: MessageSquareText, label: 'Smart Advisor', labelAr: t.smartAdvisor },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 relative group ${
                activeTab === item.id 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : 'text-white/50 hover:bg-white/5 hover:text-white'
              } ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse justify-end'}`}
            >
              <item.icon size={20} />
              {isSidebarOpen && (
                <div className={`flex flex-col ${lang === 'ar' ? 'items-start' : 'items-end'}`}>
                  <span className="text-sm font-medium">{item.labelAr}</span>
                  <span className="text-[9px] uppercase tracking-widest opacity-50">{item.label}</span>
                </div>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-white/5 text-white/40"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-[#050505]/80 backdrop-blur-md z-40">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold tracking-tight">
              {activeTab === 'dashboard' && t.readinessOverview}
              {activeTab === 'map' && t.riskMapInteractive}
              {activeTab === 'local-map' && t.dubaiMap}
              {activeTab === 'documents' && t.documents}
              {activeTab === 'readiness' && t.customsAssessment}
              {activeTab === 'news' && t.newsAnalysis}
              {activeTab === 'resilience' && t.resilienceReports}
              {activeTab === 'advisor' && t.strategicAdvisorSmart}
              {activeTab === 'council' && t.smartCouncil}
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex gap-2 bg-white/5 p-1 rounded-lg">
              <button 
                onClick={() => setLang('ar')}
                className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${lang === 'ar' ? 'bg-emerald-500 text-black' : 'text-white/40'}`}
              >
                العربية
              </button>
              <button 
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${lang === 'en' ? 'bg-emerald-500 text-black' : 'text-white/40'}`}
              >
                EN
              </button>
            </div>
            <div className="relative hidden md:block">
              <Search className={`absolute ${lang === 'ar' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-white/30`} size={16} />
              <input 
                type="text" 
                placeholder={t.searchAnalytics}
                className={`bg-white/5 border border-white/10 rounded-full py-2 ${lang === 'ar' ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4 text-left'} text-sm focus:outline-none focus:border-emerald-500/50 transition-colors w-64`}
              />
            </div>
            <button className="relative p-2 rounded-full hover:bg-white/5 transition-colors">
              <Bell size={20} className="text-white/60" />
              {managementAlerts.length > 0 && (
                <span className={`absolute top-2 ${lang === 'ar' ? 'left-2' : 'right-2'} flex items-center justify-center min-w-[14px] h-[14px] px-1 bg-rose-500 text-[8px] font-bold text-white rounded-full border-2 border-[#050505]`}>
                  {managementAlerts.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => setIsBugModalOpen(true)}
              className="p-2 rounded-full hover:bg-white/5 transition-colors group relative"
              title={t.reportBug}
            >
              <Bug size={20} className="text-white/60 group-hover:text-rose-400 transition-colors" />
            </button>
            <div className={`flex items-center gap-3 ${lang === 'ar' ? 'pr-6 border-r' : 'pl-6 border-l'} border-white/10`}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center border border-white/20">
                <User size={20} />
              </div>
              <div className={`flex flex-col ${lang === 'ar' ? 'items-start' : 'items-end'}`}>
                <span className="text-xs font-bold">{t.adminUser}</span>
                <span className="text-[10px] text-white/40">{t.dubaiCustoms}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {/* Management Alert Banners (Global) */}
          <div className="space-y-4 mb-8">
            {managementAlerts.map((alert, idx) => (
              <motion.div 
                key={alert.id || idx}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="bg-rose-500/20 border border-rose-500/30 p-4 rounded-2xl flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-rose-500 rounded-full flex items-center justify-center animate-pulse">
                    <AlertTriangle className="text-white" size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-rose-400">{t.managementAlert}</h4>
                    <p className="text-sm text-rose-400/80">{lang === 'ar' ? alert.ar : alert.en}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={broadcastAlerts}
                    className="px-3 py-1 bg-rose-500 text-white text-[10px] font-bold rounded-lg hover:bg-rose-600 transition-colors"
                  >
                    {lang === 'ar' ? 'بث للإدارات' : 'Broadcast'}
                  </button>
                  <button 
                    onClick={() => setManagementAlerts(prev => prev.filter((_, i) => i !== idx))}
                    className="text-rose-400/50 hover:text-rose-400"
                  >
                    <X size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* National Overview Header */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div className="lg:col-span-3 glass-panel p-8 bg-emerald-500/5 border-emerald-500/20 flex items-center justify-between overflow-hidden relative">
                    <div className="relative z-10">
                      <h2 className="text-4xl font-bold mb-2">{t.nationalSmartCustoms}</h2>
                      <p className="text-white/40 text-sm max-w-md">{lang === 'ar' ? 'نظام تشغيل وطني موحد لإدارة العمليات والمخاطر والأزمات ومرونة التجارة.' : 'A unified national operating system for managing operations, risks, crises, and trade resilience.'}</p>
                      <div className="flex gap-4 mt-8">
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase tracking-widest opacity-40">{t.recoveryVelocity}</span>
                          <span className="text-2xl font-bold text-emerald-400">0.88s</span>
                        </div>
                        <div className="w-px h-10 bg-white/10" />
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase tracking-widest opacity-40">{t.tradeShockAbsorption}</span>
                          <span className="text-2xl font-bold text-emerald-400">94%</span>
                        </div>
                        <div className="w-px h-10 bg-white/10" />
                        <div className="flex flex-col">
                          <span className="text-[10px] uppercase tracking-widest opacity-40">{t.operationalElasticity}</span>
                          <span className="text-2xl font-bold text-emerald-400">1.2x</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-48 h-48 rounded-full border-[16px] border-emerald-500/10 flex items-center justify-center relative">
                      <div className="text-5xl font-bold font-mono">92</div>
                      <div className="absolute -bottom-2 text-[10px] font-bold uppercase tracking-widest bg-emerald-500 text-black px-2 py-0.5 rounded">Index</div>
                      <svg className="absolute inset-0 w-full h-full -rotate-90">
                        <circle cx="88" cy="88" r="80" fill="none" stroke="currentColor" strokeWidth="16" className="text-emerald-500" strokeDasharray={502} strokeDashoffset={502 - (502 * 92) / 100} />
                      </svg>
                    </div>
                    {/* Decorative Background Element */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[100px] -mr-48 -mt-48 rounded-full" />
                  </div>

                  <div className="glass-panel p-8 flex flex-col justify-between bg-white/2">
                    <div>
                      <h3 className="text-lg font-bold mb-1">{t.digitalTwin}</h3>
                      <p className="text-[10px] opacity-40 uppercase tracking-widest">{t.threeDVisualization}</p>
                    </div>
                    <div className="flex-1 flex items-center justify-center py-6">
                      <div className="relative w-32 h-32">
                        <motion.div 
                          animate={{ rotateY: 360 }}
                          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                          className="w-full h-full border-2 border-emerald-500/20 rounded-xl flex items-center justify-center"
                        >
                          <Box className="text-emerald-400/40" size={48} />
                        </motion.div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 bg-emerald-500/10 rounded-full blur-xl animate-pulse" />
                        </div>
                      </div>
                    </div>
                    <button className="w-full py-3 bg-white/5 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all border border-white/10">
                      {lang === 'ar' ? 'فتح المختبر' : 'Open Lab'}
                    </button>
                  </div>
                </div>

                {/* Resilience Pillars Grid */}
                <section>
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <h2 className="text-2xl font-bold">{t.resiliencePillars}</h2>
                      <p className="text-white/40 text-sm">Institutional Resilience Pillars</p>
                    </div>
                    <button className="text-xs text-emerald-400 hover:underline flex items-center gap-1">
                      {t.viewFullReport} <ChevronRight size={14} className={lang === 'ar' ? 'rotate-180' : ''} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {pillars.map(pillar => (
                      <div key={pillar.id} onClick={() => { setSelectedPillar(pillar); setActiveTab('resilience'); }}>
                        <PillarCard pillar={pillar} lang={lang} />
                      </div>
                    ))}
                  </div>
                </section>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Readiness Centers List */}
                  <section className="lg:col-span-2 glass-panel p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold">{t.customsStatus}</h3>
                      <div className="flex gap-2">
                        {['Sea', 'Air', 'Land'].map(cat => (
                          <button key={cat} className="px-3 py-1 rounded-lg bg-white/5 text-[10px] uppercase tracking-widest hover:bg-white/10 transition-colors">
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1">
                      {centers.slice(0, 8).map(center => (
                        <CenterRow key={center.id} center={center} lang={lang} />
                      ))}
                    </div>
                    <button 
                      onClick={() => setActiveTab('readiness')}
                      className="w-full mt-6 py-3 text-xs text-white/40 hover:text-white transition-colors border-t border-white/5"
                    >
                      {t.viewAllCenters}
                    </button>
                  </section>

                  {/* News & Alerts */}
                  <section className="space-y-6">
                    <div className="glass-panel p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold flex items-center gap-2">
                          <Newspaper size={20} className="text-emerald-400" />
                          {t.latestNews}
                        </h3>
                        <button 
                          onClick={refreshNews}
                          disabled={isNewsLoading}
                          className="p-2 hover:bg-white/5 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Loader2 className={isNewsLoading ? "animate-spin" : ""} size={16} />
                        </button>
                      </div>
                      <div className="space-y-2">
                        {isNewsLoading ? (
                          <div className="py-10 text-center opacity-40">
                            <Loader2 className="animate-spin mx-auto mb-2" />
                            <p className="text-[10px]">{t.analyzingImpact}</p>
                          </div>
                        ) : (
                          news.slice(0, 3).map(item => (
                            <div key={item.id} className="relative group">
                              <NewsCard item={item} lang={lang} pillars={pillars} centers={CUSTOMS_CENTERS} />
                              <button 
                                onClick={() => simulateNewsAnalysis(item.id)}
                                className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 bg-emerald-500 text-black text-[8px] font-bold px-2 py-1 rounded transition-opacity"
                              >
                                ANALYZE
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                      <button 
                        onClick={() => setActiveTab('news')}
                        className="w-full mt-4 py-2 text-xs text-emerald-400 hover:underline"
                      >
                        {t.viewMore}
                      </button>
                    </div>

                    <div className="glass-panel p-6 bg-emerald-500/5 border-emerald-500/20">
                      <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                        <ShieldAlert size={18} className="text-emerald-400" />
                        {t.advisorAlert}
                      </h3>
                      <p className="text-sm text-white/70 leading-relaxed italic">
                        {lang === 'ar' 
                          ? '"يُنصح برفع مستوى الجاهزية في مراكز الشحن البحري بنسبة 25% فوراً نتيجة التهديدات الإيرانية الأخيرة في مضيق هرمز وتفعيل بروتوكول الطوارئ (E-09)."'
                          : '"It is recommended to increase readiness levels in maritime cargo centers by 25% immediately due to recent Iranian threats in the Strait of Hormuz and activate emergency protocol (E-09)."'
                        }
                      </p>
                      <button 
                        onClick={() => setActiveTab('advisor')}
                        className="mt-4 text-xs font-bold text-emerald-400 flex items-center gap-1"
                      >
                        {t.suggestedActions} <ChevronRight size={14} className={lang === 'ar' ? 'rotate-180' : ''} />
                      </button>
                    </div>
                  </section>
                </div>
              </motion.div>
            )}

            {activeTab === 'map' && (
              <motion.div 
                key="map"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full flex flex-col gap-6"
              >
                <div className="glass-panel flex-1 relative overflow-hidden bg-[#0a0a0a]">
                  <RiskGlobe 
                    lang={lang} 
                    onPointClick={handlePointClick} 
                    selectedRiskPoint={selectedRiskPoint}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass-panel p-6">
                    <h4 className="text-sm font-bold text-white/40 mb-2 uppercase tracking-widest">{t.forecast24h}</h4>
                    <p className="text-lg font-bold">{t.relativeStability}</p>
                    <div className="mt-2 flex items-center gap-2 text-emerald-400 text-xs">
                      <Activity size={14} /> {t.confidence}: 92%
                    </div>
                  </div>
                  <div className="glass-panel p-6">
                    <h4 className="text-sm font-bold text-white/40 mb-2 uppercase tracking-widest">{t.forecast7d}</h4>
                    <p className="text-lg font-bold">{t.insuranceIncrease}</p>
                    <div className="mt-2 flex items-center gap-2 text-amber-400 text-xs">
                      <Activity size={14} /> {t.confidence}: 78%
                    </div>
                  </div>
                  <div className="glass-panel p-6">
                    <h4 className="text-sm font-bold text-white/40 mb-2 uppercase tracking-widest">{t.forecast30d}</h4>
                    <p className="text-lg font-bold">{t.partnershipExpansion}</p>
                    <div className="mt-2 flex items-center gap-2 text-emerald-400 text-xs">
                      <Activity size={14} /> {t.confidence}: 65%
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'local-map' && (
              <motion.div 
                key="local-map"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full flex flex-col gap-6"
              >
                <div className="glass-panel flex-1 relative overflow-hidden bg-[#0a0a0a]">
                  <DubaiMap 
                    lang={lang} 
                    selectedRiskPoint={selectedRiskPoint} 
                    onClearSelection={() => setSelectedRiskPoint(null)} 
                  />
                </div>
              </motion.div>
            )}

            {activeTab === 'documents' && (
              <motion.div 
                key="documents"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="h-full flex flex-col gap-6"
              >
                <div className="glass-panel flex-1 relative overflow-hidden bg-[#0a0a0a]">
                  <CustomsDocuments lang={lang} />
                </div>
              </motion.div>
            )}

            {activeTab === 'readiness' && (
              <motion.div 
                key="readiness"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold">تقييم جاهزية المراكز الجمركية</h2>
                    <p className="text-white/40 text-sm">Detailed Customs Centers Readiness Assessment</p>
                  </div>
                  <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
                    {[
                      { id: null, label: t.all },
                      { id: 'Sea', label: t.sea },
                      { id: 'Air', label: t.air },
                      { id: 'Passengers', label: t.passengers },
                      { id: 'Land', label: t.land },
                      { id: 'Hatta', label: t.hatta }
                    ].map(cat => (
                      <button 
                        key={cat.id || 'all'} 
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-4 py-2 rounded-lg text-xs transition-all ${selectedCategory === cat.id ? 'bg-emerald-500 text-black font-bold' : 'hover:bg-white/5 text-white/60'}`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredCenters.map(center => (
                    <div key={center.id} className="glass-panel p-6 hover:bg-white/10 transition-all group">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold group-hover:text-emerald-400 transition-colors">{lang === 'ar' ? center.nameAr : center.name}</h4>
                          <span className="text-[10px] text-white/30 uppercase tracking-widest">{center.category}</span>
                        </div>
                        <StatusBadge level={center.status} lang={lang} />
                      </div>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-white/40">Readiness Score</span>
                            <span className="font-mono">{center.readinessScore}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${center.readinessScore}%` }}
                              className={`h-full ${center.status === ReadinessLevel.HIGH ? 'bg-emerald-400' : 'bg-amber-400'}`}
                            />
                          </div>
                        </div>
                        {center.currentAlertAr && (
                          <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-[10px] text-rose-400">
                            {lang === 'ar' ? center.currentAlertAr : center.currentAlert}
                          </div>
                        )}
                        <div className="flex justify-between pt-4 border-t border-white/5">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-white/30 uppercase">{t.staffing}</span>
                            <span className="text-xs font-bold text-emerald-400">{t.optimal}</span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-[10px] text-white/30 uppercase">{t.equipment}</span>
                            <span className="text-xs font-bold text-emerald-400">{t.functional}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'news' && (
              <motion.div 
                key="news"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div className="text-right space-y-2">
                    <h2 className="text-3xl font-bold">{t.globalNewsCenter}</h2>
                    <p className="text-white/40">{t.strategicImpact}</p>
                  </div>
                  <button 
                    onClick={refreshNews}
                    disabled={isNewsLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black font-bold rounded-xl text-xs hover:bg-emerald-400 transition-colors disabled:opacity-50"
                  >
                    {isNewsLoading ? <Loader2 className="animate-spin" size={16} /> : <TrendingUp size={16} />}
                    {lang === 'ar' ? 'تحديث الأخبار' : 'Refresh News'}
                  </button>
                </div>
                
                {isNewsLoading ? (
                  <div className="glass-panel p-20 text-center">
                    <Loader2 className="animate-spin mx-auto mb-4 text-emerald-400" size={48} />
                    <p className="text-white/60">{t.analyzingImpact}</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {news.map(item => (
                      <div key={item.id} className="relative group">
                        <NewsCard item={item} lang={lang} pillars={pillars} centers={CUSTOMS_CENTERS} detailed />
                        <button 
                          onClick={() => simulateNewsAnalysis(item.id)}
                          className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 bg-emerald-500 text-black text-xs font-bold px-4 py-2 rounded-xl transition-opacity shadow-lg"
                        >
                          {t.analyzeImpact}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'resilience' && (
              <motion.div 
                key="resilience"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold">{t.resilienceReports}</h2>
                    <p className="text-white/40">{t.generatedByAI} • {new Date().toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-4">
                    {pillars.map(p => (
                      <button 
                        key={p.id}
                        onClick={() => setSelectedPillar(p)}
                        className={`px-4 py-2 rounded-xl text-xs transition-all ${selectedPillar?.id === p.id ? 'bg-emerald-500 text-black font-bold' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                      >
                        {lang === 'ar' ? p.nameAr : p.name}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedPillar ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                      <div className="glass-panel p-8">
                        <div className="flex justify-between items-start mb-8">
                          <div className="flex items-start gap-4">
                            <div>
                              <h3 className="text-2xl font-bold mb-2">{lang === 'ar' ? selectedPillar.nameAr : selectedPillar.name}</h3>
                              <span className="text-sm text-white/40 uppercase tracking-widest">{t.pillarDetails}</span>
                            </div>
                            <button 
                              onClick={() => {
                                setEditingPillar(selectedPillar);
                                setTempScore(selectedPillar.score);
                                setTempStatus(selectedPillar.status);
                                setIsEditPillarModalOpen(true);
                              }}
                              className="p-2 rounded-lg bg-white/5 text-white/40 hover:bg-white/10 hover:text-emerald-400 transition-colors"
                              title={t.editPillar}
                            >
                              <Settings size={18} />
                            </button>
                          </div>
                          <div className="text-right">
                            <div className="text-4xl font-bold text-emerald-400 font-mono">{selectedPillar.score}%</div>
                            <div className="text-[10px] text-white/40 uppercase tracking-widest">{t.pillarScore}</div>
                          </div>
                        </div>

                        <div className="space-y-8">
                          <div>
                            <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                              <Activity size={20} className="text-emerald-400" />
                              {t.currentAnalysis}
                            </h4>
                            <p className="text-white/70 leading-relaxed">
                              {lang === 'ar' 
                                ? `يُظهر تحليل محور ${selectedPillar.nameAr} مستوى عالٍ من الكفاءة التشغيلية. تم رصد تحسن بنسبة 12% في استجابة الأنظمة خلال الربع الأخير. التحدي الرئيسي يكمن في مواءمة العمليات مع التغيرات الجيوسياسية المتسارعة.`
                                : `The analysis of the ${selectedPillar.name} pillar shows a high level of operational efficiency. A 12% improvement in system response was observed during the last quarter. The main challenge lies in aligning operations with rapid geopolitical changes.`
                              }
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-6">
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                              <h5 className="text-xs font-bold text-white/40 uppercase mb-3">{t.pillarStatus}</h5>
                              <StatusBadge level={selectedPillar.status} lang={lang} />
                            </div>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                              <h5 className="text-xs font-bold text-white/40 uppercase mb-3">{t.reportDate}</h5>
                              <span className="text-sm font-mono">{new Date().toLocaleDateString()}</span>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                              <CheckCircle2 size={20} className="text-emerald-400" />
                              {t.recommendations}
                            </h4>
                            <ul className="space-y-3">
                              {(lang === 'ar' ? [
                                'تحديث بروتوكولات الاستجابة السريعة للمخاطر الناشئة.',
                                'تعزيز الربط الرقمي بين الإدارات لضمان تدفق المعلومات.',
                                'إجراء تدريبات محاكاة دورية لسيناريوهات الأزمات.',
                                'تطوير لوحات تحكم لحظية لمتابعة مؤشرات الأداء الحيوية.'
                              ] : [
                                'Update rapid response protocols for emerging risks.',
                                'Enhance digital connectivity between departments to ensure information flow.',
                                'Conduct periodic simulation exercises for crisis scenarios.',
                                'Develop real-time dashboards to monitor vital performance indicators.'
                              ]).map((rec, i) => (
                                <li key={i} className="flex items-start gap-3 text-sm text-white/70">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                                  {rec}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {news.filter(n => n.affectedPillarIds?.includes(selectedPillar.id)).length > 0 && (
                            <div className="pt-6 border-t border-white/5">
                              <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Newspaper size={20} className="text-emerald-400" />
                                {lang === 'ar' ? 'أخبار ذات صلة بالمحور' : 'Pillar Related News'}
                              </h4>
                              <div className="space-y-4">
                                {news.filter(n => n.affectedPillarIds?.includes(selectedPillar.id)).map(item => (
                                  <NewsCard key={item.id} item={item} lang={lang} pillars={pillars} centers={CUSTOMS_CENTERS} />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="glass-panel p-6 bg-emerald-500/5 border-emerald-500/20">
                        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                          <ShieldAlert size={20} className="text-emerald-400" />
                          {t.strategicExpert}
                        </h4>
                        <p className="text-sm text-white/70 leading-relaxed mb-6">
                          {lang === 'ar'
                            ? 'بصفتي خبيراً استراتيجياً، قمت بمراجعة هذا التقرير. النتائج تدعم توجهنا نحو التحول الذكي الكامل.'
                            : 'As a strategic expert, I have reviewed this report. The results support our direction towards full smart transformation.'
                          }
                        </p>
                        <div className="space-y-3">
                          <button 
                            onClick={() => {
                              setManagementAlerts(prev => [
                                {
                                  id: `pillar-update-${selectedPillar.id}-${Date.now()}`,
                                  en: `Strategic update for ${selectedPillar.name} shared with senior management.`,
                                  ar: `تمت مشاركة التحديث الاستراتيجي لمحور ${selectedPillar.nameAr} مع الإدارة العليا.`
                                },
                                ...prev
                              ].slice(0, 5));
                            }}
                            className="w-full py-3 bg-emerald-500 text-black font-bold rounded-xl text-xs hover:bg-emerald-400 transition-colors"
                          >
                            {t.informManagement}
                          </button>
                          <button 
                            onClick={() => {
                              alert(t.updateSent);
                            }}
                            className="w-full py-3 bg-white/5 text-white font-bold rounded-xl text-xs hover:bg-white/10 transition-colors"
                          >
                            {t.informDepartments}
                          </button>
                        </div>
                      </div>

                      <div className="glass-panel p-6">
                        <h4 className="text-sm font-bold text-white/40 mb-4 uppercase tracking-widest">{t.notificationType}</h4>
                        <div className="space-y-2">
                          {[
                            { label: t.urgent, color: 'bg-rose-500' },
                            { label: t.strategic, color: 'bg-emerald-500' },
                            { label: t.operational, color: 'bg-amber-500' },
                          ].map((type, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                              <span className="text-xs">{type.label}</span>
                              <div className={`w-2 h-2 rounded-full ${type.color}`} />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="glass-panel p-20 text-center opacity-40">
                    <ShieldAlert size={64} className="mx-auto mb-4" />
                    <p>{lang === 'ar' ? 'يرجى اختيار محور لعرض التقرير' : 'Please select a pillar to view the report'}</p>
                  </div>
                )}
              </motion.div>
            )}


            {activeTab === 'emergency' && (
              <motion.div 
                key="emergency"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full flex flex-col gap-6"
              >
                <div className="grid grid-cols-12 gap-6 h-full overflow-y-auto custom-scrollbar pr-2">
                  {/* Left: Crisis Dashboard */}
                  <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                    <div className="glass-panel p-8 bg-rose-500/5 border-rose-500/20">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 bg-rose-500 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(244,63,94,0.4)]">
                          <ShieldAlert className="text-black" size={32} />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold">{t.crisisDashboard}</h2>
                          <p className="text-rose-400/60 text-xs uppercase tracking-widest">{t.digitalCrisisCommand}</p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <div className="text-[10px] opacity-40 uppercase tracking-widest mb-1">{t.crisisType}</div>
                          <div className="text-sm font-bold">{lang === 'ar' ? 'تهديدات جيوسياسية في مضيق هرمز' : 'Geopolitical threats in the Strait of Hormuz'}</div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <div className="text-[10px] opacity-40 uppercase tracking-widest mb-1">{t.severityLevel}</div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                            <span className="text-sm font-bold text-rose-400">{t.high}</span>
                          </div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <div className="text-[10px] opacity-40 uppercase tracking-widest mb-1">{t.affectedSectors}</div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <span className="px-2 py-1 bg-white/5 rounded text-[10px] font-bold">{t.maritimeCenters}</span>
                            <span className="px-2 py-1 bg-white/5 rounded text-[10px] font-bold">{t.logisticsResilience}</span>
                            <span className="px-2 py-1 bg-white/5 rounded text-[10px] font-bold">{t.supplyChainStability}</span>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setMeetingMode('emergency');
                          setIsVoiceMeetingActive(true);
                        }}
                        className="w-full mt-8 py-4 bg-rose-500 text-black rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-rose-400 transition-all shadow-[0_0_30px_rgba(244,63,94,0.3)]"
                      >
                        <Phone size={20} />
                        {t.activateRoom}
                      </button>
                    </div>

                    <div className="glass-panel p-6">
                      <h3 className="text-sm font-bold uppercase tracking-widest opacity-40 mb-4">{t.impactedResiliencePillars}</h3>
                      <div className="space-y-4">
                        {pillars.slice(0, 3).map(p => (
                          <div key={p.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="text-rose-400">{PILLAR_ICONS[p.id]}</div>
                              <span className="text-xs font-medium">{lang === 'ar' ? p.nameAr : p.name}</span>
                            </div>
                            <span className="text-xs font-bold text-rose-400">-12%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: AI Analysis & Strategy */}
                  <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                    <div className="glass-panel p-8 flex-1 flex flex-col gap-8">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Bot className="text-amber-400" size={24} />
                          <h3 className="text-xl font-bold">{t.aiCrisisRole}</h3>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold uppercase tracking-widest">
                          <Activity size={12} /> {t.instantSmartAnalysis}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-4">
                          <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                            <Zap size={16} /> {t.proactiveMeasures}
                          </h4>
                          <ul className="space-y-3">
                            {[1, 2, 3].map(i => (
                              <li key={i} className="text-xs text-white/60 flex gap-3">
                                <span className="text-amber-400 font-bold">{i}.</span>
                                {lang === 'ar' ? 'تفعيل خطة الطوارئ التقنية للمنفذ المتأثر.' : 'Activate technical emergency plan for the affected port.'}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-4">
                          <h4 className="text-sm font-bold text-rose-400 flex items-center gap-2">
                            <ShieldAlert size={16} /> {t.urgentAlerts}
                          </h4>
                          <div className="space-y-3">
                            <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20 text-[10px] text-rose-400">
                              {lang === 'ar' ? 'تحذير: ضغط متزايد على منفذ بديل بنسبة 40%.' : 'Warning: Increasing pressure on alternative port by 40%.'}
                            </div>
                            <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20 text-[10px] text-rose-400">
                              {lang === 'ar' ? 'تنبيه: الكادر البشري في المنفذ البديل يعمل بنسبة 110%.' : 'Alert: Human resources at alternative port operating at 110%.'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 bg-black/20 rounded-[32px] p-8 border border-white/5 flex flex-col gap-6">
                        <h3 className="text-sm font-bold uppercase tracking-widest opacity-40">{t.mechanismTitle}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {[
                            { step: t.eventMonitoring, icon: Globe, active: true },
                            { step: t.instantSmartAnalysis, icon: Bot, active: true },
                            { step: t.jointDiscussion, icon: Users, active: false },
                            { step: t.officialDecisionIssuance, icon: CheckCircle2, active: false },
                          ].map((s, i) => (
                            <div key={i} className={`p-4 rounded-2xl border flex flex-col items-center text-center gap-3 transition-all ${s.active ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/10 opacity-40'}`}>
                              <s.icon size={24} />
                              <span className="text-[10px] font-bold uppercase tracking-tighter leading-tight">{s.step}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'advisor' && (
              <motion.div 
                key="advisor"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col"
              >
                <div className="flex-1 glass-panel p-8 flex flex-col gap-8">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                      <MessageSquareText className="text-black" size={32} />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold">المستشار الاستراتيجي الذكي</h2>
                      <p className="text-white/40">AI Strategic Advisor for Dubai Customs</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden">
                    <div className="space-y-6 overflow-y-auto custom-scrollbar pr-2">
                      <div className="glass-panel p-6 bg-white/5 border-white/10">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                          <ShieldAlert size={20} className="text-emerald-400" />
                          {t.currentAnalysis}
                        </h3>
                        <div className="space-y-4">
                          <p className="text-sm leading-relaxed text-white/80">
                            {lang === 'ar' 
                              ? 'بناءً على البيانات الأخيرة، تشهد سلاسل الإمداد العالمية تحولاً نحو الممرات البديلة. الإمارات تحافظ على نمو قوي بنسبة 3.9%، ولكن التوترات في مضيق هرمز تتطلب يقظة تشغيلية.'
                              : 'Based on recent data, global supply chains are shifting towards alternative routes. The UAE maintains strong growth at 3.9%, but tensions in the Strait of Hormuz require operational vigilance.'
                            }
                          </p>
                          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20">
                            <h4 className="text-xs font-bold text-rose-400 mb-1">{t.riskAlert}:</h4>
                            <p className="text-xs text-rose-400/80">
                              {lang === 'ar' 
                                ? 'رصد نشاط بحري إيراني مكثف في مضيق هرمز. احتمال تأخير الشحنات البحرية بنسبة 15% خلال الـ 24 ساعة القادمة.'
                                : 'Intense Iranian naval activity detected in the Strait of Hormuz. 15% probability of maritime shipment delays in the next 24 hours.'
                              }
                            </p>
                          </div>
                          <p className="text-xs text-rose-400/80 mt-2">
                            {lang === 'ar'
                              ? 'ارتفاع تكاليف الشحن البحري قد يؤدي إلى تباطؤ في ميناء جبل علي خلال الـ 72 ساعة القادمة.'
                              : 'Rising maritime shipping costs may lead to a slowdown at Jebel Ali Port within the next 72 hours.'
                            }
                          </p>
                        </div>
                      </div>

                    <div className="glass-panel p-6">
                        <h3 className="text-lg font-bold mb-4">{lang === 'ar' ? 'توصيات استراتيجية' : 'Strategic Recommendations'}</h3>
                        <ul className="space-y-3">
                          {(lang === 'ar' ? [
                            'تفعيل خطط استمرارية الأعمال للمراكز البحرية.',
                            'تعزيز التعاون الرقمي مع الشركاء الدوليين (CEPA).',
                            'زيادة وتيرة التفتيش الأمني الذكي للبضائع عالية المخاطر.',
                            'تطوير أنظمة التنبؤ المبكر باستخدام الذكاء الاصطناعي.'
                          ] : [
                            'Activate business continuity plans for maritime centers.',
                            'Enhance digital collaboration with international partners (CEPA).',
                            'Increase the frequency of smart security inspections for high-risk goods.',
                            'Develop early prediction systems using artificial intelligence.'
                          ]).map((rec, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-white/70">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-col gap-6 overflow-hidden">
                      <div className="glass-panel p-6 flex-1 flex flex-col overflow-hidden">
                        <h3 className="text-lg font-bold mb-4">{t.askAdvisor}</h3>
                        
                        <div className="flex-1 overflow-y-auto custom-scrollbar mb-4 space-y-4 pr-2">
                          {advisorChat.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                              <MessageSquareText size={48} className="mb-4" />
                              <p className="text-sm italic">
                                {lang === 'ar' 
                                  ? '"كيف سيؤثر اتفاق الشراكة الاقتصادية الشاملة (CEPA) على حجم المعاملات في مركز جمارك قرية الشحن؟"'
                                  : '"How will the Comprehensive Economic Partnership Agreement (CEPA) affect transaction volumes at the Cargo Village Customs Center?"'
                                }
                              </p>
                              <p className="text-[10px] mt-4 uppercase tracking-widest">{lang === 'ar' ? 'اطرح سؤالك الاستراتيجي للبدء' : 'Ask your strategic question to begin'}</p>
                            </div>
                          ) : (
                            advisorChat.map((msg, i) => (
                              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[90%] p-4 rounded-2xl relative group ${
                                  msg.role === 'user' 
                                    ? 'bg-white/5 border border-white/10 text-white' 
                                    : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-50'
                                }`}>
                                  <div className="markdown-body text-sm leading-relaxed">
                                    <Markdown>{msg.text}</Markdown>
                                  </div>
                                  {msg.role === 'model' && (
                                    <button 
                                      onClick={() => playSpeech(msg.text)}
                                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                      title={t.readAloud}
                                    >
                                      <Volume2 size={14} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                          {isAdvisorLoading && (
                            <div className="flex items-center gap-3 text-emerald-400/60 animate-pulse">
                              <Loader2 size={16} className="animate-spin" />
                              <span className="text-xs font-mono uppercase tracking-widest">{t.analyzingImpact}</span>
                            </div>
                          )}
                        </div>

                        <form onSubmit={handleAdvisorSubmit} className="relative">
                          <input 
                            type="text" 
                            value={advisorQuery}
                            onChange={(e) => setAdvisorQuery(e.target.value)}
                            placeholder={t.typeQuery}
                            className={`w-full bg-white/5 border border-white/10 rounded-xl py-4 ${lang === 'ar' ? 'pr-6 pl-16 text-right' : 'pl-6 pr-16 text-left'} focus:outline-none focus:border-emerald-500/50 transition-colors`}
                            disabled={isAdvisorLoading}
                          />
                          <button 
                            type="submit"
                            disabled={isAdvisorLoading || !advisorQuery.trim()}
                            className={`absolute ${lang === 'ar' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 p-2 bg-emerald-500 text-black rounded-lg hover:bg-emerald-400 transition-colors disabled:opacity-50`}
                          >
                            {isAdvisorLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} className={lang === 'ar' ? 'rotate-180' : ''} />}
                          </button>
                        </form>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="glass-panel p-4 text-center flex flex-col items-center justify-center">
                          <CheckCircle2 className="text-emerald-400 mb-1" size={16} />
                          <div className="text-2xl font-bold text-emerald-400 font-mono">98%</div>
                          <div className="text-[10px] text-white/40 uppercase tracking-widest">Accuracy Rate</div>
                        </div>
                        <div className="glass-panel p-4 text-center flex flex-col items-center justify-center">
                          <Activity className="text-emerald-400 mb-1" size={16} />
                          <div className="text-2xl font-bold text-emerald-400 font-mono">Real-time</div>
                          <div className="text-[10px] text-white/40 uppercase tracking-widest">Data Sync</div>
                        </div>
                      </div>

                      <div className="glass-panel p-6 bg-white/5 border-white/10">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                          <ShieldAlert size={20} className="text-emerald-400" />
                          {t.broadcastUpdate}
                        </h3>
                        <p className="text-xs text-white/40 mb-4">
                          {lang === 'ar' 
                            ? 'بصفتك خبيراً استراتيجياً، يمكنك إرسال تحديثات فورية لجميع الإدارات والقيادة العليا.'
                            : 'As a strategic expert, you can send instant updates to all departments and senior leadership.'
                          }
                        </p>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              setManagementAlerts(prev => [
                                {
                                  id: `expert-update-${Date.now()}`,
                                  en: "Strategic Expert: Global trade routes analysis updated. Please review the Resilience Reports.",
                                  ar: "الخبير الاستراتيجي: تم تحديث تحليل طرق التجارة العالمية. يرجى مراجعة تقارير المرونة."
                                },
                                ...prev
                              ].slice(0, 5));
                              alert(t.updateSent);
                            }}
                            className="flex-1 py-3 bg-emerald-500 text-black font-bold rounded-xl text-xs hover:bg-emerald-400 transition-colors"
                          >
                            {t.informManagement}
                          </button>
                          <button 
                            onClick={() => alert(t.updateSent)}
                            className="flex-1 py-3 bg-white/5 text-white font-bold rounded-xl text-xs hover:bg-white/10 transition-colors"
                          >
                            {t.informDepartments}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            {activeTab === 'council' && (
              <motion.div 
                key="council"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full flex flex-col gap-6"
              >
                {!council.isMeetingActive ? (
                  <div className="grid grid-cols-12 gap-6 h-full overflow-y-auto custom-scrollbar pr-2">
                    {/* Left: Stats & Actions */}
                    <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                      <div className="glass-panel p-8 flex flex-col items-center text-center gap-6">
                        <div className="w-24 h-24 rounded-full border-4 border-emerald-500/20 flex items-center justify-center relative">
                          <div className="text-4xl font-bold font-mono">{council.readinessIndex}%</div>
                          <svg className="absolute inset-0 w-full h-full -rotate-90">
                            <circle 
                              cx="48" cy="48" r="44" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="8"
                              className="text-emerald-500"
                              strokeDasharray={276}
                              strokeDashoffset={276 - (276 * council.readinessIndex) / 100}
                            />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold">{t.institutionalReadinessIndex}</h3>
                          <p className="text-white/40 text-sm mt-1">Overall Institutional Readiness Index</p>
                        </div>
                        <button 
                          onClick={() => {
                            setMeetingMode('strategic');
                            setIsVoiceMeetingActive(true);
                          }}
                          className="w-full py-4 bg-emerald-500 text-black rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)]"
                        >
                          <Phone size={20} />
                          {t.smartVoiceMeeting}
                        </button>
                        <button 
                          onClick={() => setIsExecutiveChatActive(true)}
                          className="w-full py-4 bg-white/5 text-white rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-white/10 transition-all border border-white/10"
                        >
                          <MessageSquareText size={20} />
                          {t.executiveAIChat}
                        </button>
                        <button 
                          onClick={() => setCouncil(prev => ({ ...prev, isMeetingActive: true }))}
                          className="w-full py-4 bg-white/5 text-white/40 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-white/10 transition-all border border-white/5"
                        >
                          <Users size={20} />
                          {t.holdSmartMeeting}
                        </button>
                      </div>

                      <div className="glass-panel p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                          <CheckCircle2 className="text-emerald-400" size={18} />
                          {t.decisionsInProgress}
                        </h3>
                        <div className="space-y-4">
                          {council.decisions.map(dec => (
                            <div key={dec.id} className="p-4 bg-white/5 rounded-xl border border-white/5">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium">{lang === 'ar' ? dec.titleAr : dec.title}</span>
                                <span className="text-[10px] uppercase tracking-widest opacity-40">{dec.status}</span>
                              </div>
                              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${dec.progress}%` }}
                                  className="h-full bg-emerald-500"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Meetings & Units */}
                    <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                      <div className="glass-panel p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                          <History className="text-emerald-400" size={18} />
                          {t.upcomingMeetings}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {council.meetings.map(meeting => (
                            <div key={meeting.id} className="p-6 bg-white/5 rounded-2xl border border-white/10 hover:border-emerald-500/30 transition-all group">
                              <div className="flex justify-between items-start mb-4">
                                <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                                  <Activity size={20} />
                                </div>
                                <span className="text-xs font-mono opacity-40">{meeting.date}</span>
                              </div>
                              <h4 className="text-lg font-bold mb-2 group-hover:text-emerald-400 transition-colors">
                                {lang === 'ar' ? meeting.titleAr : meeting.title}
                              </h4>
                              <p className="text-sm text-white/40 mb-4 line-clamp-2">
                                {lang === 'ar' ? meeting.topicAr : meeting.topic}
                              </p>
                              <div className="flex items-center gap-2">
                                <div className="flex -space-x-2">
                                  {meeting.participants.map((p, i) => (
                                    <div key={i} className="w-8 h-8 rounded-full bg-white/10 border-2 border-black flex items-center justify-center text-[10px] font-bold">
                                      {p}
                                    </div>
                                  ))}
                                </div>
                                <span className="text-[10px] opacity-40">+{meeting.participants.length} {t.participants}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {[
                          { icon: TrendingUp, label: t.analyticsUnit },
                          { icon: Cpu, label: t.simulationUnit },
                          { icon: Video, label: t.smartMeetingUnit },
                          { icon: FileText, label: t.documentationUnit },
                          { icon: Activity, label: t.impactMeasurementUnit },
                          { icon: Target, label: t.strategicValue },
                        ].map((unit, i) => (
                          <div key={i} className="glass-panel p-4 flex flex-col items-center text-center gap-3 hover:bg-white/10 transition-all cursor-pointer">
                            <unit.icon className="text-emerald-400" size={24} />
                            <span className="text-xs font-medium leading-tight">{unit.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 grid grid-cols-12 gap-6 h-full overflow-hidden">
                    {/* 1. Indicators Panel (Left) */}
                    <div className="col-span-12 lg:col-span-3 flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2">
                      <div className="glass-panel p-5">
                        <h3 className="text-sm font-bold mb-4 uppercase tracking-widest opacity-60">{t.indicatorsPanel}</h3>
                        <div className="space-y-4">
                          {pillars.slice(0, 4).map(p => (
                            <div key={p.id} className="p-3 bg-white/5 rounded-xl">
                              <div className="flex justify-between text-xs mb-2">
                                <span>{lang === 'ar' ? p.nameAr : p.name}</span>
                                <span className="font-mono">{p.score}%</span>
                              </div>
                              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500" style={{ width: `${p.score}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="glass-panel p-5">
                        <h3 className="text-sm font-bold mb-4 uppercase tracking-widest opacity-60">{t.riskLevel}</h3>
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full border-4 border-rose-500/20 flex items-center justify-center">
                            <AlertTriangle className="text-rose-500" size={24} />
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-rose-500">HIGH</div>
                            <div className="text-[10px] opacity-40 uppercase tracking-widest">Strategic Risk</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 2. Simulation Area (Center) */}
                    <div className="col-span-12 lg:col-span-6 flex flex-col gap-4">
                      <div className="flex-1 glass-panel p-6 flex flex-col gap-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/20">
                          <motion.div 
                            animate={{ x: ['-100%', '100%'] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                            className="w-1/3 h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]"
                          />
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <h3 className="text-lg font-bold flex items-center gap-2">
                            <Cpu className="text-emerald-400" size={20} />
                            {t.simulationArea}
                          </h3>
                          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Live AI Simulation
                          </div>
                        </div>

                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[
                            { title: t.initialScenarios + ' 1', success: 85, impact: 'Positive' },
                            { title: t.initialScenarios + ' 2', success: 42, impact: 'Negative' },
                            { title: t.initialScenarios + ' 3', success: 68, impact: 'Neutral' },
                            { title: t.initialScenarios + ' 4', success: 91, impact: 'Optimal' },
                          ].map((s, i) => (
                            <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col justify-between group hover:border-emerald-500/30 transition-all">
                              <div className="flex justify-between items-start mb-4">
                                <span className="text-sm font-bold">{s.title}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded ${s.success > 70 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                  {s.success}% {t.expectedSuccessRate}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-xs opacity-60">
                                <Zap size={14} />
                                Impact: {s.impact}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
                          <div className="flex items-center gap-3 mb-2">
                            <MessageSquareText className="text-emerald-400" size={18} />
                            <span className="text-sm font-bold">{t.aiExpertInsight}</span>
                          </div>
                          <p className="text-xs text-white/60 leading-relaxed italic">
                            "Based on current data trends and simulated outcomes, Scenario 4 offers the highest strategic alignment with Dubai Customs Vision 2026, minimizing operational friction while maximizing digital throughput."
                          </p>
                        </div>
                      </div>

                      {/* 4. Decision Bar (Bottom) */}
                      <div className="glass-panel p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <button className="px-6 py-3 bg-white/5 rounded-xl text-sm font-bold hover:bg-white/10 transition-all border border-white/10">
                            {t.alternativeSelection}
                          </button>
                          <button className="px-6 py-3 bg-emerald-500/20 text-emerald-400 rounded-xl text-sm font-bold hover:bg-emerald-500/30 transition-all border border-emerald-500/30">
                            {t.digitalVoting}
                          </button>
                        </div>
                        <button 
                          onClick={() => setCouncil(prev => ({ ...prev, isMeetingActive: false }))}
                          className="px-8 py-3 bg-emerald-500 text-black rounded-xl text-sm font-bold hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                        >
                          {t.officialApproval} & {t.executionPlan}
                        </button>
                      </div>
                    </div>

                    {/* 3. Leadership Interaction (Right) */}
                    <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
                      <div className="flex-1 glass-panel p-5 flex flex-col gap-4 overflow-hidden">
                        <h3 className="text-sm font-bold uppercase tracking-widest opacity-60">{t.leadershipInteraction}</h3>
                        
                        {/* Video Grid */}
                        <div className="grid grid-cols-2 gap-2">
                          {CRISIS_PARTICIPANTS.slice(0, 4).map(p => (
                            <div key={p.id} className="aspect-video bg-white/5 rounded-lg relative overflow-hidden group">
                              <img 
                                src={`https://picsum.photos/seed/${p.id}/300/200`} 
                                alt={p.name}
                                className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 rounded text-[8px] font-bold uppercase tracking-widest">
                                {lang === 'ar' ? p.nameAr : p.name}
                              </div>
                              <div className="absolute top-1 right-1">
                                <Mic size={10} className="text-emerald-400" />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Chat Area */}
                        <div className="flex-1 bg-black/20 rounded-xl p-3 overflow-y-auto custom-scrollbar space-y-3">
                          {crisisRoom.messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                              <MessageSquareText size={32} className="mb-2" />
                              <span className="text-[10px] uppercase tracking-widest">{t.chatDiscussion}</span>
                            </div>
                          ) : (
                            crisisRoom.messages.map((msg) => (
                              <div key={msg.id} className="flex flex-col gap-1">
                                <span className={`text-[10px] font-bold ${msg.sender === 'expert' ? 'text-amber-400' : 'text-emerald-400'}`}>
                                  {lang === 'ar' ? msg.senderNameAr : msg.senderName}
                                </span>
                                <p className={`text-[11px] p-2 rounded-lg rounded-tl-none ${
                                  msg.sender === 'expert' 
                                    ? 'bg-emerald-500/10 border border-emerald-500/20 italic' 
                                    : 'bg-white/5'
                                }`}>
                                  {msg.text}
                                </p>
                              </div>
                            ))
                          )}
                        </div>

                        {/* Chat Input */}
                        <form 
                          onSubmit={(e) => {
                            e.preventDefault();
                            const input = e.currentTarget.querySelector('input');
                            if (input && input.value.trim()) {
                              const text = input.value;
                              input.value = '';
                              setCrisisRoom(prev => ({
                                ...prev,
                                messages: [
                                  ...prev.messages,
                                  {
                                    id: Date.now().toString(),
                                    sender: 'management',
                                    senderName: 'DG',
                                    senderNameAr: 'المدير العام',
                                    text,
                                    timestamp: new Date().toLocaleTimeString()
                                  }
                                ]
                              }));
                              // Simulate AI response
                              setTimeout(() => {
                                setCrisisRoom(prev => ({
                                  ...prev,
                                  messages: [
                                    ...prev.messages,
                                    {
                                      id: (Date.now() + 1).toString(),
                                      sender: 'expert',
                                      senderName: 'AI EXPERT',
                                      senderNameAr: 'الخبير الذكي',
                                      text: lang === 'ar' ? 'جاري تحليل استفسارك بناءً على السيناريو المختار...' : 'Analyzing your query based on the selected scenario...',
                                      timestamp: new Date().toLocaleTimeString()
                                    }
                                  ]
                                }));
                              }, 1000);
                            }
                          }}
                          className="flex gap-2"
                        >
                          <input 
                            type="text" 
                            placeholder={t.aiQuestioning}
                            className="flex-1 bg-white/5 border-none rounded-lg text-xs p-2 focus:ring-emerald-500/50"
                          />
                          <button type="submit" className="p-2 bg-emerald-500 rounded-lg text-black">
                            <Send size={14} />
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bug Report Modal */}
      <AnimatePresence>
        {isBugModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#0a0a0a] border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-rose-500/20 text-rose-400 rounded-lg flex items-center justify-center">
                    <Bug size={18} />
                  </div>
                  <h3 className="font-bold text-lg">{t.feedbackTitle}</h3>
                </div>
                <button 
                  onClick={() => setIsBugModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <textarea 
                  value={bugDescription}
                  onChange={(e) => setBugDescription(e.target.value)}
                  placeholder={t.feedbackPlaceholder}
                  className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors resize-none"
                />
                <button 
                  onClick={async () => {
                    if (!bugDescription.trim()) return;
                    setIsSubmittingBug(true);
                    // Simulate API call
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    alert(t.feedbackSent);
                    setBugDescription('');
                    setIsBugModalOpen(false);
                    setIsSubmittingBug(false);
                  }}
                  disabled={isSubmittingBug || !bugDescription.trim()}
                  className="w-full py-3 bg-emerald-500 text-black font-bold rounded-xl text-sm hover:bg-emerald-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmittingBug ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                  {t.submitFeedback}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Pillar Modal */}
      <AnimatePresence>
        {isEditPillarModalOpen && editingPillar && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#0a0a0a] border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-emerald-500/20 text-emerald-400 rounded-lg flex items-center justify-center">
                    <Settings size={18} />
                  </div>
                  <h3 className="font-bold text-lg">{t.editPillar}</h3>
                </div>
                <button 
                  onClick={() => setIsEditPillarModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">{t.adjustScore} ({tempScore}%)</label>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={tempScore}
                    onChange={(e) => setTempScore(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-3">{t.adjustStatus}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[ReadinessLevel.HIGH, ReadinessLevel.MEDIUM, ReadinessLevel.LOW].map((level) => (
                      <button
                        key={level}
                        onClick={() => setTempStatus(level)}
                        className={`py-2 rounded-xl text-[10px] font-bold border transition-all ${tempStatus === level ? 'bg-white/10 border-emerald-500 text-emerald-400' : 'bg-white/5 border-transparent text-white/40 hover:bg-white/10'}`}
                      >
                        {lang === 'ar' ? (level === ReadinessLevel.HIGH ? 'عالية' : level === ReadinessLevel.MEDIUM ? 'متوسطة' : 'منخفضة') : level}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsEditPillarModalOpen(false)}
                    className="flex-1 py-3 bg-white/5 text-white font-bold rounded-xl text-sm hover:bg-white/10 transition-colors"
                  >
                    {t.cancel}
                  </button>
                  <button 
                    onClick={() => setIsConfirmPillarUpdateOpen(true)}
                    className="flex-1 py-3 bg-emerald-500 text-black font-bold rounded-xl text-sm hover:bg-emerald-400 transition-colors"
                  >
                    {t.saveChanges}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {isConfirmPillarUpdateOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#0a0a0a] border border-white/10 rounded-3xl w-full max-w-sm p-8 text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-bold mb-4">{t.confirm}</h3>
              <p className="text-white/60 text-sm leading-relaxed mb-8">
                {t.confirmPillarUpdate}
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsConfirmPillarUpdateOpen(false)}
                  className="flex-1 py-3 bg-white/5 text-white font-bold rounded-xl text-sm hover:bg-white/10 transition-colors"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={() => {
                    if (editingPillar) {
                      const updatedPillars = pillars.map(p => 
                        p.id === editingPillar.id 
                          ? { ...p, score: tempScore, status: tempStatus } 
                          : p
                      );
                      setPillars(updatedPillars);
                      
                      // Update selectedPillar if it's the one we edited
                      if (selectedPillar?.id === editingPillar.id) {
                        setSelectedPillar({ ...editingPillar, score: tempScore, status: tempStatus });
                      }

                      setManagementAlerts(prev => [
                        {
                          id: `manual-update-${editingPillar.id}-${Date.now()}`,
                          en: `Manual update: ${editingPillar.name} readiness adjusted to ${tempScore}% (${tempStatus}).`,
                          ar: `تحديث يدوي: تم تعديل جاهزية ${editingPillar.nameAr} إلى ${tempScore}% (${tempStatus === ReadinessLevel.HIGH ? 'عالية' : tempStatus === ReadinessLevel.MEDIUM ? 'متوسطة' : 'منخفضة'}).`
                        },
                        ...prev
                      ].slice(0, 5));
                    }
                    setIsConfirmPillarUpdateOpen(false);
                    setIsEditPillarModalOpen(false);
                    setEditingPillar(null);
                  }}
                  className="flex-1 py-3 bg-emerald-500 text-black font-bold rounded-xl text-sm hover:bg-emerald-400 transition-colors"
                >
                  {t.confirm}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Post-Crisis Report Modal */}
      <AnimatePresence>
        {isPostCrisisReportOpen && postCrisisReport && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#0a0a0a] border border-white/10 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                    <FileText className="text-black" size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{t.postCrisisReport}</h3>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">{t.generatedByAI}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsPostCrisisReportOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                <div className="prose prose-invert prose-emerald max-w-none">
                  <Markdown>{postCrisisReport}</Markdown>
                </div>
              </div>
              <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-white/5">
                <button 
                  onClick={() => setIsPostCrisisReportOpen(false)}
                  className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl text-sm hover:bg-emerald-400 transition-colors"
                >
                  {t.confirm}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Voice Meeting Overlay */}
      <AnimatePresence>
        {isVoiceMeetingActive && (
          <VoiceMeetingOverlay 
            lang={lang}
            t={t}
            mode={meetingMode}
            summary={voiceSummary}
            showScenarios={showVoiceScenarios}
            onClose={() => {
              setIsVoiceMeetingActive(false);
              setVoiceSummary(null);
              setShowVoiceScenarios(false);
            }}
            onAskAI={() => {
              const summaryText = lang === 'ar' 
                ? 'الوضع الحالي يشير إلى تعطل في الأنظمة التقنية لمنفذ جبل علي، مما أثر على زمن التخليص بنسبة 15%. نوصي بتفعيل خطة الطوارئ البديلة فوراً.'
                : 'The current situation indicates a technical system disruption at Jebel Ali port, affecting clearance times by 15%. We recommend activating the alternative emergency plan immediately.';
              setVoiceSummary(summaryText);
              playSpeech(summaryText);
            }}
            onShowScenarios={() => setShowVoiceScenarios(true)}
          />
        )}
      </AnimatePresence>

      {/* Executive Chat Overlay */}
      <AnimatePresence>
        {isExecutiveChatActive && (
          <ExecutiveChat 
            lang={lang}
            t={t}
            onClose={() => setIsExecutiveChatActive(false)}
            chat={executiveChat}
            query={executiveQuery}
            setQuery={setExecutiveQuery}
            onSubmit={handleExecutiveChatSubmit}
            isLoading={isExecutiveLoading}
            onPlaySpeech={playSpeech}
          />
        )}
      </AnimatePresence>

      {/* Risk Point Analysis Modal */}
      <AnimatePresence>
        {selectedRiskPoint && showRiskModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowRiskModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111111] border border-white/10 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${
                    selectedRiskPoint.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                    selectedRiskPoint.severity === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {selectedRiskPoint.type === 'geopolitical' ? <Globe size={24} /> :
                     selectedRiskPoint.type === 'weather' ? <CloudLightning size={24} /> :
                     <ShieldAlert size={24} />}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{lang === 'ar' ? selectedRiskPoint.nameAr : selectedRiskPoint.name}</h2>
                    <p className="text-white/40 text-sm uppercase tracking-wider">
                      {lang === 'ar' ? (selectedRiskPoint.type === 'geopolitical' ? 'جيوسياسي' : selectedRiskPoint.type === 'weather' ? 'طقس' : 'سيبراني') : selectedRiskPoint.type} RISK
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowRiskModal(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                  <h3 className="text-sm font-bold text-white/40 mb-2 uppercase tracking-widest flex items-center gap-2">
                    <Info size={16} /> {lang === 'ar' ? 'الوصف' : 'Description'}
                  </h3>
                  <p className="text-white/80 leading-relaxed">
                    {lang === 'ar' ? selectedRiskPoint.descriptionAr : selectedRiskPoint.description}
                  </p>
                </div>

                {(selectedRiskPoint.impact || selectedRiskPoint.impactAr) && (
                  <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                    <h3 className="text-sm font-bold text-red-400 mb-2 uppercase tracking-widest flex items-center gap-2">
                      <Activity size={16} /> {lang === 'ar' ? 'التأثير المحتمل' : 'Potential Impact'}
                    </h3>
                    <p className="text-white/80 leading-relaxed">
                      {lang === 'ar' ? selectedRiskPoint.impactAr : selectedRiskPoint.impact}
                    </p>
                  </div>
                )}

                {(selectedRiskPoint.mitigation || selectedRiskPoint.mitigationAr) && (
                  <div className="p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                    <h3 className="text-sm font-bold text-emerald-400 mb-3 uppercase tracking-widest flex items-center gap-2">
                      <ShieldCheck size={16} /> {lang === 'ar' ? 'استراتيجيات التخفيف' : 'Mitigation Strategies'}
                    </h3>
                    <ul className="space-y-2">
                      {(lang === 'ar' ? selectedRiskPoint.mitigationAr : selectedRiskPoint.mitigation)?.map((strategy, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-white/80">
                          <span className="text-emerald-400 mt-1">•</span>
                          <span>{strategy}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(selectedRiskPoint.affectedCenters || selectedRiskPoint.affectedCentersAr) && (
                  <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                    <h3 className="text-sm font-bold text-white/40 mb-3 uppercase tracking-widest flex items-center gap-2">
                      <MapPin size={16} /> {lang === 'ar' ? 'المراكز المتأثرة' : 'Affected Centers'}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {(lang === 'ar' ? selectedRiskPoint.affectedCentersAr : selectedRiskPoint.affectedCenters)?.map((center, idx) => (
                        <span key={idx} className="px-3 py-1 bg-white/10 rounded-full text-sm">
                          {center}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 flex gap-4">
                  <button 
                    onClick={() => {
                      setActiveTab('local-map');
                      setShowRiskModal(false);
                    }}
                    className="flex-1 py-4 bg-emerald-500 text-black rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-400 transition-all"
                  >
                    <MapPin size={20} />
                    {lang === 'ar' ? 'تحليل على الخريطة المحلية' : 'Analyze on Local Map'}
                  </button>
                  <button 
                    onClick={() => setShowRiskModal(false)}
                    className="flex-1 py-4 bg-white/5 text-white rounded-xl font-bold border border-white/10 hover:bg-white/10 transition-all"
                  >
                    {lang === 'ar' ? 'إغلاق' : 'Close'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
