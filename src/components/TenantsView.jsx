import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, Building2, Globe, CreditCard } from 'lucide-react';

export default function TenantsView() {
  const { tenants, createTenant, loading } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [subscriptionPlan, setSubscriptionPlan] = useState('FREE');

  const handleOpenDrawer = () => {
    setName('');
    setDomain('');
    setSubscriptionPlan('FREE');
    setError('');
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (!name) {
        throw new Error('El nombre de la empresa es obligatorio.');
      }

      const payload = {
        name,
        domain: domain || `${name.toLowerCase().replace(/\s+/g, '')}.com`,
        subscriptionPlan,
      };

      await createTenant(payload);
      setIsOpen(false);
    } catch (err) {
      setError(err.message || 'Error al guardar la empresa/tenant.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="view-header">
        <div>
          <h1 className="title-large">Empresas / Tenants</h1>
          <p className="text-secondary">Administra los Tenants y configuraciones multi-inquilino del sistema</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenDrawer}>
          <Plus size={18} />
          <span>Añadir Empresa</span>
        </button>
      </div>

      {loading.tenants ? (
        <div style={{ textAlign: 'center', padding: '3rem' }} className="text-muted">
          Cargando empresas...
        </div>
      ) : tenants.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Building2 size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }} />
          <h3 className="title-medium" style={{ marginBottom: '0.5rem' }}>No hay empresas registradas</h3>
          <p className="text-secondary">Crea una empresa para poder registrar usuarios y CRM data.</p>
        </div>
      ) : (
        <div className="table-container panel" style={{ padding: 0 }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Nombre de la Empresa</th>
                <th>Dominio de Red</th>
                <th>Plan de Suscripción</th>
                <th>Estado</th>
                <th>Identificador (ID)</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>
                        {t.name.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.name}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Globe size={14} style={{ color: 'var(--text-muted)' }} />
                      <span>{t.domain}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <CreditCard size={14} style={{ color: 'var(--text-muted)' }} />
                      <span className="badge badge-neutral" style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem' }}>
                        {t.subscriptionPlan || 'FREE'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-success">
                      {t.status || 'ACTIVE'}
                    </span>
                  </td>
                  <td>
                    <code style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t.id}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Drawer Overlay Form */}
      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="title-medium">Registrar Empresa</h2>
              <button className="close-btn" onClick={() => setIsOpen(false)}>
                <X size={24} />
              </button>
            </div>

            {error && (
              <div className="auth-error">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nombre de la Empresa *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Constructora Ciudadela S.A."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Dominio de Internet</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="ciudadela.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                />
                <span className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                  Dejar en blanco para generar automáticamente
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Plan de Suscripción</label>
                <select
                  className="form-input"
                  value={subscriptionPlan}
                  onChange={(e) => setSubscriptionPlan(e.target.value)}
                >
                  <option value="FREE">Gratuito (Free)</option>
                  <option value="STANDARD">Estándar (Standard)</option>
                  <option value="PREMIUM">Premium</option>
                  <option value="ENTERPRISE">Corporativo (Enterprise)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '3.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setIsOpen(false)}
                  disabled={submitting}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={submitting}
                >
                  {submitting ? 'Registrando...' : 'Registrar Empresa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
