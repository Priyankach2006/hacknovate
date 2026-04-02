import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext(null);

const DEMO_DEPARTMENTS = [
  { id: 'demo-road', email: 'road@sewamitr.gov.in', password: 'demo1234', name: 'Road & Infrastructure', category: 'road', color: '#F97316' },
  { id: 'demo-water', email: 'water@sewamitr.gov.in', password: 'demo1234', name: 'Water Supply', category: 'water', color: '#3B82F6' },
  { id: 'demo-elec', email: 'electricity@sewamitr.gov.in', password: 'demo1234', name: 'Electricity', category: 'electricity', color: '#EAB308' },
  { id: 'demo-garb', email: 'garbage@sewamitr.gov.in', password: 'demo1234', name: 'Sanitation & Garbage', category: 'garbage', color: '#22C55E' },
  { id: 'demo-gen', email: 'admin@sewamitr.gov.in', password: 'admin1234', name: 'All Departments', category: null, color: '#8B5CF6' },
];

export function AuthProvider({ children }) {
  const [department, setDepartment] = useState(() => {
    const saved = localStorage.getItem('dept_session');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email, password) => {
    const dept = DEMO_DEPARTMENTS.find(d => d.email === email && d.password === password);
    if (dept) {
      setDepartment(dept);
      localStorage.setItem('dept_session', JSON.stringify(dept));
      return { success: true };
    }
    return { success: false, error: 'Invalid credentials' };
  };

  const logout = () => {
    setDepartment(null);
    localStorage.removeItem('dept_session');
  };

  return (
    <AuthContext.Provider value={{ department, login, logout, isAdmin: department?.category === null }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
