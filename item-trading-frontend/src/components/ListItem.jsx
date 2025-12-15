import { useState } from 'react';
import { ethers } from 'ethers';

const ListItem = ({ contractWrite, fetchItems, contractRead, account, balance }) => {
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [loading, setLoading] = useState(false);



  const handleList = async (e) => {
    e.preventDefault();
    if (!contractWrite || !account || !itemName || !itemPrice) return;
    
    try {
      setLoading(true);
      
      // 上架物品
      const priceWei = ethers.parseEther(itemPrice);
      const tx = await contractWrite.listItem(itemName, priceWei);
      await tx.wait();
      
      // 重置表单并刷新物品列表
      fetchItems(contractRead, account);
      setItemName('');
      setItemPrice('');
      
      alert('物品上架成功！');
    } catch (err) {
      console.error('上架失败:', err);
      alert('上架失败，请检查网络和表单输入。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>上架物品</h2>
      
      <div style={styles.formContainer}>
        <form onSubmit={handleList} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="itemName">物品名称</label>
            <input
              type="text"
              id="itemName"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="请输入物品名称"
              style={styles.input}
              required
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="itemPrice">价格 (ETH)</label>
            <input
              type="number"
              id="itemPrice"
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
              placeholder="请输入物品价格"
              style={styles.input}
              min="0"
              step="0.0001"
              required
            />
          </div>
          

          
          <div style={styles.formActions}>
            <button 
              type="submit" 
              style={{
                ...styles.submitButton,
                ...(loading && styles.disabledButton)
              }}
              disabled={loading || !account || Number(balance) === 0}
            >
              <span style={styles.submitButtonIcon}>📦</span>
              {loading ? '上架中...' : '上架物品'}
            </button>
            
            {Number(balance) === 0 && (
              <p style={styles.warning}>
                资金不足，请确保账户有 HardhatETH
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '0 2rem'
  },
  title: {
    fontSize: '2.25rem',
    fontWeight: '700',
    margin: '2.5rem',
    color: '#1e3a8a',
    textAlign: 'center'
  },
  formContainer: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '20px',
    boxShadow: '0 12px 48px rgba(0,0,0,0.12)',
    border: '1px solid #e2e8f0'
  },
  form: {
    maxWidth: '500px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginBottom: '2rem'
  },
  label: {
    fontSize: '1.05rem',
    fontWeight: '600',
    color: '#374151'
  },
  input: {
    width: '100%',
    padding: '1.25rem',
    fontSize: '1rem',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    backgroundColor: '#fafafa',
    boxSizing: 'border-box',
    transition: 'all 0.3s ease'
  },
  fileInput: {
    padding: '1rem',
    fontSize: '1rem',
    border: '2px dashed #e5e7eb',
    borderRadius: '12px',
    backgroundColor: '#fafafa',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  imagePreviewContainer: {
    marginTop: '1rem',
    display: 'flex',
    justifyContent: 'center'
  },
  imagePreview: {
    maxWidth: '200px',
    maxHeight: '200px',
    borderRadius: '8px',
    objectFit: 'contain'
  },
  formActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  submitButton: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    padding: '1.25rem 2.5rem',
    borderRadius: '12px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem'
  },
  submitButtonIcon: {
    fontSize: '1.2rem'
  },
  disabledButton: {
    opacity: 0.7,
    cursor: 'not-allowed'
  },
  warning: {
    color: '#dc2626',
    fontSize: '0.9rem',
    margin: 0
  }
};

export default ListItem;