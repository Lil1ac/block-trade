const { ethers } = require('ethers');
const ItemTradingAbi = require('../artifacts/contracts/ItemTrading.sol/ItemTrading.json').abi;

async function testGetItem() {
  try {
    // 使用Hardhat本地网络
    const provider = new ethers.JsonRpcProvider('http://localhost:8545');
    const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
    
    // 获取默认签名者（第一个账户）
    const signer = await provider.getSigner();
    
    // 创建合约实例
    const contract = new ethers.Contract(contractAddress, ItemTradingAbi, signer);
    
    // 测试getItem方法
    console.log('Testing getItem method...');
    
    // 先获取物品数量
    let itemCount = await contract.getItemCount();
    console.log('Initial item count:', itemCount.toString());
    
    // 如果没有物品，先列出一个
    if (itemCount === 0) {
      console.log('\nNo items found. Listing an item first...');
      const itemName = 'Test Item';
      const price = ethers.parseEther('0.01'); // 0.01 ETH
      const imageHash = 'QmTestImageHash';
      
      // 列出物品
      const tx = await contract.listItem(itemName, price, imageHash);
      await tx.wait();
      
      console.log('Item listed successfully!');
      itemCount = await contract.getItemCount();
      console.log('New item count:', itemCount.toString());
    }
    
    // 测试获取第一个物品
    console.log('\nTesting getItem(0)...');
    const item = await contract.getItem(0);
    console.log('Item:', item);
    console.log('Item name:', item[0]);
    console.log('Item seller:', item[1]);
    console.log('Item buyer:', item[2]);
    console.log('Item price:', item[3].toString());
    console.log('Item price (ETH):', ethers.formatEther(item[3]));
    console.log('Item sold:', item[4]);
    console.log('Item imageHash:', item[5]);
    console.log('\nTest successful! getItem method works correctly.');
    
  } catch (error) {
    console.error('Error testing getItem:', error);
  }
}

testGetItem();