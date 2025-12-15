import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ItemTradingAbi from "./abi/ItemTrading.json";
import ReviewsAbi from "./abi/Reviews.json";

import AuctionAbi from "./abi/Auction.json";

// 导入组件
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import ListItem from "./components/ListItem";
import MyItems from "./components/MyItems";
import SoldItems from "./components/SoldItems";
import PurchaseHistory from "./components/PurchaseHistory";

import CreateAuction from "./components/CreateAuction";
import AuctionList from "./components/AuctionList";

function App() {
  // 从钱包地址生成用户ID
  const getUserId = (address) => {
    if (!address) return "";
    // 使用简单的哈希算法将钱包地址转换为6位数字
    let hash = 0;
    for (let i = 0; i < address.length; i++) {
      hash = (hash << 5) - hash + address.charCodeAt(i);
      hash = hash & hash; // 转换为32位整数
    }
    // 取绝对值并截取前6位数字
    const userId = Math.abs(hash).toString().slice(0, 6);
    return `用户${userId}`;
  };

  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState("0");
  const [contractWrite, setContractWrite] = useState(null);
  const [contractRead, setContractRead] = useState(null);
  const [reviewsContractWrite, setReviewsContractWrite] = useState(null);
  const [reviewsContractRead, setReviewsContractRead] = useState(null);

  const [auctionContractWrite, setAuctionContractWrite] = useState(null);
  const [auctionContractRead, setAuctionContractRead] = useState(null);
  const [items, setItems] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [soldItems, setSoldItems] = useState([]);
  const [purchaseHistory, setPurchaseHistory] = useState([]);

  const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS;
  const reviewsContractAddress = import.meta.env.VITE_REVIEWS_CONTRACT_ADDRESS;

  const auctionContractAddress = import.meta.env.VITE_AUCTION_CONTRACT_ADDRESS;

  // 获取 MetaMask 可用账户
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum
        .request({ method: "eth_accounts" })
        .then(accs => setAccounts(accs))
        .catch(err => console.error(err));
    }
  }, []);

  // 连接钱包
  const connectWallet = async () => {
    if (!selectedAccount) return alert("请先选择账户");
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);

      // 只读合约
      const contractR = new ethers.Contract(contractAddress, ItemTradingAbi.abi, provider);
      setContractRead(contractR);

      // 可写合约
      const signer = await provider.getSigner(selectedAccount);
      const contractW = new ethers.Contract(contractAddress, ItemTradingAbi.abi, signer);
      setContractWrite(contractW);

      // Reviews合约
      if (reviewsContractAddress) {
        const reviewsContractR = new ethers.Contract(reviewsContractAddress, ReviewsAbi.abi, provider);
        setReviewsContractRead(reviewsContractR);

        const reviewsContractW = new ethers.Contract(reviewsContractAddress, ReviewsAbi.abi, signer);
        setReviewsContractWrite(reviewsContractW);
      }



      // Auction合约
      if (auctionContractAddress) {
        const auctionContractR = new ethers.Contract(auctionContractAddress, AuctionAbi.abi, provider);
        setAuctionContractRead(auctionContractR);

        const auctionContractW = new ethers.Contract(auctionContractAddress, AuctionAbi.abi, signer);
        setAuctionContractWrite(auctionContractW);
      }

      setAccount(selectedAccount);

      const bal = await provider.getBalance(selectedAccount);
      setBalance(ethers.formatEther(bal));

      fetchItems(contractR, selectedAccount);
    } catch (err) {
      console.error("连接钱包失败:", err);
    }
  };

  // 断开钱包
  const disconnectWallet = () => {
    setAccount(null);
    setBalance("0");
    setContractWrite(null);
    setContractRead(null);
    setItems([]);
    setMyItems([]);
    setSoldItems([]);
    setPurchaseHistory([]);
    setSelectedAccount("");
  };

  // 获取物品列表并分类
  const fetchItems = async (contractR, userAccount) => {
    if (!contractR) {
      console.error('fetchItems: contractR is null');
      return;
    }
    try {
      console.log('fetchItems: 开始获取物品列表');
      const count = await contractR.getItemCount();
      console.log('fetchItems: 物品总数:', count.toString());
      
      const allItems = [];
      const my = [];
      const sold = [];
      const purchased = [];

      // 只在有物品时才尝试获取
      if (count > 0) {
        for (let i = 0; i < count; i++) {
          try {
            console.log(`fetchItems: 获取物品 ${i}`);
            // 直接获取物品
            const itemResult = await contractR.getItem(i);
            
            console.log(`fetchItems: 物品 ${i} 原始结果:`, itemResult);
            
            // 健壮地处理返回结果，支持数组和对象格式
            let name, seller, buyer, price, soldStatus;
            
            // 尝试从数组获取
            if (Array.isArray(itemResult) && itemResult.length >= 5) {
              [name, seller, buyer, price, soldStatus] = itemResult;
            } 
            // 尝试从对象获取（ethers.js 6可能返回对象）
            else if (typeof itemResult === 'object' && itemResult !== null) {
              // 使用对象解构，支持ethers.js 6的返回格式
              name = itemResult[0] || '';
              seller = itemResult[1] || '';
              buyer = itemResult[2] || '';
              price = itemResult[3] || 0;
              soldStatus = itemResult[4] || false;
            } 
            // 尝试从NamedReturn格式获取
            else if (itemResult && typeof itemResult === 'object' && itemResult.name !== undefined) {
              name = itemResult.name;
              seller = itemResult.seller;
              buyer = itemResult.buyer;
              price = itemResult.price;
              soldStatus = itemResult.sold;
            }
            
            // 验证数据完整性
            if (name && seller) {
              console.log(`fetchItems: 物品 ${i} 解构结果:`, { name, seller, buyer, price, soldStatus });
              
              const item = { 
                index: i, 
                name, 
                seller, 
                buyer, 
                price: typeof price === 'bigint' ? price.toString() : price.toString(), 
                sold: !!soldStatus 
              };
              allItems.push(item);

              if (userAccount) {
                // 我上架的物品
                if (seller.toLowerCase() === userAccount.toLowerCase()) {
                  my.push(item);
                  // 我售出的物品
                  if (soldStatus) sold.push(item);
                }
                // 我购买的物品
                if (buyer && buyer.toLowerCase() === userAccount.toLowerCase()) {
                  purchased.push(item);
                }
              }
            } else {
              console.error(`获取第${i}个物品时数据格式错误:`, itemResult);
            }
          } catch (err) {
            console.error(`获取第${i}个物品失败:`, err);
          }
        }
      }

      setItems(allItems);
      setMyItems(my);
      setSoldItems(sold);
      setPurchaseHistory(purchased);
    } catch (err) {
      console.error('获取物品失败:', err);
    }
  };

  // 监听账户切换
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = async accs => {
        setAccounts(accs);
        if (accs.includes(account)) {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const bal = await provider.getBalance(account);
          setBalance(ethers.formatEther(bal));
          fetchItems(contractRead, account);
        } else {
          disconnectWallet();
        }
      };
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      return () => window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
    }
  }, [account, contractRead]);

  return (
    <Router>
      <div style={styles.appContainer}>
        {account && <Navbar accounts={[account]} connectWallet={connectWallet} disconnectWallet={disconnectWallet} balance={balance} />}

        <div style={styles.contentContainer}>
          {!account ? (
            <div style={styles.walletConnectContainer}>
              <h1 style={styles.title}>区块链物品交易系统</h1>
              {accounts.length > 0 ? (
                <div style={styles.connectForm}>
                  <label style={styles.label}>选择账户: </label>
                  <select value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)} style={styles.select}>
                    <option value="">请选择账户</option>
                    {accounts.map(acc => (
                      <option key={acc} value={acc}>{getUserId(acc)} ({acc.slice(0, 8)}...)</option>
                    ))}
                  </select>
                  <button onClick={connectWallet} style={styles.connectButton}>连接钱包</button>
                </div>
              ) : (
                <p style={styles.message}>请先安装 MetaMask 或确保已解锁</p>
              )}
            </div>
          ) : (
            <>
              <Routes>
                <Route path="/" element={<Home account={account} balance={balance} items={items} contractWrite={contractWrite} fetchItems={fetchItems} contractRead={contractRead} reviewsContractWrite={reviewsContractWrite} reviewsContractRead={reviewsContractRead} />} />
                <Route path="/list-item" element={<ListItem account={account} balance={balance} contractWrite={contractWrite} fetchItems={fetchItems} contractRead={contractRead} />} />
                <Route path="/my-items" element={<MyItems myItems={myItems} />} />
                <Route path="/sold-items" element={<SoldItems soldItems={soldItems} />} />
                <Route path="/purchase-history" element={<PurchaseHistory purchaseHistory={purchaseHistory} reviewsContractRead={reviewsContractRead} reviewsContractWrite={reviewsContractWrite} account={account} />} />

                <Route path="/create-auction" element={<CreateAuction account={account} balance={balance} auctionContractWrite={auctionContractWrite} />} />
                <Route path="/auction-list" element={<AuctionList account={account} auctionContractRead={auctionContractRead} auctionContractWrite={auctionContractWrite} getUserId={getUserId} />} />
              </Routes>
            </>
          )}
        </div>
      </div>
    </Router>
  );
}

// 样式
const styles = {
  appContainer: {
    minHeight: '100vh',
    backgroundColor: '#f9fafb'
  },
  contentContainer: {
    minHeight: 'calc(100vh - 80px)'
  },
  walletConnectContainer: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '2rem',
    textAlign: 'center'
  },
  title: {
    fontSize: '2.5rem',
    color: '#1e3a8a',
    marginBottom: '2rem'
  },
  connectForm: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    alignItems: 'center'
  },
  label: {
    fontSize: '1.1rem',
    fontWeight: '500',
    color: '#374151'
  },
  select: {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    width: '100%',
    maxWidth: '400px'
  },
  connectButton: {
    backgroundColor: '#1e3a8a',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    fontSize: '1.1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    width: '100%',
    maxWidth: '400px'
  },
  message: {
    fontSize: '1.1rem',
    color: '#6b7280',
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  }
};

export default App;
