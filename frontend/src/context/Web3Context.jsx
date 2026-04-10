import React, { createContext, useContext, useState } from 'react';
import { ethers } from 'ethers';
import { toast } from 'react-hot-toast';

const Web3Context = createContext();

export const useWeb3 = () => useContext(Web3Context);

export const Web3Provider = ({ children }) => {
  const [walletAddress, setWalletAddress] = useState("");
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const _provider = new ethers.BrowserProvider(window.ethereum);
        await _provider.send("eth_requestAccounts", []);
        const _signer = await _provider.getSigner();
        const _address = await _signer.getAddress();
        
        setProvider(_provider);
        setSigner(_signer);
        setWalletAddress(_address);
        
        toast.success("Wallet mapping bound successfully via MetaMask");
      } catch (err) {
        toast.error("Verification explicitly failed configuring external RPC wallets");
        console.error(err);
      }
    } else {
      toast.error("Standard Browser plugin required. Install MetaMask!");
    }
  };

  return (
    <Web3Context.Provider value={{ walletAddress, provider, signer, connectWallet }}>
      {children}
    </Web3Context.Provider>
  );
};
