import React from 'react';
import { ShieldCheck, Search, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pt-16 flex flex-col bg-slate-50 relative overflow-hidden">
      
      {/* Decorative gradient glowing orbs natively applying Tailwind blur utilities */}
      <div className="absolute top-0 right-0 p-32 bg-blue-200 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 -z-10"></div>
      <div className="absolute bottom-1/4 left-0 p-32 bg-emerald-200 rounded-full blur-[100px] opacity-30 translate-y-1/2 -translate-x-1/2 -z-10"></div>

      {/* Hero Section */}
      <section className="flex-grow flex items-center pt-24 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 w-full">
          <h1 className="text-5xl md:text-[5.5rem] font-extrabold tracking-tight title-indigo mb-8 leading-[1.1] animate-in slide-in-from-bottom-5 duration-700">
            Tamper-proof Academic <br className="hidden md:block"/>
            <span className="premium-gradient">Certificates on Blockchain</span>
          </h1>
          
          <p className="mt-8 max-w-2xl mx-auto text-xl md:text-2xl text-slate-600 font-medium mb-12 animate-in slide-in-from-bottom-5 duration-700 delay-150 fill-mode-both">
            The world's most secure registry for academic achievements. Guarantee authenticity instantly via cryptographically mapped, immutable verified digital properties.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6 animate-in slide-in-from-bottom-5 duration-700 delay-300 fill-mode-both">
            <button 
                onClick={() => navigate('/verify')}
                className="w-full sm:w-auto px-8 py-4.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-2xl shadow-2xl shadow-blue-500/30 transition-all transform hover:-translate-y-1 flex justify-center items-center"
            >
              <Search className="w-5 h-5 mr-3" />
              Verify a Certificate
            </button>
            <button 
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto px-8 py-4.5 bg-white hover:bg-slate-50 text-slate-800 font-bold text-lg rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 transition-all transform hover:-translate-y-1 flex justify-center items-center group cursor-pointer"
            >
              <Building2 className="w-5 h-5 mr-3 text-slate-400 group-hover:text-blue-600 transition-colors" />
              College Login
            </button>
          </div>
        </div>
      </section>

      {/* Feature Walkthrough mapping exact architecture implementation steps  */}
      <section className="bg-white py-32 border-t border-slate-100 z-10 relative shadow-[0_-20px_50px_-15px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 animate-in fade-in duration-1000">
            <h2 className="text-4xl font-extrabold title-blue tracking-tight">How TrustCert Executes</h2>
            <p className="mt-5 text-xl text-slate-500 font-medium">A seamless automated map shifting localized documents to decentralized structures.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 lg:gap-16">
            
            <div className="bg-slate-50 p-10 rounded-[2rem] border border-slate-100 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-2 group">
              <div className="w-16 h-16 bg-indigo-100/80 text-indigo-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
                 <Building2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold title-indigo mb-4 tracking-tight">1. Authorize & Map</h3>
              <p className="text-slate-600 leading-relaxed text-lg">Institutes securely authenticate and map basic payload descriptors. The localized system extracts clean inputs configuring internal models.</p>
            </div>

            <div className="bg-slate-50 p-10 rounded-[2rem] border border-slate-100 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-2 group relative">
              <div className="hidden md:block absolute top-[50%] -left-6 lg:-left-12 w-12 lg:w-20 border-t-2 border-dashed border-slate-300"></div>
              <div className="hidden md:block absolute top-[50%] -right-6 lg:-right-12 w-12 lg:w-20 border-t-2 border-dashed border-slate-300"></div>
              
              <div className="w-16 h-16 bg-emerald-100/80 text-emerald-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
                 <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold title-indigo mb-4 tracking-tight">2. Secure & Store</h3>
              <p className="text-slate-600 leading-relaxed text-lg">Visual QR mapping is embedded, pushing files strictly via Pinata into IPFS. Concurrently, mathematically strict `bytes32` hashes drop heavily onto Sepolia nodes.</p>
            </div>

            <div className="bg-slate-50 p-10 rounded-[2rem] border border-slate-100 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-2 group">
              <div className="w-16 h-16 bg-blue-100/80 text-blue-600 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
                 <Search className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold title-indigo mb-4 tracking-tight">3. Execute & Verify</h3>
              <p className="text-slate-600 leading-relaxed text-lg">Parties instantly trigger static view pulls evaluating identical mappings validating natively that tamper routines return `false`.</p>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};

export default Landing;
