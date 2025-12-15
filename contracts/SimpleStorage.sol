// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/// @title 简单存储合约
/// @notice 用于存储和读取一个整数值的智能合约
contract SimpleStorage {
    uint256 public value; // 存储的整数值

    /// @notice 设置存储的整数值
    /// @param newValue 新的整数值
    function set(uint256 newValue) public {
        value = newValue;
    }

    /// @notice 获取存储的整数值
    function get() public view returns (uint256) {
        return value;
    }
}
