import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import DashboardHome from './components/DashboardHome';
import MaterialsView from './components/MaterialsView';
import ContactsView from './components/ContactsView';
import OpportunitiesView from './components/OpportunitiesView';
import ActivitiesView from './components/ActivitiesView';
import TenantsView from './components/TenantsView';
import { RefreshCw } from 'lucide-react';

function DashboardLayout() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { refreshAllData, loading } = useApp();

  const handleRefresh = async () => {
    await refreshAllData();
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome setActiveTab={setActiveTab} />;
      case 'materials':
        return <MaterialsView />;
      case 'contacts':
        return <ContactsView />;
      case 'opportunities':
        return <OpportunitiesView />;
      case 'activities':
        return <ActivitiesView />;
      case 'tenants':
        return <TenantsView />;
      default:
        return <DashboardHome setActiveTab={setActiveTab} />;
    }
  };

  const isAnyLoading = Object.values(loading).some(Boolean);

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Área de Trabajo
            </span>
          </div>
          
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.5rem', borderRadius: '50%' }}
            onClick={handleRefresh}
            disabled={isAnyLoading}
            title="Sincronizar datos"
          >
            <RefreshCw size={16} className={isAnyLoading ? "animate-spin" : ""} />
          </button>
        </header>

        <div className="content-body">
          {renderActiveView()}
        </div>
      </main>
    </div>
  );
}

function MainApp() {
  const { token } = useApp();

  if (!token) {
    return <Auth />;
  }

  return <DashboardLayout />;
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
