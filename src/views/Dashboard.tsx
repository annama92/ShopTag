import { useEffect } from 'react';
import { TrendingUp, ShoppingCart, Heart, Package, ArrowRight, Lightbulb, ShieldCheck, QrCode, Smartphone, X, Tag, BarChart2 } from 'lucide-react';
import { useShopTag } from '../context/ShopTagContext';
import { PRODUCTS, STORES, CAMPAIGNS } from '../data/mockData';
import type { EventType } from '../types';

const ACTION_PAST: Record<EventType, string> = {
  save: 'saved',
  add_to_cart: 'added to cart',
  purchase: 'purchased',
  email_signup: 'subscribed from',
  scan: 'scanned',
  product_view: 'viewed',
};

function pct(num: number, den: number) {
  if (den === 0) return '0%';
  return Math.round((num / den) * 100) + '%';
}

export default function Dashboard() {
  const { funnelData, setView, setTagSelection, attributionBanner, dismissBanner } = useShopTag();

  // Auto-dismiss banner after 8 seconds
  useEffect(() => {
    if (!attributionBanner) return;
    const t = setTimeout(dismissBanner, 8000);
    return () => clearTimeout(t);
  }, [attributionBanner, dismissBanner]);

  const totals = funnelData.reduce(
    (acc, r) => ({
      scans: acc.scans + r.scans,
      views: acc.views + r.views,
      saves: acc.saves + r.saves,
      carts: acc.carts + r.carts,
      purchases: acc.purchases + r.purchases,
      pos_purchases: acc.pos_purchases + r.pos_purchases,
    }),
    { scans: 0, views: 0, saves: 0, carts: 0, purchases: 0, pos_purchases: 0 }
  );

  const kpis = [
    {
      label: 'Total Scans',
      value: totals.scans.toLocaleString(),
      icon: <Package size={18} className="text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Product View Rate',
      value: pct(totals.views, totals.scans),
      icon: <TrendingUp size={18} className="text-blue-600" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Save Rate',
      value: pct(totals.saves, totals.views),
      icon: <Heart size={18} className="text-rose-500" />,
      bg: 'bg-rose-50',
    },
    {
      label: 'Attributed Purchase Rate',
      value: pct(totals.purchases + totals.pos_purchases, totals.scans),
      icon: <ShoppingCart size={18} className="text-amber-600" />,
      bg: 'bg-amber-50',
    },
  ];

  const funnelSteps = [
    { label: 'Scan', count: totals.scans, pctOfScans: 100 },
    { label: 'Product View', count: totals.views, pctOfScans: Math.round((totals.views / totals.scans) * 100) },
    { label: 'Save', count: totals.saves, pctOfScans: Math.round((totals.saves / totals.scans) * 100) },
    { label: 'Add to Cart', count: totals.carts, pctOfScans: Math.round((totals.carts / totals.scans) * 100) },
    { label: 'Online Purchase', count: totals.purchases, pctOfScans: Math.round((totals.purchases / totals.scans) * 100) },
    { label: 'In-Store Purchase', count: totals.pos_purchases, pctOfScans: Math.round((totals.pos_purchases / totals.scans) * 100) },
  ];

  const jacketRow = funnelData.find(r => r.product_id === 'jacket_001')!;

  function goToCreate() {
    setView('create');
  }

  function goToSimulate() {
    const product = PRODUCTS.find(p => p.id === 'jacket_001')!;
    const store = STORES.find(s => s.id === 'queen_west')!;
    const campaign = CAMPAIGNS.find(c => c.id === 'new_arrivals')!;
    setTagSelection({ product, store, campaign });
    setView('scan');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Attribution banner */}
      {attributionBanner && (
        <div className="bg-emerald-600 text-white rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-2 h-2 bg-emerald-300 rounded-full shrink-0 animate-pulse" />
            <p className="text-sm font-medium truncate">
              New attribution event captured:{' '}
              <span className="font-semibold">{attributionBanner.productName}</span> was{' '}
              {ACTION_PAST[attributionBanner.action]} from the{' '}
              <span className="font-semibold">{attributionBanner.storeName}</span>{' '}
              {attributionBanner.displayLocation} tag.
            </p>
          </div>
          <button
            onClick={dismissBanner}
            className="shrink-0 text-emerald-200 hover:text-white transition-colors"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Hero */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">In-Store Attribution</h1>
          <p className="text-gray-500 text-sm max-w-xl">
            Shoppers scan QR codes on in-store product tags to view richer product details, helping merchants turn previously invisible retail interactions into measurable attribution signals.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={goToSimulate}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Smartphone size={14} />
            Simulate shopper scan
          </button>
          <button
            onClick={goToCreate}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <QrCode size={14} />
            Create new tag
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {kpis.map(k => (
          <div key={k.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className={`w-8 h-8 ${k.bg} rounded-lg flex items-center justify-center mb-3`}>
              {k.icon}
            </div>
            <div className="text-2xl font-semibold text-gray-900">{k.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Funnel */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-5">Attribution Funnel</h2>
        <div className="space-y-2.5">
          {funnelSteps.map((step, i) => (
            <div key={step.label} className="flex items-center gap-3">
              <div className="w-28 text-xs text-gray-500 text-right shrink-0">{step.label}</div>
              <div className="flex-1 flex items-center gap-2">
                <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      i === 0 ? 'bg-emerald-500' :
                      i === 1 ? 'bg-emerald-400' :
                      i === 2 ? 'bg-emerald-300' :
                      i === 3 ? 'bg-emerald-200' :
                      i === 4 ? 'bg-blue-500' :
                      'bg-violet-400'
                    }`}
                    style={{ width: `${step.pctOfScans}%` }}
                  />
                </div>
                <div className="w-20 text-xs text-gray-600 shrink-0">
                  <span className="font-medium">{step.count.toLocaleString()}</span>
                  {i > 0 && <span className="text-gray-400 ml-1">({step.pctOfScans}%)</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-4">Percentages shown relative to total scans.</p>
      </div>

      {/* Attribution Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Tag Attribution</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm table-fixed">
            <colgroup>
              <col className="w-36" /> {/* Product */}
              <col className="w-24" /> {/* Store */}
              <col className="w-36" /> {/* Campaign */}
              <col className="w-20" /> {/* Display */}
              {/* Numeric columns — equal fixed width */}
              <col className="w-16" />
              <col className="w-16" />
              <col className="w-16" />
              <col className="w-16" />
              <col className="w-16" />
              <col className="w-16" />
            </colgroup>
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="text-left px-4 py-3" rowSpan={2}>Product</th>
                <th className="text-left px-4 py-3" rowSpan={2}>Store</th>
                <th className="text-left px-4 py-3" rowSpan={2}>Campaign</th>
                <th className="text-left px-4 py-3" rowSpan={2}>Display</th>
                <th className="text-right px-4 py-3" rowSpan={2}>Scans</th>
                <th className="text-right px-4 py-3" rowSpan={2}>Saves</th>
                <th className="text-right px-4 py-3" rowSpan={2}>Carts</th>
                <th className="text-center px-4 py-2 border-b border-gray-200" colSpan={3}>Purchases</th>
              </tr>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                <th className="text-right px-3 py-2">Online</th>
                <th className="text-right px-3 py-2 whitespace-nowrap">In-Store</th>
                <th className="text-right px-3 py-2">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {funnelData.map(row => {
                const product = PRODUCTS.find(p => p.id === row.product_id);
                const store = STORES.find(s => s.id === row.store_id);
                const campaign = CAMPAIGNS.find(c => c.id === row.campaign_id);
                return (
                  <tr key={`${row.product_id}-${row.store_id}`} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{product?.name}</td>
                    <td className="px-4 py-3 text-gray-600">{store?.name}</td>
                    <td className="px-4 py-3 text-gray-600">{campaign?.name}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">
                        {row.display_location}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-800 font-medium">{row.scans}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{row.saves}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{row.carts}</td>
                    <td className="px-3 py-3 text-right text-gray-600">{row.purchases}</td>
                    <td className="px-3 py-3 text-right text-gray-600">{row.pos_purchases}</td>
                    <td className="px-3 py-3 text-right">
                      <span className="text-emerald-700 font-medium">{row.purchases + row.pos_purchases}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insight Card */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
            <Lightbulb size={16} className="text-amber-600" />
          </div>
          <div>
            <div className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Merchant Insight</div>
            <p className="text-sm text-gray-800 leading-relaxed">
              <span className="font-medium">Everyday Performance Jacket</span> was scanned{' '}
              <span className="font-medium">{jacketRow.scans} times</span> at the Front Table.{' '}
              <span className="font-medium">{jacketRow.saves} shoppers saved it</span>,{' '}
              <span className="font-medium">{jacketRow.purchases} purchased online</span>, and{' '}
              <span className="font-medium">{jacketRow.pos_purchases} purchased in-store</span>.{' '}
              This suggests the tag is helping shoppers evaluate the product in-store while also
              creating follow-up opportunities for shoppers who saved but did not buy.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 transition-colors">
                View channel attribution <ArrowRight size={13} />
              </button>
              <span className="text-gray-300 text-xs">·</span>
              <button className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 transition-colors">
                Retarget non-purchasers <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* How it works + privacy note */}
      <HowItWorks />
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      num: '1',
      title: 'Create Product Tag',
      desc: 'Merchant adds a QR code tag to each item.',
      icon: <Tag size={18} className="text-emerald-600" />,
    },
    {
      num: '2',
      title: 'Shopper Scans QR Code',
      desc: 'The shopper scans in-store to see richer product details.',
      icon: <QrCode size={18} className="text-emerald-600" />,
    },
    {
      num: '3',
      title: 'Product Page Opens',
      desc: 'The shopper can view product details, save for later, add to cart, or buy online.',
      icon: <ShoppingCart size={18} className="text-emerald-600" />,
    },
    {
      num: '4',
      title: 'In-Store Attribution for Unified Commerce',
      desc: 'See which products, stores, and campaigns drive engagement across online and POS purchases.',
      icon: <BarChart2 size={18} className="text-emerald-600" />,
    },
  ];

  return (
    <div className="border-t border-gray-200 pt-8 space-y-4">
      <h2 className="text-sm font-semibold text-gray-700">How ShopTag Works</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {steps.map(step => (
          <div
            key={step.num}
            className="relative bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-3"
          >
            <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
              {step.num}
            </span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
              {step.icon}
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-800 mb-1 pr-6">{step.title}</div>
              <p className="text-xs text-gray-500 leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-400 pt-1">
        <ShieldCheck size={14} className="text-gray-300 shrink-0" />
        No location tracking required. The tag carries the product, store, campaign, and display context.
      </div>
    </div>
  );
}
