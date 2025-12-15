// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ItemTrading {
    // 物品结构体
    struct Item {
        string name;           // 物品名称
        address payable seller; // 卖家地址
        address payable buyer;  // 买家地址
        uint256 price;          // 价格（单位：wei）
        bool sold;              // 是否已售出
    }

    Item[] public items;                         // 物品数组
    mapping(address => uint256[]) public userItems;       // 用户上架的物品ID映射
    mapping(address => uint256[]) public userPurchases;   // 用户购买的物品ID映射

    event ItemListed(uint256 indexed index, address indexed seller, string name, uint256 price);
    event ItemBought(uint256 indexed index, address indexed buyer, uint256 price);

    /// @notice 将物品上架销售
    /// @param name 物品可读名称
    /// @param price 价格（单位：wei，前端使用web3/ethers工具转换）
    function listItem(string calldata name, uint256 price) external {
        require(price > 0, unicode"价格必须大于0");
        uint256 itemId = items.length;
        items.push(Item(name, payable(msg.sender), payable(address(0)), price, false));
        userItems[msg.sender].push(itemId);
        emit ItemListed(itemId, msg.sender, name, price);
    }

    /// @notice 通过索引购买已上架物品。必须发送精确的价格。
    /// @param index 物品在`items`数组中的索引
    function buyItem(uint256 index) external payable {
        require(index < items.length, unicode"无效索引");
        Item storage it = items[index];
        require(!it.sold, unicode"物品已售出");
        require(msg.value == it.price, unicode"支付金额不正确");

        it.sold = true;
        it.buyer = payable(msg.sender);
        // transfer funds to seller
        (bool ok, ) = it.seller.call{value: msg.value}("");
        require(ok, unicode"转账失败");

        emit ItemBought(index, msg.sender, msg.value);
    }

    /// @notice 获取物品总数
    function getItemCount() external view returns (uint256) {
        return items.length;
    }

    /// @notice 获取物品详情
    function getItem(uint256 index) external view returns (string memory, address, address, uint256, bool) {
        require(index < items.length, "invalid index");
        Item memory it = items[index];
        return (it.name, it.seller, it.buyer, it.price, it.sold);
    }
}
