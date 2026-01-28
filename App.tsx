import React, { useState } from 'react';
import { 
  Activity, 
  Settings, 
  LayoutDashboard,
  Refrigerator
} from 'lucide-react';
import ConfigModal from './components/ConfigModal';
import DashboardView from './components/DashboardView';
import InventoryView from './components/InventoryView';
import { isValidConfig } from './services/supabase';
import { SupabaseConfig } from './types';

// Hardcoded configuration based on user request
const DEFAULT_CONFIG: SupabaseConfig = {
  url: 'https://viwpgdezlwltcgisjbgl.supabase.co',
  key: 'sb_publishable_Ie_v8NoeNMr2sq55EJTlJA_mIRULH0m'
};

const App: React.FC = () => {
  const [config, setConfig] = useState<SupabaseConfig>(() => {
    // Check local storage first
    const saved = localStorage.getItem('supabase_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Only use saved config if it looks valid (has content), otherwise use hardcoded default
        if (parsed.url && parsed.key) {
          return parsed;
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
    // Fallback to hardcoded default
    return DEFAULT_CONFIG;
  });
  
  // Only open config modal if the current config is invalid
  const [isConfigOpen, setIsConfigOpen] = useState(!isValidConfig(config));
  const [currentView, setCurrentView] = useState<'dashboard' | 'inventory'>('dashboard');

  const handleSaveConfig = (newConfig: SupabaseConfig) => {
    setConfig(newConfig);
    localStorage.setItem('supabase_config', JSON.stringify(newConfig));
    setIsConfigOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Activity className="text-white" size={20} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 hidden sm:block">AIoT Fridge</h1>
            </div>

            {/* Navigation */}
            <nav className="flex space-x-1">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'dashboard' 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <LayoutDashboard size={18} />
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('inventory')}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'inventory' 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Refrigerator size={18} />
                Inventory
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsConfigOpen(true)}
              className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Configuration"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isValidConfig(config) ? (
          <>
            {currentView === 'dashboard' ? (
              <DashboardView config={config} />
            ) : (
              <InventoryView config={config} />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center">
            <div className="bg-indigo-50 p-6 rounded-full mb-6">
              <Settings className="text-indigo-600" size={48} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Configuration Required</h2>
            <p className="text-gray-500 max-w-md mb-8">
              Please configure your Supabase connection details to start monitoring your smart fridge.
            </p>
            <button
              onClick={() => setIsConfigOpen(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Open Configuration
            </button>
          </div>
        )}
      </main>

      <ConfigModal 
        isOpen={isConfigOpen} 
        onSave={handleSaveConfig} 
        initialConfig={config} 
      />
    </div>
  );
};

export default App;