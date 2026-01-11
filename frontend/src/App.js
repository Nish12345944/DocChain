import React, { useState, useEffect } from 'react';
import './App.css';
import WalletConnection from './components/WalletConnection';
import StudentDashboard from './components/StudentDashboard';
import UniversityDashboard from './components/UniversityDashboard';
import CompanyDashboard from './components/CompanyDashboard';
import OwnerDashboard from './components/OwnerDashboard';
import RoleRegistration from './components/RoleRegistration';
import { connectWallet, getCurrentAccount } from './utils/wallet';
import { getContract } from './utils/contract';

function App() {
  const [account, setAccount] = useState('');
  const [userRole, setUserRole] = useState(0); // 0: None, 1: Student, 2: University, 3: Company
  const [isVerified, setIsVerified] = useState(false);
  const [userName, setUserName] = useState('');
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkConnection();
  }, []);

  useEffect(() => {
    if (account) {
      checkUserRole();
    }
  }, [account]);

  const checkConnection = async () => {
    const currentAccount = await getCurrentAccount();
    if (currentAccount) {
      setAccount(currentAccount);
    }
  };

  const checkUserRole = async () => {
    try {
      setLoading(true);
      const contract = await getContract();
      const [role, verified, name] = await contract.getUser(account);
      const owner = await contract.owner();
      
      console.log('User role check:', { role: Number(role), verified, name });
      
      setUserRole(Number(role));
      setIsVerified(verified);
      setUserName(name);
      setIsOwner(account.toLowerCase() === owner.toLowerCase());
    } catch (error) {
      console.error('Error checking user role:', error);
      // Reset to default state on error
      setUserRole(0);
      setIsVerified(false);
      setUserName('');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      const connectedAccount = await connectWallet();
      setAccount(connectedAccount);
    } catch (error) {
      console.error('Connection failed:', error);
      alert('Failed to connect wallet');
    }
  };

  const handleRoleRegistered = async () => {
    // Add a small delay to allow blockchain to update
    setTimeout(() => {
      checkUserRole();
    }, 2000);
  };

  const handleRoleChange = () => {
    setUserRole(0);
    setIsVerified(false);
    setUserName('');
  };

  const getRoleName = (role) => {
    const roles = ['None', 'Student', 'University', 'Company'];
    return roles[role] || 'Unknown';
  };

  const renderDashboard = () => {
    if (loading) {
      return <div className="loading">Loading user data...</div>;
    }

    if (isOwner) {
      return <OwnerDashboard account={account} />;
    }

    if (userRole === 0) {
      return <RoleRegistration account={account} onRoleRegistered={handleRoleRegistered} />;
    }

    if (!isVerified && userRole !== 1) { // Students are auto-verified
      return (
        <div className="verification-pending">
          <h2>Verification Pending</h2>
          <p>Your {getRoleName(userRole)} registration is pending verification by the system owner.</p>
          <p>Please wait for approval.</p>
        </div>
      );
    }

    switch (userRole) {
      case 1:
        return <StudentDashboard account={account} onRoleChange={handleRoleChange} />;
      case 2:
        return <UniversityDashboard account={account} onRoleChange={handleRoleChange} />;
      case 3:
        return <CompanyDashboard account={account} onRoleChange={handleRoleChange} />;
      default:
        return <div>Unknown role</div>;
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🔗 DocChain</h1>
        <p>Multi-Role Document Verification System</p>
      </header>

      <main className="App-main">
        {!account ? (
          <div className="card">
            <WalletConnection onConnect={handleConnect} />
          </div>
        ) : (
          <div>
            <div className="user-info">
              <p><strong>Account:</strong> {account}</p>
              {isOwner ? (
                <p><strong>Role:</strong> System Owner</p>
              ) : (
                <>
                  <p><strong>Role:</strong> {getRoleName(userRole)}</p>
                  {userName && <p><strong>Name:</strong> {userName}</p>}
                  {userRole !== 0 && userRole !== 1 && (
                    <p><strong>Status:</strong> {isVerified ? '✅ Verified' : '⏳ Pending Verification'}</p>
                  )}
                </>
              )}
            </div>
            <div className="card">
              {renderDashboard()}
            </div>
          </div>
        )}
      </main>

      <footer className="App-footer">
        <p>Built with React, Solidity, and Ethereum</p>
      </footer>
    </div>
  );
}

export default App;