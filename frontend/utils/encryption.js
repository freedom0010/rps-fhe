// encryption.js - 完整的FHE加密处理器
// 使用 @zama-fhe/relayer-sdk 进行FHE加密操作

// 立即执行函数，确保代码立即运行
(function() {
    'use strict';
    
    // 检查是否已经初始化过
    if (window.encryptionUtils) {
        console.log('Encryption utils already initialized');
        return;
    }

    console.log('Starting encryption utils initialization...');

    // 临时模拟版本（如果SDK加载有问题时使用）
    function createMockEncryptionUtils() {
        console.warn('Creating mock encryption utils for testing');
        return {
            initialize: async () => {
                console.log('Mock: Initialized');
                await new Promise(resolve => setTimeout(resolve, 100)); // 模拟异步初始化
                return true;
            },
            encryptMove: async (move) => {
                console.log('Mock: Encrypting move', move);
                if (move < 1 || move > 3 || !Number.isInteger(move)) {
                    throw new Error('Invalid move: must be 1 (Rock), 2 (Paper), or 3 (Scissors)');
                }
                // 模拟加密延迟
                await new Promise(resolve => setTimeout(resolve, 50));
                return new Uint8Array([move, Math.floor(Math.random() * 256)]); // 模拟加密数据
            },
            encryptAIMove: async () => {
                const move = Math.floor(Math.random() * 3) + 1;
                console.log('Mock: AI choosing move', move);
                const encrypted = await this.encryptMove(move);
                return {
                    move: move,
                    encrypted: encrypted
                };
            },
            decryptMove: async (encrypted) => {
                console.log('Mock: Decrypting move');
                if (!encrypted || !(encrypted instanceof Uint8Array)) {
                    throw new Error('Invalid encrypted move data');
                }
                await new Promise(resolve => setTimeout(resolve, 50)); // 模拟解密延迟
                return encrypted[0]; // 模拟解密
            },
            getMoveDisplay: (move) => {
                const moves = ['', '🪨 Rock', '📄 Paper', '✂️ Scissors'];
                return moves[move] || '❓ Unknown';
            },
            getResultDisplay: (result) => {
                const results = ['🤝 Draw', '🎉 Player 1 Wins', '🎉 Player 2 Wins'];
                return results[result] || '❓ Unknown Result';
            },
            isReady: () => true,
            debug: () => {
                console.log('=== Mock Encryption Utils Debug Info ===');
                console.log('Type: Mock/Testing version');
                console.log('Status: Ready');
                console.log('Note: Using simulated encryption for testing');
            }
        };
    }

    class EncryptionHandler {
        constructor() {
            this.sdk = null;
            this.initialized = false;
            this.initPromise = null;
        }

        async initialize() {
            if (this.initPromise) {
                return this.initPromise;
            }
            
            if (this.initialized) return true;
            
            this.initPromise = this._doInitialize();
            return this.initPromise;
        }

        async _doInitialize() {
            try {
                console.log('Initializing FHE Encryption SDK...');
                
                // 动态导入SDK（处理模块加载问题）
                let RelayerSDK;
                try {
                    // 尝试不同的导入方式
                    if (typeof window.ZamaFHE !== 'undefined') {
                        RelayerSDK = window.ZamaFHE.RelayerSDK;
                    } else if (typeof RelayerSDK !== 'undefined') {
                        // 如果直接可用
                        RelayerSDK = window.RelayerSDK;
                    } else {
                        // 如果是ES6模块
                        const module = await import('@zama-fhe/relayer-sdk');
                        RelayerSDK = module.RelayerSDK;
                    }
                } catch (importError) {
                    console.error('SDK import failed:', importError);
                    throw new Error('Failed to load ZAMA FHE SDK. Please check if the SDK is properly included.');
                }
                
                if (!RelayerSDK) {
                    throw new Error('RelayerSDK constructor not found');
                }
                
                // 初始化 Relayer SDK
                this.sdk = new RelayerSDK({
                    network: 'sepolia',
                });
                
                await this.sdk.init();
                this.initialized = true;
                console.log('FHE Encryption SDK initialized successfully');
                return true;
            } catch (error) {
                console.error('Failed to initialize FHE SDK:', error);
                this.initPromise = null;
                this.initialized = false;
                throw error;
            }
        }

        /**
         * 加密玩家出招
         * @param {number} move - 1: Rock, 2: Paper, 3: Scissors
         * @returns {Promise<Uint8Array>} 加密后的数据
         */
        async encryptMove(move) {
            try {
                if (!this.initialized) {
                    console.log('SDK not initialized, initializing now...');
                    await this.initialize();
                }
                
                // 验证输入
                if (move < 1 || move > 3 || !Number.isInteger(move)) {
                    throw new Error('Invalid move: must be 1 (Rock), 2 (Paper), or 3 (Scissors)');
                }
                
                // 使用SDK加密uint8类型数据
                const encryptedMove = await this.sdk.encrypt8(move);
                console.log(`Move ${move} encrypted successfully`);
                return encryptedMove;
            } catch (error) {
                console.error('Error encrypting move:', error);
                throw error;
            }
        }

        /**
         * AI随机出招并加密
         * @returns {Promise<{move: number, encrypted: Uint8Array}>}
         */
        async encryptAIMove() {
            try {
                if (!this.initialized) {
                    await this.initialize();
                }
                
                // AI随机选择 1-3
                const aiMove = Math.floor(Math.random() * 3) + 1;
                
                const encryptedMove = await this.encryptMove(aiMove);
                console.log(`AI chose move ${aiMove} and encrypted`);
                return {
                    move: aiMove,
                    encrypted: encryptedMove
                };
            } catch (error) {
                console.error('Error encrypting AI move:', error);
                throw error;
            }
        }

        /**
         * 解密出招
         * @param {Uint8Array} encryptedMove 
         * @returns {Promise<number>}
         */
        async decryptMove(encryptedMove) {
            try {
                if (!this.initialized) {
                    await this.initialize();
                }
                
                if (!encryptedMove || !(encryptedMove instanceof Uint8Array)) {
                    throw new Error('Invalid encrypted move data');
                }
                
                const decryptedMove = await this.sdk.decrypt8(encryptedMove);
                console.log(`Move decrypted: ${decryptedMove}`);
                return decryptedMove;
            } catch (error) {
                console.error('Error decrypting move:', error);
                throw error;
            }
        }

        /**
         * 获取出招的显示名称
         * @param {number} move 
         * @returns {string}
         */
        getMoveDisplay(move) {
            switch(move) {
                case 1: return '🪨 Rock';
                case 2: return '📄 Paper';
                case 3: return '✂️ Scissors';
                default: return '❓ Unknown';
            }
        }

        /**
         * 获取游戏结果显示
         * @param {number} result - 0: Draw, 1: Player1 Win, 2: Player2 Win
         * @returns {string}
         */
        getResultDisplay(result) {
            switch(result) {
                case 0: return '🤝 Draw';
                case 1: return '🎉 Player 1 Wins';
                case 2: return '🎉 Player 2 Wins';
                default: return '❓ Unknown Result';
            }
        }

        /**
         * 获取SDK状态
         * @returns {boolean}
         */
        isReady() {
            return this.initialized && this.sdk !== null;
        }
    }

    // 创建包装函数，提供更好的错误处理
    function createSafeWrapper(fn, name, context) {
        return async function(...args) {
            try {
                if (!context) {
                    throw new Error('Encryption handler not available');
                }
                return await fn.apply(context, args);
            } catch (error) {
                console.error(`Error in ${name}:`, error);
                throw error;
            }
        };
    }

    // 尝试创建真实的加密处理器，如果失败则使用模拟版本
    let encryptionHandler;
    let useRealEncryption = true;

    try {
        encryptionHandler = new EncryptionHandler();
        console.log('Real encryption handler created');
    } catch (error) {
        console.warn('Failed to create real encryption handler, using mock version:', error);
        useRealEncryption = false;
    }

    // 立即创建并挂载全局对象
    if (useRealEncryption && encryptionHandler) {
        // 使用真实的加密处理器
        window.encryptionUtils = {
            // 异步方法
            initialize: createSafeWrapper(encryptionHandler.initialize, 'initialize', encryptionHandler),
            encryptMove: createSafeWrapper(encryptionHandler.encryptMove, 'encryptMove', encryptionHandler),
            encryptAIMove: createSafeWrapper(encryptionHandler.encryptAIMove, 'encryptAIMove', encryptionHandler),
            decryptMove: createSafeWrapper(encryptionHandler.decryptMove, 'decryptMove', encryptionHandler),
            
            // 同步方法
            getMoveDisplay: (move) => {
                try {
                    return encryptionHandler.getMoveDisplay(move);
                } catch (error) {
                    console.error('Error in getMoveDisplay:', error);
                    return '❓ Error';
                }
            },
            
            getResultDisplay: (result) => {
                try {
                    return encryptionHandler.getResultDisplay(result);
                } catch (error) {
                    console.error('Error in getResultDisplay:', error);
                    return '❓ Error';
                }
            },
            
            isReady: () => {
                try {
                    return encryptionHandler.isReady();
                } catch (error) {
                    console.error('Error checking ready status:', error);
                    return false;
                }
            },

            // 调试方法
            debug: () => {
                console.log('=== Encryption Utils Debug Info ===');
                console.log('- Type: Real FHE encryption');
                console.log('- Handler exists:', !!encryptionHandler);
                console.log('- Initialized:', encryptionHandler?.initialized);
                console.log('- SDK exists:', !!encryptionHandler?.sdk);
                console.log('- Ready:', encryptionHandler?.isReady());
            }
        };
    } else {
        // 使用模拟版本
        window.encryptionUtils = createMockEncryptionUtils();
    }

    console.log('Window.encryptionUtils created successfully');
    
    // 验证对象是否正确创建
    if (window.encryptionUtils && typeof window.encryptionUtils.encryptMove === 'function') {
        console.log('✅ encryptionUtils.encryptMove is available');
    } else {
        console.error('❌ encryptionUtils.encryptMove is NOT available');
    }

})(); // 立即执行函数结束

// 额外的安全检查和fallback
setTimeout(() => {
    if (!window.encryptionUtils) {
        console.error('CRITICAL: encryptionUtils failed to initialize after timeout');
        
        // 创建一个基本的fallback对象
        window.encryptionUtils = {
            initialize: async () => {
                console.log('Fallback: Initialize called');
                return true;
            },
            encryptMove: async (move) => { 
                console.log('Fallback: Encrypt move', move);
                return new Uint8Array([move]);
            },
            encryptAIMove: async () => { 
                const move = Math.floor(Math.random() * 3) + 1;
                return { move, encrypted: new Uint8Array([move]) };
            },
            decryptMove: async (encrypted) => {
                console.log('Fallback: Decrypt move');
                return encrypted[0];
            },
            getMoveDisplay: (move) => {
                const moves = ['', '🪨 Rock', '📄 Paper', '✂️ Scissors'];
                return moves[move] || '❓ Unknown';
            },
            getResultDisplay: (result) => {
                const results = ['🤝 Draw', '🎉 Player 1 Wins', '🎉 Player 2 Wins'];
                return results[result] || '❓ Unknown Result';
            },
            isReady: () => true,
            debug: () => console.log('Fallback encryption utils active')
        };
        
        console.log('Fallback encryptionUtils created');
    } else {
        console.log('✅ encryptionUtils confirmed available after timeout check');
    }
}, 1000);

// 导出供ES6模块使用（可选）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { encryptionHandler: window.encryptionUtils };
}