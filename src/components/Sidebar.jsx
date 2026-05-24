import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  TrendingUp, 
  CheckSquare, 
  Building2, 
  LogOut 
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user, tenants, tenantId, setTenantId, logout } = useApp();

  const menuItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'materials', label: 'Materiales', icon: Package },
    { id: 'contacts', label: 'Contactos', icon: Users },
    { id: 'opportunities', label: 'Oportunidades', icon: TrendingUp },
    { id: 'activities', label: 'Actividades', icon: CheckSquare },
    { id: 'tenants', label: 'Empresas / Tenants', icon: Building2 },
  ];

  const currentTenant = tenants.find(t => t.id === tenantId);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        Ciudadela<span>CRM</span>
      </div>

      <div style={{ padding: '1rem 1rem 0 1rem' }}>
        <div className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Empresa Activa
        </div>
        {tenants.length > 0 ? (
          <select
            className="form-input"
            style={{ fontSize: '0.85rem', padding: '0.5rem' }}
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
          >
            {tenants.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        ) : (
          <div className="badge badge-neutral" style={{ width: '100%', justifyContent: 'center' }}>
            Ninguna
          </div>
        )}
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      <div className="sidebar-user">
        <div className="user-info">
          <div className="avatar">
            {user?.fullName?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-meta">
            <span className="user-name">{user?.fullName || user?.email}</span>
            <span className="user-role">{user?.role || 'USER'}</span>
          </div>
        </div>
        
        <button
          className="btn btn-secondary"
          style={{ width: '100%', padding: '0.5rem', fontSize: '0.85rem' }}
          onClick={logout}
        >
          <LogOut size={16} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}
