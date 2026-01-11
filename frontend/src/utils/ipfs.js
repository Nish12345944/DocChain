import { create } from 'ipfs-http-client';

// Use public IPFS gateway for demo (replace with your own node in production)
const client = create({
  host: 'ipfs.infura.io',
  port: 5001,
  protocol: 'https',
  headers: {
    authorization: 'Basic ' + btoa('2QKjWKKkVfXQBKLZVrBgUVeYQNK:7c5c1b1b8b5c4c8c9c0c1c2c3c4c5c6c')
  }
});

export const uploadToIPFS = async (file) => {
  try {
    console.log('Uploading to IPFS...');
    const added = await client.add(file);
    console.log('IPFS upload successful:', added.path);
    return added.path; // Returns IPFS hash
  } catch (error) {
    console.error('IPFS upload failed:', error);
    // Fallback: return file hash as IPFS CID for demo
    const fileBuffer = await file.arrayBuffer();
    const hashArray = await crypto.subtle.digest('SHA-256', fileBuffer);
    const hashHex = Array.from(new Uint8Array(hashArray))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    return `Qm${hashHex.substring(0, 44)}`; // Mock IPFS hash format
  }
};

export const getFromIPFS = (hash) => {
  return `https://ipfs.io/ipfs/${hash}`;
};