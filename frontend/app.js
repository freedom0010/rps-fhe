// app.js - 完整的游戏逻辑
(function() {
    'use strict';

    // 游戏状态
    let gameInitialized = false;
    let gameInProgress = false;

    // 安全的游戏初始化函数
    async function safeGameInitialization() {
        try {
            console.log('🚀 Starting game initialization...');
            
            // 等待一小段时间确保脚本加载完成
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // 检查依赖
            if (!window.encryptionUtils) {
                console.error('Encryption utils not loaded. Please check script loading order.');
                return false;
            }
            
            // 验证所有必需的方法都存在
            const requiredMethods = ['initialize', 'encryptMove', 'encryptAIMove', 'getMoveDisplay', 'getResultDisplay'];
            for (const method of requiredMethods) {
                if (typeof window.encryptionUtils[method] !== 'function') {
                    console.error(`Missing method: ${method}`);
                    return false;
                }
            }
            
            // 调试信息
            window.encryptionUtils.debug();
            
            // 初始化加密系统
            const success = await window.encryptionUtils.initialize();
            if (success) {
                console.log('🎮 Game ready to play!');
                gameInitialized = true;
                return true;
            } else {
                console.error('Failed to initialize encryption');
                return false;
            }
        } catch (error) {
            console.error('Initialization error:', error);
            return false;
        }
    }

    // 安全的出招函数
    async function makeMove(playerMove) {
        if (gameInProgress) {
            console.log('Game already in progress, please wait...');
            return;
        }

        try {
            gameInProgress = true;
            
            // 双重检查系统状态
            if (!window.encryptionUtils) {
                throw new Error('Encryption system not available');
            }
            
            if (!gameInitialized || !window.encryptionUtils.isReady()) {
                console.log('System not ready, initializing...');
                const initSuccess = await safeGameInitialization();
                if (!initSuccess) {
                    throw new Error('Failed to initialize game system');
                }
            }
            
            console.log(`🎯 Player making move: ${playerMove}`);
            updateGameStatus('加密玩家出招中...');
            
            // 加密玩家出招
            const encryptedPlayerMove = await window.encryptionUtils.encryptMove(playerMove);
            console.log('✅ Player move encrypted');
            updateGameStatus('生成AI出招中...');
            
            // AI出招
            const aiResult = await window.encryptionUtils.encryptAIMove();
            console.log('✅ AI move encrypted');
            updateGameStatus('计算结果中...');
            
            // 显示结果
            await displayGameResult(playerMove, aiResult.move, encryptedPlayerMove, aiResult.encrypted);
            
        } catch (error) {
            console.error('Error making move:', error);
            updateGameStatus(`游戏错误: ${error.message}`);
            alert(`游戏错误: ${error.message}`);
        } finally {
            gameInProgress = false;
        }
    }

    // 显示游戏结果
    async function displayGameResult(playerMove, aiMove, playerEncrypted, aiEncrypted) {
        try {
            const playerDisplay = window.encryptionUtils.getMoveDisplay(playerMove);
            const aiDisplay = window.encryptionUtils.getMoveDisplay(aiMove);
            
            // 计算胜负
            let result;
            if (playerMove === aiMove) {
                result = 0; // 平局
            } else if (
                (playerMove === 1 && aiMove === 3) || // Rock beats Scissors
                (playerMove === 2 && aiMove === 1) || // Paper beats Rock
                (playerMove === 3 && aiMove === 2)    // Scissors beats Paper
            ) {
                result = 1; // 玩家胜利
            } else {
                result = 2; // AI胜利
            }
            
            const resultDisplay = window.encryptionUtils.getResultDisplay(result);
            
            // 更新UI显示
            updateGameDisplay(playerDisplay, aiDisplay, resultDisplay);
            
            console.log(`🎲 Result: Player: ${playerDisplay} vs AI: ${aiDisplay} - ${resultDisplay}`);
            
            // 可选：验证加密/解密（调试用）
            if (window.encryptionUtils.decryptMove) {
                try {
                    const decryptedPlayer = await window.encryptionUtils.decryptMove(playerEncrypted);
                    const decryptedAI = await window.encryptionUtils.decryptMove(aiEncrypted);
                    console.log(`🔍 Decryption verification: Player ${decryptedPlayer}, AI ${decryptedAI}`);
                } catch (decryptError) {
                    console.warn('Decryption verification failed:', decryptError);
                }
            }
            
        } catch (error) {
            console.error('Error displaying result:', error);
            throw error;
        }
    }

    // 更新游戏显示
    function updateGameDisplay(playerMove, aiMove, result) {
        // 更新结果显示区域
        const resultElement = document.getElementById('gameResult');
        if (resultElement) {
            resultElement.innerHTML = `
                <div class="game-result">
                    <div class="moves">
                        <div class="player-move">
                            <h3>你的出招</h3>
                            <div class="move-display">${playerMove}</div>
                        </div>
                        <div class="vs">VS</div>
                        <div class="ai-move">
                            <h3>AI出招</h3>
                            <div class="move-display">${aiMove}</div>
                        </div>
                    </div>
                    <div class="result-display">
                        <h2>${result}</h2>
                    </div>
                </div>
            `;
        }
        
        updateGameStatus('游戏完成！点击按钮开始新一轮');
    }

    // 更新游戏状态
    function updateGameStatus(message) {
        const statusElement = document.getElementById('gameStatus');
        if (statusElement) {
            statusElement.textContent = message;
        }
        console.log(`📢 Status: ${message}`);
    }

    // 重置游戏
    function resetGame() {
        gameInProgress = false;
        const resultElement = document.getElementById('gameResult');
        if (resultElement) {
            resultElement.innerHTML = '';
        }
        updateGameStatus('选择你的出招！');
        console.log('🔄 Game reset');
    }

    // 绑定按钮事件
    function bindGameEvents() {
        // 出招按钮
        const rockBtn = document.getElementById('rockBtn');
        const paperBtn = document.getElementById('paperBtn');
        const scissorsBtn = document.getElementById('scissorsBtn');
        const resetBtn = document.getElementById('resetBtn');

        if (rockBtn) {
            rockBtn.addEventListener('click', () => makeMove(1));
        }
        if (paperBtn) {
            paperBtn.addEventListener('click', () => makeMove(2));
        }
        if (scissorsBtn) {
            scissorsBtn.addEventListener('click', () => makeMove(3));
        }
        if (resetBtn) {
            resetBtn.addEventListener('click', resetGame);
        }

        // 添加键盘支持
        document.addEventListener('keydown', (event) => {
            if (gameInProgress) return;
            
            switch(event.key) {
                case '1':
                case 'r':
                case 'R':
                    makeMove(1);
                    break;
                case '2':
                case 'p':
                case 'P':
                    makeMove(2);
                    break;
                case '3':
                case 's':
                case 'S':
                    makeMove(3);
                    break;
                case 'Escape':
                    resetGame();
                    break;
            }
        });

        console.log('🎮 Game events bound successfully');
    }

    // 页面加载完成后的初始化
    async function initializeApplication() {
        console.log('📱 Initializing application...');
        
        try {
            // 绑定UI事件
            bindGameEvents();
            
            // 初始化游戏系统
            const success = await safeGameInitialization();
            
            if (success) {
                console.log('✅ Application initialized successfully!');
                updateGameStatus('🎮 游戏已准备就绪！选择你的出招');
                
                // 启用按钮
                const buttons = document.querySelectorAll('button');
                buttons.forEach(btn => btn.disabled = false);
                
            } else {
                console.error('❌ Application initialization failed');
                updateGameStatus('❌ 游戏初始化失败，请刷新页面重试');
                alert('游戏初始化失败，请刷新页面重试');
            }
        } catch (error) {
            console.error('Application initialization error:', error);
            updateGameStatus('❌ 应用启动失败');
            alert(`应用启动失败: ${error.message}`);
        }
    }

    // DOM加载完成时初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            console.log('📄 DOM loaded, starting app initialization...');
            // 稍微延迟以确保所有脚本都加载完成
            setTimeout(initializeApplication, 200);
        });
    } else {
        // DOM已经加载完成
        console.log('📄 DOM already loaded, starting app initialization...');
        setTimeout(initializeApplication, 200);
    }

    // 全局错误处理
    window.addEventListener('error', (event) => {
        if (event.message.includes('encryptionUtils') || event.message.includes('encryptMove')) {
            console.error('🚨 Encryption related error detected:', event.error);
            updateGameStatus('❌ 加密系统错误，请刷新页面');
        }
    });

    // 暴露一些调试函数到全局作用域
    window.gameDebug = {
        checkEncryptionUtils: () => {
            console.log('=== Game Debug Info ===');
            console.log('encryptionUtils exists:', !!window.encryptionUtils);
            console.log('gameInitialized:', gameInitialized);
            console.log('gameInProgress:', gameInProgress);
            if (window.encryptionUtils) {
                window.encryptionUtils.debug();
            }
        },
        
        testEncryption: async () => {
            try {
                console.log('🧪 Testing encryption...');
                const encrypted = await window.encryptionUtils.encryptMove(1);
                console.log('✅ Encryption test passed');
                const decrypted = await window.encryptionUtils.decryptMove(encrypted);
                console.log('✅ Decryption test passed, result:', decrypted);
                return true;
            } catch (error) {
                console.error('❌ Encryption test failed:', error);
                return false;
            }
        },
        
        resetGame: resetGame,
        
        forceReinitialize: async () => {
            gameInitialized = false;
            return await safeGameInitialization();
        }
    };

    console.log('🎮 Game application script loaded');

})(); // app.js立即执行函数结束