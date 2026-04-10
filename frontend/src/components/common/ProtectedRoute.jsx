import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ requiredRole }) => {
  const { user } = useAuth();

  if (!user) {
    // Redirect unsigned-in users to the landing page
    return <Navigate to="/" replace />;
  }

  // If a specific role is required and user does not match, return to landing
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  // If authorized, render the child routes using Outlet
  return <Outlet />;
};

export default ProtectedRoute;
