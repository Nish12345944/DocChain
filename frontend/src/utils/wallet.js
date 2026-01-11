import { ethers } from 'ethers';
import DocChainABI from '../contracts/DocChain.json';
import contractAddress from '../contracts/contract-address.json';

let provider;
let signer;
let contract;

export const connectWallet = async () => {
  if (typeof window.ethereum !== 'undefined') {
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      provider = new ethers.BrowserProvider(window.ethereum);
      signer = await provider.getSigner();
      
      // Check network
      const network = await provider.getNetwork();
      console.log('Connected to network:', network.name);
      
      return true;
    } catch (error) {
      console.error('Error connecting wallet:', error);
      return false;
    }
  } else {
    alert('Please install MetaMask!');
    return false;
  }
};

export const getCurrentAccount = async () => {
  if (typeof window.ethereum !== 'undefined') {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        provider = new ethers.BrowserProvider(window.ethereum);
        signer = await provider.getSigner();
        return accounts[0];
      }
    } catch (error) {
      console.error('Error getting current account:', error);
    }
  }
  return null;
};

export const getContract = () => {
  if (!contract && signer) {
    contract = new ethers.Contract(
      contractAddress.DocChain,
      DocChainABI.abi,
      signer
    );
  }
  return contract;
};

export const isOwner = async (account) => {
  try {
    const contract = getContract();
    if (!contract) return false;
    
    const owner = await contract.owner();
    return owner.toLowerCase() === account.toLowerCase();
  } catch (error) {
    console.error('Error checking owner:', error);
    return false;
  }
};