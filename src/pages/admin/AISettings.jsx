import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, CheckCircle, Check, RefreshCw, Bot } from 'lucide-react';
import { 
  BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, ResponsiveContainer 
} from 'recharts';
import { useNursery } from '../../context/NurseryContext';
import { dbService } from '../../services/db';

const AISettings = () => {
  const { settings, updateSettings } = useNursery();

  const [settingsForm, setSettingsForm] = useState({
    aiEnabled: settings?.aiEnabled !== false,
    aiWelcomeMessage: settings?.aiWelcomeMessage || 'Hello! I am your AI Nursery Assistant. How can I help you choose or care for your plants today?',
    aiSuggestedQuestions: settings?.aiSuggestedQuestions || [
      'What are the best indoor plants?',
      'How often should I water my Snake Plant?',
      'Do you provide landscaping services?',
      'How can I order on WhatsApp?'
    ],
    aiSystemPrompt: settings?.aiSystemPrompt || ''
  });

  const [aiStats, setAiStats] = useState({
    conversationsCount: 0,
    messagesCount: 0,
    questionClicks: {},
    mostAskedQuestions: {}
  });

  const [aiSettingsSuccess, setAiSettingsSuccess] = useState(false);
  const [aiSettingsLoading, setAiSettingsLoading] = useState(false);

  useEffect(() => {
    if (settings) {
      setSettingsForm(prev => ({
        ...prev,
        aiEnabled: settings.aiEnabled !== false,
        aiWelcomeMessage: settings.aiWelcomeMessage || prev.aiWelcomeMessage,
        aiSuggestedQuestions: settings.aiSuggestedQuestions || prev.aiSuggestedQuestions,
        aiSystemPrompt: settings.aiSystemPrompt || prev.aiSystemPrompt
      }));
    }
  }, [settings]);

  useEffect(() => {
    const fetchAIStats = async () => {
      try {
        const stats = await dbService.getAIStats();
        setAiStats(stats || {
          conversationsCount: 0,
          messagesCount: 0,
          questionClicks: {},
          mostAskedQuestions: {}
        });
      } catch (e) {
        console.error("Error fetching AI stats:", e);
      }
    };
    fetchAIStats();
  }, []);

  const handleAISettingsSubmit = async (e) => {
    e.preventDefault();
    setAiSettingsLoading(true);
    try {
      if (updateSettings) {
        await updateSettings(settingsForm);
      }
      setAiSettingsSuccess(true);
      setTimeout(() => setAiSettingsSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setAiSettingsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="glass-card p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white dark:bg-[#081b10]/60 space-y-8"
    >
      <div className="border-b border-green-950/20 pb-4">
        <h2 className="font-serif font-bold text-xl text-gray-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-emerald-500" />
          AI Nursery Assistant Panel
        </h2>
        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 font-semibold">Configure the floating chatbot assistant settings and view usage statistics.</p>
      </div>

      {aiSettingsSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-xs text-emerald-400 font-bold">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>AI Settings saved and synced successfully!</span>
        </div>
      )}

      {/* AI Status & Config Form */}
      <form onSubmit={handleAISettingsSubmit} className="space-y-6 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300">
        <div className="space-y-4">
          <h3 className="text-gray-900 dark:text-white text-xs uppercase font-extrabold tracking-wider border-l-2 border-[#10b981] pl-2 text-left">AI Assistant Settings</h3>
          
          {/* Toggle Enable/Disable */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/30 rounded-2xl">
            <div className="text-left">
              <label className="text-xs font-bold text-gray-900 dark:text-white block">Enable AI Nursery Assistant</label>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold block mt-0.5">Toggle the floating chat button on/off on public pages.</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input 
                type="checkbox"
                checked={settingsForm.aiEnabled}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, aiEnabled: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-green-950/50 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-white" />
            </label>
          </div>

          {/* Welcome Message */}
          <div className="space-y-1 text-left">
            <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Welcome Message</label>
            <textarea 
              rows="2" required
              value={settingsForm.aiWelcomeMessage}
              onChange={(e) => setSettingsForm(prev => ({ ...prev, aiWelcomeMessage: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl focus:outline-none focus:border-[#10b981] text-gray-900 dark:text-white resize-none"
            />
          </div>

          {/* System Prompt Template */}
          <div className="space-y-1 text-left">
            <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 font-sans">AI System Prompt Template</label>
            <textarea 
              rows="6" required
              value={settingsForm.aiSystemPrompt}
              onChange={(e) => setSettingsForm(prev => ({ ...prev, aiSystemPrompt: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl focus:outline-none focus:border-[#10b981] text-gray-900 dark:text-white font-mono text-xs leading-relaxed"
            />
            <span className="text-[9px] text-gray-500 dark:text-gray-400 block leading-normal mt-0.5">Use placeholders like <code>{'{businessInfo}'}</code>, <code>{'{availablePlants}'}</code>, and <code>{'{servicesInfo}'}</code> to inject dynamically retrieved website data.</span>
          </div>

          {/* Suggested Questions */}
          <div className="space-y-1 text-left">
            <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Suggested Questions (One per line)</label>
            <textarea 
              rows="4" required
              value={settingsForm.aiSuggestedQuestions.join('\n')}
              onChange={(e) => setSettingsForm(prev => ({ 
                ...prev, 
                aiSuggestedQuestions: e.target.value.split('\n').filter(q => q.trim() !== '') 
              }))}
              className="w-full px-3.5 py-2.5 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl focus:outline-none focus:border-[#10b981] text-gray-900 dark:text-white font-sans"
              placeholder="What are the best indoor plants?&#10;How often should I water my Snake Plant?&#10;Do you provide landscaping services?"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={aiSettingsLoading}
          className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-50"
        >
          {aiSettingsLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>Save AI Configuration</span>
        </button>
      </form>

      {/* Usage Statistics Section */}
      <div className="space-y-6 pt-6 border-t border-green-950/20">
        <h3 className="text-gray-900 dark:text-white text-xs uppercase font-extrabold tracking-wider border-l-2 border-[#10b981] pl-2 text-left">Usage Statistics & Analytics</h3>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-[#020a05]/60 border border-gray-200 dark:border-green-950/30 rounded-2xl flex items-center justify-between text-left">
            <div>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider block">Conversations Started</span>
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white block mt-1">{aiStats?.conversationsCount || 0}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-450">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-[#020a05]/60 border border-gray-200 dark:border-green-950/30 rounded-2xl flex items-center justify-between text-left">
            <div>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider block">Messages Processed</span>
              <span className="text-3xl font-extrabold text-emerald-400 block mt-1">{aiStats?.messagesCount || 0}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-450">
              <Bot className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Dual Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Suggested Questions Clicks Chart */}
          {Object.keys(aiStats?.questionClicks || {}).length > 0 ? (
            <div className="p-4 sm:p-5 bg-gray-50 dark:bg-[#020a05]/30 border border-gray-200 dark:border-green-950/20 rounded-2xl text-left space-y-4">
              <h4 className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Suggested Questions Click Activity</h4>
              <div className="w-full overflow-hidden">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={Object.entries(aiStats?.questionClicks || {}).map(([key, val]) => ({
                    question: key.length > 20 ? key.substring(0, 18) + '..' : key,
                    clicks: val
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#14532d" opacity={0.15} />
                    <XAxis dataKey="question" stroke="#6b7280" fontSize={9} tickLine={false} />
                    <YAxis stroke="#6b7280" fontSize={9} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#020d06', border: '1px solid #14532d', borderRadius: '12px' }}
                      labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="clicks" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="p-6 bg-gray-50 dark:bg-[#020a05]/10 border border-gray-200 dark:border-green-950/10 rounded-2xl text-center text-xs text-gray-500 font-semibold flex items-center justify-center min-h-[200px]">
              No click data recorded yet for suggested questions.
            </div>
          )}

          {/* Most Asked Topics Chart */}
          {Object.keys(aiStats?.mostAskedQuestions || {}).length > 0 ? (
            <div className="p-4 sm:p-5 bg-gray-50 dark:bg-[#020a05]/30 border border-gray-200 dark:border-green-950/20 rounded-2xl text-left space-y-4">
              <h4 className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Most Asked Topics (User Queries)</h4>
              <div className="w-full overflow-hidden">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={Object.entries(aiStats?.mostAskedQuestions || {}).map(([key, val]) => ({
                    topic: key.replace(' Plants Search', '').replace(' Inquiry', '').replace(' Advice', ''),
                    queries: val
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#14532d" opacity={0.15} />
                    <XAxis dataKey="topic" stroke="#6b7280" fontSize={8} tickLine={false} />
                    <YAxis stroke="#6b7280" fontSize={9} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#020d06', border: '1px solid #14532d', borderRadius: '12px' }}
                      labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="queries" fill="#ecc347" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="p-6 bg-gray-50 dark:bg-[#020a05]/10 border border-gray-200 dark:border-green-950/10 rounded-2xl text-center text-xs text-gray-500 font-semibold flex items-center justify-center min-h-[200px]">
              No topic inquiry data recorded yet.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AISettings;
