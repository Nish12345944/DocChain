import { ethers } from 'ethers';
import DocChain from '../contracts/DocChain.json';
import contractAddress from '../contracts/contract-address.json';

export const getContract = async () => {
  if (typeof window.ethereum !== 'undefined') {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    
    const contract = new ethers.Contract(
      contractAddress.DocChain,
      DocChain.abi,
      signer
    );
    
    return contract;
  }
  throw new Error('MetaMask not found');
};

export const getContractReadOnly = async () => {
  if (typeof window.ethereum !== 'undefined') {
    const provider = new ethers.BrowserProvider(window.ethereum);
    
    const contract = new ethers.Contract(
      contractAddress.DocChain,
      DocChain.abi,
      provider
    );
    
    return contract;
  }
  throw new Error('MetaMask not found');
};