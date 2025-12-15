// scripts/demo-interact.js
require("dotenv").config();
const hre = require("hardhat");

async function main() {
  const [seller, buyer] = await hre.ethers.getSigners();

  const address = process.env.CONTRACT_ADDRESS || "";
  if (!address) {
    console.log("No CONTRACT_ADDRESS in .env — abort demo-interact (or set it).");
    return;
  }

  const contract = await hre.ethers.getContractAt("ItemTrading", address);

  console.log("Listing an item from seller:", seller.address);
  
  // Ethers v6：parseEther 直接挂在 ethers 上
  const priceWei = hre.ethers.parseEther("0.001");

  let tx = await contract.connect(seller).listItem("Example Item", priceWei);
  await tx.wait();
  console.log("Listed. Tx:", tx.hash);

  console.log("Buyer will buy item 0");
  tx = await contract.connect(buyer).buyItem(0, { value: priceWei });
  await tx.wait();
  console.log("Bought. Tx:", tx.hash);

  const item = await contract.getItem(0);
  console.log("Item 0 state:", item);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
