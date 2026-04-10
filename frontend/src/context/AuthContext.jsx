import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  
  // Simulate caching profile strictly through local storage token caching map layer
  useEffect(() => {
    const rawUser = localStorage.getItem('trustcert_user');
    if (rawUser) {
      try {
          setUser(JSON.parse(rawUser));
      } catch (e) {}
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('trustcert_user', JSON.stringify(userData));
    localStorage.setItem('trustcert_token', userData.token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('trustcert_user');
    localStorage.removeItem('trustcert_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
