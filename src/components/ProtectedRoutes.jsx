import React from 'react';
import { useNursery } from '../context/NurseryContext';
import Loader from './Loader';
import AdminLogin from '../pages/AdminLogin';

export const AdminRoute = ({ children }) => {
  const { currentUser, authLoading } = useNursery();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#020a05] flex items-center justify-center">
        <Loader onComplete={() => {}} />
      </div>
    );
  }

  // Check role
  const isAdmin = currentUser?.role === 'admin';

  return isAdmin ? children : <AdminLogin />;
};

