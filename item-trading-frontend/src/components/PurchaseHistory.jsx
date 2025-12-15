import { useState, useEffect } from 'react';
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

const PurchaseHistory = ({ purchaseHistory, reviewsContractWrite, reviewsContractRead, account }) => {
  const [reviews, setReviews] = useState({}); // 存储物品的评价
  const [hasReviewed, setHasReviewed] = useState({}); // 标记用户是否已评价
  const [showReviewForm, setShowReviewForm] = useState({}); // 控制评价表单显示
  const [rating, setRating] = useState({}); // 存储评分
  const [comment, setComment] = useState({}); // 存储评价内容
  const [error, setError] = useState({}); // 存储错误信息
  const [success, setSuccess] = useState({}); // 存储成功信息

  // 获取物品的评价
  useEffect(() => {
    const fetchReviews = async () => {
      if (!reviewsContractRead) return;
      
      for (const item of purchaseHistory) {
        try {
          // 检查用户是否已评价
          const reviewed = await reviewsContractRead.hasReviewed(account, item.index);
          setHasReviewed(prev => ({ ...prev, [item.index]: reviewed }));
          
          // 如果用户已评价，获取评价信息
          if (reviewed) {
            const reviewCount = await reviewsContractRead.getReviewCount(item.index);
            if (reviewCount > 0) {
              // 这里我们假设用户只会有一个评价
              const [reviewer, rating, comment, timestamp] = await reviewsContractRead.getReview(item.index, 0);
              if (reviewer.toLowerCase() === account.toLowerCase()) {
                setReviews(prev => ({
                  ...prev,
                  [item.index]: { rating, comment, timestamp }
                }));
              }
            }
          }
        } catch (err) {
          console.error(`获取物品${item.index}的评价失败:`, err);
        }
      }
    };
    
    fetchReviews();
  }, [reviewsContractRead, purchaseHistory, account]);

  // 处理评价提交
  const handleSubmitReview = async (itemIndex) => {
    if (!reviewsContractWrite || !rating[itemIndex] || !comment[itemIndex]) {
      setError(prev => ({ ...prev, [itemIndex]: '请填写完整的评价信息' }));
      return;
    }
    
    try {
      const tx = await reviewsContractWrite.addReview(itemIndex, rating[itemIndex], comment[itemIndex]);
      await tx.wait();
      
      // 更新状态
      setHasReviewed(prev => ({ ...prev, [itemIndex]: true }));
      setReviews(prev => ({
        ...prev,
        [itemIndex]: { rating: rating[itemIndex], comment: comment[itemIndex], timestamp: Math.floor(Date.now() / 1000) }
      }));
      setSuccess(prev => ({ ...prev, [itemIndex]: '评价提交成功！' }));
      setError(prev => ({ ...prev, [itemIndex]: '' }));
      setShowReviewForm(prev => ({ ...prev, [itemIndex]: false }));
    } catch (err) {
      console.error(`提交评价失败:`, err);
      setError(prev => ({ ...prev, [itemIndex]: '评价提交失败，请重试' }));
      setSuccess(prev => ({ ...prev, [itemIndex]: '' }));
    }
  };

  // 格式化时间
  const formatTime = (timestamp) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleString();
  };

  // 生成星级评分的显示
  const renderStars = (ratingValue) => {
    if (!ratingValue) return null;
    const numRating = Number(ratingValue);
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{
          fontSize: '1.2rem',
          color: i <= numRating ? '#ffd700' : '#e2e8f0',
          marginRight: '2px'
        }}>
          ★
        </span>
      );
    }
    return <div>{stars}</div>;
  };
  
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>购买记录</h2>
      
      {purchaseHistory.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>🛒</div>
          <p style={styles.emptyText}>您还没有购买任何物品</p>
          <p style={styles.emptySubtext}>前往首页浏览并购买物品</p>
        </div>
      ) : (
        <div style={styles.cardGrid}>
          {purchaseHistory.map((item) => (
            <div key={item.index} style={styles.card} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>{item.name}</h3>
                <span style={styles.purchasedTag}>
                  已购买
                </span>
              </div>

              <div style={styles.cardContent}>
                <div style={styles.infoRow}>
                  <span style={styles.label}>物品ID:</span>
                  <span style={styles.value}>{item.index}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.label}>购买价格:</span>
                  <span style={styles.value}>{ethers.formatEther(item.price)} ETH</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.label}>卖家:</span>
                  <span style={styles.value}>{item.seller ? getUserId(item.seller) : '未知'}</span>
                </div>
                
                {/* 评价部分 */}
                <div style={styles.reviewSection}>
                  {/* 显示已提交的评价 */}
                  {hasReviewed[item.index] && reviews[item.index] && (
                    <div style={styles.reviewDisplay}>
                      <div style={styles.reviewHeader}>
                        <h4 style={styles.reviewTitle}>我的评价</h4>
                        <span style={styles.reviewDate}>{formatTime(reviews[item.index].timestamp)}</span>
                      </div>
                      <div style={styles.reviewRating}>
                        {renderStars(reviews[item.index].rating)}
                      </div>
                      <div style={styles.reviewComment}>
                        {reviews[item.index].comment}
                      </div>
                    </div>
                  )}
                  
                  {/* 评价表单 */}
                  {!hasReviewed[item.index] && (
                    <div>
                      {showReviewForm[item.index] ? (
                        <div style={styles.reviewForm}>
                          {error[item.index] && <div style={styles.errorMessage}>{error[item.index]}</div>}
                          {success[item.index] && <div style={styles.successMessage}>{success[item.index]}</div>}
                          
                          <div style={styles.ratingSection}>
                            <label style={styles.ratingLabel}>评分:</label>
                            <div style={styles.starsContainer}>
                              {[1, 2, 3, 4, 5].map(star => (
                                <span
                                  key={star}
                                  style={{
                                    fontSize: '1.5rem',
                                    cursor: 'pointer',
                                    color: rating[item.index] >= star ? '#ffd700' : '#e2e8f0',
                                    marginRight: '5px'
                                  }}
                                  onClick={() => setRating(prev => ({ ...prev, [item.index]: star }))}
                                >
                                  ★
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <div style={styles.commentSection}>
                            <label style={styles.commentLabel}>评价内容:</label>
                            <textarea
                              style={styles.commentInput}
                              placeholder="请输入您的评价..."
                              value={comment[item.index] || ''}
                              onChange={(e) => setComment(prev => ({ ...prev, [item.index]: e.target.value }))}
                              rows={3}
                            />
                          </div>
                          
                          <div style={styles.reviewButtons}>
                            <button
                              style={styles.cancelButton}
                              onClick={() => setShowReviewForm(prev => ({ ...prev, [item.index]: false }))}
                            >
                              取消
                            </button>
                            <button
                              style={styles.submitButton}
                              onClick={() => handleSubmitReview(item.index)}
                            >
                              提交评价
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          style={styles.addReviewButton}
                          onClick={() => {
                            setShowReviewForm(prev => ({ ...prev, [item.index]: true }));
                            setRating(prev => ({ ...prev, [item.index]: 5 })); // 默认五星
                          }}
                        >
                          写评价
                        </button>
                      )}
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
  purchasedTag: {
    backgroundColor: '#10b981',
    color: 'white',
    padding: '0.35rem 0.9rem',
    borderRadius: '9999px',
    fontSize: '0.85rem',
    fontWeight: '600',
    whiteSpace: 'nowrap'
  },
  reviewSection: {
    marginTop: '1.5rem',
    paddingTop: '1.5rem',
    borderTop: '2px solid #f1f5f9'
  },
  reviewDisplay: {
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1rem'
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem'
  },
  reviewTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    margin: 0
  },
  reviewDate: {
    fontSize: '0.8rem',
    color: '#9ca3af'
  },
  reviewRating: {
    marginBottom: '0.5rem'
  },
  reviewComment: {
    fontSize: '0.95rem',
    color: '#374151'
  },
  reviewForm: {
    marginTop: '1rem'
  },
  ratingSection: {
    marginBottom: '1rem'
  },
  ratingLabel: {
    display: 'block',
    fontSize: '0.95rem',
    fontWeight: '600',
    marginBottom: '0.5rem',
    color: '#374151'
  },
  starsContainer: {
    display: 'flex'
  },
  commentSection: {
    marginBottom: '1rem'
  },
  commentLabel: {
    display: 'block',
    fontSize: '0.95rem',
    fontWeight: '600',
    marginBottom: '0.5rem',
    color: '#374151'
  },
  commentInput: {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontSize: '0.95rem',
    resize: 'vertical',
    minHeight: '80px'
  },
  reviewButtons: {
    display: 'flex',
    gap: '0.75rem',
    justifyContent: 'flex-end'
  },
  cancelButton: {
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    backgroundColor: 'white',
    color: '#374151',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  'cancelButton:hover': {
    backgroundColor: '#f3f4f6'
  },
  submitButton: {
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#1e3a8a',
    color: 'white',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  'submitButton:hover': {
    backgroundColor: '#1d4ed8'
  },
  addReviewButton: {
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#3b82f6',
    color: 'white',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  'addReviewButton:hover': {
    backgroundColor: '#2563eb'
  },
  errorMessage: {
    color: '#ef4444',
    fontSize: '0.85rem',
    marginBottom: '1rem'
  },
  successMessage: {
    color: '#10b981',
    fontSize: '0.85rem',
    marginBottom: '1rem'
  }
};

export default PurchaseHistory;