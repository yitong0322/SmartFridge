export interface FridgeLog {
  id: number;
  item_name: string;
  confidence: number;
  detected_at: string;
}

export interface InventoryItem {
  id: number;
  item_name: string;
  quantity: number;
  weight: number;
  inserted_at: string;
}

export interface SupabaseConfig {
  url: string;
  key: string;
}

export interface ItemFrequency {
  name: string;
  count: number;
}