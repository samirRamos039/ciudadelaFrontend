import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, CheckSquare, Calendar, User, FileText, Phone, Mail, Video, Square } from 'lucide-react';

export default function ActivitiesView() {
  const { activities, contacts, opportunities, createActivity, loading } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('PENDING'); // PENDING, COMPLETED, ALL
  
  // Local toggle states for tasks since the backend doesn't have an update endpoint
  const [localCompleted, setLocalCompleted] = useState({});

  // Form Fields
  const [description, setDescription] = useState('');
  const [type, setType] = useState('TASK'); // CALL, MEETING, EMAIL, TASK
  const [relatedToType, setRelatedToType] = useState('CONTACT'); // CONTACT, OPPORTUNITY
  const [relatedToId, setRelatedToId] = useState('');
  const [dueDate, setDueDate] = useState('');

  const typeIcons = {
    CALL: Phone,
    MEETING: Video,
    EMAIL: Mail,
    TASK: CheckSquare,
  };

  const handleOpenDrawer = () => {
    setDescription('');
    setType('TASK');
    setRelatedToType('CONTACT');
    setRelatedToId(contacts[0]?.id || '');
    setDueDate('');
    setError('');
    setIsOpen(true);
  };

  const handleToggleLocal = (id) => {
    setLocalCompleted(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (!description) {
        throw new Error('La descripción es obligatoria.');
      }

      const payload = {
        description,
        type,
        relatedToType,
        relatedToId,
      };

      if (dueDate) {
        payload.dueDate = new Date(dueDate).toISOString();
      }

      await createActivity(payload);
      setIsOpen(false);
    } catch (err) {
      setError(err.message || 'Error al guardar la actividad.');
    } finally {
      setSubmitting(false);
    }
  };

  const getRelatedName = (relType, relId) => {
    if (relType === 'CONTACT') {
      const c = contacts.find(item => item.id === relId);
      return c ? `${c.firstName} ${c.lastName}` : 'Contacto no encontrado';
    } else if (relType === 'OPPORTUNITY') {
      const o = opportunities.find(item => item.id === relId);
      return o ? o.title : 'Oportunidad no encontrada';
    }
    return 'Ninguno';
  };

  const getFilteredActivities = () => {
    return activities.filter(act => {
      const isCompleted = localCompleted[act.id] || act.isCompleted;
      if (filter === 'PENDING') return !isCompleted;
      if (filter === 'COMPLETED') return isCompleted;
      return true;
    });
  };

  const filteredList = getFilteredActivities();

  return (
    <div>
      <div className="view-header">
        <div>
          <h1 className="title-large">Actividades / Agenda</h1>
          <p className="text-secondary">Monitorea llamadas, correos, reuniones y pendientes con tus clientes</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenDrawer}>
          <Plus size={18} />
          <span>Añadir Actividad</span>
        </button>
      </div>

      <div className="panel" style={{ padding: '1rem', marginBottom: '2rem', display: 'flex', gap: '0.5rem' }}>
        <button
          className={`btn ${filter === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
          onClick={() => setFilter('PENDING')}
        >
          Pendientes
        </button>
        <button
          className={`btn ${filter === 'COMPLETED' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
          onClick={() => setFilter('COMPLETED')}
        >
          Completadas
        </button>
        <button
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
          onClick={() => setFilter('ALL')}
        >
          Todas
        </button>
      </div>

      {loading.activities ? (
        <div style={{ textAlign: 'center', padding: '3rem' }} className="text-muted">
          Cargando agenda...
        </div>
      ) : filteredList.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <CheckSquare size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }} />
          <h3 className="title-medium" style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
            No hay actividades en esta sección
          </h3>
          <p className="text-secondary">
            {filter === 'PENDING' ? '¡Excelente trabajo! No tienes pendientes.' : 'Comienza registrando tus tareas y llamadas.'}
          </p>
        </div>
      ) : (
        <div className="tasks-list">
          {filteredList.map((act) => {
            const Icon = typeIcons[act.type] || CheckSquare;
            const isCompleted = localCompleted[act.id] || act.isCompleted;

            return (
              <div key={act.id} className={`task-item ${isCompleted ? 'completed' : ''}`}>
                <div className="task-left">
                  <div className={`task-checkbox ${isCompleted ? 'checked' : ''}`} onClick={() => handleToggleLocal(act.id)}>
                    {isCompleted && <span>✓</span>}
                  </div>
                  <div className="task-info">
                    <div className="task-desc">{act.description}</div>
                    <div className="task-meta">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Icon size={12} />
                        <span>{act.type}</span>
                      </span>
                      {act.dueDate && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Calendar size={12} />
                          <span>Vence: {new Date(act.dueDate).toLocaleDateString()}</span>
                        </span>
                      )}
                      {act.relatedToId && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <FileText size={12} />
                          <span>Relacionado: {getRelatedName(act.relatedToType, act.relatedToId)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <span className={`badge ${isCompleted ? 'badge-neutral' : 'badge-warning'}`}>
                  {isCompleted ? 'Completado' : 'Pendiente'}
                </span>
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
              <h2 className="title-medium">Programar Actividad</h2>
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
                <label className="form-label">Descripción de la Actividad *</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  placeholder="Llamada de seguimiento para concretar el pedido de grava..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Tipo de Actividad</label>
                  <select
                    className="form-input"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="TASK">Tarea / Pendiente</option>
                    <option value="CALL">Llamada Telefónica</option>
                    <option value="MEETING">Reunión / Videollamada</option>
                    <option value="EMAIL">Correo Electrónico</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Fecha de Vencimiento</label>
                  <input
                    type="date"
                    className="form-input"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Vincular Actividad
                </h4>
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Tipo Relacionado</label>
                    <select
                      className="form-input"
                      value={relatedToType}
                      onChange={(e) => {
                        setRelatedToType(e.target.value);
                        if (e.target.value === 'CONTACT') {
                          setRelatedToId(contacts[0]?.id || '');
                        } else {
                          setRelatedToId(opportunities[0]?.id || '');
                        }
                      }}
                    >
                      <option value="CONTACT">Contacto</option>
                      <option value="OPPORTUNITY">Oportunidad</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Elemento Específico</label>
                    {relatedToType === 'CONTACT' ? (
                      contacts.length > 0 ? (
                        <select
                          className="form-input"
                          value={relatedToId}
                          onChange={(e) => setRelatedToId(e.target.value)}
                        >
                          {contacts.map(c => (
                            <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                          ))}
                        </select>
                      ) : (
                        <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                          Registra contactos primero.
                        </div>
                      )
                    ) : (
                      opportunities.length > 0 ? (
                        <select
                          className="form-input"
                          value={relatedToId}
                          onChange={(e) => setRelatedToId(e.target.value)}
                        >
                          {opportunities.map(o => (
                            <option key={o.id} value={o.id}>{o.title}</option>
                          ))}
                        </select>
                      ) : (
                        <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                          Registra oportunidades primero.
                        </div>
                      )
                    )}
                  </div>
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
                  {submitting ? 'Programando...' : 'Programar Actividad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
