const { ethers } = require("ethers");
const fs = require("fs");

async function main() {
  // 连接到Hardhat本地网络
  const provider = new ethers.JsonRpcProvider("http://localhost:8545");
  
  // 使用已知的测试账户私钥获取签名者
  const privateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"; // 第一个测试账户的私钥
  const seller = new ethers.Wallet(privateKey, provider);
  console.log("使用卖家账户:", seller.address);
  
  // 加载已部署的ItemTrading合约
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  
  // 从JSON文件加载ABI
  const artifact = JSON.parse(fs.readFileSync("artifacts/contracts/ItemTrading.sol/ItemTrading.json"));
  const contract = new ethers.Contract(contractAddress, artifact.abi, seller);
  
  // 添加一个测试物品
  const itemName = "测试物品";
  const price = ethers.parseEther("0.1"); // 0.1 ETH
  const imageHash = "QmTestImageHash12345";
  
  console.log("正在添加测试物品...");
  
  try {
    const tx = await contract.connect(seller).listItem(itemName, price, imageHash);
    await tx.wait();
    console.log("测试物品添加成功！");
    
    // 获取物品数量
    const count = await contract.getItemCount();
    console.log("当前物品数量:", count.toString());
    
    // 直接从合约获取物品数据，验证是否能正确解码
    if (count > 0) {
      const item = await contract.getItem(0);
      console.log("直接从合约获取的物品数据:", item);
      console.log("物品名称:", item[0]);
      console.log("卖家地址:", item[1]);
      console.log("买家地址:", item[2]);
      console.log("价格:", ethers.formatEther(item[3]), "ETH");
      console.log("是否已售出:", item[4]);
      console.log("图片哈希:", item[5]);
    }
    
  } catch (error) {
    console.error("添加物品失败:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
