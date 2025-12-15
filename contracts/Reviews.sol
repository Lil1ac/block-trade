// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./ItemTrading.sol";

/// @title 物品评价合约
/// @notice 用于管理交易物品的评价合约
contract Reviews {
    // 评价结构体
    struct Review {
        address reviewer;   // 评价者地址
        uint256 itemIndex;  // 物品索引
        uint8 rating;       // 评分（1-5星）
        string comment;     // 评价内容
        uint256 timestamp;  // 评价时间戳
    }

    Review[] public reviews;                           // 评价数组
    mapping(uint256 => uint256[]) public itemReviews;   // 物品索引到评价索引的映射
    mapping(address => mapping(uint256 => bool)) public hasReviewed; // 用户到物品索引的映射，记录是否已评价

    ItemTrading public itemTradingContract;             // 物品交易合约实例

    event ReviewAdded(uint256 indexed itemIndex, address indexed reviewer, uint8 rating, string comment);

    /// @notice 构造函数，设置物品交易合约地址
    /// @param _itemTradingContract 已部署的物品交易合约地址
    constructor(address _itemTradingContract) {
        itemTradingContract = ItemTrading(_itemTradingContract);
    }

    /// @notice 为物品添加评价
    /// @param itemIndex 物品索引
    /// @param rating 评分（1-5星）
    /// @param comment 评价内容
    function addReview(uint256 itemIndex, uint8 rating, string calldata comment) external {
        // 验证物品存在且已售出
        (string memory _name, address _seller, address buyer, uint256 _price, bool sold) = itemTradingContract.getItem(itemIndex);
        require(sold, unicode"物品尚未售出");
        require(msg.sender == buyer, unicode"只有买家可以评价");
        require(rating >= 1 && rating <= 5, unicode"评分必须在1到5之间");
        require(!hasReviewed[msg.sender][itemIndex], unicode"已评价过该物品");

        uint256 reviewIndex = reviews.length;
        reviews.push(Review({
            reviewer: msg.sender,
            itemIndex: itemIndex,
            rating: rating,
            comment: comment,
            timestamp: block.timestamp
        }));

        itemReviews[itemIndex].push(reviewIndex);
        hasReviewed[msg.sender][itemIndex] = true;
        emit ReviewAdded(itemIndex, msg.sender, rating, comment);
    }

    /// @notice 获取物品的评价数量
    function getReviewCount(uint256 itemIndex) external view returns (uint256) {
        return itemReviews[itemIndex].length;
    }

    /// @notice 获取物品的特定评价
    function getReview(uint256 itemIndex, uint256 reviewIndex) external view returns (address, uint8, string memory, uint256) {
        require(reviewIndex < itemReviews[itemIndex].length, unicode"无效评价索引");
        Review memory review = reviews[itemReviews[itemIndex][reviewIndex]];
        return (review.reviewer, review.rating, review.comment, review.timestamp);
    }
}