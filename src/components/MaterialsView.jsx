import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, Package, PlusCircle, ShoppingCart } from 'lucide-react';

export default function MaterialsView() {
  const { materials, createMaterial, loading } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [nombre, setNombre] = useState('');
  const [cemento, setCemento] = useState(0);
  const [grava, setGrava] = useState(0);
  const [arena, setArena] = useState(0);
  const [madera, setMadera] = useState(0);
  const [adobe, setAdobe] = useState(0);
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  const handleOpenDrawer = () => {
    setNombre('');
    setCemento(0);
    setGrava(0);
    setArena(0);
    setMadera(0);
    setAdobe(0);
    setPrecio('');
    setStock('');
    setError('');
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (!nombre || !precio || !stock) {
        throw new Error('Todos los campos obligatorios deben ser completados.');
      }
      
      const payload = {
        nombre,
        cemento: parseInt(cemento) || 0,
        grava: parseInt(grava) || 0,
        arena: parseInt(arena) || 0,
        madera: parseInt(madera) || 0,
        adobe: parseInt(adobe) || 0,
        precio: parseFloat(precio),
        stock: parseInt(stock),
      };

      await createMaterial(payload);
      setIsOpen(false);
    } catch (err) {
      setError(err.message || 'Error al guardar el material.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="view-header">
        <div>
          <h1 className="title-large">Inventario de Materiales</h1>
          <p className="text-secondary">Visualiza y controla el stock de tus materiales de construcción</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenDrawer}>
          <Plus size={18} />
          <span>Añadir Material</span>
        </button>
      </div>

      {loading.materials ? (
        <div style={{ textAlign: 'center', padding: '3rem' }} className="text-muted">
          Cargando inventario...
        </div>
      ) : materials.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Package size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }} />
          <h3 className="title-medium" style={{ marginBottom: '0.5rem' }}>No hay materiales registrados</h3>
          <p className="text-secondary" style={{ marginBottom: '1.5rem' }}>
            Registra tu primer material compuesto para comenzar a gestionar el stock.
          </p>
          <button className="btn btn-primary" onClick={handleOpenDrawer}>
            <Plus size={16} />
            <span>Crear Material</span>
          </button>
        </div>
      ) : (
        <div className="materials-grid">
          {materials.map((mat) => {
            const stockStatus = mat.stock > 50 ? 'high' : mat.stock > 15 ? 'medium' : 'low';
            const totalComps = (mat.cemento || 0) + (mat.grava || 0) + (mat.arena || 0) + (mat.madera || 0) + (mat.adobe || 0);

            return (
              <div key={mat.id || mat.nombre} className="panel material-card">
                <div className="material-title">
                  <div>
                    <h3 className="text-primary">{mat.nombre}</h3>
                    <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.15rem' }}>
                      ID: {mat.id ? mat.id.substring(mat.id.length - 8) : 'Nuevo'}
                    </div>
                  </div>
                  <div className="material-stock-indicator">
                    <span className={`stock-dot stock-${stockStatus}`}></span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{mat.stock} uds</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '0.5rem 0' }}>
                  <span className="text-muted" style={{ fontSize: '0.85rem' }}>Precio Unitario:</span>
                  <span className="title-medium" style={{ color: 'var(--accent-light)', fontSize: '1.5rem', fontWeight: 700 }}>
                    {formatCurrency(mat.precio)}
                  </span>
                </div>

                <div>
                  <div className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Fórmula de Composición</span>
                    <span>Total: {totalComps} uds</span>
                  </div>
                  <div className="composition-grid">
                    <div className="composition-item">
                      <span className="comp-label">Cemento</span>
                      <span className="comp-value">{mat.cemento || 0} sacos</span>
                    </div>
                    <div className="composition-item">
                      <span className="comp-label">Grava</span>
                      <span className="comp-value">{mat.grava || 0} m³</span>
                    </div>
                    <div className="composition-item">
                      <span className="comp-label">Arena</span>
                      <span className="comp-value">{mat.arena || 0} m³</span>
                    </div>
                    <div className="composition-item">
                      <span className="comp-label">Madera</span>
                      <span className="comp-value">{mat.madera || 0} tablas</span>
                    </div>
                    <div className="composition-item" style={{ gridColumn: 'span 2' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <span className="comp-label">Adobe</span>
                        <span className="comp-value">{mat.adobe || 0} ladrillos</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>Valor en Stock:</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {formatCurrency(mat.precio * mat.stock)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drawer Overlay Form */}
      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="title-medium">Añadir Nuevo Material</h2>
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
                <label className="form-label">Nombre del Material *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Concreto Reforzado Premium"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Precio Unitario (USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-input"
                    placeholder="120.00"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Inicial *</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    placeholder="100"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Cantidades de Composición (Fórmula)
                </h4>
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Cemento (sacos)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={cemento}
                      onChange={(e) => setCemento(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Grava (m³)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={grava}
                      onChange={(e) => setGrava(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Arena (m³)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={arena}
                      onChange={(e) => setArena(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Madera (tablas)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={madera}
                      onChange={(e) => setMadera(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Adobe (ladrillos)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={adobe}
                    onChange={(e) => setAdobe(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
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
                  {submitting ? 'Guardando...' : 'Crear Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
