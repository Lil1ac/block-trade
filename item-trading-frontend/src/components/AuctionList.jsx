import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

// 添加全局样式以支持动画
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
      box-shadow: 0 2px 8px rgba(251, 191, 36, 0.4);
    }
    50% {
      transform: scale(1.05);
      box-shadow: 0 4px 12px rgba(251, 191, 36, 0.6);
    }
  }
`;
document.head.appendChild(styleSheet);

function AuctionList({ account, auctionContractRead, auctionContractWrite, getUserId }) {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bidAmounts, setBidAmounts] = useState({}); // 存储每个拍卖的出价金额

  // 加载所有拍卖
  const fetchAuctions = async () => {
    if (!auctionContractRead) return;

    try {
      setLoading(true);
      setError('');
      const auctionCount = await auctionContractRead.auctionCount();
      const fetchedAuctions = [];

      for (let i = 0; i < auctionCount; i++) {
        const auction = await auctionContractRead.getAuction(i);
        if (auction) {
          fetchedAuctions.push({
            id: i,
            itemId: auction.itemId,
            seller: auction.seller,
            name: auction.name,
            currentPrice: auction.currentPrice,
            startingPrice: auction.startingPrice,
            endTime: auction.endTime,
            currentWinner: auction.currentWinner,
            ended: auction.ended
          });
        }
      }

      setAuctions(fetchedAuctions);
    } catch (err) {
      console.error('获取拍卖列表失败:', err);
      setError('获取拍卖列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 检查拍卖是否已结束
  const checkAuctionEnded = (endTime) => {
    const currentTime = Math.floor(Date.now() / 1000);
    return currentTime > endTime;
  };

  // 格式化时间
  const formatTime = (timestamp) => {
    // 将 BigInt 转换为 Number
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleString();
  };

  // 结束拍卖
  const handleEndAuction = async (auctionId) => {
    if (!auctionContractWrite || !account) return;

    try {
      const tx = await auctionContractWrite.endAuction(auctionId);
      await tx.wait();
      fetchAuctions();
    } catch (err) {
      console.error('结束拍卖失败:', err);
      setError('结束拍卖失败');
    }
  };

  // 处理出价金额变化
  const handleBidAmountChange = (auctionId, amount) => {
    setBidAmounts(prev => ({
      ...prev,
      [auctionId]: amount
    }));
  };

  // 出价
  const handlePlaceBid = async (auctionId, currentPrice) => {
    if (!auctionContractWrite || !account) return;
    if (!bidAmounts[auctionId]) {
      setError('请输入出价金额');
      return;
    }

    try {
      const bidAmount = ethers.parseEther(bidAmounts[auctionId]);
      if (bidAmount <= currentPrice) {
        setError('出价必须高于当前价格');
        return;
      }

      const tx = await auctionContractWrite.placeBid(auctionId, { value: bidAmount });
      await tx.wait();
      fetchAuctions();
      handleBidAmountChange(auctionId, ''); // 清空输入框
    } catch (err) {
      console.error('出价失败:', err);
      setError('出价失败');
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, [auctionContractRead]);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>拍卖列表</h2>

      {error && <p style={styles.error}>{error}</p>}

      {loading ? (
        <div style={styles.loading}>加载中...</div>
      ) : (
        <div style={styles.auctionGrid}>
          {auctions.length === 0 ? (
            <p style={styles.noAuctions}>暂无拍卖</p>
          ) : (
            auctions.map((auction) => {
              const isEnded = checkAuctionEnded(auction.endTime) || auction.ended;
              const isOwner = auction.seller.toLowerCase() === account.toLowerCase();

              return (
                <div 
                  key={auction.id} 
                  style={styles.auctionCard}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                  }}
                >
                  <div style={styles.cardHeader}>
                    <h3 style={styles.auctionName}>{auction.name}</h3>
                    <div style={styles.status}>
                      {isEnded ? (
                        <span style={styles.endedStatus}>已结束</span>
                      ) : (
                        <span style={styles.activeStatus}>进行中</span>
                      )}
                    </div>
                  </div>

                  <div style={styles.info}>
                    <div style={styles.infoItem}>
                      <span style={styles.label}>当前价格:</span>
                      <span style={styles.price}>{ethers.formatEther(auction.currentPrice)} ETH</span>
                    </div>
                    <div style={styles.infoItem}>
                      <span style={styles.label}>起拍价格:</span>
                      <span style={styles.value}>{ethers.formatEther(auction.startingPrice)} ETH</span>
                    </div>
                    <div style={styles.infoItem}>
                      <span style={styles.label}>结束时间:</span>
                      <span style={styles.value}>{formatTime(auction.endTime)}</span>
                    </div>
                    <div style={{...styles.infoItem, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.5rem'}}>
                      <span style={styles.label}>当前赢家:</span>
                      <span style={{...styles.value, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                        {auction.currentWinner === '0x0000000000000000000000000000000000000000' ? 
                          '无' : 
                          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                            {getUserId(auction.currentWinner)}
                            {account.toLowerCase() === auction.currentWinner.toLowerCase() && (
                              <div style={styles.winnerBadge}>您</div>
                            )}
                          </div>
                        }
                      </span>
                    </div>
                  </div>

                  {isOwner && !isEnded && checkAuctionEnded(auction.endTime) && (
                    <button
                      onClick={() => handleEndAuction(auction.id)}
                      style={styles.endButton}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#1d4ed8';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#1e3a8a';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      结束拍卖
                    </button>
                  )}

                  {!isOwner && !isEnded && (
                    <div style={styles.bidSection}>
                      <input
                        type="number"
                        placeholder="输入出价金额 (ETH)"
                        value={bidAmounts[auction.id] || ''}
                        onChange={(e) => handleBidAmountChange(auction.id, e.target.value)}
                        style={styles.bidInput}
                        step="0.000000000000000001"
                        min="0"
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = '#3b82f6';
                          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = '#e2e8f0';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      />
                      <button
                        onClick={() => handlePlaceBid(auction.id, auction.currentPrice)}
                        style={styles.bidButton}
                        onMouseEnter={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.backgroundColor = '#059669';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.backgroundColor = '#10b981';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }
                        }}
                        disabled={!bidAmounts[auction.id]}
                      >
                        出价
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  title: {
    fontSize: '2.25rem',
    color: '#1e3a8a',
    margin: '2.5rem',
    textAlign: 'center',
    fontWeight: '700',
    textShadow: '0 2px 4px rgba(30, 58, 138, 0.1)'
  },
  loading: {
    textAlign: 'center',
    fontSize: '1.2rem',
    color: '#6b7280',
    padding: '3rem',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    margin: '2rem 0'
  },
  auctionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '2rem'
  },
  auctionCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    transition: 'all 0.3s ease',
    border: '1px solid #e2e8f0',
    position: 'relative',
    overflow: 'hidden'
  },
  auctionCardHover: {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)'
  },
  auctionName: {
    fontSize: '1.45rem',
    color: '#1e3a8a',
    margin: 0,
    fontWeight: '600',
    lineHeight: '1.4'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem'
  },
  info: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.875rem'
  },
  infoItem: {
    margin: 0,
    fontSize: '0.975rem',
    color: '#374151',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.5rem 0',
    borderBottom: '1px solid #f1f5f9'
  },
  infoItemLast: {
    borderBottom: 'none'
  },
  label: {
    color: '#64748b',
    fontWeight: '500'
  },
  value: {
    fontWeight: '600',
    color: '#1e293b'
  },
  price: {
    fontWeight: 'bold',
    color: '#1e3a8a',
    fontSize: '1.1rem'
  },
  timeLeft: {
    color: '#f59e0b',
    fontWeight: '600'
  },
  status: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: 'auto'
  },
  endedStatus: {
    backgroundColor: '#ef4444',
    color: 'white',
    padding: '0.375rem 1rem',
    borderRadius: '9999px',
    fontSize: '0.85rem',
    fontWeight: '600',
    boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)'
  },
  activeStatus: {
    backgroundColor: '#10b981',
    color: 'white',
    padding: '0.375rem 1rem',
    borderRadius: '9999px',
    fontSize: '0.85rem',
    fontWeight: '600',
    boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)'
  },
  endButton: {
    backgroundColor: '#1e3a8a',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontSize: '0.95rem',
    cursor: 'pointer',
    marginTop: '1rem',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 12px rgba(30, 58, 138, 0.3)'
  },
  endButtonHover: {
    backgroundColor: '#1d4ed8',
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 16px rgba(30, 58, 138, 0.4)'
  },
  bidSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.875rem',
    marginTop: '0.5rem'
  },
  bidInput: {
    flex: 1,
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    border: '2px solid #e2e8f0',
    fontSize: '1rem',
    transition: 'all 0.2s ease',
    color: '#374151'
  },
  bidInputFocus: {
    outline: 'none',
    borderColor: '#3b82f6',
    boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1)'
  },
  bidButton: {
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    padding: '0.875rem 1.5rem',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
  },
  bidButtonHover: {
    backgroundColor: '#059669',
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 16px rgba(16, 185, 129, 0.4)'
  },
  bidButtonDisabled: {
    backgroundColor: '#9ca3af',
    cursor: 'not-allowed',
    boxShadow: 'none'
  },
  noAuctions: {
    textAlign: 'center',
    fontSize: '1.25rem',
    color: '#6b7280',
    gridColumn: '1 / -1',
    padding: '4rem',
    backgroundColor: '#f8fafc',
    borderRadius: '16px',
    border: '2px dashed #cbd5e1'
  },
  error: {
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: '1.5rem',
    padding: '1rem',
    backgroundColor: '#fee2e2',
    borderRadius: '8px',
    border: '1px solid #fecaca'
  },
  winnerBadge: {
    backgroundColor: '#fbbf24',
    color: '#78350f',
    padding: '0.4rem 1rem',
    borderRadius: '9999px',
    fontSize: '0.85rem',
    fontWeight: '700',
    marginTop: '0.25rem',
    boxShadow: '0 2px 8px rgba(251, 191, 36, 0.4)',
    transition: 'all 0.3s ease',
    animation: 'pulse 2s infinite',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  }
};

export default AuctionList;