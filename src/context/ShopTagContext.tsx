import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { ScanEvent, TagSelection, View, EventType } from '../types';
import { SEED_FUNNEL } from '../data/mockData';

interface FunnelRow {
  product_id: string;
  store_id: string;
  campaign_id: string;
  display_location: string;
  scans: number;
  views: number;
  saves: number;
  carts: number;
  purchases: number;
  pos_purchases: number;
}

export interface AttributionBanner {
  productName: string;
  storeName: string;
  displayLocation: string;
  action: EventType;
}

interface ShopTagState {
  currentView: View;
  setView: (v: View) => void;
  tagSelection: TagSelection | null;
  setTagSelection: (s: TagSelection) => void;
  funnelData: FunnelRow[];
  sessionEvents: ScanEvent[];
  sessionId: string;
  hasActed: boolean;
  lastAction: EventType | null;
  fireEvent: (type: EventType) => void;
  resetSession: () => void;
  attributionBanner: AttributionBanner | null;
  dismissBanner: () => void;
}

const ShopTagContext = createContext<ShopTagState | null>(null);

function generateSessionId() {
  return 'live_' + Math.random().toString(36).slice(2, 10);
}

export function ShopTagProvider({ children }: { children: ReactNode }) {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [tagSelection, setTagSelection] = useState<TagSelection | null>(null);
  const [funnelData, setFunnelData] = useState<FunnelRow[]>(SEED_FUNNEL);
  const [sessionEvents, setSessionEvents] = useState<ScanEvent[]>([]);
  const [sessionId, setSessionId] = useState(generateSessionId);
  const [hasActed, setHasActed] = useState(false);
  const [lastAction, setLastAction] = useState<EventType | null>(null);
  const [attributionBanner, setAttributionBanner] = useState<AttributionBanner | null>(null);

  const setView = useCallback((v: View) => {
    setCurrentView(v);
  }, []);

  // When tagSelection changes and view is 'scan', fire initial scan + product_view events
  useEffect(() => {
    if (currentView === 'scan' && tagSelection) {
      const newId = generateSessionId();
      setSessionId(newId);
      setHasActed(false);
      setLastAction(null);
      setSessionEvents([]);

      const scanEvent: ScanEvent = {
        product_id: tagSelection.product.id,
        store_id: tagSelection.store.id,
        campaign_id: tagSelection.campaign.id,
        event_type: 'scan',
        customer_status: 'anonymous',
        display_location: tagSelection.campaign.display_location,
        anonymous_session_id: newId,
        timestamp: new Date().toISOString(),
      };
      const viewEvent: ScanEvent = {
        ...scanEvent,
        event_type: 'product_view',
        timestamp: new Date().toISOString(),
      };

      setSessionEvents([scanEvent, viewEvent]);
      persistEvents([scanEvent, viewEvent]);

      setFunnelData(prev =>
        prev.map(row =>
          row.product_id === tagSelection.product.id && row.store_id === tagSelection.store.id
            ? { ...row, scans: row.scans + 1, views: row.views + 1 }
            : row
        )
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentView, tagSelection]);

  const fireEvent = useCallback((type: EventType) => {
    if (!tagSelection) return;
    setHasActed(true);
    setLastAction(type);

    const evt: ScanEvent = {
      product_id: tagSelection.product.id,
      store_id: tagSelection.store.id,
      campaign_id: tagSelection.campaign.id,
      event_type: type,
      customer_status: 'connected',
      display_location: tagSelection.campaign.display_location,
      anonymous_session_id: sessionId,
      timestamp: new Date().toISOString(),
    };

    setSessionEvents(prev => [...prev, evt]);
    persistEvents([evt]);

    setFunnelData(prev =>
      prev.map(row => {
        if (row.product_id !== tagSelection.product.id || row.store_id !== tagSelection.store.id) return row;
        return {
          ...row,
          saves: type === 'save' ? row.saves + 1 : row.saves,
          carts: type === 'add_to_cart' ? row.carts + 1 : row.carts,
          purchases: type === 'purchase' ? row.purchases + 1 : row.purchases,
        };
      })
    );

    // Stage banner for when user returns to dashboard
    setAttributionBanner({
      productName: tagSelection.product.name,
      storeName: tagSelection.store.name,
      displayLocation: tagSelection.campaign.display_location,
      action: type,
    });
  }, [tagSelection, sessionId]);

  const resetSession = useCallback(() => {
    setSessionEvents([]);
    setHasActed(false);
    setLastAction(null);
    setSessionId(generateSessionId());
  }, []);

  const dismissBanner = useCallback(() => {
    setAttributionBanner(null);
  }, []);

  return (
    <ShopTagContext.Provider value={{
      currentView, setView,
      tagSelection, setTagSelection,
      funnelData,
      sessionEvents, sessionId,
      hasActed, lastAction,
      fireEvent, resetSession,
      attributionBanner, dismissBanner,
    }}>
      {children}
    </ShopTagContext.Provider>
  );
}

async function persistEvents(events: ScanEvent[]) {
  await supabase.from('scan_events').insert(events);
}

export function useShopTag() {
  const ctx = useContext(ShopTagContext);
  if (!ctx) throw new Error('useShopTag must be used within ShopTagProvider');
  return ctx;
}
