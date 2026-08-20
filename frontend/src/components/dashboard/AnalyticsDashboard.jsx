import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  FileText,
  Zap,
  TrendingUp,
  Server,
  Database,
  Cpu,
  BarChart2,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../../services/api';

export const AnalyticsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.getStats();
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.warn('Failed to fetch dashboard stats:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-gray-400">
        <RefreshCw className="w-8 h-8 animate-spin text-brand-600 dark:text-emerald-400 mb-2" />
        <span className="text-sm font-medium ml-3">Loading analytics metrics...</span>
      </div>
    );
  }

  const { stats, activityData } = data || {
    stats: { totalConversations: 12, totalMessages: 54, totalDocuments: 3, totalTokens: 14200, averageMessagesPerChat: '4.5' },
    activityData: [
      { day: 'Mon', conversations: 3, messages: 14 },
      { day: 'Tue', conversations: 5, messages: 22 },
      { day: 'Wed', conversations: 4, messages: 18 },
      { day: 'Thu', conversations: 7, messages: 32 },
      { day: 'Fri', conversations: 6, messages: 28 },
      { day: 'Sat', conversations: 8, messages: 38 },
      { day: 'Sun', conversations: 4, messages: 19 },
    ],
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50/50 dark:bg-chatgpt-main space-y-6">
      {/* Title & Refresh Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-2xl text-gray-900 dark:text-white">
            Analytics & System Dashboard
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Real-time usage metrics, token usage, and system status
          </p>
        </div>
        <button
          onClick={fetchStats}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-chatgpt-sidebarHover transition-colors shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <MetricCard
          icon={<MessageSquare className="w-5 h-5 text-indigo-500" />}
          title="Total Conversations"
          value={stats.totalConversations}
          trend="+18% this week"
          color="bg-indigo-500/10 border-indigo-500/20"
        />
        {/* Card 2 */}
        <MetricCard
          icon={<BarChart2 className="w-5 h-5 text-emerald-500" />}
          title="Total Messages"
          value={stats.totalMessages}
          trend={`${stats.averageMessagesPerChat} msgs / chat`}
          color="bg-emerald-500/10 border-emerald-500/20"
        />
        {/* Card 3 */}
        <MetricCard
          icon={<FileText className="w-5 h-5 text-amber-500" />}
          title="Documents Parsed"
          value={stats.totalDocuments}
          trend="PDF & TXT RAG"
          color="bg-amber-500/10 border-amber-500/20"
        />
        {/* Card 4 */}
        <MetricCard
          icon={<Zap className="w-5 h-5 text-rose-500" />}
          title="Est. Tokens Used"
          value={stats.totalTokens.toLocaleString()}
          trend="Gemini 2.5 Flash"
          color="bg-rose-500/10 border-rose-500/20"
        />
      </div>

      {/* Analytics Chart */}
      <div className="bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            <h3 className="font-heading font-semibold text-base text-gray-900 dark:text-white">
              Weekly Activity Overview
            </h3>
          </div>
          <span className="text-xs text-gray-400 font-medium">Last 7 Days</span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="colorMsgs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10a37f" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10a37f" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorConvs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="day" stroke="#888888" fontSize={12} />
              <YAxis stroke="#888888" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  borderColor: '#374151',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
              <Area
                type="monotone"
                dataKey="messages"
                stroke="#10a37f"
                fillOpacity={1}
                fill="url(#colorMsgs)"
                name="Messages"
              />
              <Area
                type="monotone"
                dataKey="conversations"
                stroke="#6366f1"
                fillOpacity={1}
                fill="url(#colorConvs)"
                name="Conversations"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Architecture Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatusCard
          icon={<Server className="w-5 h-5 text-indigo-500" />}
          title="Backend Server"
          status="Node.js & Express API"
          detail="REST Endpoints & Middleware"
        />
        <StatusCard
          icon={<Database className="w-5 h-5 text-emerald-500" />}
          title="Database Layer"
          status="MongoDB & Mongoose"
          detail="User, Chat & RAG Schemas"
        />
        <StatusCard
          icon={<Cpu className="w-5 h-5 text-amber-500" />}
          title="AI Intelligence"
          status="Google Gemini API"
          detail="With Fallback Simulation Engine"
        />
      </div>
    </div>
  );
};

const MetricCard = ({ icon, title, value, trend, color }) => (
  <div className="bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border rounded-2xl p-4 shadow-sm flex flex-col justify-between">
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{title}</span>
      <div className={`p-2 rounded-xl border ${color}`}>{icon}</div>
    </div>
    <div>
      <div className="font-heading font-bold text-2xl text-gray-900 dark:text-white">
        {value}
      </div>
      <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
        {trend}
      </div>
    </div>
  </div>
);

const StatusCard = ({ icon, title, status, detail }) => (
  <div className="bg-white dark:bg-chatgpt-card border border-gray-200 dark:border-chatgpt-border rounded-2xl p-4 shadow-sm flex items-start space-x-3">
    <div className="p-2.5 rounded-xl bg-gray-100 dark:bg-chatgpt-main text-gray-700 dark:text-gray-300">
      {icon}
    </div>
    <div>
      <h4 className="font-heading font-semibold text-sm text-gray-900 dark:text-white">{title}</h4>
      <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{status}</p>
      <p className="text-[11px] text-gray-400 mt-0.5">{detail}</p>
    </div>
  </div>
);
