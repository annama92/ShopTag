import { ShopTagProvider, useShopTag } from './context/ShopTagContext';
import Nav from './components/Nav';
import Dashboard from './views/Dashboard';
import CreateTag from './views/CreateTag';
import ScanPage from './views/ScanPage';

function AppInner() {
  const { currentView } = useShopTag();

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      {currentView === 'dashboard' && <Dashboard />}
      {currentView === 'create' && <CreateTag />}
      {currentView === 'scan' && <ScanPage />}
    </div>
  );
}

export default function App() {
  return (
    <ShopTagProvider>
      <AppInner />
    </ShopTagProvider>
  );
}
