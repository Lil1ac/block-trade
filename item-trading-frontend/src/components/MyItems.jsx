
import { ethers } from 'ethers';

// 将钱包地址转换为用户ID的辅助函数
const getUserId = (address) => {
  // 使用简单的哈希函数生成用户ID
  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    const char = address.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 转换为32位整数
  }
  // 取绝对值并转换为6位用户ID
  return `用户${Math.abs(hash).toString().slice(0, 6)}`;
};

const MyItems = ({ myItems }) => {
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>我的物品</h2>
      
      {myItems.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📦</div>
          <p style={styles.emptyText}>您还没有上架任何物品</p>
          <p style={styles.emptySubtext}>点击"上架物品"开始出售您的物品</p>
        </div>
      ) : (
        <div style={styles.cardGrid}>
          {myItems.map((item) => (
            <div key={item.index} style={styles.card} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>{item.name}</h3>
                <span style={item.sold ? styles.soldTag : styles.availableTag}>
                  {item.sold ? '已售出' : '未售出'}
                </span>
              </div>

              <div style={styles.cardContent}>
                <div style={styles.infoRow}>
                  <span style={styles.label}>物品ID:</span>
                  <span style={styles.value}>{item.index}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.label}>价格:</span>
                  <span style={styles.value}>{ethers.formatEther(item.price)} ETH</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.label}>卖家:</span>
                  <span style={styles.value}>{getUserId(item.seller)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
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
  emptyState: {
    backgroundColor: 'white',
    padding: '4rem 2rem',
    borderRadius: '16px',
    textAlign: 'center',
    marginBottom: '2rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0'
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: '1rem'
  },
  emptyText: {
    fontSize: '1.2rem',
    fontWeight: '500',
    color: '#4b5563',
    marginBottom: '0.5rem'
  },
  emptySubtext: {
    fontSize: '1rem',
    color: '#9ca3af',
    margin: 0
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '2rem'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
    overflow: 'hidden',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
  },
  cardHeader: {
    backgroundColor: '#1e3a8a',
    color: 'white',
    padding: '1.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardTitle: {
    fontSize: '1.3rem',
    fontWeight: '600',
    margin: 0,
    flex: 1
  },
  cardContent: {
    padding: '1.75rem'
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #f1f5f9'
  },
  label: {
    color: '#64748b',
    fontSize: '0.95rem',
    fontWeight: '500'
  },
  value: {
    fontWeight: '600',
    fontSize: '0.95rem',
    color: '#1e293b'
  },
  soldTag: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    color: '#ef4444',
    padding: '0.35rem 0.9rem',
    borderRadius: '9999px',
    fontSize: '0.85rem',
    fontWeight: '600',
    whiteSpace: 'nowrap'
  },
  availableTag: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    color: '#10b981',
    padding: '0.35rem 0.9rem',
    borderRadius: '9999px',
    fontSize: '0.85rem',
    fontWeight: '600',
    whiteSpace: 'nowrap'
  }
};

export default MyItems;