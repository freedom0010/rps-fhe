// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

// 简化版FHE游戏合约，使用commitment scheme模拟FHE行为
contract RPSGame {
    
    enum GameState { Created, Playing, Finished }
    enum Move { None, Rock, Paper, Scissors }
    
    struct Game {
        address player1;
        address player2;
        bytes32 encryptedMove1; // 使用哈希承诺模拟加密存储
        bytes32 encryptedMove2; 
        uint8 revealedMove1; // 游戏结束后的明文出招
        uint8 revealedMove2;
        GameState state;
        bool vsAI;
        address winner;
        uint256 createdAt;
        bool move1Revealed;
        bool move2Revealed;
    }

    mapping(uint256 => Game) public games;
    uint256 public gameCounter;
    
    event GameCreated(uint256 indexed gameId, address indexed player1, bool vsAI);
    event PlayerJoined(uint256 indexed gameId, address indexed player2);
    event MovePlayed(uint256 indexed gameId, address indexed player);
    event MoveRevealed(uint256 indexed gameId, address indexed player, uint8 move);
    event GameResult(uint256 indexed gameId, address winner, uint8 result);

    modifier gameExists(uint256 gameId) {
        require(gameId < gameCounter, "Game does not exist");
        _;
    }

    modifier onlyGamePlayer(uint256 gameId) {
        Game storage game = games[gameId];
        require(msg.sender == game.player1 || msg.sender == game.player2, "Not a game player");
        _;
    }

    function createGame(bool vsAI) external returns (uint256) {
        uint256 gameId = gameCounter++;
        Game storage game = games[gameId];
        
        game.player1 = msg.sender;
        game.state = GameState.Created;
        game.vsAI = vsAI;
        game.createdAt = block.timestamp;
        
        if (vsAI) {
            game.player2 = address(this); // AI作为player2
            game.state = GameState.Playing;
        }
        
        emit GameCreated(gameId, msg.sender, vsAI);
        return gameId;
    }

    function joinGame(uint256 gameId) external gameExists(gameId) {
        Game storage game = games[gameId];
        require(!game.vsAI, "Cannot join AI game");
        require(game.state == GameState.Created, "Game not available");
        require(game.player1 != msg.sender, "Cannot join own game");
        
        game.player2 = msg.sender;
        game.state = GameState.Playing;
        
        emit PlayerJoined(gameId, msg.sender);
    }

    // 第一阶段：提交承诺（模拟FHE加密）
    function playMove(uint256 gameId, bytes32 moveCommitment) external 
        gameExists(gameId) 
        onlyGamePlayer(gameId) 
    {
        Game storage game = games[gameId];
        require(game.state == GameState.Playing, "Game not in playing state");
        
        if (msg.sender == game.player1) {
            require(game.encryptedMove1 == bytes32(0), "Player1 already played");
            game.encryptedMove1 = moveCommitment;
        } else {
            require(game.encryptedMove2 == bytes32(0), "Player2 already played");
            game.encryptedMove2 = moveCommitment;
        }
        
        emit MovePlayed(gameId, msg.sender);
        
        // 检查AI游戏或PvP游戏是否都准备好
        if (game.vsAI && game.encryptedMove1 != bytes32(0)) {
            // AI模式：立即可以开始揭示阶段
            _triggerRevealPhase(gameId);
        } else if (!game.vsAI && game.encryptedMove1 != bytes32(0) && game.encryptedMove2 != bytes32(0)) {
            // PvP模式：两个玩家都提交后进入揭示阶段
            _triggerRevealPhase(gameId);
        }
    }

    // AI自动出招
    function playAIMove(uint256 gameId, uint8 aiMove, uint256 nonce) external gameExists(gameId) {
        Game storage game = games[gameId];
        require(game.vsAI, "Not an AI game");
        require(game.state == GameState.Playing, "Game not in playing state");
        require(msg.sender == game.player1, "Only player1 can trigger AI move");
        require(game.encryptedMove2 == bytes32(0), "AI already played");
        require(aiMove >= 1 && aiMove <= 3, "Invalid AI move");
        
        // AI的承诺（实际项目中应该有更好的随机性）
        game.encryptedMove2 = keccak256(abi.encodePacked(aiMove, nonce, block.timestamp));
        game.revealedMove2 = aiMove; // AI立即"揭示"
        game.move2Revealed = true;
        
        emit MovePlayed(gameId, address(this));
        emit MoveRevealed(gameId, address(this), aiMove);
    }

    // 第二阶段：揭示出招（模拟FHE解密）
    function revealMove(uint256 gameId, uint8 move, uint256 nonce) external 
        gameExists(gameId) 
        onlyGamePlayer(gameId) 
    {
        Game storage game = games[gameId];
        require(game.state == GameState.Playing, "Game not ready for reveal");
        require(move >= 1 && move <= 3, "Invalid move");
        
        // 验证承诺
        bytes32 commitment = keccak256(abi.encodePacked(move, nonce, msg.sender));
        
        if (msg.sender == game.player1) {
            require(game.encryptedMove1 == commitment, "Invalid commitment for player1");
            require(!game.move1Revealed, "Player1 already revealed");
            game.revealedMove1 = move;
            game.move1Revealed = true;
        } else {
            require(game.encryptedMove2 == commitment, "Invalid commitment for player2");
            require(!game.move2Revealed, "Player2 already revealed");
            game.revealedMove2 = move;
            game.move2Revealed = true;
        }
        
        emit MoveRevealed(gameId, msg.sender, move);
        
        // 检查是否可以判定游戏结果
        if (game.move1Revealed && game.move2Revealed) {
            _judgeGame(gameId);
        }
    }

    function _triggerRevealPhase(uint256 gameId) internal {
        // 在真实FHE实现中，这里会自动解密
        // 目前只是标记进入揭示阶段
    }

    function _judgeGame(uint256 gameId) internal {
        Game storage game = games[gameId];
        
        uint8 result = _getResult(game.revealedMove1, game.revealedMove2);
        
        if (result == 1) {
            game.winner = game.player1;
        } else if (result == 2) {
            game.winner = game.player2;
        }
        // result == 0 为平局，winner保持address(0)
        
        game.state = GameState.Finished;
        emit GameResult(gameId, game.winner, result);
    }

    function _getResult(uint8 move1, uint8 move2) internal pure returns (uint8) {
        if (move1 == move2) return 0; // 平局
        
        if ((move1 == 1 && move2 == 3) || // 石头胜剪刀
            (move1 == 2 && move2 == 1) || // 布胜石头  
            (move1 == 3 && move2 == 2)) { // 剪刀胜布
            return 1; // player1胜
        }
        return 2; // player2胜
    }

    function getGame(uint256 gameId) external view gameExists(gameId) returns (
        address player1,
        address player2, 
        GameState state,
        bool vsAI,
        address winner,
        uint256 createdAt
    ) {
        Game storage game = games[gameId];
        return (
            game.player1,
            game.player2,
            game.state,
            game.vsAI,
            game.winner,
            game.createdAt
        );
    }

    // 获取解密后的出招（仅游戏结束后可查看）
    function getDecryptedMoves(uint256 gameId) external view gameExists(gameId) returns (uint8 move1, uint8 move2) {
        Game storage game = games[gameId];
        require(game.state == GameState.Finished, "Game not finished");
        
        return (game.revealedMove1, game.revealedMove2);
    }

    // 获取游戏当前揭示状态
    function getRevealStatus(uint256 gameId) external view gameExists(gameId) returns (bool move1Revealed, bool move2Revealed) {
        Game storage game = games[gameId];
        return (game.move1Revealed, game.move2Revealed);
    }
}