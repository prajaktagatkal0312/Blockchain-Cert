import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const normStatus = (status || '').toUpperCase();
  
  switch (normStatus) {
    case 'VERIFIED':
    case 'ACTIVE':
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-5 bg-green-100 text-green-800 border border-green-200 shadow-sm transition-all duration-300">
          <CheckCircle className="w-3.5 h-3.5 mr-1.5 text-green-600" />
          {normStatus}
        </span>
      );
    case 'REVOKED':
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-5 bg-orange-100 text-orange-800 border border-orange-200 shadow-sm transition-all duration-300">
          <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-orange-600" />
          {normStatus}
        </span>
      );
    case 'TAMPERED':
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-5 bg-red-100 text-red-800 border border-red-200 shadow-sm transition-all duration-300">
          <XCircle className="w-3.5 h-3.5 mr-1.5 text-red-600" />
          {normStatus}
        </span>
      );
    case 'PENDING':
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-5 bg-gray-100 text-gray-700 border border-gray-200 shadow-sm transition-all duration-300">
          <Clock className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
          {normStatus}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-5 bg-gray-100 text-gray-500 border border-gray-200 shadow-sm">
          NOT FOUND
        </span>
      );
  }
};

export default StatusBadge;
