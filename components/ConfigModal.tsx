import React, { useState, useEffect } from 'react';
import { Settings, Save } from 'lucide-react';
import { SupabaseConfig } from '../types';

interface ConfigModalProps {
  isOpen: boolean;
  onSave: (config: SupabaseConfig) => void;
  initialConfig: SupabaseConfig;
}

const ConfigModal: React.FC<ConfigModalProps> = ({ isOpen, onSave, initialConfig }) => {
  const [url, setUrl] = useState(initialConfig.url);
  const [key, setKey] = useState(initialConfig.key);

  useEffect(() => {
    setUrl(initialConfig.url);
    setKey(initialConfig.key);
  }, [initialConfig]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ url, key });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-indigo-600 px-6 py-4 flex items-center gap-2">
          <Settings className="text-white" size={20} />
          <h2 className="text-lg font-semibold text-white">Supabase Configuration</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            Please enter your Supabase project details to connect the dashboard.
          </p>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">API Key (Anon/Public)</label>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="your-public-anon-key"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors"
            >
              <Save size={18} />
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConfigModal;