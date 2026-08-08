import React, { useState, useEffect } from 'react';
import { BarChart3, Users, DollarSign, Activity, Server, ShieldAlert, Zap, RefreshCw } from 'lucide-react';
import { AdminStats } from '../types';
import { fetchAdminStats } from '../services/api';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const res = await fetchAdminStats();
      setData(res.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="text-sm font-semibold">Loading Admin Metrics & Engine Health...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Admin Title */}
      <div className="flex items-center justify-between p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-indigo-400" />
            Executive Admin Console
          </h2>
          <p className="text-sm text-indigo-200 mt-1">
            Real-time translation telemetry, AI cluster latencies, subscriber metrics & server load status.
          </p>
        </div>

        <button
          onClick={loadStats}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Active Subscribers</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {data?.activeUsers || 142}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Monthly Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            ${data?.revenueMonthly.toLocaleString() || '12,450'}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Total Words Translated</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {data?.totalWordsTranslated.toLocaleString() || '1,428,500'}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Server Load</span>
            <Server className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {data?.cpuLoad || 18}% CPU
          </div>
        </div>
      </div>

      {/* AI Cluster Health Matrix */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-500" />
          AI Translation Cluster & Fallback Engine Status
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Object.entries(data?.engineHealth || {}).map(([engine, healthVal]) => {
            const health = healthVal as { status: string; latencyMs: number };
            return (
              <div
                key={engine}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs uppercase text-slate-800 dark:text-slate-200">
                    {engine}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-400">Latency:</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                    {health.latencyMs}ms
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
