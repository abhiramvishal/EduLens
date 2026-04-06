import React, { useState } from 'react';
import { Search, ShieldCheck, MapPin, BookOpen, Users, Info, ChevronRight, Loader2, Sparkles, AlertCircle, CheckCircle2, History, Scale, FileText, Download, Share2 } from 'lucide-react';
import { ClassroomProfile, Resource, EvaluationScorecard } from './types';
import { geminiService } from './services/gemini';
import { cn } from './lib/utils';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab, profile }: { activeTab: string, setActiveTab: (t: string) => void, profile: ClassroomProfile }) => {
  const menuItems = [
    { id: 'search', icon: Search, label: 'Smart Search' },
    { id: 'profile', icon: Users, label: 'Classroom Profile' },
    { id: 'library', icon: BookOpen, label: 'Resource Library' },
    { id: 'history', icon: History, label: 'Recent Activity' },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-200">
          <ShieldCheck size={24} />
        </div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">EduLens</h1>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === item.id 
                ? "bg-brand-50 text-brand-700 shadow-sm" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon size={18} className={activeTab === item.id ? "text-brand-600" : "text-slate-400"} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Current Context</p>
          <div className="flex items-center gap-2 text-sm text-slate-700 font-medium truncate">
            <MapPin size={14} className="text-brand-500 shrink-0" />
            <span className="truncate">{profile.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600 mt-1 truncate">
            <BookOpen size={14} className="text-brand-500 shrink-0" />
            <span className="truncate">Year {profile.yearLevel} {profile.subject}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const ScorecardModal = ({ scorecard, onClose }: { scorecard: EvaluationScorecard, onClose: () => void }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-100';
    return 'text-rose-600 bg-rose-50 border-rose-100';
  };

  const metrics = [
    { label: 'Accuracy', ...scorecard.accuracy },
    { label: 'Bias', ...scorecard.bias },
    { label: 'Safety', ...scorecard.safety },
    { label: 'Age Appropriateness', ...scorecard.ageAppropriateness },
    { label: 'Cultural Sensitivity', ...scorecard.culturalSensitivity },
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Quality & Safety Scorecard</h3>
            <p className="text-sm text-slate-500">Automated evaluation based on curriculum standards</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <ChevronRight className="rotate-90" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto space-y-6">
          {metrics.map((m) => (
            <div key={m.label} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-700">{m.label}</span>
                <span className={cn("px-3 py-1 rounded-full text-sm font-bold border", getScoreColor(m.score))}>
                  {m.score}/100
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className={cn("h-full transition-all duration-500", 
                    m.score >= 80 ? 'bg-emerald-500' : m.score >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                  )}
                  style={{ width: `${m.score}%` }}
                />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed italic">"{m.explanation}"</p>
            </div>
          ))}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-brand-600 text-white rounded-lg font-semibold hover:bg-brand-700 transition-colors shadow-md shadow-brand-100"
          >
            Acknowledge & Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const AdaptationView = ({ resource, adapted, onClose }: { resource: Resource, adapted: { content: string, adaptationNotes: string }, onClose: () => void }) => {
  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ChevronRight className="rotate-180" />
          </button>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Adapted: {resource.title}</h3>
            <p className="text-xs text-slate-500">Localized for Melbourne Year 9 Humanities</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all">
            <Download size={16} /> Export PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 shadow-lg shadow-brand-100 transition-all">
            <Share2 size={16} /> Share to Library
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 lg:p-12">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-brand-50 border border-brand-100 rounded-2xl p-6">
              <h4 className="flex items-center gap-2 text-brand-800 font-bold mb-3">
                <Sparkles size={18} /> Adaptation Strategy
              </h4>
              <p className="text-brand-700 text-sm leading-relaxed">
                {adapted.adaptationNotes}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
              <h4 className="flex items-center gap-2 text-slate-800 font-bold mb-3">
                <Info size={18} /> IP & Citation
              </h4>
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Source</p>
                  <p className="text-xs font-medium text-slate-700">{resource.source}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Copyright</p>
                  <p className="text-xs font-medium text-slate-700">{resource.ipStatus}</p>
                </div>
                <button className="text-[10px] font-bold text-brand-600 hover:underline">
                  Generate APA Citation
                </button>
              </div>
            </div>
          </div>

          <div className="markdown-body prose prose-slate lg:prose-lg bg-white p-8 lg:p-12 rounded-3xl border border-slate-100 shadow-sm">
            <ReactMarkdown>{adapted.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

const ResourceCard = ({ resource, profile, onSave }: { resource: Resource, profile: ClassroomProfile, onSave: (r: Resource) => void }) => {
  const [evaluating, setEvaluating] = useState(false);
  const [scorecard, setScorecard] = useState<EvaluationScorecard | null>(null);
  const [adapting, setAdapting] = useState<string | null>(null);
  const [adapted, setAdapted] = useState<{ content: string, adaptationNotes: string } | null>(null);
  const [generatingLesson, setGeneratingLesson] = useState(false);

  const handleEvaluate = async () => {
    setEvaluating(true);
    try {
      const result = await geminiService.evaluateResource(resource);
      setScorecard(result);
    } catch (e) {
      console.error(e);
    } finally {
      setEvaluating(false);
    }
  };

  const handleAdapt = async (mode: 'standard' | 'extension' | 'support' | 'eald' = 'standard') => {
    setAdapting(mode);
    try {
      const result = await geminiService.adaptResource(resource, profile, mode);
      setAdapted(result);
    } catch (e) {
      console.error(e);
    } finally {
      setAdapting(null);
    }
  };

  const handleGenerateLesson = async () => {
    setGeneratingLesson(true);
    try {
      const result = await geminiService.generateLessonPlan(resource, profile);
      setAdapted({ content: result.content, adaptationNotes: "Full lesson plan generated based on resource and classroom profile." });
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingLesson(false);
    }
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl hover:border-brand-200 transition-all duration-300 group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider">
              {resource.type}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500 font-medium">{resource.source}</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
            {resource.title}
          </h3>
        </div>
        <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg text-[10px] font-bold">
          <CheckCircle2 size={12} />
          VERIFIED
        </div>
      </div>

      <p className="text-slate-600 text-sm line-clamp-3 mb-6 leading-relaxed">
        {resource.content}
      </p>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={handleEvaluate}
            disabled={evaluating}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            {evaluating ? <Loader2 size={14} className="animate-spin" /> : <Scale size={14} />}
            View Scorecard
          </button>
          
          <div className="h-6 w-px bg-slate-100 mx-1" />

          <button 
            onClick={() => handleAdapt('standard')}
            disabled={!!adapting}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-brand-50 text-brand-700 hover:bg-brand-100 disabled:opacity-50"
          >
            {adapting === 'standard' ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Adapt to Context
          </button>

          <div className="flex gap-1">
            <button 
              onClick={() => handleAdapt('extension')}
              disabled={!!adapting}
              title="Generate Extension Version"
              className="px-3 py-2 rounded-lg text-[10px] font-bold bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50"
            >
              {adapting === 'extension' ? <Loader2 size={12} className="animate-spin" /> : 'EXT'}
            </button>
            <button 
              onClick={() => handleAdapt('support')}
              disabled={!!adapting}
              title="Generate Supported Version"
              className="px-3 py-2 rounded-lg text-[10px] font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 disabled:opacity-50"
            >
              {adapting === 'support' ? <Loader2 size={12} className="animate-spin" /> : 'SUP'}
            </button>
            <button 
              onClick={() => handleAdapt('eald')}
              disabled={!!adapting}
              title="Generate EAL/D Version"
              className="px-3 py-2 rounded-lg text-[10px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-50"
            >
              {adapting === 'eald' ? <Loader2 size={12} className="animate-spin" /> : 'EAL/D'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
          <button 
            onClick={handleGenerateLesson}
            disabled={generatingLesson}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {generatingLesson ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
            Generate Lesson Plan
          </button>
          
          <button 
            onClick={() => onSave(resource)}
            className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"
          >
            <BookOpen size={20} />
          </button>
        </div>
      </div>

      {scorecard && <ScorecardModal scorecard={scorecard} onClose={() => setScorecard(null)} />}
      {adapted && <AdaptationView resource={resource} adapted={adapted} onClose={() => setAdapted(null)} />}
    </motion.div>
  );
};

// --- Main App Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Resource[]>([]);
  const [profile, setProfile] = useState<ClassroomProfile>({
    id: '1',
    name: 'Melbourne Year 9 Humanities',
    location: 'Melbourne, VIC, Australia',
    yearLevel: '9',
    subject: 'Humanities',
    studentInterests: ['Local History', 'Social Justice', 'Environmentalism'],
    learnerNeeds: ['EAL/D', 'Mixed Ability'],
    curriculum: 'Victorian Curriculum (F-10)'
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    try {
      const data = await geminiService.searchResources(query, profile);
      setResults(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} profile={profile} />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          
          {activeTab === 'search' && (
            <div className="space-y-8">
              <header className="space-y-2">
                <h2 className="text-3xl font-bold text-slate-900">Smart Resource Discovery</h2>
                <p className="text-slate-500">AI-powered search tuned to your classroom profile and curriculum.</p>
              </header>

              <form onSubmit={handleSearch} className="relative group">
                <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                  <Search className="text-slate-400 group-focus-within:text-brand-500 transition-colors" size={20} />
                </div>
                <input 
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for topics, curriculum codes, or learning goals..."
                  className="w-full pl-14 pr-32 py-5 bg-white border-2 border-slate-100 rounded-2xl shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-50 outline-none transition-all text-lg placeholder:text-slate-300"
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="absolute right-3 top-3 bottom-3 px-6 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-100 flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                  Search
                </button>
              </form>

              <div className="grid grid-cols-1 gap-6">
                {loading && (
                  <div className="py-20 flex flex-col items-center justify-center text-slate-400 space-y-4">
                    <Loader2 size={48} className="animate-spin text-brand-500" />
                    <p className="font-medium animate-pulse">Scanning trusted source pools...</p>
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <AnimatePresence>
                    {results.map((res) => (
                      <ResourceCard 
                        key={res.id} 
                        resource={res} 
                        profile={profile} 
                        onSave={(r) => console.log('Saved', r)} 
                      />
                    ))}
                  </AnimatePresence>
                )}

                {!loading && results.length === 0 && !query && (
                  <div className="bg-white border border-dashed border-slate-200 rounded-3xl p-12 text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                      <Search size={32} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Start your discovery</h3>
                      <p className="text-slate-500 max-w-md mx-auto">Enter a topic above to find high-quality resources adapted to your specific classroom context.</p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 pt-4">
                      {['Industrial Revolution', 'Climate Change VIC', 'Year 9 Poetry', 'Indigenous History'].map(tag => (
                        <button 
                          key={tag}
                          onClick={() => { setQuery(tag); }}
                          className="px-4 py-2 bg-slate-50 text-slate-600 rounded-full text-sm font-medium hover:bg-brand-50 hover:text-brand-600 transition-colors"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-8">
              <header className="space-y-2">
                <h2 className="text-3xl font-bold text-slate-900">Classroom Profile</h2>
                <p className="text-slate-500">Define your context to enable one-click localization and adaptation.</p>
              </header>

              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <MapPin size={16} className="text-brand-500" /> Location Context
                    </label>
                    <input 
                      type="text" 
                      value={profile.location}
                      onChange={(e) => setProfile({...profile, location: e.target.value})}
                      className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:border-brand-400 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                      <FileText size={16} className="text-brand-500" /> Curriculum Standard
                    </label>
                    <select 
                      value={profile.curriculum}
                      onChange={(e) => setProfile({...profile, curriculum: e.target.value})}
                      className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:border-brand-400 transition-all"
                    >
                      <option>Victorian Curriculum (F-10)</option>
                      <option>ACARA v9.0</option>
                      <option>NSW Syllabus</option>
                      <option>IB Middle Years Programme</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Sparkles size={16} className="text-brand-500" /> Student Interests & Needs
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[...profile.studentInterests, ...profile.learnerNeeds].map((tag, i) => (
                      <span key={i} className="px-4 py-2 bg-brand-50 text-brand-700 rounded-full text-sm font-bold flex items-center gap-2">
                        {tag}
                        <button className="hover:text-brand-900">×</button>
                      </span>
                    ))}
                    <button className="px-4 py-2 border-2 border-dashed border-slate-200 text-slate-400 rounded-full text-sm font-bold hover:border-brand-400 hover:text-brand-600 transition-all">
                      + Add Tag
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50 flex justify-end">
                  <button className="px-8 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-100 transition-all">
                    Save Profile Changes
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl space-y-2">
                  <ShieldCheck className="text-emerald-600" size={24} />
                  <h4 className="font-bold text-emerald-900">Safety Filter Active</h4>
                  <p className="text-xs text-emerald-700">Resources are automatically filtered for Year {profile.yearLevel} appropriateness.</p>
                </div>
                <div className="bg-brand-50 border border-brand-100 p-6 rounded-2xl space-y-2">
                  <MapPin className="text-brand-600" size={24} />
                  <h4 className="font-bold text-brand-900">Local Context Ready</h4>
                  <p className="text-xs text-brand-700">AI will prioritize {profile.location} landmarks and history.</p>
                </div>
                <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl space-y-2">
                  <AlertCircle className="text-amber-600" size={24} />
                  <h4 className="font-bold text-amber-900">EAL/D Support</h4>
                  <p className="text-xs text-amber-700">Adaptation engine will simplify complex vocabulary for language learners.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'library' && (
            <div className="py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                <BookOpen size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Your Resource Library</h3>
              <p className="text-slate-500 max-w-md mx-auto">Resources you save or adapt will appear here for easy access and sharing with colleagues.</p>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                <History size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
              <p className="text-slate-500 max-w-md mx-auto">Track your recent searches and adaptations.</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
