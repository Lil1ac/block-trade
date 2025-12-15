const { ethers } = require('ethers');
const ItemTradingAbi = require('../artifacts/contracts/ItemTrading.sol/ItemTrading.json').abi;

async function testSimple() {
  try {
    console.log('连接到Hardhat本地网络...');
    const provider = new ethers.JsonRpcProvider('http://localhost:8545');
    const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
    
    // 创建只读合约实例
    const contract = new ethers.Contract(contractAddress, ItemTradingAbi, provider);
    
    console.log('获取物品数量...');
    const count = await contract.getItemCount();
    console.log('物品数量:', count.toString());
    
    // 如果有物品，尝试获取第一个物品的原始数据
    if (count > 0) {
      console.log('\n获取第一个物品原始数据...');
      const rawResult = await contract.getItem.staticCallResult(0);
      console.log('原始调用结果:', rawResult);
      
      // 尝试直接调用
      console.log('\n直接调用getItem...');
      const directResult = await contract.getItem(0);
      console.log('直接调用结果:', directResult);
    }
    
    console.log('\n测试成功！');
  } catch (error) {
    console.error('测试失败:', error);
    console.error('错误详情:', error.reason || error.message || error);
  }
}

testSimple();