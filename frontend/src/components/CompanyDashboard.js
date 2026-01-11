import React, { useState } from 'react';
import { getContract } from '../utils/contract';
import { calculateFileHash } from '../utils/crypto';

const CompanyDashboard = ({ account }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentId, setDocumentId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const verifyByFile = async () => {
    if (!selectedFile) {
      alert('Please select a document file');
      return;
    }

    try {
      setLoading(true);
      const fileHash = await calculateFileHash(selectedFile);
      const contract = await getContract();
      
      const [docId, status, studentAddr, universityAddr] = await contract.verifyDocumentByHash(fileHash);
      
      // Get user names
      const [, , studentName] = await contract.getUser(studentAddr);
      const [, , universityName] = await contract.getUser(universityAddr);
      
      const statusText = ['Pending', 'Verified', 'Rejected'][Number(status)];
      const statusColor = ['orange', 'green', 'red'][Number(status)];
      
      setVerificationResult({
        documentId: Number(docId),
        status: statusText,
        statusColor,
        studentName: studentName || studentAddr,
        universityName: universityName || universityAddr,
        isAuthentic: true
      });
    } catch (error) {
      console.error('Verification failed:', error);
      setVerificationResult({
        isAuthentic: false,
        error: 'Document not found or access denied. This document may be fake or you may not have permission to view it.'
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyById = async () => {
    if (!documentId.trim()) {
      alert('Please enter a document ID');
      return;
    }

    try {
      setLoading(true);
      const contract = await getContract();
      
      const [docId, status, studentAddr, universityAddr, ipfsHash] = await contract.getDocumentById(parseInt(documentId));
      
      // Get user names
      const [, , studentName] = await contract.getUser(studentAddr);
      const [, , universityName] = await contract.getUser(universityAddr);
      
      const statusText = ['Pending', 'Verified', 'Rejected'][Number(status)];
      const statusColor = ['orange', 'green', 'red'][Number(status)];
      
      setVerificationResult({
        documentId: Number(docId),
        status: statusText,
        statusColor,
        studentName: studentName || studentAddr,
        universityName: universityName || universityAddr,
        ipfsHash: ipfsHash.substring(0, 20) + '...',
        isAuthentic: true
      });
    } catch (error) {
      console.error('Verification failed:', error);
      setVerificationResult({
        isAuthentic: false,
        error: 'Document not found or access denied. Invalid document ID or no permission to view.'
      });
    } finally {
      setLoading(false);
    }
  };

  const clearResult = () => {
    setVerificationResult(null);
    setSelectedFile(null);
    setDocumentId('');
  };

  return (
    <div className="company-dashboard">
      <h2>Company Dashboard</h2>
      
      <div className="verification-methods">
        <div className="method-section">
          <h3>Verify by Document Upload</h3>
          <p>Upload the document submitted by a student to check its authenticity:</p>
          
          <div className="upload-section">
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSelectedFile(e.target.files[0])}
            />
            <button
              onClick={verifyByFile}
              disabled={loading || !selectedFile}
              className="verify-btn"
            >
              {loading ? 'Verifying...' : 'Verify Document'}
            </button>
          </div>
        </div>

        <div className="method-section">
          <h3>Verify by Document ID / QR Code</h3>
          <p>Enter the document ID from a QR code to check verification status:</p>
          
          <div className="id-section">
            <input
              type="number"
              placeholder="Enter Document ID"
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
            />
            <button
              onClick={verifyById}
              disabled={loading || !documentId.trim()}
              className="verify-btn"
            >
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </div>
        </div>
      </div>

      {verificationResult && (
        <div className="verification-result">
          <h3>Verification Result</h3>
          
          {verificationResult.isAuthentic ? (
            <div className="result-authentic">
              <h4 style={{ color: 'green' }}>✅ Document Found</h4>
              <div className="result-details">
                <p><strong>Document ID:</strong> #{verificationResult.documentId}</p>
                <p><strong>Status:</strong> 
                  <span style={{ color: verificationResult.statusColor, fontWeight: 'bold' }}>
                    {verificationResult.status}
                  </span>
                </p>
                <p><strong>Student:</strong> {verificationResult.studentName}</p>
                <p><strong>University:</strong> {verificationResult.universityName}</p>
                {verificationResult.ipfsHash && (
                  <p><strong>Hash:</strong> {verificationResult.ipfsHash}</p>
                )}
              </div>
              
              <div className="status-explanation">
                {verificationResult.status === 'Verified' && (
                  <p style={{ color: 'green' }}>
                    ✅ This document is authentic and has been verified by the university.
                  </p>
                )}
                {verificationResult.status === 'Pending' && (
                  <p style={{ color: 'orange' }}>
                    ⏳ This document is authentic but verification is still pending.
                  </p>
                )}
                {verificationResult.status === 'Rejected' && (
                  <p style={{ color: 'red' }}>
                    ❌ This document was rejected by the university.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="result-fake">
              <h4 style={{ color: 'red' }}>❌ Document Not Found</h4>
              <p style={{ color: 'red' }}>{verificationResult.error}</p>
              <p><strong>This could mean:</strong></p>
              <ul>
                <li>The document is fake/counterfeit</li>
                <li>The document was not uploaded to this system</li>
                <li>You don't have permission to view this document</li>
                <li>The document ID is incorrect</li>
              </ul>
            </div>
          )}
          
          <button onClick={clearResult} className="clear-btn">
            Clear Result
          </button>
        </div>
      )}

      <div className="instructions">
        <h3>How to Use:</h3>
        <ol>
          <li><strong>Document Upload:</strong> Upload the actual document file to check if it exists in the system</li>
          <li><strong>QR Code/ID:</strong> Scan QR code or enter document ID to check verification status</li>
          <li><strong>Access Control:</strong> You can only view documents that students have granted you access to</li>
          <li><strong>Status Meanings:</strong>
            <ul>
              <li><strong>Verified:</strong> Document is authentic and university-approved</li>
              <li><strong>Pending:</strong> Document exists but awaiting university verification</li>
              <li><strong>Rejected:</strong> University has rejected this document</li>
            </ul>
          </li>
        </ol>
      </div>
    </div>
  );
};

export default CompanyDashboard;