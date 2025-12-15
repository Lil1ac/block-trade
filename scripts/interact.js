import hre from "hardhat";

async function main() {
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  // 从 Hardhat 本地链获取 signer（不会为 null）
  const [signer] = await hre.ethers.getSigners();

  console.log("使用账号：", signer.address);

  // 获取合约实例
  const SimpleStorage = await hre.ethers.getContractAt(
    "SimpleStorage",
    contractAddress,
    signer
  );

  // 调用合约读取
  const current = await SimpleStorage.value();
  console.log("当前 value =", current.toString());

  // 调用合约写入
  const tx = await SimpleStorage.set(123);
  await tx.wait();

  const updated = await SimpleStorage.value();
  console.log("更新后 value =", updated.toString());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
