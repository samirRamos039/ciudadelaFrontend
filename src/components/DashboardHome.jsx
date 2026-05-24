import React from 'react';
import { useApp } from '../context/AppContext';
import { Package, Users, TrendingUp, CheckSquare, ShieldCheck, ChevronRight } from 'lucide-react';

export default function DashboardHome({ setActiveTab }) {
  const { materials, contacts, opportunities, activities, tenants, tenantId } = useApp();

  const activeTenant = tenants.find(t => t.id === tenantId);

  // Calcs
  const totalMaterials = materials.length;
  const totalContacts = contacts.length;
  const pendingActivities = activities.filter(a => !a.isCompleted).length;
  
  const activeOpps = opportunities.filter(o => o.pipelineStage !== 'CLOSED_WON' && o.pipelineStage !== 'CLOSED_LOST');
  const oppValue = activeOpps.reduce((acc, curr) => acc + (curr.value || 0), 0);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div>
      <div className="view-header">
        <div>
          <h1 className="title-large">Inicio</h1>
          <p className="text-secondary">
            Panel de control para {activeTenant ? activeTenant.name : 'tu organización'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div className="badge badge-success" style={{ gap: '0.35rem' }}>
            <ShieldCheck size={14} />
            <span>Sistema Conectado</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="panel stat-card" onClick={() => setActiveTab('materials')} style={{ cursor: 'pointer' }}>
          <div className="stat-header">
            <span className="stat-label">Materiales en Stock</span>
            <div className="stat-icon"><Package size={20} /></div>
          </div>
          <div className="stat-value">{totalMaterials}</div>
          <div className="text-muted">Total de materiales configurados</div>
        </div>

        <div className="panel stat-card" onClick={() => setActiveTab('contacts')} style={{ cursor: 'pointer' }}>
          <div className="stat-header">
            <span className="stat-label">Contactos CRM</span>
            <div className="stat-icon"><Users size={20} /></div>
          </div>
          <div className="stat-value">{totalContacts}</div>
          <div className="text-muted">Clientes y prospectos guardados</div>
        </div>

        <div className="panel stat-card" onClick={() => setActiveTab('opportunities')} style={{ cursor: 'pointer' }}>
          <div className="stat-header">
            <span className="stat-label">Valor en Embudo</span>
            <div className="stat-icon"><TrendingUp size={20} /></div>
          </div>
          <div className="stat-value">{formatCurrency(oppValue)}</div>
          <div className="text-muted">{activeOpps.length} oportunidades activas</div>
        </div>

        <div className="panel stat-card" onClick={() => setActiveTab('activities')} style={{ cursor: 'pointer' }}>
          <div className="stat-header">
            <span className="stat-label">Tareas Pendientes</span>
            <div className="stat-icon"><CheckSquare size={20} /></div>
          </div>
          <div className="stat-value">{pendingActivities}</div>
          <div className="text-muted">Actividades por completar</div>
        </div>
      </div>

      {/* Dashboard Sub-Grid */}
      <div className="grid-2">
        {/* Left Side: Materials Overview */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="title-medium">Resumen de Inventario</h2>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
              onClick={() => setActiveTab('materials')}
            >
              <span>Ver todos</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {materials.length === 0 ? (
            <div className="text-muted" style={{ padding: '2rem 0', textAlign: 'center' }}>
              No hay materiales registrados en el inventario.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {materials.slice(0, 4).map(mat => {
                const stockStatus = mat.stock > 50 ? 'high' : mat.stock > 15 ? 'medium' : 'low';
                return (
                  <div key={mat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{mat.nombre}</div>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>Precio Unitario: {formatCurrency(mat.precio)}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="text-secondary" style={{ fontSize: '0.9rem', fontWeight: 500 }}>{mat.stock} uds</div>
                      <div className="material-stock-indicator">
                        <span className={`stock-dot stock-${stockStatus}`}></span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Quick Tasks / Recent Contacts */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="title-medium">Últimas Actividades</h2>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}
              onClick={() => setActiveTab('activities')}
            >
              <span>Ver agenda</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {activities.length === 0 ? (
            <div className="text-muted" style={{ padding: '2rem 0', textAlign: 'center' }}>
              No hay actividades pendientes para esta empresa.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {activities.filter(a => !a.isCompleted).slice(0, 4).map(act => (
                <div key={act.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ marginTop: '0.15rem', color: 'var(--accent)' }}>
                    <CheckSquare size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{act.description}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      Vence: {act.dueDate ? new Date(act.dueDate).toLocaleDateString() : 'Sin fecha'} | Tipo: {act.type}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
