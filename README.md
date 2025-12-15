# BlockTrade - 基于区块链的去中心化物品交易平台

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📖 项目简介

BlockTrade 是一个基于以太坊区块链的去中心化物品交易平台，旨在解决传统中心化交易平台的信任问题、高手续费和数据不透明等痛点。通过区块链技术，我们实现了无需中介的直接交易，确保交易的安全性、透明性和不可篡改性。

## ✨ 核心功能

### 🔄 物品交易系统
- **物品上架**：用户可以轻松上架物品，设置名称和价格
- **物品购买**：支持直接购买平台上的物品，资金自动结算
- **交易记录**：所有交易记录永久保存在区块链上，可随时查询
- **个人中心**：
  - 查看我上架的物品
  - 查看我售出的物品
  - 查看我的购买记录

### ⭐ 评价系统
- **购买评价**：买家可以对已购买物品进行评分（1-5星）和评论
- **评价管理**：每个物品的所有评价可公开查看
- **防刷机制**：确保每个买家只能评价一次已购买物品

### 🏷️ 拍卖系统
- **创建拍卖**：用户可以创建拍卖，设置起拍价和拍卖时长
- **参与竞拍**：用户可以对拍卖物品进行出价
- **自动结算**：拍卖结束后自动完成交易
- **实时状态**：显示当前最高出价和剩余时间

## 🔧 技术栈

### 后端（区块链层）
- **Solidity**：智能合约开发语言
- **Hardhat**：以太坊开发环境和测试框架
- **Ethereum**：区块链平台

### 前端（用户界面层）
- **React 19**：用户界面框架
- **Vite 7**：现代化前端构建工具
- **Ethers.js 6**：以太坊区块链交互库
- **React Router DOM 7**：路由管理
- **CSS3**：样式设计

## 📁 项目结构

```
item-trading/
├── contracts/                     # 智能合约文件
│   ├── ItemTrading.sol           # 核心物品交易合约
│   ├── Reviews.sol               # 评价系统合约
│   ├── Auction.sol               # 拍卖系统合约
│   └── SimpleStorage.sol         # 测试用简单合约
├── artifacts/                     # 合约编译产物
├── cache/                        # 编译缓存
├── scripts/                      # 部署和交互脚本
│   ├── deploy.js                 # 合约部署脚本
│   ├── interact.js               # 合约交互脚本
│   ├── demo-interact.js          # 演示交互脚本
│   └── test-*.js                 # 测试脚本
├── test/                         # 测试文件
├── item-trading-frontend/        # 前端应用
│   ├── src/
│   │   ├── components/           # React组件
│   │   │   ├── Navbar.jsx        # 导航栏组件
│   │   │   ├── Home.jsx          # 首页组件
│   │   │   ├── ListItem.jsx      # 物品上架组件
│   │   │   ├── MyItems.jsx       # 我的物品组件
│   │   │   ├── SoldItems.jsx     # 已售出物品组件
│   │   │   ├── PurchaseHistory.jsx # 购买历史组件
│   │   │   ├── CreateAuction.jsx # 创建拍卖组件
│   │   │   └── AuctionList.jsx   # 拍卖列表组件
│   │   ├── abi/                  # 合约ABI文件
│   │   ├── assets/               # 静态资源
│   │   ├── utils/                # 工具函数
│   │   ├── App.jsx               # 主应用组件
│   │   ├── App.css               # 全局样式
│   │   ├── index.jsx             # 应用入口
│   │   └── index.css             # 基础样式
│   ├── public/                   # 公共资源
│   ├── .env                      # 环境变量
│   ├── package.json              # 前端依赖
│   ├── vite.config.js            # Vite配置
│   └── index.html                # HTML入口
├── .env                          # 项目环境变量
├── .gitignore                    # Git忽略配置
├── hardhat.config.js             # Hardhat配置
├── package.json                  # 项目依赖
└── README.md                     # 项目说明文档
```

## 🚀 快速开始

### 1. 安装依赖

```bash
# 安装智能合约依赖
npm install

# 安装前端依赖
cd item-trading-frontend
npm install
```

### 2. 启动本地区块链节点

```bash
# 在项目根目录下
npx hardhat node
```

### 3. 部署智能合约

```bash
# 在项目根目录下
npx hardhat run scripts/deploy.js --network localhost
```

### 4. 配置环境变量

确保前端项目的 `.env` 文件中包含正确的合约地址：

```env
# item-trading-frontend/.env
VITE_CONTRACT_ADDRESS=0x... # 物品交易合约地址
VITE_REVIEWS_CONTRACT_ADDRESS=0x... # 评价合约地址
VITE_AUCTION_CONTRACT_ADDRESS=0x... # 拍卖合约地址
```

### 5. 启动前端应用

```bash
# 在 item-trading-frontend 目录下
npm run dev
```

### 6. 连接钱包

使用 MetaMask 连接到本地 Hardhat 网络：
- 网络名称：Hardhat Network
- RPC URL：http://localhost:8545
- 链 ID：31337
- 货币符号：ETH

导入 Hardhat 提供的测试账号到 MetaMask 开始使用平台。

## 📝 智能合约说明

### ItemTrading.sol

**核心函数：**
- `listItem(string calldata name, uint256 price)`：上架新物品
- `buyItem(uint256 index)`：购买指定索引的物品
- `getItemCount()`：获取物品总数
- `getItem(uint256 index)`：获取物品详细信息

**事件：**
- `ItemListed(uint256 indexed index, address indexed seller, string name, uint256 price)`
- `ItemBought(uint256 indexed index, address indexed buyer, uint256 price)`

### Reviews.sol

**核心函数：**
- `addReview(uint256 itemIndex, uint8 rating, string calldata comment)`：添加评价
- `getReview(uint256 reviewIndex)`：获取评价详情
- `getItemReviewsCount(uint256 itemIndex)`：获取物品评价数量

**事件：**
- `ReviewAdded(uint256 indexed itemIndex, address indexed reviewer, uint8 rating, string comment)`

### Auction.sol

**核心函数：**
- `createAuction(string calldata _name, uint256 _startingPrice, uint256 _durationSeconds)`：创建拍卖
- `placeBid(uint256 auctionIndex)`：参与竞拍
- `endAuction(uint256 auctionIndex)`：结束拍卖
- `getAuctionCount()`：获取拍卖总数
- `getAuction(uint256 auctionIndex)`：获取拍卖详情

**事件：**
- `AuctionCreated(uint256 indexed auctionIndex, address indexed seller, string name, uint256 startingPrice, uint256 durationSeconds)`
- `BidPlaced(uint256 indexed auctionIndex, address indexed bidder, uint256 amount)`
- `AuctionEnded(uint256 indexed auctionIndex, address indexed winner, uint256 finalPrice)`

## 🎨 前端功能模块

### 导航与布局
- **响应式设计**：适配不同设备屏幕尺寸
- **钱包连接**：支持 MetaMask 钱包集成
- **余额显示**：实时显示用户钱包余额

### 物品交易页面
- **首页**：展示所有可交易物品
- **物品上架**：表单提交物品信息
- **物品详情**：显示物品信息和购买按钮

### 评价系统页面
- **评价列表**：展示物品的所有评价
- **评价表单**：买家评价已购物品

### 拍卖系统页面
- **拍卖列表**：展示所有拍卖物品
- **创建拍卖**：设置拍卖参数
- **拍卖详情**：显示拍卖状态和出价历史

## 📊 系统架构

```
┌─────────────────────────┐     ┌─────────────────────────┐     ┌─────────────────────────┐
│        用户界面层        │     │        业务逻辑层        │     │        区块链层         │
│   (React + Vite + CSS)  │────▶│  (Ethers.js + React)    │────▶│ (Solidity Smart Contracts)
└─────────────────────────┘     └─────────────────────────┘     └─────────────────────────┘
         ▲                              ▲                              ▲
         │                              │                              │
         └──────────────────────────────┼──────────────────────────────┘
                                         │
                                 ┌─────────────────────────┐
                                 │        数据存储层        │
                                 │    (Ethereum Blockchain)│
                                 └─────────────────────────┘
```

## 🔍 区块记录查看

### 本地开发环境

- **Hardhat Node 控制台**：启动 Hardhat Node 后，所有交易都会在控制台实时输出
- **前端日志**：在浏览器控制台中查看交易哈希和执行状态

### 测试网络/主网

- **Etherscan**：https://etherscan.io/ (主网)
- **Sepolia Etherscan**：https://sepolia.etherscan.io/ (测试网)
- **Goerli Etherscan**：https://goerli.etherscan.io/ (测试网)

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进项目！

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 项目地址：https://github.com/yourusername/blocktrade
- 邮箱：your.email@example.com

## 📈 未来规划

- [ ] 物品搜索和筛选功能
- [ ] 多链支持（BSC、Polygon等）
- [ ] 移动端应用开发
- [ ] 治理代币系统
- [ ] NFT 集成支持
- [ ] 争议解决机制

---

**BlockTrade** - 让交易更安全、更透明、更高效！