import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import FileUpload from '../components/common/FileUpload';
import StatusBadge from '../components/common/StatusBadge';
import { ShieldCheck, ExternalLink, Calendar, Building2, UserSquare, Loader2, Link as LinkIcon, Award, Search } from 'lucide-react';

const Verify = () => {
  const { certId: routeCertId } = useParams();
  
  const [certId, setCertId] = useState(routeCertId || '');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    // If router captures `certId`, force execution logic instantly assuming trust context
    if (routeCertId) {
      handleVerify(null, routeCertId);
    }
  }, [routeCertId]);

  const handleVerify = async (e, forcedCertId) => {
    if (e) e.preventDefault();
    
    const targetCertId = forcedCertId || certId;
    if (!targetCertId && !file) return;

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      if (targetCertId) formData.append('certId', targetCertId);
      if (file) formData.append('pdfFile', file);

      // Node proxy cleanly abstracts ports 
      // Note: We remove the 'Content-Type' header and let Axios determine it natively with the correct boundary
      // We also add a timeout to prevent infinite hanging if the backend or proxy is misconfigured
      const response = await axios.post('/api/verify', formData, {
        timeout: 10000 // 10 second timeout for blockchain audit
      });
      
      setResult(response.data);
      
    } catch (error) {
      console.error("Verification Request Fault:", error);
      
      let errorMsg = 'The verification node could not be reached or the request was explicitly rejected. Check your connection.';
      if (error.code === 'ECONNABORTED') {
        errorMsg = 'Request Timed Out. The verification server is not responding. Please ensure the backend is running.';
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }
      
      setResult({ 
        status: 'NOT_FOUND', 
        message: errorMsg 
      });
    } finally {
      setLoading(false);
    }
  };

  const ResultCard = () => {
    if (!result) return null;
    
    // Style mappings dynamically
    let cardStyle = "bg-white border-gray-200";
    if (result.status === 'VERIFIED') cardStyle = "bg-green-50/70 border-green-200 shadow-xl shadow-green-500/10";
    if (result.status === 'TAMPERED') cardStyle = "bg-red-50/70 border-red-200 shadow-xl shadow-red-500/10";
    if (result.status === 'REVOKED') cardStyle = "bg-orange-50/70 border-orange-200 shadow-xl shadow-orange-500/10";

    return (
      <div className={`mt-12 p-8 md:p-10 rounded-[2rem] border transition-all animate-in slide-in-from-bottom-6 duration-500 ${cardStyle}`}>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-8 border-b border-gray-200/50 space-y-4 md:space-y-0">
           <h3 className="text-3xl font-extrabold title-indigo tracking-tight flex items-center">
             Verification Report 
             {result.status === 'VERIFIED' && <ShieldCheck className="w-8 h-8 ml-3 text-green-500 bg-white rounded-full" />}
           </h3>
           <StatusBadge status={result.status} />
        </div>

        {result.status === 'VERIFIED' && result.certData ? (
           <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
             <div className="space-y-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black tracking-[0.2em] uppercase text-blue-900/40 mb-2 flex items-center"><UserSquare className="w-4 h-4 mr-2" />Candidate</span>
                  <span className="text-2xl font-bold text-gray-900">{result.certData.studentName}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black tracking-[0.2em] uppercase text-blue-900/40 mb-2 flex items-center"><Award className="w-4 h-4 mr-2" />Award</span>
                  <span className="text-xl font-bold text-gray-800 bg-white/50 px-4 py-3 rounded-2xl border border-green-100">{result.certData.degree}</span>
                </div>
             </div>
             
             <div className="space-y-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black tracking-[0.2em] uppercase text-blue-900/40 mb-2 flex items-center"><Building2 className="w-4 h-4 mr-2" />Issuer Entity</span>
                  <span className="text-xl font-bold text-gray-800 bg-white/50 px-4 py-3 rounded-2xl border border-green-100">{result.certData.college}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black tracking-[0.2em] uppercase text-blue-900/40 mb-2 flex items-center"><Calendar className="w-4 h-4 mr-2" />Issuance Date</span>
                  <span className="text-xl font-bold text-gray-800">{new Date(result.certData.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
             </div>

             <div className="md:col-span-2 pt-8 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 relative">
                <div className="text-xs text-green-800/60 font-mono tracking-tight bg-green-100/30 px-4 py-2 rounded-xl border border-green-200/50 w-full sm:w-auto truncate md:text-clip text-center max-w-sm ml-2">
                  ID: {result.certData.certId}
                </div>
                
                {result.certData.ipfsLink && (
                  <a href={result.certData.ipfsLink} target="_blank" rel="noreferrer" className="flex items-center text-sm font-bold text-white bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl transition-all shadow-lg shadow-green-600/20 active:scale-95 w-full sm:w-auto justify-center">
                    Pull Native IPFS PDF <ExternalLink className="w-4 h-4 ml-2" /> 
                  </a>
                )}
             </div>
           </div>
        ) : (
           <div className="py-8 text-center max-w-xl mx-auto">
             <p className="text-xl text-gray-700 font-medium leading-relaxed">
               {result.reason || result.message || 
                (result.status === 'TAMPERED' ? 'The uploaded document fingerprint fundamentally mismatched the immutable bytes32 mapping deployed on Sepolia. It has been strictly altered.' : 
                 result.status === 'REVOKED' ? 'This certificate has explicitly recorded a revocation sequence logic executing voided properties.' :
                 'No localized mapping logically matches this fingerprint context bounds.')}
             </p>
           </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 relative pt-32 pb-40 px-4">
       
       <div className="absolute top-0 inset-x-0 h-64 bg-slate-900 rounded-b-[4rem] -z-10 shadow-2xl"></div>

       <div className="max-w-3xl mx-auto">
         
         <div className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
            <h1 className="text-4xl md:text-5xl font-extrabold text-emerald-400 mb-4 tracking-tight drop-shadow-sm">Verification Portal</h1>
             <p className="text-lg text-slate-300 font-medium">Guarantee payload fidelity securely through smart contract evaluations.</p>
         </div>

         <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.1)] border border-white max-w-2xl mx-auto relative z-10 animate-in slide-in-from-bottom-8 duration-700">
            <form onSubmit={handleVerify} className="space-y-10">
               
               <div>
                 <label className="block text-sm font-black uppercase tracking-widest text-slate-700 mb-3 ml-1">Target Certificate UUID</label>
                 <div className="relative group">
                   <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                     <LinkIcon className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                   </div>
                   <input
                     type="text"
                     value={routeCertId ? routeCertId : certId}
                     disabled={!!routeCertId || loading}
                     onChange={(e) => setCertId(e.target.value)}
                     className="block w-full pl-14 pr-4 py-4 md:text-lg bg-slate-50 border-2 border-slate-100 rounded-2xl focus:bg-white focus:ring-0 focus:border-blue-500 font-mono tracking-tight transition-all placeholder-slate-400 disabled:opacity-50 disabled:bg-slate-100 outline-none"
                     placeholder="0x..."
                   />
                 </div>
               </div>

               <div className="relative flex items-center justify-center">
                  <div className="border-t-2 border-slate-100 w-full absolute"></div>
                  <span className="bg-white px-6 text-sm font-bold text-slate-300 relative z-10 uppercase tracking-widest">AND / OR</span>
               </div>

               <div>
                 <label className="block text-sm font-black uppercase tracking-widest text-slate-700 mb-3 ml-1">Audit Physical File Representation</label>
                 <FileUpload onFileSelect={(f) => setFile(f)} />
               </div>

               <button
                 type="submit"
                 disabled={loading || (!certId && !file)}
                 className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-5 px-8 rounded-2xl shadow-xl shadow-blue-500/20 transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center group disabled:transform-none"
               >
                 {loading ? (
                   <><Loader2 className="w-6 h-6 mr-3 animate-spin"/> Auditing Sepolia Ledger mappings...</>
                 ) : (
                   <><Search className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform"/> Start Immutable Verification</> 
                 )}
               </button>

            </form>
         </div>

         <ResultCard />

       </div>
    </div>
  );
};

export default Verify;
