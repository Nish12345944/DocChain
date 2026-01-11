import React, { useState, useEffect } from 'react';
import { getContract } from '../utils/contract';

const OwnerDashboard = ({ account }) => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Note: In a real implementation, you'd need to track pending users
    // For now, this is a placeholder for manual verification
  }, []);

  const [userAddress, setUserAddress] = useState('');
  const [userInfo, setUserInfo] = useState(null);

  const checkUser = async (address) => {
    if (!address.trim()) return;
    
    try {
      const contract = await getContract();
      const [role, verified, name] = await contract.getUser(address);
      const roleNames = ['None', 'Student', 'University', 'Company'];
      
      setUserInfo({
        address,
        role: Number(role),
        roleName: roleNames[Number(role)],
        verified,
        name
      });
    } catch (error) {
      console.error('Error checking user:', error);
      setUserInfo(null);
    }
  };

  const verifyUser = async (address) => {
    try {
      setLoading(true);
      const contract = await getContract();
      
      // Check user first
      const [role, verified, name] = await contract.getUser(address);
      
      if (Number(role) === 0) {
        alert('User not registered. They need to register first.');
        return;
      }
      
      if (verified) {
        alert('User is already verified.');
        return;
      }
      
      const tx = await contract.verifyUser(address);
      await tx.wait();
      alert('User verified successfully!');
      
      // Refresh user info
      checkUser(address);
      
    } catch (error) {
      console.error('Verification failed:', error);
      if (error.reason) {
        alert('Verification failed: ' + error.reason);
      } else {
        alert('Verification failed: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="owner-dashboard">
      <h2>System Owner Dashboard</h2>
      
      <div className="verification-section">
        <h3>Verify Users</h3>
        <p>Enter wallet addresses to verify universities and companies:</p>
        
        <div className="verify-form">
          <input
            type="text"
            placeholder="Enter wallet address to verify"
            value={userAddress}
            onChange={(e) => {
              setUserAddress(e.target.value);
              if (e.target.value.length === 42) {
                checkUser(e.target.value);
              } else {
                setUserInfo(null);
              }
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && userAddress.trim()) {
                verifyUser(userAddress.trim());
              }
            }}
          />
          <small>Press Enter to verify user</small>
          
          {userInfo && (
            <div className="user-status" style={{
              marginTop: '1rem',
              padding: '1rem',
              background: userInfo.verified ? '#e8f5e8' : '#fff3cd',
              border: `1px solid ${userInfo.verified ? '#4CAF50' : '#ffc107'}`,
              borderRadius: '8px'
            }}>
              <h4>User Information:</h4>
              <p><strong>Address:</strong> {userInfo.address}</p>
              <p><strong>Name:</strong> {userInfo.name || 'Not provided'}</p>
              <p><strong>Role:</strong> {userInfo.roleName}</p>
              <p><strong>Status:</strong> {userInfo.verified ? '✅ Verified' : '⏳ Pending Verification'}</p>
              
              {!userInfo.verified && userInfo.role !== 0 && (
                <button 
                  onClick={() => verifyUser(userInfo.address)}
                  disabled={loading}
                  className="verify-btn"
                  style={{ marginTop: '0.5rem' }}
                >
                  {loading ? 'Verifying...' : 'Verify User'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="info-section">
        <h3>System Information</h3>
        <p><strong>Owner Address:</strong> {account}</p>
        <p><strong>Responsibilities:</strong></p>
        <ul>
          <li>Verify university registrations</li>
          <li>Verify company registrations</li>
          <li>Maintain system integrity</li>
        </ul>
      </div>

      <div className="instructions">
        <h3>How to Verify Users:</h3>
        <ol>
          <li>Universities and companies will register through the system</li>
          <li>They will provide their wallet addresses</li>
          <li>Enter their wallet address above and press Enter to verify</li>
          <li>Only verified universities can verify documents</li>
          <li>Only verified companies can access document verification status</li>
        </ol>
      </div>
    </div>
  );
};

export default OwnerDashboard;