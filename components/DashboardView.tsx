import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Activity, Box, Clock, RefreshCw, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import MetricsCard from './MetricsCard';
import ItemFrequencyChart from './ItemFrequencyChart';
import { getSupabaseClient } from '../services/supabase';
import { FridgeLog, SupabaseConfig, ItemFrequency } from '../types';

interface DashboardViewProps {
  config: SupabaseConfig;
}

const DashboardView: React.FC<DashboardViewProps> = ({ config }) => {
  const [logs, setLogs] = useState<FridgeLog[]>([]);
  const [latestLog, setLatestLog] = useState<FridgeLog | null>(null);
  const [itemStats, setItemStats] = useState<ItemFrequency[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchData = useCallback(async () => {
    try {
      const supabase = getSupabaseClient(config);
      
      const { data: recentData, error: recentError } = await supabase
        .from('fridge_logs')
        .select('*')
        .order('detected_at', { ascending: false })
        .limit(10);

      if (recentError) throw recentError;

      const { data: statsData, error: statsError } = await supabase
        .from('fridge_logs')
        .select('item_name')
        .order('detected_at', { ascending: false })
        .limit(100);

      if (statsError) throw statsError;

      if (recentData && recentData.length > 0) {
        setLogs(recentData as FridgeLog[]);
        setLatestLog(recentData[0] as FridgeLog);
      } else {
        setLogs([]);
        setLatestLog(null);
      }

      if (statsData) {
        const counts: Record<string, number> = {};
        statsData.forEach((log: any) => {
          const name = log.item_name || 'Unknown';
          counts[name] = (counts[name] || 0) + 1;
        });
        
        const chartData = Object.entries(counts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);
          
        setItemStats(chartData);
      }

      setLastUpdated(new Date());
      setError(null);
    } catch (err: any) {
      console.error("Fetch error:", err);
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchData();
    }, 2000);
    return () => clearInterval(intervalId);
  }, [fetchData]);

  const timeAgo = useMemo(() => {
    if (!latestLog?.detected_at) return 'N/A';
    try {
      return formatDistanceToNow(new Date(latestLog.detected_at), { addSuffix: true });
    } catch (e) {
      return 'Invalid date';
    }
  }, [latestLog]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3 text-red-700">
          <AlertCircle size={20} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricsCard
          title="Latest Detection"
          value={latestLog?.item_name || 'None'}
          subtext="Most recent item identified"
          icon={Box}
          color="blue"
        />
        <MetricsCard
          title="Confidence Score"
          value={latestLog ? `${(latestLog.confidence * 100).toFixed(1)}%` : '-'}
          subtext="AI Certainty"
          icon={Activity}
          color="green"
        />
        <MetricsCard
          title="Time Since Detection"
          value={timeAgo}
          subtext={latestLog ? new Date(latestLog.detected_at).toLocaleString() : ''}
          icon={Clock}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Item Frequency</h2>
            <span className="text-xs text-gray-500 font-medium px-2 py-1 bg-gray-100 rounded">Last 100 Detections</span>
          </div>
          <ItemFrequencyChart data={itemStats} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Logs</h2>
            <span className="text-xs text-gray-500 font-medium px-2 py-1 bg-gray-100 rounded">Latest 10</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confidence</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.length > 0 ? (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(log.detected_at).toLocaleTimeString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 capitalize">
                          {log.item_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-green-500 h-1.5 rounded-full" 
                              style={{ width: `${log.confidence * 100}%` }}
                            ></div>
                          </div>
                          <span>{(log.confidence * 100).toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-sm text-gray-500">
                      {loading ? 'Waiting for data...' : 'No detection logs found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;