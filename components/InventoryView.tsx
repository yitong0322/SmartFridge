import React, { useState, useEffect, useCallback } from 'react';
import { Package, Scale, Calendar, RefreshCw, AlertCircle, ShoppingBag } from 'lucide-react';
import { getSupabaseClient } from '../services/supabase';
import { InventoryItem, SupabaseConfig } from '../types';

interface InventoryViewProps {
  config: SupabaseConfig;
}

const InventoryView: React.FC<InventoryViewProps> = ({ config }) => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchData = useCallback(async () => {
    try {
      const supabase = getSupabaseClient(config);
      
      const { data, error } = await supabase
        .from('fridge_inventory')
        .select('*')
        .order('inserted_at', { ascending: false });

      if (error) {
        // Fallback for demo if table doesn't exist yet
        if (error.code === '42P01') { // undefined_table
           throw new Error("Table 'fridge_inventory' not found. Please create it with columns: id, item_name, quantity, weight, inserted_at");
        }
        throw error;
      }

      setItems((data as InventoryItem[]) || []);
      setLastUpdated(new Date());
      setError(null);
    } catch (err: any) {
      console.error("Inventory fetch error:", err);
      setError(err.message || "Failed to fetch inventory");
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
    }, 5000); // Poll every 5s for inventory
    return () => clearInterval(intervalId);
  }, [fetchData]);

  const totalItems = items.reduce((acc, item) => acc + (item.quantity || 0), 0);
  const totalWeight = items.reduce((acc, item) => acc + (item.weight || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
           <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg flex items-center gap-2">
              <Package size={18} />
              <span className="font-semibold">{totalItems} <span className="text-sm font-normal">Items</span></span>
           </div>
           <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg flex items-center gap-2">
              <Scale size={18} />
              <span className="font-semibold">{(totalWeight / 1000).toFixed(2)} <span className="text-sm font-normal">kg Total</span></span>
           </div>
        </div>
        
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

      {items.length === 0 && !error && !loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500 flex flex-col items-center gap-4">
            <div className="bg-gray-100 p-4 rounded-full">
                <ShoppingBag size={40} className="text-gray-400" />
            </div>
            <div>
                <h3 className="text-lg font-medium text-gray-900">Fridge is empty</h3>
                <p>No items found in the current inventory.</p>
            </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold text-xl uppercase">
                  {item.item_name.substring(0, 2)}
                </div>
                <span className="bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  In Stock
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 mb-2 capitalize truncate" title={item.item_name}>
                {item.item_name}
              </h3>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 p-2 rounded-lg">
                  <p className="text-xs text-gray-500 mb-0.5">Quantity</p>
                  <p className="text-sm font-semibold text-gray-900">{item.quantity} units</p>
                </div>
                <div className="bg-gray-50 p-2 rounded-lg">
                  <p className="text-xs text-gray-500 mb-0.5">Weight</p>
                  <p className="text-sm font-semibold text-gray-900">{item.weight} g</p>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5 text-xs text-gray-400 pt-3 border-t border-gray-50">
                <Calendar size={12} />
                <span>Added {new Date(item.inserted_at).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InventoryView;