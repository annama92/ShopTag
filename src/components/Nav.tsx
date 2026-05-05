import { BarChart2, QrCode, Smartphone } from 'lucide-react';
import { useShopTag } from '../context/ShopTagContext';
import type { View } from '../types';

const TABS: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <BarChart2 size={16} /> },
  { id: 'create', label: 'Create Tag', icon: <QrCode size={16} /> },
  { id: 'scan', label: 'Scanned Product Page', icon: <Smartphone size={16} /> },
];

export default function Nav() {
  const { currentView, setView } = useShopTag();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-emerald-600 rounded flex items-center justify-center">
            <QrCode size={15} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900 text-sm tracking-tight">ShopTag</span>
        </div>
        <nav className="flex items-center gap-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setView(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                currentView === tab.id
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
