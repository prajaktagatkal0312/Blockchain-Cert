import React from 'react';
import StatusBadge from './StatusBadge';
import { ExternalLink, Award, FileText, Calendar, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const CertCard = ({ cert, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`glass-panel rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 cursor-pointer 
                  border-l-[6px] ${cert.status === 'revoked' ? 'border-l-orange-500' : 'border-l-blue-500'} relative overflow-hidden group`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-3xl -z-10 group-hover:bg-blue-100/50 transition-colors duration-500"></div>
      
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl text-blue-600 shadow-inner">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 leading-tight">
              {cert.degree || 'Academic Degree'}
            </h3>
            <p className="text-xs text-gray-400 font-medium font-mono mt-1 bg-gray-50 rounded inline-block px-1">
               {cert.certId ? `${cert.certId.substring(0,10)}...${cert.certId.substring(58)}` : 'ID Pending'}
            </p>
          </div>
        </div>
        <StatusBadge status={cert.status || 'ACTIVE'} />
      </div>

      <div className="space-y-3 mt-6">
        <div className="flex items-center text-gray-600 text-sm">
           <FileText className="w-4 h-4 mr-2.5 text-gray-400" />
           <span className="font-medium text-gray-500 w-20">Issued by:</span> 
           <span className="text-gray-900 font-semibold">{cert.college || cert.issuerCollege?.name || 'Unknown Institute'}</span>
        </div>
        <div className="flex items-center text-gray-600 text-sm">
           <Calendar className="w-4 h-4 mr-2.5 text-gray-400" />
           <span className="font-medium text-gray-500 w-20">Date:</span> 
           <span className="text-gray-900 font-semibold">{cert.issueDate ? new Date(cert.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}</span>
        </div>
      </div>

       <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
         {cert.ipfsLink ? (
           <a 
              href={cert.ipfsLink} 
              target="_blank" 
              rel="noreferrer" 
              className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center transition-colors px-3 py-2 rounded-lg hover:bg-blue-50"
              onClick={(e) => e.stopPropagation()}
            >
             <ExternalLink className="w-4 h-4 mr-1.5" /> View IPFS PDF
           </a>
         ) : <div/>}
         
         <Link 
            to={`/verify/${cert.certId}`}
            onClick={(e) => e.stopPropagation()}
            className="text-sm font-bold text-gray-700 hover:text-white hover:bg-gray-900 bg-gray-50 px-4 py-2 rounded-xl transition-all shadow-sm flex items-center"
         >
           <LinkIcon className="w-3.5 h-3.5 mr-1.5" /> Direct Verify
         </Link>
       </div>
    </div>
  );
};

export default CertCard;
