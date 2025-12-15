// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title 拍卖合约
/// @notice 用于创建和管理拍卖的智能合约
contract Auction {
    /// @dev 拍卖物品结构体
    struct AuctionItem {
        uint256 itemId;      // 物品ID
        address seller;      // 卖家地址
        string name;         // 物品名称
        uint256 startTime;   // 拍卖开始时间戳
        uint256 endTime;     // 拍卖结束时间戳
        uint256 startingPrice; // 起拍价
        uint256 currentPrice; // 当前价格
        address currentWinner; // 当前最高出价者
        bool ended;          // 拍卖是否已结束
    }

    /// @dev 事件定义
    event AuctionCreated(uint256 indexed auctionId, address indexed seller, string name, uint256 startingPrice, uint256 endTime);
    event BidPlaced(uint256 indexed auctionId, address indexed bidder, uint256 amount);
    event AuctionEnded(uint256 indexed auctionId, address indexed winner, uint256 amount);

    /// @dev 状态变量
    uint256 public auctionCount;                                      // 拍卖总数
    mapping(uint256 => AuctionItem) public auctions;                  // 拍卖ID到拍卖物品的映射
    mapping(uint256 => mapping(address => uint256)) public bids;      // 拍卖ID到出价者到出价金额的映射

    /// @notice 创建拍卖
    /// @param _name 物品名称
    /// @param _startingPrice 起拍价
    /// @param _durationSeconds 拍卖持续时间（秒）
    function createAuction(string memory _name, uint256 _startingPrice, uint256 _durationSeconds) public {
        require(_startingPrice > 0, unicode"起拍价必须大于0");
        require(_durationSeconds > 0, unicode"拍卖时长必须大于0");

        uint256 startTime = block.timestamp;
        uint256 endTime = startTime + _durationSeconds;

        AuctionItem memory newAuction = AuctionItem({
            itemId: auctionCount,
            seller: msg.sender,
            name: _name,
            startTime: startTime,
            endTime: endTime,
            startingPrice: _startingPrice,
            currentPrice: _startingPrice,
            currentWinner: address(0),
            ended: false
        });

        auctions[auctionCount] = newAuction;
        
        emit AuctionCreated(auctionCount, msg.sender, _name, _startingPrice, endTime);
        auctionCount++;
    }

    /// @notice 参与出价
    /// @param _auctionId 拍卖ID
    function placeBid(uint256 _auctionId) public payable {
        AuctionItem storage auction = auctions[_auctionId];
        
        require(!auction.ended, unicode"拍卖已结束");
        require(block.timestamp < auction.endTime, unicode"拍卖已超时");
        require(msg.value > auction.currentPrice, unicode"出价必须高于当前价格");
        require(msg.sender != auction.seller, unicode"卖家不能出价");

        // 如果有当前赢家，退还其出价
        if (auction.currentWinner != address(0)) {
            payable(auction.currentWinner).transfer(bids[_auctionId][auction.currentWinner]);
        }

        // 更新当前价格和赢家
        auction.currentPrice = msg.value;
        auction.currentWinner = msg.sender;
        bids[_auctionId][msg.sender] = msg.value;

        emit BidPlaced(_auctionId, msg.sender, msg.value);
    }

    /// @notice 结束拍卖
    /// @param _auctionId 拍卖ID
    function endAuction(uint256 _auctionId) public {
        AuctionItem storage auction = auctions[_auctionId];
        
        require(!auction.ended, unicode"拍卖已结束");
        require(block.timestamp > auction.endTime, unicode"拍卖尚未结束");
        require(msg.sender == auction.seller, unicode"只有卖家可以结束拍卖");

        auction.ended = true;

        // 如果有赢家，将款项转给卖家
        if (auction.currentWinner != address(0)) {
            payable(auction.seller).transfer(auction.currentPrice);
        }

        emit AuctionEnded(_auctionId, auction.currentWinner, auction.currentPrice);
    }

    /// @notice 获取拍卖信息
    /// @param _auctionId 拍卖ID
    function getAuction(uint256 _auctionId) public view returns (
        uint256 itemId,
        address seller,
        string memory name,
        uint256 startTime,
        uint256 endTime,
        uint256 startingPrice,
        uint256 currentPrice,
        address currentWinner,
        bool ended
    ) {
        AuctionItem storage auction = auctions[_auctionId];
        return (
            auction.itemId,
            auction.seller,
            auction.name,
            auction.startTime,
            auction.endTime,
            auction.startingPrice,
            auction.currentPrice,
            auction.currentWinner,
            auction.ended
        );
    }

    /// @notice 获取拍卖总数
    function getAuctionCount() public view returns (uint256) {
        return auctionCount;
    }
}
