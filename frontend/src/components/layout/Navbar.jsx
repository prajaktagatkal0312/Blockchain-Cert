import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWeb3 } from '../../context/Web3Context';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { walletAddress, connectWallet } = useWeb3();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed w-full z-50 glass-panel border-b border-gray-100 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          <Link to="/" className="flex items-center space-x-2 no-underline group hover:opacity-80 transition-opacity">
            <ShieldCheck className="w-8 h-8 text-blue-600 group-hover:scale-110 transition-transform duration-300" />
            <span className="font-bold text-xl tracking-tight text-gray-900 border-b-2 border-transparent">
              Trust<span className="text-blue-600">Cert</span>
            </span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/verify" className="text-sm text-gray-600 hover:text-blue-600 font-medium transition-colors">
              Verify Certificate
            </Link>

            {!user ? (
               <button onClick={() => navigate('/login')} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all transform active:scale-95 shadow-blue-500/30 shadow-lg">
                 College Login
               </button>
            ) : (
                <div className="flex items-center space-x-5 border-l pl-5 border-gray-200">
                  {user.role === 'college' && (
                     <button onClick={connectWallet} className="text-xs px-3 py-1.5 bg-orange-50 border border-orange-200 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors flex items-center shadow-sm">
                       {walletAddress ? `📡 ${walletAddress.substring(0,5)}...${walletAddress.substring(38)}` : '🔗 Connect Web3'}
                     </button>
                  )}
                  
                  <Link to={user.role === 'college' ? "/admin" : "/student"} className="text-gray-600 hover:text-blue-600 flex items-center space-x-1.5 p-1 rounded-md">
                     <LayoutDashboard className="w-4 h-4" />
                     <span className="font-semibold text-sm">Dashboard</span>
                  </Link>
                  
                  <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-full hover:bg-red-50" title="Logout session">
                    <LogOut className="w-4 h-4"/>
                  </button>
                </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
