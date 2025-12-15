import { ethers } from 'ethers';
import { useState, useEffect } from 'react';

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

const Home = ({ account, balance, items, contractWrite, fetchItems, contractRead, reviewsContractWrite, reviewsContractRead }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState('all'); // 可选值: 'all'(全部), 'low'(低), 'medium'(中), 'high'(高)
  const [saleStatusFilter, setSaleStatusFilter] = useState('all'); // 可选值: 'all'(全部), 'unsold'(未售出), 'sold'(已售出)
  const [reviewForms, setReviewForms] = useState({}); // 结构: { 物品索引: { 评分: 0, 评论: '' } }
  const [itemReviews, setItemReviews] = useState({}); // 结构: { 物品索引: [{ 评价者, 评分, 评论, 时间戳 }] }
  const [showReviews, setShowReviews] = useState([]); // 控制每个物品评价悬浮窗的显示状态
  
  // 获取物品评价
  const fetchReviews = async (itemIndex) => {
    if (!reviewsContractRead) return;
    
    try {
      const reviewCount = await reviewsContractRead.getReviewCount(itemIndex);
      const reviews = [];
      
      for (let i = 0; i < reviewCount; i++) {
        const [reviewer, rating, comment, timestamp] = await reviewsContractRead.getReview(itemIndex, i);
        reviews.push({ reviewer, rating, comment, timestamp: new Date(Number(timestamp) * 1000) });
      }
      
      setItemReviews(prev => ({ ...prev, [itemIndex]: reviews }));
    } catch (err) {
      console.error('获取评价失败:', err);
    }
  };
  
  // 组件加载时获取所有已售出物品的评价
  useEffect(() => {
    items.forEach(item => {
      if (item.sold) {
        fetchReviews(item.index);
      }
    });
  }, [items, reviewsContractRead]);
  
  // 处理购买逻辑
  const handleBuy = async (item) => {
    if (!contractWrite || !account) return;
    
    try {
      const tx = await contractWrite.buyItem(item.index, { value: item.price });
      await tx.wait();
      fetchItems(contractRead, account);
      alert('购买成功！');
    } catch (err) {
      console.error('购买失败:', err);
      alert('购买失败，请检查网络和余额。');
    }
  };
  
  // 处理评价提交
  const handleSubmitReview = async (itemIndex) => {
    if (!reviewsContractWrite || !account) return;
    
    const form = reviewForms[itemIndex];
    if (!form || form.rating < 1) {
      alert('请选择评分');
      return;
    }
    
    try {
      const tx = await reviewsContractWrite.addReview(itemIndex, form.rating, form.comment);
      await tx.wait();
      
      // 重置表单
      setReviewForms(prev => ({
        ...prev,
        [itemIndex]: { rating: 0, comment: '' }
      }));
      
      // 更新评价列表
      fetchReviews(itemIndex);
      alert('评价提交成功！');
    } catch (err) {
      console.error('提交评价失败:', err);
      alert('提交评价失败，请检查网络连接。');
    }
  };
  
  // 处理评价表单变化
  const handleReviewChange = (itemIndex, field, value) => {
    setReviewForms(prev => ({
      ...prev,
      [itemIndex]: {
        ...prev[itemIndex] || { rating: 0, comment: '' },
        [field]: value
      }
    }));
  };
  
  // 筛选物品
  const filteredItems = items.filter(item => {
    // 搜索筛选
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 价格筛选
    let matchesPrice = true;
    const priceInEth = ethers.formatEther(item.price);
    
    switch (priceFilter) {
      case 'low':
        matchesPrice = parseFloat(priceInEth) < 0.001;
        break;
      case 'medium':
        matchesPrice = parseFloat(priceInEth) >= 0.001 && parseFloat(priceInEth) < 0.01;
        break;
      case 'high':
        matchesPrice = parseFloat(priceInEth) >= 0.01;
        break;
      default:
        matchesPrice = true;
    }
    
    // 售出状态筛选
    let matchesStatus = true;
    switch (saleStatusFilter) {
      case 'unsold':
        matchesStatus = !item.sold;
        break;
      case 'sold':
        matchesStatus = item.sold;
        break;
      default:
        matchesStatus = true;
    }
    
    return matchesSearch && matchesPrice && matchesStatus;
  });

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>物品列表</h2>
      
      <div style={styles.searchFilterContainer}>
        <div style={styles.searchBox}>
          <span style={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="搜索物品名称..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        
        <div style={styles.filterContainer}>
          <label style={styles.filterLabel}>价格范围:</label>
          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">全部</option>
            <option value="low">低 (&lt; 0.001 ETH)</option>
            <option value="medium">中 (0.001 - 0.01 ETH)</option>
            <option value="high">高 (&gt; 0.01 ETH)</option>
          </select>
        </div>
        
        <div style={styles.filterContainer}>
          <label style={styles.filterLabel}>状态:</label>
          <select
            value={saleStatusFilter}
            onChange={(e) => setSaleStatusFilter(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">全部</option>
            <option value="unsold">未售出</option>
            <option value="sold">已售出</option>
          </select>
        </div>
      </div>
      
      {filteredItems.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>🏪</div>
          <p style={styles.emptyText}>暂无物品上架</p>
          <p style={styles.emptySubtext}>请等待卖家上架新物品</p>
        </div>
      ) : (
        <div style={styles.cardGrid}>
          {filteredItems.map((item) => (
            <div key={item.index} style={styles.card} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>{item.name}</h3>
                <span 
                  style={{...styles.statusTag, ...(item.sold ? styles.soldTag : styles.availableTag)}}
                >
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
              {/* 卡片底部内容容器 */}
              <div style={styles.cardFooterContainer}>
                <div style={styles.cardFooter}>
                  {!item.sold && account !== item.seller && Number(balance) > 0 ? (
                    <button 
                      style={styles.buyButton} 
                      onClick={() => handleBuy(item)}
                    >
                      立即购买
                    </button>
                  ) : (
                    <div style={styles.statusContainer}>
                      <span style={styles.soldText}>{item.sold ? '已售出' : '不可购买'}</span>
                      {item.sold && (
                        <div 
                          style={styles.hoverButton}
                          title="查看评价"
                          onClick={() => setShowReviews(prev => {
                            if (prev.includes(item.index)) {
                              return prev.filter(index => index !== item.index);
                            } else {
                              return [...prev, item.index];
                            }
                          })}
                        >
                          💬
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                {/* 悬浮评价窗 - 通过状态控制显示/隐藏 */}
                <div 
                  style={{...styles.hoverReviews, ...(showReviews.includes(item.index) ? styles.hoverReviewsVisible : styles.hoverReviewsHidden)}}
                >
                  <div style={styles.hoverReviewsHeader}>
                    <h4 style={styles.hoverReviewsTitle}>用户评价</h4>
                    <div 
                      style={styles.hoverReviewsClose}
                      onClick={() => setShowReviews(prev => prev.filter(index => index !== item.index))}
                    >
                      ✕
                    </div>
                  </div>
                  
                  <div style={styles.hoverReviewsContent}>
                    {item.sold ? (
                      itemReviews[item.index] && itemReviews[item.index].length > 0 ? (
                        itemReviews[item.index].map((review, index) => (
                          <div key={index} style={styles.reviewItem}>
                            <div style={styles.reviewHeader}>
                              <span style={styles.reviewer}>{getUserId(review.reviewer)}</span>
                              <span style={styles.ratingStars}>
                                {'⭐'.repeat(Number(review.rating))}
                              </span>
                            </div>
                            <p style={styles.reviewComment}>{review.comment}</p>
                            <span style={styles.reviewDate}>{review.timestamp.toLocaleString()}</span>
                          </div>
                        ))
                      ) : (
                        <p style={styles.noReviews}>暂无评价</p>
                      )
                    ) : (
                      <p style={styles.noReviews}>该物品尚未售出，暂无评价</p>
                    )}
                  </div>
                  
                  {/* 悬浮评价表单 */}
                  {item.sold && account === item.buyer && (!itemReviews[item.index] || itemReviews[item.index].filter(r => r.reviewer === account).length === 0) && (
                    <div style={styles.hoverReviewForm}>
                      <h4 style={styles.reviewFormTitle}>添加评价</h4>
                      <div style={styles.reviewForm}>
                        <div style={styles.ratingSection}>
                          <label style={styles.ratingLabel}>评分:</label>
                          <div style={styles.ratingStarsContainer}>
                            {[1, 2, 3, 4, 5].map(star => (
                              <span 
                                key={star} 
                                style={{...styles.star, ...(reviewForms[item.index]?.rating >= star ? styles.activeStar : styles.inactiveStar)}}
                                onClick={() => handleReviewChange(item.index, 'rating', star)}
                              >
                                ⭐
                              </span>
                            ))}
                          </div>
                        </div>
                        <div style={styles.commentSection}>
                          <label style={styles.commentLabel}>评价内容:</label>
                          <textarea 
                            style={styles.commentInput}
                            value={reviewForms[item.index]?.comment || ''}
                            onChange={(e) => handleReviewChange(item.index, 'comment', e.target.value)}
                            placeholder="请输入您的评价..."
                          ></textarea>
                        </div>
                        <button 
                          style={styles.submitReviewButton}
                          onClick={() => handleSubmitReview(item.index)}
                        >
                          提交评价
                        </button>
                      </div>
                    </div>
                  )}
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
    maxWidth: '1400px',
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
  searchFilterContainer: {
    display: 'flex',
    gap: '1.5rem',
    marginBottom: '2rem',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    flex: 1,
    minWidth: '300px'
  },
  searchIcon: {
    fontSize: '1.2rem',
    marginRight: '0.5rem',
    color: '#94a3b8'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: '1rem',
    width: '100%',
    color: '#374151'
  },
  filterContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  filterLabel: {
    fontSize: '0.95rem',
    fontWeight: '500',
    color: '#4b5563'
  },
  filterSelect: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    fontSize: '0.95rem',
    backgroundColor: 'white',
    color: '#374151',
    cursor: 'pointer'
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
    overflow: 'visible',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    display: 'flex',
    flexDirection: 'column'
  },

  cardHeader: {
    backgroundColor: '#1e3a8a',
    color: 'white',
    padding: '1.25rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    margin: 0,
    flex: 1
  },
  cardContent: {
    padding: '1.25rem',
    flex: 1
  },
  cardFooterContainer: {
    position: 'relative'
  },
  cardFooter: {
    padding: '0 1.25rem 0.75rem'
  },
  statusContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  soldText: {
    flex: 1,
    textAlign: 'center',
    color: '#6b7280',
    fontSize: '0.9rem'
  },
  hoverButton: {
    backgroundColor: '#3b82f6',
    color: 'white',
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'all 0.2s',
    boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)'
  },
  hoverReviews: {
    position: 'absolute',
    bottom: '100%',
    right: '1.25rem',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
    width: '320px',
    maxHeight: '400px',
    overflow: 'hidden',
    zIndex: 1000,
    marginBottom: '10px',
    border: '1px solid #e5e7eb',
    transition: 'opacity 0.2s ease, visibility 0.2s ease'
  },
  hoverReviewsVisible: {
    opacity: 1,
    visibility: 'visible'
  },
  hoverReviewsHidden: {
    opacity: 0,
    visibility: 'hidden',
    pointerEvents: 'none'
  },
  hoverReviewsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    backgroundColor: '#1e3a8a',
    color: 'white'
  },
  hoverReviewsTitle: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: '600'
  },
  hoverReviewsClose: {
    cursor: 'pointer',
    fontSize: '1.2rem',
    padding: '0.25rem',
    borderRadius: '4px'
  },
  hoverReviewsContent: {
    padding: '1rem',
    maxHeight: '200px',
    overflowY: 'auto'
  },
  hoverReviewForm: {
    padding: '1rem',
    borderTop: '1px solid #e5e7eb'
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
    paddingBottom: '0.75rem',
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
  statusTag: {
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    fontSize: '0.8rem',
    fontWeight: '600',
    whiteSpace: 'nowrap'
  },
  availableTag: {
    backgroundColor: '#10b981',
    color: 'white'
  },
  soldTag: {
    backgroundColor: '#ef4444',
    color: 'white'
  },
  buyButton: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    padding: '0.85rem 1.25rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'background-color 0.2s',
    width: '100%'
  },
  disabledText: {
    color: '#9ca3af',
    fontSize: '0.9rem',
    display: 'block',
    textAlign: 'center',
    padding: '1rem'
  },
  reviewsSection: {
    padding: '0 1.25rem 1.25rem'
  },
  reviewsTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '0.75rem',
    color: '#1e293b'
  },
  reviewItem: {
    backgroundColor: '#f9fafb',
    padding: '0.75rem',
    borderRadius: '6px',
    marginBottom: '0.75rem'
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem'
  },
  reviewer: {
    fontWeight: '500',
    color: '#374151'
  },
  ratingStars: {
    color: '#f59e0b'
  },
  reviewComment: {
    margin: '0.5rem 0',
    color: '#4b5563',
    fontSize: '0.95rem'
  },
  reviewDate: {
    fontSize: '0.8rem',
    color: '#9ca3af'
  },
  noReviews: {
    fontSize: '0.95rem',
    color: '#9ca3af',
    textAlign: 'center',
    padding: '1rem',
    backgroundColor: '#f9fafb',
    borderRadius: '8px'
  },
  reviewFormSection: {
    padding: '0 1.25rem 1.25rem'
  },
  reviewFormTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '0.75rem',
    color: '#1e293b'
  },
  reviewForm: {
    backgroundColor: '#f9fafb',
    padding: '1rem',
    borderRadius: '6px'
  },
  ratingSection: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '1rem'
  },
  ratingLabel: {
    fontWeight: '500',
    color: '#374151',
    marginRight: '1rem'
  },
  ratingStarsContainer: {
    display: 'flex'
  },
  star: {
    fontSize: '1.5rem',
    cursor: 'pointer',
    marginRight: '0.25rem'
  },
  activeStar: {
    color: '#f59e0b'
  },
  inactiveStar: {
    color: '#d1d5db'
  },
  commentSection: {
    marginBottom: '1rem'
  },
  commentLabel: {
    display: 'block',
    fontWeight: '500',
    color: '#374151',
    marginBottom: '0.5rem'
  },
  commentInput: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '0.95rem',
    resize: 'vertical',
    minHeight: '80px'
  },
  submitReviewButton: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  }
};

export default Home;