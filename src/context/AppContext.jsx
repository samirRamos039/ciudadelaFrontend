import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [tenantId, setTenantId] = useState(localStorage.getItem('tenantId') || '');
  const [tenants, setTenants] = useState([]);
  
  // Data lists
  const [materials, setMaterials] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  
  // Loading states
  const [loading, setLoading] = useState({});

  const API_BASE_URL = 'http://localhost:8080';

  // Helper fetch function
  const fetchWithAuth = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (tenantId) {
      headers['X-Tenant-Id'] = tenantId;
    }

    const config = {
      ...options,
      headers,
    };

    const response = await fetch(url, config);
    if (!response.ok) {
      if (response.status === 401) {
        logout();
      }
      const errorText = await response.text();
      throw new Error(errorText || `Error ${response.status}: ${response.statusText}`);
    }

    if (response.status === 204 || response.status === 201 && !response.headers.get('content-type')?.includes('application/json')) {
      return null;
    }

    return response.json();
  };

  // Auth Operations
  const login = async (email, password) => {
    try {
      const data = await fetchWithAuth('/api/users/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      if (data && data.token) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.user.tenantId) {
          setTenantId(data.user.tenantId);
          localStorage.setItem('tenantId', data.user.tenantId);
        }
        return data.user;
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (fullName, email, password, role = 'USER', customTenantId = '') => {
    try {
      const body = {
        fullName,
        email,
        passwordHash: password, // Backend encodes user.getPasswordHash()
        role,
        status: 'ACTIVE',
      };
      if (customTenantId) {
        body.tenantId = customTenantId;
      }
      const data = await fetchWithAuth('/api/users/register', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      return data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    setTenantId('');
    setTenants([]);
    setMaterials([]);
    setContacts([]);
    setOpportunities([]);
    setActivities([]);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tenantId');
  };

  // Fetch all tenants (admin / tenant listing)
  const fetchTenants = async () => {
    try {
      setLoading(prev => ({ ...prev, tenants: true }));
      const data = await fetchWithAuth('/api/tenants');
      setTenants(data || []);
    } catch (error) {
      console.error('Fetch tenants error:', error);
    } finally {
      setLoading(prev => ({ ...prev, tenants: false }));
    }
  };

  const createTenant = async (tenantData) => {
    try {
      const newTenant = await fetchWithAuth('/api/tenants', {
        method: 'POST',
        body: JSON.stringify({
          ...tenantData,
          status: 'ACTIVE',
        }),
      });
      setTenants(prev => [...prev, newTenant]);
      return newTenant;
    } catch (error) {
      console.error('Create tenant error:', error);
      throw error;
    }
  };

  // Fetch materials
  const fetchMaterials = async () => {
    try {
      setLoading(prev => ({ ...prev, materials: true }));
      const data = await fetchWithAuth('/materiales');
      setMaterials(data || []);
    } catch (error) {
      console.error('Fetch materials error:', error);
    } finally {
      setLoading(prev => ({ ...prev, materials: false }));
    }
  };

  const createMaterial = async (materialData) => {
    try {
      const newMaterial = await fetchWithAuth('/materiales/crear', {
        method: 'POST',
        body: JSON.stringify(materialData),
      });
      setMaterials(prev => [...prev, newMaterial]);
      return newMaterial;
    } catch (error) {
      console.error('Create material error:', error);
      throw error;
    }
  };

  // Fetch contacts
  const fetchContacts = async () => {
    try {
      setLoading(prev => ({ ...prev, contacts: true }));
      const data = await fetchWithAuth('/api/contacts');
      setContacts(data || []);
    } catch (error) {
      console.error('Fetch contacts error:', error);
    } finally {
      setLoading(prev => ({ ...prev, contacts: false }));
    }
  };

  const createContact = async (contactData) => {
    try {
      const newContact = await fetchWithAuth('/api/contacts', {
        method: 'POST',
        body: JSON.stringify({
          ...contactData,
          assignedUserId: user?.id,
          status: 'ACTIVE',
        }),
      });
      setContacts(prev => [...prev, newContact]);
      return newContact;
    } catch (error) {
      console.error('Create contact error:', error);
      throw error;
    }
  };

  // Fetch opportunities
  const fetchOpportunities = async () => {
    try {
      setLoading(prev => ({ ...prev, opportunities: true }));
      const data = await fetchWithAuth('/api/opportunities');
      setOpportunities(data || []);
    } catch (error) {
      console.error('Fetch opportunities error:', error);
    } finally {
      setLoading(prev => ({ ...prev, opportunities: false }));
    }
  };

  const createOpportunity = async (oppData) => {
    try {
      const newOpp = await fetchWithAuth('/api/opportunities', {
        method: 'POST',
        body: JSON.stringify({
          ...oppData,
          assignedUserId: user?.id,
          currency: 'USD',
        }),
      });
      setOpportunities(prev => [...prev, newOpp]);
      return newOpp;
    } catch (error) {
      console.error('Create opportunity error:', error);
      throw error;
    }
  };

  // Fetch activities
  const fetchActivities = async () => {
    try {
      setLoading(prev => ({ ...prev, activities: true }));
      const data = await fetchWithAuth('/api/activities');
      setActivities(data || []);
    } catch (error) {
      console.error('Fetch activities error:', error);
    } finally {
      setLoading(prev => ({ ...prev, activities: false }));
    }
  };

  const createActivity = async (activityData) => {
    try {
      const newActivity = await fetchWithAuth('/api/activities', {
        method: 'POST',
        body: JSON.stringify({
          ...activityData,
          userId: user?.id,
          isCompleted: false,
        }),
      });
      setActivities(prev => [...prev, newActivity]);
      return newActivity;
    } catch (error) {
      console.error('Create activity error:', error);
      throw error;
    }
  };

  // Fetch users of current tenant
  const fetchUsers = async () => {
    try {
      setLoading(prev => ({ ...prev, users: true }));
      const data = await fetchWithAuth('/api/users');
      setUsers(data || []);
    } catch (error) {
      console.error('Fetch users error:', error);
    } finally {
      setLoading(prev => ({ ...prev, users: false }));
    }
  };

  // Fetch all dashboard data if user is logged in
  const refreshAllData = async () => {
    if (token) {
      await fetchTenants();
      if (tenantId) {
        await Promise.all([
          fetchMaterials(),
          fetchContacts(),
          fetchOpportunities(),
          fetchActivities(),
          fetchUsers(),
        ]);
      }
    }
  };

  useEffect(() => {
    refreshAllData();
  }, [token, tenantId]);

  return (
    <AppContext.Provider
      value={{
        token,
        user,
        tenantId,
        setTenantId: (id) => {
          setTenantId(id);
          localStorage.setItem('tenantId', id);
        },
        tenants,
        materials,
        contacts,
        opportunities,
        activities,
        users,
        loading,
        login,
        register,
        logout,
        createTenant,
        createMaterial,
        createContact,
        createOpportunity,
        createActivity,
        refreshAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
