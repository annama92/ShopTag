import { useState } from 'react';
import { Heart, ShoppingCart, Globe, Image as ImageIcon, Ruler, BookmarkCheck, Check, ArrowLeft, ShieldCheck, Link as LinkIcon, Store, Wifi } from 'lucide-react';
import { useShopTag } from '../context/ShopTagContext';
import type { EventType } from '../types';

const ACTION_LABELS: Record<string, string> = {
  save: 'Saved for later',
  add_to_cart: 'Added to cart',
  purchase: 'Purchased online',
  email_signup: 'Joined email list',
};

const FIT_INFO: Record<string, { fit: string; sizes: string; storeAvail: string; onlineAvail: string }> = {
  jacket_001: {
    fit: 'Slim through the shoulders, relaxed through the body. Size up for a looser fit.',
    sizes: 'XS · S · M · L · XL · XXL',
    storeAvail: 'In stock at this location in S, M, L',
    onlineAvail: 'All sizes available online',
  },
  overshirt_001: {
    fit: 'Easy, relaxed fit. True to size with room to layer underneath.',
    sizes: 'XS · S · M · L · XL',
    storeAvail: 'In stock at this location in M, L, XL',
    onlineAvail: 'All sizes available online',
  },
  tote_001: {
    fit: 'One size. Holds a 15" laptop, daily essentials, and more.',
    sizes: 'One size',
    storeAvail: 'In stock at this location',
    onlineAvail: 'Available online in 3 colours',
  },
  hoodie_001: {
    fit: 'Relaxed oversized fit. Size down for a more fitted look.',
    sizes: 'XS · S · M · L · XL · XXL',
    storeAvail: 'In stock at this location in XS, S, M',
    onlineAvail: 'All sizes available online',
  },
};

function ScanPage() {
  const { tagSelection, hasActed, lastAction, fireEvent, setView } = useShopTag();
  const [confirmedAction, setConfirmedAction] = useState<EventType | null>(null);

  if (!tagSelection) {
    return (
      <div className="max-w-sm mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 text-sm mb-4">No tag selected. Create a tag first.</p>
        <button
          onClick={() => setView('create')}
          className="text-emerald-600 text-sm font-medium hover:underline"
        >
          Go to Create Tag
        </button>
      </div>
    );
  }

  const { product, store, campaign } = tagSelection;
  const fit = FIT_INFO[product.id] ?? FIT_INFO['jacket_001'];

  function handleAction(type: EventType) {
    if (confirmedAction) return;
    fireEvent(type);
    setConfirmedAction(type);
  }

  const actions: { type: EventType; label: string; icon: React.ReactNode; style: string }[] = [
    {
      type: 'save',
      label: 'Save for Later',
      icon: <Heart size={16} />,
      style: 'bg-white border-2 border-gray-200 text-gray-800 hover:border-emerald-400 hover:bg-emerald-50',
    },
    {
      type: 'add_to_cart',
      label: 'Add to Cart',
      icon: <ShoppingCart size={16} />,
      style: 'bg-gray-900 text-white hover:bg-gray-800',
    },
    {
      type: 'purchase',
      label: 'Buy Online',
      icon: <Globe size={16} />,
      style: 'bg-emerald-600 text-white hover:bg-emerald-700',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-sm mx-auto">

        {/* Back link */}
        <button
          onClick={() => setView('create')}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 mb-4 transition-colors"
        >
          <ArrowLeft size={13} />
          Back to Create Tag
        </button>

        {/* Product card */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-200 mb-4">
          {/* Store banner */}
          <div className="bg-emerald-600 px-4 py-2.5 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-pulse" />
            <span className="text-white text-xs font-medium">Scanned at {store.name}</span>
          </div>

          {/* Product image */}
          <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          </div>

          {/* Product info */}
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h1 className="text-base font-semibold text-gray-900 leading-snug">{product.name}</h1>
              <span className="text-base font-bold text-gray-900 shrink-0">${product.price}</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">{product.description}</p>
          </div>

          {/* Why scan */}
          <div className="px-4 pb-4">
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Why scan?</div>
              <ul className="space-y-1.5">
                {[
                  { icon: <ImageIcon size={12} className="text-emerald-600" />, text: 'See it styled on a model' },
                  { icon: <Ruler size={12} className="text-emerald-600" />, text: 'Check size and fit details' },
                  { icon: <BookmarkCheck size={12} className="text-emerald-600" />, text: 'Save or buy online later' },
                ].map(item => (
                  <li key={item.text} className="flex items-center gap-2">
                    <span className="shrink-0">{item.icon}</span>
                    <span className="text-xs text-gray-600">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Fit & availability */}
          <div className="px-4 pb-4">
            <div className="border border-gray-100 rounded-xl p-3 space-y-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Fit & availability</div>
              <div className="flex gap-2">
                <Ruler size={12} className="text-gray-400 shrink-0 mt-0.5" />
                <p className="text-xs text-gray-600 leading-relaxed">{fit.fit}</p>
              </div>
              <div className="flex gap-2">
                <div className="shrink-0 w-3 h-3 mt-0.5 flex items-center justify-center">
                  <div className="w-2.5 h-0.5 bg-gray-400 rounded" />
                </div>
                <p className="text-xs text-gray-600">{fit.sizes}</p>
              </div>
              <div className="flex gap-2">
                <Store size={12} className="text-gray-400 shrink-0 mt-0.5" />
                <p className="text-xs text-gray-600">{fit.storeAvail}</p>
              </div>
              <div className="flex gap-2">
                <Wifi size={12} className="text-gray-400 shrink-0 mt-0.5" />
                <p className="text-xs text-gray-600">{fit.onlineAvail}</p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="px-4 pb-5 space-y-2">
            {confirmedAction ? (
              <div className="flex items-center justify-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl py-3 px-4">
                <Check size={16} className="text-emerald-600" />
                <span className="text-sm font-medium text-emerald-700">
                  {ACTION_LABELS[confirmedAction]}
                </span>
              </div>
            ) : (
              actions.map(a => (
                <button
                  key={a.type}
                  onClick={() => handleAction(a.type)}
                  className={`w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${a.style}`}
                >
                  {a.icon}
                  {a.label}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Attribution event panel */}
        <AttributionPanel
          product={product.name}
          store={store.name}
          campaign={campaign.name}
          display={campaign.display_location}
          hasActed={hasActed}
          lastAction={lastAction}
        />

        {/* View dashboard CTA */}
        {hasActed && (
          <button
            onClick={() => setView('dashboard')}
            className="w-full mt-3 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3 text-sm font-semibold transition-colors"
          >
            View updated dashboard
            <ArrowLeft size={14} className="rotate-180" />
          </button>
        )}
      </div>
    </div>
  );
}

interface AttributionPanelProps {
  product: string;
  store: string;
  campaign: string;
  display: string;
  hasActed: boolean;
  lastAction: EventType | null;
}

function AttributionPanel({ product, store, campaign, display, hasActed, lastAction }: AttributionPanelProps) {
  return (
    <div className={`rounded-2xl border p-4 transition-all duration-300 ${
      hasActed
        ? 'bg-emerald-50 border-emerald-200'
        : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
          hasActed ? 'bg-emerald-100' : 'bg-gray-100'
        }`}>
          {hasActed
            ? <LinkIcon size={12} className="text-emerald-600" />
            : <ShieldCheck size={12} className="text-gray-400" />
          }
        </div>
        <span className={`text-xs font-semibold ${hasActed ? 'text-emerald-700' : 'text-gray-600'}`}>
          {hasActed ? 'Engagement connected' : 'Anonymous scan captured'}
        </span>
      </div>

      <dl className="space-y-1.5 text-xs mb-3">
        {[
          ['Product', product],
          ['Store', store],
          ['Campaign', campaign],
          ['Display', display],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-gray-400">{k}</dt>
            <dd className="text-gray-700 font-medium text-right">{v}</dd>
          </div>
        ))}
        {hasActed && lastAction && (
          <>
            <div className="flex justify-between gap-4 pt-1.5 border-t border-emerald-200">
              <dt className="text-emerald-600 font-medium">Action</dt>
              <dd className="text-emerald-700 font-semibold text-right">{ACTION_LABELS[lastAction]}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-emerald-600 font-medium">Journey</dt>
              <dd className="text-emerald-700 font-medium text-right text-[11px]">Anonymous scan → Connected</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-emerald-600 font-medium">Customer status</dt>
              <dd className="text-emerald-700 font-medium text-right">Connected after shopper action</dd>
            </div>
          </>
        )}
      </dl>

      {hasActed ? (
        <p className="text-[11px] text-emerald-700 leading-relaxed bg-emerald-100 rounded-lg px-3 py-2">
          This journey is now connected. When shoppers save through Shop, add to cart, purchase, or join the email list, their in-store scan becomes part of their customer journey.
        </p>
      ) : (
        <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
          <ShieldCheck size={11} className="shrink-0" />
          No location tracking required. The tag carries the product, store, campaign, and display context.
        </div>
      )}
    </div>
  );
}


export default ScanPage