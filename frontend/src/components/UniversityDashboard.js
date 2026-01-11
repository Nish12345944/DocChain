import React, { useState, useEffect } from 'react';
import { getContract } from '../utils/contract';
import { calculateFileHash } from '../utils/crypto';

const UniversityDashboard = ({ account }) => {
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPendingDocuments();
  }, []);

  const loadPendingDocuments = async () => {
    try {
      setLoading(true);
      const contract = await getContract();
      const docIds = await contract.getUniversityDocuments(account);
      
      const docs = [];
      for (let id of docIds) {
        const [docId, studentAddr, ipfsHash, universityAddr, status] = await contract.getDocumentInfo(id);
        if (Number(status) === 0) { // Pending status
          const [, , studentName] = await contract.getUser(studentAddr);
          docs.push({
            id: Number(docId),
            studentAddress: studentAddr,
            studentName: studentName || 'Unknown',
            ipfsHash,
            status: Number(status)
          });
        }
      }
      setPendingDocuments(docs);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const verifyDocument = async (documentId, isApproved) => {
    if (!selectedFile) {
      alert('Please select the original document file');
      return;
    }

    try {
      setLoading(true);
      const originalHash = await calculateFileHash(selectedFile);
      const contract = await getContract();
      
      const tx = await contract.verifyDocument(documentId, originalHash, isApproved);
      await tx.wait();
      
      alert(`Document ${isApproved ? 'verified' : 'rejected'} successfully!`);
      setSelectedFile(null);
      setSelectedDocId('');
      loadPendingDocuments();
    } catch (error) {
      console.error('Verification failed:', error);
      alert('Verification failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const batchVerifyDocuments = async (documentIds, isApproved) => {
    try {
      setLoading(true);
      const contract = await getContract();
      const tx = await contract.batchVerifyDocuments(documentIds, isApproved);
      await tx.wait();
      
      alert(`${documentIds.length} documents ${isApproved ? 'verified' : 'rejected'} successfully!`);
      loadPendingDocuments();
    } catch (error) {
      console.error('Batch verification failed:', error);
      alert('Batch verification failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="university-dashboard">
      <h2>University Dashboard</h2>
      
      <div className="verification-section">
        <h3>Document Verification</h3>
        
        {pendingDocuments.length === 0 ? (
          <p>No pending documents for verification.</p>
        ) : (
          <div className="documents-list">
            {pendingDocuments.map((doc) => (
              <div key={doc.id} className="document-card">
                <h4>Document #{doc.id}</h4>
                <p><strong>Student:</strong> {doc.studentName} ({doc.studentAddress})</p>
                <p><strong>IPFS Hash:</strong> {doc.ipfsHash.substring(0, 20)}...</p>
                
                <div className="verification-controls">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      setSelectedFile(e.target.files[0]);
                      setSelectedDocId(doc.id);
                    }}
                  />
                  
                  <div className="action-buttons">
                    <button
                      onClick={() => verifyDocument(doc.id, true)}
                      disabled={loading || selectedDocId !== doc.id || !selectedFile}
                      className="verify-btn"
                    >
                      Verify ✅
                    </button>
                    <button
                      onClick={() => verifyDocument(doc.id, false)}
                      disabled={loading || selectedDocId !== doc.id || !selectedFile}
                      className="reject-btn"
                    >
                      Reject ❌
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="batch-section">
        <h3>Batch Operations</h3>
        <p>For bulk verification during result generation:</p>
        <div className="batch-controls">
          <button
            onClick={() => {
              const allIds = pendingDocuments.map(doc => doc.id);
              if (allIds.length > 0) {
                batchVerifyDocuments(allIds, true);
              }
            }}
            disabled={loading || pendingDocuments.length === 0}
            className="batch-verify-btn"
          >
            Verify All Pending Documents
          </button>
        </div>
      </div>

      <div className="instructions">
        <h3>Verification Process:</h3>
        <ol>
          <li>Students upload documents requesting verification</li>
          <li>Upload the original document issued by your university</li>
          <li>System compares file hashes automatically</li>
          <li>Click Verify if documents match, Reject if they don't</li>
          <li>Verified documents get QR codes for company verification</li>
        </ol>
      </div>
    </div>
  );
};

export default UniversityDashboard;