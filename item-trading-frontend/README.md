# BlockTrade - 前端应用

这是 BlockTrade 去中心化物品交易平台的前端应用，使用 React + Vite 构建。

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env` 文件并配置以下环境变量：

```env
VITE_CONTRACT_ADDRESS=0x... # 物品交易合约地址
VITE_REVIEWS_CONTRACT_ADDRESS=0x... # 评价合约地址
VITE_AUCTION_CONTRACT_ADDRESS=0x... # 拍卖合约地址
```

这些地址在部署智能合约后会在控制台输出。

### 3. 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:5173 启动。

### 4. 构建生产版本

```bash
npm run build
```

构建产物将生成在 `dist` 目录中。

### 5. 预览生产版本

```bash
npm run preview
```

## 📁 项目结构

```
item-trading-frontend/
├── src/
│   ├── components/           # React组件
│   │   ├── Navbar.jsx        # 导航栏组件
│   │   ├── Home.jsx          # 首页组件
│   │   ├── ListItem.jsx      # 物品上架组件
│   │   ├── MyItems.jsx       # 我的物品组件
│   │   ├── SoldItems.jsx     # 已售出物品组件
│   │   ├── PurchaseHistory.jsx # 购买历史组件
│   │   ├── CreateAuction.jsx # 创建拍卖组件
│   │   └── AuctionList.jsx   # 拍卖列表组件
│   ├── abi/                  # 合约ABI文件
│   ├── assets/               # 静态资源
│   ├── utils/                # 工具函数
│   ├── App.jsx               # 主应用组件
│   ├── App.css               # 全局样式
│   ├── index.jsx             # 应用入口
│   └── index.css             # 基础样式
├── public/                   # 公共资源
├── .env                      # 环境变量
├── package.json              # 项目依赖
├── vite.config.js            # Vite配置
└── index.html                # HTML入口
```

## 🎨 主要功能

### 导航与布局
- **响应式设计**：适配不同设备屏幕尺寸
- **钱包连接**：支持 MetaMask 钱包集成
- **余额显示**：实时显示用户钱包余额

### 物品交易模块
- **物品列表**：展示所有可交易物品
- **物品上架**：表单提交物品信息
- **物品购买**：直接购买平台物品

### 评价系统模块
- **评价列表**：展示物品的所有评价
- **评价提交**：买家对已购物品进行评价

### 拍卖系统模块
- **拍卖列表**：展示所有拍卖物品
- **创建拍卖**：设置拍卖参数
- **参与竞拍**：对拍卖物品进行出价
- **拍卖结束**：自动完成交易

## 🔧 技术栈

- **React 19**：用户界面框架
- **Vite 7**：现代化前端构建工具
- **Ethers.js 6**：以太坊区块链交互库
- **React Router DOM 7**：路由管理
- **CSS3**：样式设计

## 📚 开发指南

### 代码规范

- 使用 ESLint 进行代码检查
- 遵循 React 最佳实践
- 组件命名采用 PascalCase
- 函数和变量命名采用 camelCase

### 区块链交互

前端通过 Ethers.js 与智能合约进行交互：

```javascript
// 创建合约实例
const contract = new ethers.Contract(
  contractAddress,
  contractAbi,
  signer
);

// 调用合约函数
await contract.listItem("物品名称", ethers.parseEther("1"));
```

### 事件监听

前端监听合约事件以更新界面：

```javascript
// 监听物品上架事件
contract.on("ItemListed", (index, seller, name, price) => {
  console.log(`新物品上架: ${name}, 价格: ${ethers.formatEther(price)} ETH`);
  // 更新界面
});
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进项目！

## 📄 许可证

MIT License

---

**BlockTrade** - 让交易更安全、更透明、更高效！