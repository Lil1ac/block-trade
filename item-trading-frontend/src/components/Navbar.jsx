import { Link, useLocation } from 'react-router-dom';

// 将钱包地址转换为用户ID
const getUserId = (address) => {
  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    hash = ((hash << 5) - hash) + address.charCodeAt(i);
    hash &= hash;
  }
  return `用户${Math.abs(hash).toString().slice(0, 6)}`;
};

const Navbar = ({ accounts, connectWallet, disconnectWallet, balance }) => {
  const location = useLocation();

  const navItems = [
    { name: '首页', path: '/' },
    { name: '拍卖列表', path: '/auction-list' },
    { name: '我上架的物品', path: '/my-items' },
    { name: '我售出的物品', path: '/sold-items' },
    { name: '购买记录', path: '/purchase-history' }
  ];

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>

        {/* Logo */}
        <Link to="/" style={styles.logoContainer}>
          <h1 style={styles.logo}>
            <span style={styles.logoIcon}>🏛️</span> BlockTrade
          </h1>
        </Link>

        {/* 导航链接 */}
        <div style={styles.navLinks}>
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              style={{
                ...styles.navLink,
                ...(location.pathname === item.path && styles.navLinkActive)
              }}
            >
              {item.name}
            </Link>
          ))}

          {/* 新物品按钮 */}
          <Link to="/list-item" style={styles.actionButtonGreen}>
            + 新物品
          </Link>

          {/* 创建拍卖按钮 */}
          <Link to="/create-auction" style={styles.actionButtonPurple}>
            + 拍卖
          </Link>
        </div>

        {/* 钱包区 */}
        <div>
          {accounts.length > 0 ? (
            <div style={styles.accountBox}>
              <div>
                <div style={styles.accountUser}>{getUserId(accounts[0])}</div>
                <div style={styles.balanceText}>
                  {parseFloat(balance).toFixed(4)} ETH
                </div>
              </div>
              <button
                style={styles.disconnectButton}
                onClick={disconnectWallet}
              >
                断开
              </button>
            </div>
          ) : (
            <button style={styles.connectButton} onClick={connectWallet}>
              连接钱包
            </button>
          )}
        </div>

      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    backgroundColor: '#1e3a8a',
    padding: '0.8rem 0',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  },
  container: {
    maxWidth: '1300px',
    margin: '0 auto',
    padding: '0 1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },

  /* Logo */
  logoContainer: { textDecoration: 'none' },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: '700',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  },
  logoIcon: { fontSize: '1.7rem' },

  /* Nav Links */
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.2rem'
  },
  navLink: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: '0.95rem',
    textDecoration: 'none',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    transition: '0.2s ease',
  },
  navLinkActive: {
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.18)'
  },

  /* Buttons: Minimal Flat */
  actionButtonGreen: {
    backgroundColor: '#10b981',
    color: 'white',
    textDecoration: 'none',
    padding: '0.45rem 0.9rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  actionButtonPurple: {
    backgroundColor: '#8b5cf6',
    color: 'white',
    textDecoration: 'none',
    padding: '0.45rem 0.9rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '600'
  },

  /* Wallet */
  accountBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: '0.55rem 1rem',
    borderRadius: '10px'
  },
  accountUser: {
    color: 'white',
    fontWeight: '600',
    fontSize: '0.9rem'
  },
  balanceText: {
    color: '#fbbf24',
    fontWeight: '600',
    fontSize: '0.9rem'
  },

  connectButton: {
    backgroundColor: '#3b82f6',
    border: 'none',
    color: 'white',
    padding: '0.55rem 1.2rem',
    fontSize: '0.95rem',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  disconnectButton: {
    backgroundColor: '#ef4444',
    border: 'none',
    color: 'white',
    padding: '0.4rem 0.9rem',
    borderRadius: '6px',
    fontSize: '0.9rem',
    cursor: 'pointer'
  }
};

export default Navbar;
