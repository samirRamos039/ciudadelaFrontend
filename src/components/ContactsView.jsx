import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, X, Search, Phone, Mail, Building, PlusCircle } from 'lucide-react';

export default function ContactsView() {
  const { contacts, createContact, loading } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tagInput, setTagInput] = useState('');

  const handleOpenDrawer = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setCompanyName('');
    setTagInput('');
    setError('');
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (!firstName || !lastName || !email) {
        throw new Error('Nombre, apellido y correo electrónico son requeridos.');
      }

      const tags = tagInput
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const payload = {
        firstName,
        lastName,
        email,
        phone,
        companyName,
        tags,
        status: 'ACTIVE'
      };

      await createContact(payload);
      setIsOpen(false);
    } catch (err) {
      setError(err.message || 'Error al guardar el contacto.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const fullName = `${c.firstName || ''} ${c.lastName || ''}`.toLowerCase();
    const email = (c.email || '').toLowerCase();
    const company = (c.companyName || '').toLowerCase();
    const tagsString = (c.tags || []).join(' ').toLowerCase();
    const query = searchTerm.toLowerCase();

    return fullName.includes(query) || email.includes(query) || company.includes(query) || tagsString.includes(query);
  });

  return (
    <div>
      <div className="view-header">
        <div>
          <h1 className="title-large">Contactos</h1>
          <p className="text-secondary">Gestiona tus prospectos, clientes y constructores asociados</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenDrawer}>
          <Plus size={18} />
          <span>Añadir Contacto</span>
        </button>
      </div>

      <div className="panel" style={{ padding: 0, marginBottom: '2rem' }}>
        <div style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
          <Search size={18} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ border: 'none', padding: 0, backgroundColor: 'transparent' }}
            placeholder="Buscar por nombre, correo, empresa o etiquetas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading.contacts ? (
          <div style={{ textAlign: 'center', padding: '3rem' }} className="text-muted">
            Cargando contactos...
          </div>
        ) : filteredContacts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <h3 className="title-medium" style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
              No se encontraron contactos
            </h3>
            <p className="text-secondary">
              {searchTerm ? 'Prueba refinando tu búsqueda o limpia el filtro.' : 'Crea un contacto para iniciar la gestión.'}
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Nombre Completo</th>
                  <th>Empresa</th>
                  <th>Correo Electrónico</th>
                  <th>Teléfono</th>
                  <th>Etiquetas</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {contact.firstName} {contact.lastName}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        Creado: {contact.createdAt ? new Date(contact.createdAt).toLocaleDateString() : 'Recientemente'}
                      </div>
                    </td>
                    <td>
                      {contact.companyName ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Building size={14} style={{ color: 'var(--text-muted)' }} />
                          <span>{contact.companyName}</span>
                        </div>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                        <span>{contact.email}</span>
                      </div>
                    </td>
                    <td>
                      {contact.phone ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                          <span>{contact.phone}</span>
                        </div>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {contact.tags && contact.tags.length > 0 ? (
                          contact.tags.map((tag, idx) => (
                            <span key={idx} className="badge badge-neutral" style={{ textTransform: 'none', padding: '0.15rem 0.5rem', fontSize: '0.7rem' }}>
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${contact.status === 'ACTIVE' ? 'badge-success' : 'badge-neutral'}`}>
                        {contact.status || 'ACTIVE'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Drawer Form Overlay */}
      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 className="title-medium">Añadir Nuevo Contacto</h2>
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
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Nombre *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Carlos"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Apellido *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Gómez"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Correo Electrónico *</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="carlos@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="+57 312 3456789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Empresa / Constructora</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Constructora Alianza"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Etiquetas (separadas por comas)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="prospecto, contratista, VIP"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                />
                <span className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                  Ej: proveedor, cliente, materiales
                </span>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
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
                  {submitting ? 'Guardando...' : 'Crear Contacto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
