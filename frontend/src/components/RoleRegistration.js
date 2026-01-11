import React, { useState } from 'react';
import { getContract } from '../utils/contract';

const RoleRegistration = ({ account, onRoleRegistered }) => {
  const [selectedRole, setSelectedRole] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!selectedRole || !name.trim()) {
      alert('Please select a role and enter your name');
      return;
    }

    try {
      setLoading(true);
      console.log('Getting contract...');
      
      // Check if MetaMask is connected
      if (!window.ethereum) {
        throw new Error('MetaMask not found');
      }
      
      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      const contract = await getContract();
      console.log('Contract obtained, registering as:', selectedRole);
      console.log('Contract address:', contract.target);
      
      let tx;
      switch (selectedRole) {
        case 'student':
          console.log('Calling registerStudent...');
          tx = await contract.registerStudent(name, {
            gasLimit: 100000
          });
          break;
        case 'university':
          console.log('Calling registerUniversity...');
          tx = await contract.registerUniversity(name, {
            gasLimit: 100000
          });
          break;
        case 'company':
          console.log('Calling registerCompany...');
          tx = await contract.registerCompany(name, {
            gasLimit: 100000
          });
          break;
        default:
          throw new Error('Invalid role selected');
      }

      console.log('Transaction sent:', tx.hash);
      console.log('Waiting for confirmation...');
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      // Show success message
      alert(`Successfully registered as ${selectedRole}!`);
      
      // Clear form
      setSelectedRole('');
      setName('');
      
      // Trigger role check with a slight delay
      setTimeout(() => {
        onRoleRegistered();
      }, 1000);
    } catch (error) {
      console.error('Registration failed:', error);
      if (error.code === 4001) {
        alert('Transaction rejected by user');
      } else if (error.code === -32603) {
        alert('Network error. Check if Hardhat node is running.');
      } else {
        alert('Registration failed: ' + (error.reason || error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="role-registration">
      <h2>Register Your Role</h2>
      <p>Please select your role and provide your name to get started.</p>
      
      <form onSubmit={handleRegister} className="registration-form">
        <div className="form-group">
          <label>Select Role:</label>
          <div className="role-options">
            <label>
              <input
                type="radio"
                value="student"
                checked={selectedRole === 'student'}
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <div>
                <strong>Student</strong> - Upload documents for verification
              </div>
            </label>
            <label>
              <input
                type="radio"
                value="university"
                checked={selectedRole === 'university'}
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <div>
                <strong>University</strong> - Verify student documents (requires owner approval)
              </div>
            </label>
            <label>
              <input
                type="radio"
                value="company"
                checked={selectedRole === 'company'}
                onChange={(e) => setSelectedRole(e.target.value)}
              />
              <div>
                <strong>Company</strong> - Check document verification status (requires owner approval)
              </div>
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name or organization name"
            required
          />
        </div>

        <button type="submit" disabled={loading || !selectedRole || !name.trim()}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>

      <div className="role-info">
        <h3>Role Information:</h3>
        <ul>
          <li><strong>Student:</strong> Can upload documents and request verification from universities. Auto-approved.</li>
          <li><strong>University:</strong> Can verify student documents. Requires system owner approval.</li>
          <li><strong>Company:</strong> Can check document verification status. Requires system owner approval.</li>
        </ul>
      </div>
    </div>
  );
};

export default RoleRegistration;