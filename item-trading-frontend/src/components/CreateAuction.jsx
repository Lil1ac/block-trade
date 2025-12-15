import { useState } from 'react';
import { ethers } from 'ethers';

function CreateAuction({ auctionContractWrite, account, balance }) {
  const [itemName, setItemName] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [durationHours, setDurationHours] = useState(''); // 小时
  const [durationMinutes, setDurationMinutes] = useState(''); // 分钟
  const [creatingAuction, setCreatingAuction] = useState(false);
  const [message, setMessage] = useState('');



  // 创建拍卖处理函数
  const handleCreateAuction = async (e) => {
    e.preventDefault();
    
    // 验证表单字段
    if (!itemName || !startingPrice || (!durationHours && !durationMinutes)) {
      setMessage('请填写所有字段');
      return;
    }

    try {
      setMessage('');
      setCreatingAuction(true);

      // 转换价格和时长
      const priceInWei = ethers.parseEther(startingPrice);
      const hours = parseInt(durationHours) || 0;
      const minutes = parseInt(durationMinutes) || 0;
      const durationInSeconds = (hours * 3600) + (minutes * 60); // 将小时和分钟转换为总秒数

      // 调用合约创建拍卖
      const tx = await auctionContractWrite.createAuction(
        itemName,
        priceInWei,
        durationInSeconds
      );

      // 等待交易确认
      await tx.wait();
      setCreatingAuction(false);
      setMessage('拍卖创建成功！');

      // 重置表单
      setItemName('');
      setStartingPrice('');
      setDurationHours('');
      setDurationMinutes('');
    } catch (error) {
      console.error('创建拍卖失败:', error);
      setCreatingAuction(false);
      setMessage('创建拍卖失败，请检查错误信息');
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>创建拍卖</h2>
      
      <div style={styles.formContainer}>
        {message && <p style={styles.message}>{message}</p>}
        
        <form onSubmit={handleCreateAuction} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="itemName">物品名称</label>
            <input
              type="text"
              id="itemName"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              style={styles.input}
              placeholder="请输入物品名称"
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="startingPrice">起拍价格 (ETH)</label>
            <input
              type="number"
              id="startingPrice"
              value={startingPrice}
              onChange={(e) => setStartingPrice(e.target.value)}
              style={styles.input}
              placeholder="请输入起拍价格"
              min="0"
              step="0.0001"
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>拍卖时长</label>
            <div style={styles.durationInputs}>
              <div style={{...styles.formGroup, marginBottom: 0, flex: 1}}>
                <input
                  type="number"
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  style={styles.input}
                  placeholder="小时"
                  min="0"
                  step="1"
                  required
                />
              </div>
              <span style={styles.durationSeparator}>:</span>
              <div style={{...styles.formGroup, marginBottom: 0, flex: 1}}>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  style={styles.input}
                  placeholder="分钟"
                  min="0"
                  max="59"
                  step="1"
                  required
                />
              </div>
            </div>
          </div>

          <div style={styles.formActions}>
            <button
              type="submit"
              style={{
                ...styles.submitButton,
                ...(creatingAuction && styles.disabledButton)
              }}
              disabled={creatingAuction || !account || Number(balance) === 0}
            >
              <span style={styles.submitButtonIcon}>🏷️</span>
              {creatingAuction ? '创建中...' : '创建拍卖'}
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
}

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
  message: {
    marginBottom: '1rem',
    padding: '0.75rem',
    borderRadius: '6px',
    textAlign: 'center',
    fontSize: '1rem',
    maxWidth: '500px',
    marginLeft: 'auto',
    marginRight: 'auto'
  },
  durationInputs: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  durationSeparator: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#374151'
  },
  formActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    marginTop: '1rem'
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
    margin: 0,
    textAlign: 'center'
  }
};

export default CreateAuction;