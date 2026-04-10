import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWeb3 } from '../../context/Web3Context';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { PlusCircle, ShieldAlert, BarChart3, Database, Loader2, X } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import FileUpload from '../../components/common/FileUpload';

const AdminDashboard = () => {
    const { user } = useAuth();
    const { walletAddress } = useWeb3();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [certs, setCerts] = useState([]);
    
    // Revoke Modal State
    const [revokeModalOpen, setRevokeModalOpen] = useState(false);
    const [revokeTargetId, setRevokeTargetId] = useState('');
    const [revokeReason, setRevokeReason] = useState('');

    // Issuance Form State
    const [formData, setFormData] = useState({
        studentName: '', rollNo: '', degree: '', cgpa: '', issueDate: '', studentWalletAddress: ''
    });
    const [file, setFile] = useState(null);

    // Initial auth & fetch loop
    useEffect(() => {
        if (!user) {
            navigate('/'); // For MVP, redirect locally. Normally handled via AuthRoute HOC.
        } else if (user.role !== 'college') {
            toast.error("You are not authorized to map to the College terminal");
            navigate('/');
        } else {
            fetchCertificates();
        }
    }, [user, navigate]);

    // Use a mock fetch matching standard API boundaries expected if route isn't strictly declared 
    // Usually we would map to /api/certificates (Admin view endpoint) but let's mock it for visually complete display if API drops
    const fetchCertificates = async () => {
        setFetching(true);
        try {
            // Ideally an endpoint returning ALL certs issued by this college
            // Let's use the actual endpoint that should return certificates for the college
            const { data } = await axios.get('/api/certificates/college', {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('trustcert_token')}` }
            });
            
            if (data.success) {
                setCerts(data.data);
            }
            setFetching(false);
        } catch (e) {
            console.error("Failed to fetch ledger mappings:", e);
            toast.error("Cloud Node Sync Failed. Check your network context.");
            setFetching(false);
        }
    }

    const handleIssueSubmit = async (e) => {
        e.preventDefault();
        if (!walletAddress) {
            toast.error("Crucial Error: Connect MetaMask natively to sign immutable issuance payloads!");
            return;
        }
        if (!file) return toast.error("Please securely map a localized File Representation (PDF)");

        setLoading(true);
        try {
            const fd = new FormData();
            Object.keys(formData).forEach(key => fd.append(key, formData[key]));
            fd.append('pdfFile', file);
            
            // Assume proxy handles Token header injections cleanly via interceptors
            await axios.post('/api/certificates/issue', fd, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('trustcert_token')}` }
            });

            toast.success("Successfully deployed fingerprint onto Sepolia Ledger");
            setFormData({ studentName: '', rollNo: '', degree: '', cgpa: '', issueDate: '', studentWalletAddress: '' });
            setFile(null);
            fetchCertificates();
        } catch (err) {
            toast.error(err.response?.data?.message || "Contract deployment boundary failed execution.");
        } finally {
            setLoading(false);
        }
    };

    const confirmRevocation = async () => {
        if (!revokeTargetId || !revokeReason) return toast.error("Provide a valid logical revocation statement.");
        if (!walletAddress) return toast.error("Connect Web3 wallet to sign execution logic mappings.");

        setLoading(true);
        try {
            await axios.post(`/api/certificates/revoke/${revokeTargetId}`, { reason: revokeReason }, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('trustcert_token')}` }
            });
            toast.success("Certificate successfully wiped from Native Validation Statuses.");
            setRevokeModalOpen(false);
            fetchCertificates();
        } catch (err) {
            toast.error("Failed to commit blockchain invalidation states.");
        } finally {
            setLoading(false);
            setRevokeReason('');
        }
    }

    const stats = {
        total: certs.length,
        active: certs.filter(c => c.status !== 'REVOKED').length,
        revoked: certs.filter(c => c.status === 'REVOKED').length
    };

    return (
        <div className="min-h-screen bg-slate-50 relative pb-32">
            
            {/* Header mapped implicitly through Layout injection bounds */}
            <div className="bg-slate-900 pt-32 pb-24 border-b-4 border-blue-500 shadow-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-white">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-sm">Issuer Command Center</h1>
                        <p className="mt-2 text-slate-400 font-medium">Hello, {user?.name || 'Administrator'} — Institute Terminal</p>
                    </div>
                    {walletAddress && (
                        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl px-5 py-3 flex text-sm items-center font-mono">
                            <Database className="w-4 h-4 text-emerald-400 mr-2" />
                            Connected Node: <span className="text-slate-300 ml-2">{walletAddress.substring(0,8)}...{walletAddress.substring(34)}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Statistics Cards */}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                    <div className="bg-white rounded-2xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center justify-between transition-transform duration-300 hover:-translate-y-1">
                        <div>
                            <p className="text-sm font-bold tracking-widest uppercase text-slate-500 mb-1">Total Issued</p>
                            <p className="text-3xl font-extrabold text-blue-900">{stats.total}</p>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-xl text-blue-600"><BarChart3 className="w-6 h-6"/></div>
                    </div>
                    <div className="bg-white rounded-2xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center justify-between transition-transform duration-300 hover:-translate-y-1">
                        <div>
                            <p className="text-sm font-bold tracking-widest uppercase text-slate-500 mb-1">Active Immutable</p>
                            <p className="text-3xl font-extrabold text-emerald-600">{stats.active}</p>
                        </div>
                        <div className="p-4 bg-emerald-50 rounded-xl text-emerald-600"><ShieldAlert className="w-6 h-6"/></div>
                    </div>
                    <div className="bg-white rounded-2xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center justify-between transition-transform duration-300 hover:-translate-y-1">
                        <div>
                            <p className="text-sm font-bold tracking-widest uppercase text-slate-500 mb-1">Voided / Revoked</p>
                            <p className="text-3xl font-extrabold text-orange-600">{stats.revoked}</p>
                        </div>
                        <div className="p-4 bg-orange-50 rounded-xl text-orange-600"><Database className="w-6 h-6"/></div>
                    </div>
                </div>

                {/* Issuance Form boundaries mapped into Left Component Pane */}
                <div className="lg:col-span-1">
                    <div className="glass-panel p-8 rounded-3xl bg-white shadow-xl border border-slate-100 sticky top-24">
                        <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-slate-100">
                           <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><PlusCircle className="w-6 h-6"/></div>
                           <h2 className="text-xl font-bold title-blue tracking-tight">Deploy Certificate</h2>
                        </div>
                        
                        <form onSubmit={handleIssueSubmit} className="space-y-5">
                            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Student Name</label><input required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 text-sm font-medium" value={formData.studentName} onChange={e=>setFormData({...formData, studentName: e.target.value})} /></div>
                            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Roll / Reg No</label><input required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 text-sm font-medium" value={formData.rollNo} onChange={e=>setFormData({...formData, rollNo: e.target.value})} /></div>
                            <div><label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Degree Config</label><input required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 text-sm font-medium" placeholder="E.g., B.Sc Computer Science" value={formData.degree} onChange={e=>setFormData({...formData, degree: e.target.value})} /></div>
                            <div className="flex space-x-4">
                               <div className="w-1/2"><label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">CGPA</label><input required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 text-sm font-medium" value={formData.cgpa} onChange={e=>setFormData({...formData, cgpa: e.target.value})} /></div>
                               <div className="w-1/2"><label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Issue Date</label><input type="date" required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 text-sm font-medium" value={formData.issueDate} onChange={e=>setFormData({...formData, issueDate: e.target.value})} /></div>
                            </div>
                            
                            <div className="pt-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Target Base PDF Document</label>
                                <FileUpload accept="application/pdf" onFileSelect={(f) => setFile(f)} />
                            </div>

                            <button type="submit" disabled={loading} className="w-full mt-4 bg-slate-900 border border-slate-800 hover:bg-black text-white px-6 py-4 rounded-xl font-bold flex justify-center items-center shadow-lg hover:shadow-xl transition-all disabled:opacity-50">
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Immutable Broadcast'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Ledger Listing Pane mapped iteratively */}
                <div className="lg:col-span-2">
                   <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 min-h-[600px]">
                       <div className="flex justify-between items-center border-b border-slate-100 pb-6 mb-6">
                           <h2 className="text-xl font-bold title-indigo tracking-tight flex items-center">
                               Native Map Ledger <span className="ml-3 text-[10px] bg-slate-100 text-indigo-600 px-2.5 py-0.5 rounded-full border border-slate-200 font-black uppercase tracking-wider">{certs.length} Entries</span>
                           </h2>
                       </div>
                       
                       {fetching ? (
                         <div className="h-64 flex flex-col justify-center items-center text-slate-400">
                             <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-500" /> Pulling Subgraph Ledgers...
                         </div>
                       ) : certs.length === 0 ? (
                         <div className="h-64 flex justify-center items-center text-slate-400 font-medium border-2 border-dashed border-slate-200 rounded-2xl">
                             No mapping history exists inherently. Issue your first immutable property.
                         </div>
                       ) : (
                         <div className="overflow-x-auto">
                           <table className="w-full text-left text-sm border-collapse">
                               <thead>
                                   <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                       <th className="p-4 font-bold">Document Payload Maps</th>
                                       <th className="p-4 font-bold">State</th>
                                       <th className="p-4 font-bold text-right">Overrides</th>
                                   </tr>
                               </thead>
                               <tbody>
                                   {certs.map((c, i) => (
                                     <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                         <td className="p-4">
                                            <p className="font-bold text-slate-900 text-base">{c.studentName} <span className="text-slate-400 font-medium text-xs ml-2">({c.rollNo})</span></p>
                                            <p className="text-slate-500 mt-0.5">{c.degree}</p>
                                            <p className="text-blue-500 font-mono text-xs mt-1.5 bg-blue-50 rounded px-2 w-max border border-blue-100">{c.certId.substring(0,18)}...</p>
                                         </td>
                                         <td className="p-4"><StatusBadge status={c.status} /></td>
                                         <td className="p-4 text-right">
                                            {c.status !== 'REVOKED' && (
                                                <button onClick={() => { setRevokeTargetId(c.certId); setRevokeModalOpen(true); }} className="text-xs font-bold text-red-600 hover:text-white border hover:bg-red-600 border-red-200 px-3 py-1.5 rounded-lg transition-colors">
                                                    Revoke
                                                </button>
                                            )}
                                         </td>
                                     </tr>
                                   ))}
                               </tbody>
                           </table>
                         </div>
                       )}
                   </div>
                </div>

            </div>

            {/* Logical Override Modal Scaffolding for System Mapping */}
            {revokeModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all opacity-100 animate-in fade-in">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
                         <button onClick={() => setRevokeModalOpen(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-colors">
                             <X className="w-6 h-6" />
                         </button>
                         <h2 className="text-2xl font-black title-indigo tracking-tight flex items-center mb-2">
                            <ShieldAlert className="w-7 h-7 mr-3 text-red-500" /> Void Property
                         </h2>
                         <p className="text-slate-500 text-sm font-medium mb-6">This triggers an immutable execution map on the blockchain logic permanently revoking authenticity inherently.</p>
                         
                         <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 block">Reason For Mapped Invalidation</label>
                         <textarea 
                             rows={4}
                             className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
                             placeholder="E.g., Plagiarism, issued identically in error internally..."
                             value={revokeReason}
                             onChange={e => setRevokeReason(e.target.value)}
                         ></textarea>

                         <div className="flex space-x-3 mt-8">
                             <button onClick={() => setRevokeModalOpen(false)} className="px-6 py-3 font-bold text-slate-600 hover:text-slate-900 rounded-xl w-1/2 border-2 border-slate-200 hover:bg-slate-50 transition-colors">Cancel</button>
                             <button onClick={confirmRevocation} disabled={loading} className="px-6 py-3 font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl w-1/2 flex justify-center items-center shadow-lg shadow-red-500/20 active:scale-95 transition-all disabled:opacity-50">
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Subclass'}
                             </button>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
