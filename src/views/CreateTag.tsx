import { useState, useEffect } from 'react';
import { QrCode, ArrowRight, MapPin, Tag, Layers } from 'lucide-react';
import { useShopTag } from '../context/ShopTagContext';
import { PRODUCTS, STORES, CAMPAIGNS } from '../data/mockData';
import type { TagSelection } from '../types';

export default function CreateTag() {
  const { tagSelection, setTagSelection, setView } = useShopTag();

  const [productId, setProductId] = useState(tagSelection?.product.id ?? 'jacket_001');
  const [storeId, setStoreId] = useState(tagSelection?.store.id ?? 'queen_west');
  const [campaignId, setCampaignId] = useState(tagSelection?.campaign.id ?? 'new_arrivals');

  const product = PRODUCTS.find(p => p.id === productId) ?? PRODUCTS[0];
  const store = STORES.find(s => s.id === storeId) ?? STORES[0];
  const campaign = CAMPAIGNS.find(c => c.id === campaignId) ?? CAMPAIGNS[0];

  useEffect(() => {
    const sel: TagSelection = { product, store, campaign };
    setTagSelection(sel);
  }, [productId, storeId, campaignId]); // eslint-disable-line react-hooks/exhaustive-deps

  const trackingUrl = `/scan?productId=${product.id}&storeId=${store.id}&campaignId=${campaign.id}&display=${encodeURIComponent(campaign.display_location.toLowerCase().replace(/ /g, '_'))}`;

  function handleSimulate() {
    setView('scan');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Create Tag</h1>
        <p className="text-gray-500 text-sm">
          Choose a product, store, and campaign. Each tag generates a unique tracking URL that captures retail attribution data on scan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Form */}
        <div className="space-y-6">
          {/* Product */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">
              <Tag size={13} />
              Product
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRODUCTS.map(p => (
                <button
                  key={p.id}
                  onClick={() => setProductId(p.id)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    productId === p.id
                      ? 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-300'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-sm font-medium text-gray-800 leading-snug">{p.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">${p.price}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Store + Campaign */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                <MapPin size={13} />
                Store Location
              </label>
              <select
                value={storeId}
                onChange={e => setStoreId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {STORES.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                <Layers size={13} />
                Campaign / Display
              </label>
              <select
                value={campaignId}
                onChange={e => setCampaignId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {CAMPAIGNS.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Attribution data captured */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Attribution data captured on scan</div>
            <dl className="space-y-2 text-sm">
              {[
                ['Product', product.name],
                ['Store', store.name],
                ['Campaign', campaign.name],
                ['Display Location', campaign.display_location],
                ['Source', 'QR Price Tag'],
                ['Customer Status', 'Anonymous on scan'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-gray-400 shrink-0">{k}</dt>
                  <dd className="text-gray-700 font-medium text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Tracking URL */}
          <div>
            <div className="text-xs font-semibold text-gray-500 mb-1.5">Generated tracking URL</div>
            <code className="block bg-gray-900 text-emerald-400 rounded-lg px-3 py-2.5 text-xs break-all leading-relaxed">
              {trackingUrl}
            </code>
          </div>
        </div>

        {/* Right: Tag Preview */}
        <div className="flex flex-col items-center gap-5">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide self-start lg:self-center">Tag Preview</div>

          {/* Hang tag */}
          <div className="relative w-56">
            {/* Tag hole notch */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-gray-300 bg-white z-10" />
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-0.5 h-4 bg-gray-300" />

            <div className="border-2 border-gray-300 rounded-2xl bg-white shadow-lg pt-6 pb-5 px-5 text-center relative overflow-hidden">
              {/* Subtle corner accent */}
              <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-50 rounded-bl-2xl" />

              <div className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase mb-3">
                ShopTag
              </div>

              <div className="text-sm font-semibold text-gray-900 leading-snug mb-1">{product.name}</div>
              <div className="text-xl font-bold text-gray-900 mb-2">${product.price}</div>
              <div className="text-[11px] text-gray-400 leading-relaxed mb-4 px-1">{product.description.slice(0, 60)}...</div>

              {/* QR placeholder */}
              <div className="mx-auto w-24 h-24 bg-gray-900 rounded-lg flex items-center justify-center mb-4 relative">
                <QrCode size={56} className="text-white" />
                <div className="absolute inset-0 rounded-lg border-2 border-dashed border-gray-600 opacity-40" />
              </div>

              <div className="bg-emerald-50 rounded-lg px-3 py-2 mb-3">
                <p className="text-[11px] font-medium text-emerald-800 leading-snug">
                  Scan to see styling, sizing, and save online
                </p>
              </div>

              <div className="text-[9px] text-gray-300 tracking-wider uppercase">Powered by ShopTag</div>
            </div>
          </div>

          <button
            onClick={handleSimulate}
            className="w-full max-w-xs flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-5 py-3 text-sm font-semibold transition-colors shadow-sm"
          >
            Simulate shopper scan
            <ArrowRight size={15} />
          </button>
          <p className="text-xs text-gray-400 text-center max-w-xs">
            This opens the product page a shopper would see after scanning this tag.
          </p>
        </div>
      </div>
    </div>
  );
}
