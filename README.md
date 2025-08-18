# rps-fhe# FHE 剪刀石头布 DApp 运行指南

## 1. 环境准备

### 安装依赖
```bash
# 克隆项目并进入目录
npm install

# 或单独安装
npm install hardhat @fhevm/solidity ethers dotenv @nomiclabs/hardhat-ethers
```

### 配置环境变量
创建 `.env` 文件，参考上面的示例配置：
- `SEPOLIA_RPC_URL`: Sepolia 测试网 RPC 地址
- `PRIVATE_KEY`: 部署账户私钥（确保有 Sepolia ETH）

## 2. 合约部署

### 编译合约
```bash
npx hardhat compile
```

### 部署到 Sepolia
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**重要：** 部署完成后，复制输出的合约地址，更新 `frontend/app.js` 中的 `contractAddress`。

## 3. 前端配置

### 更新合约地址
在 `frontend/app.js` 第 14 行：
```javascript
this.contractAddress = "YOUR_DEPLOYED_CONTRACT_ADDRESS"; // 替换为实际地址
```

### 安装前端服务器
```bash
# 使用 serve
npm install -g serve
serve frontend/

# 或使用 live-server  
npm install -g live-server
live-server frontend/

# 或使用 Python
cd frontend
python -m http.server 8000
```

## 4. MetaMask 配置

### 添加 Sepolia 测试网
- 网络名称: Sepolia Test Network
- RPC URL: https://sepolia.infura.io/v3/YOUR_KEY
- 链 ID: 11155111
- 符号: ETH
- 区块浏览器: https://sepolia.etherscan.io

### 获取测试 ETH
访问 Sepolia 水龙头获取免费测试 ETH：
- https://sepoliafaucet.com/
- https://www.alchemy.com/faucets/ethereum-sepolia

## 5. 使用说明

### 游戏流程
1. **连接钱包**: 点击 "Connect MetaMask" 连接钱包
2. **选择模式**: 
   - Player vs Player: 创建游戏后分享 Game ID 给朋友
   - Player vs AI: 立即开始与 AI 对战
3. **出招**: 选择石头、剪刀、布
4. **查看结果**: FHE 确保过程中出招完全保密，只在最后解密显示

### AI 模式特点
- AI 出招完全随机
- 使用 FHE 加密，确保公平性
- 实时对战体验

### PvP 模式特点
- 分享 Game ID 邀请朋友
- 双方出招后自动判定
- 完全去中心化对战

## 6. 技术特性

### FHE 加密保护
- 使用 `@fhevm/solidity` 的 `euint8` 存储加密出招
- 通过 `@zama-fhe/relayer-sdk` 实现前端加密
- 只在游戏结束时解密，过程完全保密

### 智能合约功能
- `createGame(bool vsAI)`: 创建新游戏
- `joinGame(uint gameId)`: 加入现有游戏  
- `playMove(uint gameId, bytes encryptedMove)`: 提交加密出招
- `playAIMove(uint gameId, bytes encryptedAIMove)`: AI 出招

### 前端特性
- 响应式设计，支持移动端
- 实时事件监听
- 优雅的加载动画和状态提示
- 无需 React，纯原生开发

## 7. 故障排除

### 常见问题
1. **合约调用失败**: 检查 MetaMask 是否连接到 Sepolia 网络
2. **加密失败**: 确保 `@zama-fhe/relayer-sdk` 正确初始化
3. **交易失败**: 确保账户有足够的 Sepolia ETH 支付 gas

### 调试技巧
- 打开浏览器开发者工具查看控制台日志
- 在 Sepolia Etherscan 查看交易状态
- 检查 MetaMask 是否正确连接

## 8. 扩展建议

### 可能的改进
- 添加房间系统和匹配机制
- 实现积分和排行榜
- 支持多轮比赛
- 添加更多游戏模式（如最佳三局两胜）

### 安全注意事项
- 私钥安全：永远不要在生产环境暴露私钥
- 合约审计：在主网部署前进行安全审计
- 前端验证：添加更多输入验证和错误处理