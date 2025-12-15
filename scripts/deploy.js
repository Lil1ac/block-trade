const hre = require("hardhat");

async function main() {
  // Deploy ItemTrading contract
  console.log("Deploying ItemTrading contract...");
  const itemTradingFactory = await hre.ethers.getContractFactory("ItemTrading");
  const itemTradingContract = await itemTradingFactory.deploy();
  await itemTradingContract.waitForDeployment();
  const itemTradingAddress = await itemTradingContract.getAddress();
  console.log("ItemTrading deployed at:", itemTradingAddress);

  // Deploy Reviews contract with ItemTrading address as constructor parameter
  const reviewsFactory = await hre.ethers.getContractFactory("Reviews");
  const reviewsContract = await reviewsFactory.deploy(itemTradingAddress);
  await reviewsContract.waitForDeployment();
  const reviewsAddress = await reviewsContract.getAddress();
  console.log("Reviews deployed at:", reviewsAddress);

  // Deploy Auction contract
  const auctionFactory = await hre.ethers.getContractFactory("Auction");
  const auctionContract = await auctionFactory.deploy();
  await auctionContract.waitForDeployment();
  const auctionAddress = await auctionContract.getAddress();
  console.log("Auction deployed at:", auctionAddress);
}

main();
