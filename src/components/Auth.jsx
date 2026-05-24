import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LogIn, UserPlus, AlertCircle, Loader } from 'lucide-react';
import '../styles/auth.css';

export default function Auth() {
  const { login, register, tenants, createTenant } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('USER');
  const [selectedTenant, setSelectedTenant] = useState('');
  const [newTenantName, setNewTenantName] = useState('');
  const [newTenantDomain, setNewTenantDomain] = useState('');
  const [isCreatingTenant, setIsCreatingTenant] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        let tenantIdToUse = selectedTenant;
        
        // If user wants to create a new tenant during registration
        if (isCreatingTenant) {
          if (!newTenantName) {
            throw new Error('Por favor, ingresa el nombre de la empresa/tenant.');
          }
          const tenant = await createTenant({
            name: newTenantName,
            domain: newTenantDomain || newTenantName.toLowerCase().replace(/\s+/g, '') + '.com',
            subscriptionPlan: 'FREE',
          });
          tenantIdToUse = tenant.id;
        }

        if (!tenantIdToUse && tenants.length > 0) {
          tenantIdToUse = tenants[0].id; // Fallback to first if available
        }

        await register(fullName, email, password, role, tenantIdToUse);
        setError('Registro exitoso. ¡Inicia sesión con tus credenciales!');
        setIsLogin(true);
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-glow-1"></div>
      <div className="auth-glow-2"></div>
      
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            Ciudadela<span>CRM</span>
          </div>
          <h2 className="auth-title">
            {isLogin ? '¡Bienvenido de nuevo!' : 'Crea tu cuenta'}
          </h2>
          <p className="auth-subtitle">
            {isLogin ? 'Ingresa tus credenciales para acceder' : 'Regístrate para comenzar a gestionar'}
          </p>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Nombre Completo</label>
              <input
                type="text"
                className="form-input"
                placeholder="Juan Pérez"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Correo Electrónico</label>
            <input
              type="email"
              className="form-input"
              placeholder="juan@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <>
              <div className="form-group">
                <label className="form-label">Rol</label>
                <select
                  className="form-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="USER">Usuario estándar</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Empresa / Tenant</label>
                  <button
                    type="button"
                    className="auth-link"
                    style={{ background: 'none', border: 'none', fontSize: '0.8rem' }}
                    onClick={() => setIsCreatingTenant(!isCreatingTenant)}
                  >
                    {isCreatingTenant ? 'Seleccionar existente' : 'Crear nueva empresa'}
                  </button>
                </div>

                {isCreatingTenant ? (
                  <div className="form-row">
                    <div className="form-group">
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Nombre Empresa"
                        value={newTenantName}
                        onChange={(e) => setNewTenantName(e.target.value)}
                        required={isCreatingTenant}
                      />
                    </div>
                    <div className="form-group">
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Dominio (opcional)"
                        value={newTenantDomain}
                        onChange={(e) => setNewTenantDomain(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="form-group">
                    {tenants.length > 0 ? (
                      <select
                        className="form-input"
                        value={selectedTenant}
                        onChange={(e) => setSelectedTenant(e.target.value)}
                      >
                        <option value="">Selecciona una empresa...</option>
                        {tenants.map(t => (
                          <option key={t.id} value={t.id}>{t.name} ({t.domain})</option>
                        ))}
                      </select>
                    ) : (
                      <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                        No hay empresas registradas. Crea una nueva empresa.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem', height: '46px' }}
            disabled={loading}
          >
            {loading ? (
              <Loader size={18} className="animate-spin" />
            ) : isLogin ? (
              <>
                <LogIn size={18} />
                <span>Ingresar</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Registrarse</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          {isLogin ? (
            <>
              ¿No tienes una cuenta?{' '}
              <span className="auth-link" onClick={() => setIsLogin(false)}>
                Regístrate aquí
              </span>
            </>
          ) : (
            <>
              ¿Ya tienes una cuenta?{' '}
              <span className="auth-link" onClick={() => setIsLogin(true)}>
                Inicia sesión
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
