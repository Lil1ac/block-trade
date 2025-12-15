# BlockTrade - 项目启动指南

本指南将帮助您快速启动BlockTrade区块链物品交易平台的开发环境。

## 目录结构

```
item-trading/
├── contracts/           # 智能合约文件
├── scripts/             # 部署和交互脚本
├── test/               # 测试文件
├── item-trading-frontend/ # 前端应用
├── hardhat.config.js   # Hardhat配置
└── package.json        # 项目依赖
```

## 环境准备

### 1. 安装Node.js

确保您的系统已安装Node.js（版本18或更高）：

```shell
node --version
npm --version
```

### 2. 安装MetaMask

1. 在浏览器中安装MetaMask扩展
2. 创建或导入钱包

## 启动步骤

### 步骤1：安装依赖

#### 智能合约依赖

在项目根目录执行：

```shell
npm install
```

#### 前端依赖

```shell
cd item-trading-frontend
npm install
cd ..
```

### 步骤2：启动本地区块链节点

在项目根目录启动Hardhat本地节点：

```shell
npx hardhat node
```

这将启动一个本地以太坊节点，默认端口为8545。

### 步骤3：部署智能合约

打开新的终端窗口，在项目根目录执行：

```shell
npx hardhat run scripts/deploy.js --network localhost
```

部署成功后，您将看到合约地址输出，例如：

```
Contract deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 步骤4：配置前端环境变量

将部署的合约地址复制到前端项目的环境变量文件中：

```shell
# 编辑前端环境变量文件
notepad item-trading-frontend/.env
```

确保文件中包含以下内容（使用您实际部署的合约地址）：

```
VITE_AUCTION_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 步骤5：启动前端应用

```shell
cd item-trading-frontend
npm run dev
```

前端应用将启动在 http://localhost:5173/（默认端口）。

### 步骤6：连接MetaMask到本地网络

1. 打开MetaMask扩展
2. 点击网络选择下拉菜单
3. 选择"添加网络"
4. 填写以下信息：
   - 网络名称：Hardhat Local
   - RPC URL：http://localhost:8545
   - 链ID：31337
   - 货币符号：ETH
   - 区块浏览器URL：（留空）
5. 点击"保存"

### 步骤7：导入测试账号

1. 在MetaMask中点击账户图标
2. 选择"导入账户"
3. 从Hardhat节点终端输出中复制一个私钥（以0x开头）
4. 粘贴到MetaMask并点击"导入"

现在您应该可以在MetaMask中看到测试账户和ETH余额。

## 功能测试

### 测试物品上架功能

1. 在前端应用中点击"连接钱包"
2. 选择MetaMask中的测试账户
3. 点击"上架物品"
4. 填写物品信息并点击"提交"
5. 在MetaMask中确认交易

### 测试物品购买功能

1. 导入另一个测试账户到MetaMask
2. 切换到该账户
3. 在物品列表中选择一个物品
4. 点击"购买"
5. 在MetaMask中确认交易

## 常见问题解决

### 问题1：合约地址不匹配

如果前端无法连接到智能合约，请检查：
1. `.env`文件中的合约地址是否与部署的地址一致
2. 智能合约是否成功部署

### 问题2：MetaMask连接失败

请检查：
1. 本地Hardhat节点是否正在运行
2. MetaMask的网络配置是否正确（RPC URL和链ID）
3. 是否已导入测试账户

### 问题3：交易失败

请检查：
1. 账户余额是否足够
2. 物品是否已被购买
3. 交易是否被确认

## 项目重启步骤

如果您需要重启项目：

1. 停止所有运行的终端进程
2. 重新启动Hardhat节点：`npx hardhat node`
3. 重新部署智能合约：`npx hardhat run scripts/deploy.js --network localhost`
4. 更新前端环境变量（如果合约地址变更）
5. 重新启动前端应用：`npm run dev`（在item-trading-frontend目录）



## 联系与支持

如有问题，请参考：
- [Hardhat文档](https://hardhat.org/docs)
- [React文档](https://react.dev/)
- [Ethers.js文档](https://docs.ethers.org/)