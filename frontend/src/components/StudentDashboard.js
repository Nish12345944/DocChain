import React, { useState, useEffect } from 'react';
import { getContract } from '../utils/contract';
import FileUpload from './FileUpload';
import { getFromIPFS } from '../utils/ipfs';

const StudentDashboard = ({ account, onRoleChange }) => {
  const [myDocuments, setMyDocuments] = useState([]);
  const [selectedUniversity, setSelectedUniversity] = useState('');
  const [uploadData, setUploadData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    loadData();
  }, []);

  const goToRoleSelection = () => {
    if (window.confirm('Are you sure you want to go back to role selection? This will reset your current role.')) {
      onRoleChange();
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const contract = await getContract();
      
      const docIds = await contract.getStudentDocuments(account);
      const docs = [];
      for (let id of docIds) {
        const [docId, studentAddr, docHash, ipfsHash, universityAddr, status, timestamp] = await contract.getDocumentInfo(id);
        const [, , universityName] = await contract.getUser(universityAddr);
        docs.push({
          id: Number(docId),
          documentHash: docHash,
          ipfsHash,
          universityAddress: universityAddr,
          universityName,
          status: Number(status),
          timestamp: Number(timestamp)
        });
      }
      setMyDocuments(docs);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (data) => {
    setUploadData(data);
    setCurrentStep(2);
  };

  const handleSubmitDocument = async () => {
    if (!uploadData || !selectedUniversity) {
      alert('Please complete file upload and select university');
      return;
    }

    try {
      setLoading(true);
      const contract = await getContract();
      
      const tx = await contract.uploadDocument(
        uploadData.documentHash,
        uploadData.ipfsHash,
        selectedUniversity
      );
      await tx.wait();
      
      alert('Document submitted successfully!');
      setUploadData(null);
      setSelectedUniversity('');
      setCurrentStep(1);
      loadData();
    } catch (error) {
      console.error('Submit failed:', error);
      alert('Submit failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const grantCompanyAccess = async (documentId, companyAddress) => {
    try {
      const contract = await getContract();
      const tx = await contract.grantCompanyAccess(documentId, companyAddress);
      await tx.wait();
      alert('Company access granted successfully!');
    } catch (error) {
      console.error('Error granting access:', error);
      alert('Failed to grant access: ' + error.message);
    }
  };

  const getStatusText = (status) => {
    const statuses = ['⏳ Pending', '✅ Verified', '❌ Rejected'];
    return statuses[status] || 'Unknown';
  };

  const getStatusColor = (status) => {
    const colors = ['#ff9800', '#4caf50', '#f44336'];
    return colors[status] || '#gray';
  };

  return (
    <div className="student-dashboard">
      <div className="dashboard-header">
        <h2>📚 Student Dashboard</h2>
        <button onClick={goToRoleSelection} className="role-change-btn">
          🔄 Change Role
        </button>
      </div>
      
      {/* Visual Workflow */}
      <div className="workflow-steps">
        <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
          <div className="step-number">1</div>
          <div className="step-label">Upload Document</div>
        </div>
        <div className="step-connector"></div>
        <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
          <div className="step-number">2</div>
          <div className="step-label">Select University</div>
        </div>
        <div className="step-connector"></div>
        <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
          <div className="step-number">3</div>
          <div className="step-label">Submit for Verification</div>
        </div>
      </div>

      {/* Step 1: File Upload */}
      {currentStep === 1 && (
        <div className="upload-section card">
          <h3>📄 Step 1: Upload Your Document</h3>
          <FileUpload onUploadComplete={handleFileUpload} disabled={loading} />
        </div>
      )}

      {/* Step 2: University Selection */}
      {currentStep === 2 && uploadData && (
        <div className="university-section card">
          <div className="step-header">
            <h3>🏛️ Step 2: Select University</h3>
            <button 
              onClick={() => {
                setCurrentStep(1);
                setUploadData(null);
                setSelectedUniversity('');
              }} 
              className="start-over-btn"
            >
              🔄 Start Over
            </button>
          </div>
          <div className="upload-summary">
            <h4>Document Ready:</h4>
            <p><strong>File:</strong> {uploadData.fileName}</p>
            <p><strong>Size:</strong> {(uploadData.fileSize / 1024 / 1024).toFixed(2)} MB</p>
            <p><strong>Hash:</strong> {uploadData.documentHash.substring(0, 20)}...</p>
            <p><strong>IPFS:</strong> {uploadData.ipfsHash.substring(0, 20)}...</p>
          </div>
          
          <div className="form-group">
            <label>University Wallet Address:</label>
            <input
              type="text"
              placeholder="Enter university wallet address"
              value={selectedUniversity}
              onChange={(e) => setSelectedUniversity(e.target.value)}
              required
            />
            <div className="sample-addresses">
              <p><strong>Sample University Addresses (for testing):</strong></p>
              <div className="address-list">
                <div className="address-item" onClick={() => setSelectedUniversity('0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266')}>
                  <strong>Tech University:</strong> 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
                </div>
                <div className="address-item" onClick={() => setSelectedUniversity('0x70997970C51812dc3A010C7d01b50e0d17dc79C8')}>
                  <strong>State University:</strong> 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
                </div>
                <div className="address-item" onClick={() => setSelectedUniversity('0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC')}>
                  <strong>City College:</strong> 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
                </div>
              </div>
              <small>Click on an address to select it, or enter a custom address</small>
            </div>
          </div>
          
          <div className="step-actions">
            <button onClick={() => setCurrentStep(1)} className="back-btn">
              ← Back
            </button>
            <button 
              onClick={handleSubmitDocument} 
              disabled={loading || !selectedUniversity}
              className="submit-btn"
            >
              {loading ? 'Submitting...' : 'Submit to University →'}
            </button>
          </div>
        </div>
      )}

      {/* My Documents */}
      <div className="documents-section card">
        <h3>📋 My Documents</h3>
        {myDocuments.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <div className="documents-grid">
            {myDocuments.map((doc) => (
              <div key={doc.id} className="document-card">
                <div className="document-header">
                  <h4>📄 Document #{doc.id}</h4>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(doc.status) }}
                  >
                    {getStatusText(doc.status)}
                  </span>
                </div>
                
                <div className="document-details">
                  <p><strong>University:</strong> {doc.universityName || doc.universityAddress}</p>
                  <p><strong>Submitted:</strong> {new Date(doc.timestamp * 1000).toLocaleDateString()}</p>
                  <p><strong>Document Hash:</strong> {doc.documentHash.substring(0, 20)}...</p>
                  <p><strong>IPFS:</strong> 
                    <a href={getFromIPFS(doc.ipfsHash)} target="_blank" rel="noopener noreferrer">
                      View File 🔗
                    </a>
                  </p>
                </div>
                
                <div className="company-access">
                  <h5>🏢 Grant Company Access:</h5>
                  <input
                    type="text"
                    placeholder="Company wallet address"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        grantCompanyAccess(doc.id, e.target.value);
                        e.target.value = '';
                      }
                    }}
                  />
                  <small>Press Enter to grant access</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;