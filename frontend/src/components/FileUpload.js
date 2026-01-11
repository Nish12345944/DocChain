import React, { useState } from 'react';
import { uploadToIPFS } from '../utils/ipfs';
import { calculateFileHash } from '../utils/crypto';

const FileUpload = ({ onUploadComplete, disabled = false }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setProgress(0);
      setStatus('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setProgress(10);
      setStatus('Calculating file hash...');

      const documentHash = await calculateFileHash(file);
      setProgress(40);
      setStatus('Uploading to IPFS...');

      const ipfsHash = await uploadToIPFS(file);
      setProgress(80);
      setStatus('Finalizing...');

      setProgress(100);
      setStatus('Upload complete!');

      onUploadComplete({
        file,
        documentHash,
        ipfsHash,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      });

    } catch (error) {
      console.error('Upload failed:', error);
      setStatus('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setProgress(0);
    setStatus('');
  };

  return (
    <div className="file-upload-component">
      <div className="upload-area">
        {!file ? (
          <div className="file-drop-zone">
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt"
              onChange={handleFileSelect}
              disabled={disabled}
              className="file-input"
            />
            <div className="upload-text">
              <h3>📁 Select Document</h3>
              <p>Choose PDF, Image, or Document file</p>
              <p className="file-types">Supported: PDF, JPG, PNG, DOC, DOCX, TXT</p>
            </div>
          </div>
        ) : (
          <div className="file-selected">
            <div className="file-info">
              <h4>📄 {file.name}</h4>
              <p>Size: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
              <p>Type: {file.type || 'Unknown'}</p>
            </div>
            
            {progress > 0 && (
              <div className="progress-section">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="progress-text">{status} ({progress}%)</p>
              </div>
            )}
            
            <div className="file-actions">
              <button 
                onClick={handleUpload} 
                disabled={uploading || disabled}
                className="upload-btn"
              >
                {uploading ? 'Processing...' : '🚀 Process File'}
              </button>
              <button 
                onClick={clearFile} 
                disabled={uploading}
                className="clear-btn"
              >
                🗑️ Remove
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;