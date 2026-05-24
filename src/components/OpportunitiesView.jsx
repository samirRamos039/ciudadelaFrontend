import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, Tag, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

export default function OpportunitiesView() {
  const { opportunities, contacts, createOpportunity, loading } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [contactId, setContactId] = useState('');
  const [pipelineStage, setPipelineStage] = useState('PROSPECT');
  const [expectedCloseDate, setExpectedCloseDate] = useState('');
  const [notes, setNotes] = useState('');

  const stages = [
    { key: 'PROSPECT', label: 'Prospecto', color: '#71717a' },
    { key: 'PROPOSAL', label: 'Propuesta', color: '#6366f1' },
    { key: 'NEGOTIATION', label: 'Negociación', color: '#f59e0b' },
    { key: 'CLOSED_WON', label: 'Ganada', color: '#10b981' },
    { key: 'CLOSED_LOST', label: 'Perdida', color: '#ef4444' }
  ];

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleOpenDrawer = () => {
    setTitle('');
    setValue('');
    setContactId(contacts[0]?.id || '');
    setPipelineStage('PROSPECT');
    setExpectedCloseDate('');
    setNotes('');
    setError('');
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (!title || !value) {
        throw new Error('El título y el valor son obligatorios.');
      }

      const payload = {
        title,
        value: parseFloat(value),
        contactId,
        pipelineStage,
        notes,
      };

      if (expectedCloseDate) {
        payload.expectedCloseDate = new Date(expectedCloseDate).toISOString();
      }

      await createOpportunity(payload);
      setIsOpen(false);
    } catch (err) {
      setError(err.message || 'Error al guardar la oportunidad.');
    } finally {
      setSubmitting(false);
    }
  };

  // Group opportunities by stage
  const getOppsByStage = (stageKey) => {
    return opportunities.filter(o => o.pipelineStage === stageKey);
  };

  const getStageValueSum = (stageKey) => {
    const opps = getOppsByStage(stageKey);
    return opps.reduce((sum, o) => sum + (o.value || 0), 0);
  };

  return (
    <div>
      <div className="view-header">
        <div>
          <h1 className="title-large">Embudo de Ventas / Oportunidades</h1>
          <p className="text-secondary">Monitorea tus tratos de construcción y contratos comerciales</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenDrawer}>
          <Plus size={18} />
          <span>Añadir Oportunidad</span>
        </button>
      </div>

      {loading.opportunities ? (
        <div style={{ textAlign: 'center', padding: '3rem' }} className="text-muted">
          Cargando embudo...
        </div>
      ) : (
        <div className="kanban-board">
          {stages.map((stage) => {
            const stageOpps = getOppsByStage(stage.key);
            const sumVal = getStageValueSum(stage.key);

            return (
              <div key={stage.key} className="kanban-column">
                <div className="column-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="stock-dot" style={{ backgroundColor: stage.color, width: '10px', height: '10px' }}></span>
                    <span className="column-title" style={{ fontSize: '0.85rem' }}>{stage.label}</span>
                  </div>
                  <span className="column-count">{stageOpps.length}</span>
                </div>
                
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, padding: '0 0.25rem' }}>
                  Total: {formatCurrency(sumVal)}
                </div>

                <div className="kanban-cards">
                  {stageOpps.length === 0 ? (
                    <div className="text-muted" style={{ padding: '2rem 1rem', textAlign: 'center', fontSize: '0.8rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                      Sin tratos
                    </div>
                  ) : (
                    stageOpps.map((opp) => {
                      const relatedContact = contacts.find(c => c.id === opp.contactId);
                      return (
                        <div key={opp.id} className="opportunity-card">
                          <h4 className="opp-title">{opp.title}</h4>
                          <div className="opp-value">{formatCurrency(opp.value)}</div>
                          
                          {relatedContact && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <span>👤</span>
                              <span>{relatedContact.firstName} {relatedContact.lastName}</span>
                            </div>
                          )}

                          <div className="opp-footer">
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Calendar size={12} />
                              <span>
                                {opp.expectedCloseDate 
                                  ? new Date(opp.expectedCloseDate).toLocaleDateString()
                                  : 'Indefinida'
                                }
                              </span>
                            </span>
                          </div>
                          
                          {opp.notes && (
                            <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.5rem', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              "{opp.notes}"
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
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
              <h2 className="title-medium">Nueva Oportunidad</h2>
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
                <label className="form-label">Título del Trato / Oportunidad *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Contrato de Cemento Obra Norte"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Valor Estimado (USD) *</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    placeholder="15000"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Etapa Inicial</label>
                  <select
                    className="form-input"
                    value={pipelineStage}
                    onChange={(e) => setPipelineStage(e.target.value)}
                  >
                    {stages.map(st => (
                      <option key={st.key} value={st.key}>{st.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Contacto Asociado</label>
                {contacts.length > 0 ? (
                  <select
                    className="form-input"
                    value={contactId}
                    onChange={(e) => setContactId(e.target.value)}
                  >
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.companyName || 'Persona'})</option>
                    ))}
                  </select>
                ) : (
                  <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                    Registra contactos en la pestaña Contactos primero para poder ligarlos aquí.
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Fecha de Cierre Estimada</label>
                <input
                  type="date"
                  className="form-input"
                  value={expectedCloseDate}
                  onChange={(e) => setExpectedCloseDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Notas Adicionales</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  placeholder="Detalles sobre los plazos, negociación y materiales solicitados..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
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
                  {submitting ? 'Guardando...' : 'Crear Oportunidad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
