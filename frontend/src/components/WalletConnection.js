import React from 'react';

const WalletConnection = ({ account, onConnect, isAdmin }) => {
  return (
    <div className="wallet-connection">
      <div className="wallet-status">
        <div className="account-info">
          {account ? (
            <>
              <span>Connected: {account.slice(0, 6)}...{account.slice(-4)}</span>
              <span className="status-badge connected">Connected</span>
              {isAdmin && <span className="status-badge admin">Admin</span>}
            </>
          ) : (
            <span>Not connected</span>
          )}
        </div>
        {!account && (
          <button className="connect-btn" onClick={onConnect}>
            Connect MetaMask
          </button>
        )}
      </div>
    </div>
  );
};

export default WalletConnection;