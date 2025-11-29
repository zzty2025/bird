/**
 * 主入口文件
 * 等待DOM加载完成后初始化游戏
 */

// 确保所有脚本都加载完成
document.addEventListener('DOMContentLoaded', () => {
    console.log('愤怒的小鸟游戏启动中...');
    
    // 检查浏览器兼容性
    if (!checkBrowserCompatibility()) {
        showCompatibilityError();
        return;
    }
    
    // 初始化游戏
    try {
        window.game = new Game();
        console.log('游戏初始化完成！');
    } catch (error) {
        console.error('游戏初始化失败:', error);
        showInitializationError(error);
    }
});

/**
 * 检查浏览器兼容性
 * @returns {boolean} 是否兼容
 */
function checkBrowserCompatibility() {
    // 检查必要的API支持
    const requiredFeatures = [
        'requestAnimationFrame',
        'localStorage',
        'AudioContext',
        'CanvasRenderingContext2D'
    ];
    
    for (const feature of requiredFeatures) {
        if (!window[feature] && !document.createElement('canvas').getContext) {
            console.error(`浏览器不支持 ${feature}`);
            return false;
        }
    }
    
    // 检查Canvas支持
    const canvas = document.createElement('canvas');
    if (!canvas || !canvas.getContext) {
        console.error('浏览器不支持Canvas');
        return false;
    }
    
    return true;
}

/**
 * 显示兼容性错误
 */
function showCompatibilityError() {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: #f44336;
        color: white;
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: Arial, sans-serif;
        font-size: 18px;
        text-align: center;
        z-index: 9999;
    `;
    
    errorDiv.innerHTML = `
        <div>
            <h1>浏览器不兼容</h1>
            <p>您的浏览器不支持运行此游戏所需的功能。</p>
            <p>请使用最新版本的 Chrome、Firefox、Safari 或 Edge 浏览器。</p>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
}

/**
 * 显示初始化错误
 * @param {Error} error - 错误对象
 */
function showInitializationError(error) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #ff9800;
        color: white;
        padding: 20px;
        border-radius: 10px;
        font-family: Arial, sans-serif;
        font-size: 16px;
        text-align: center;
        z-index: 9999;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    `;
    
    errorDiv.innerHTML = `
        <h3>游戏初始化失败</h3>
        <p>抱歉，游戏无法正常启动。</p>
        <p>错误信息: ${error.message}</p>
        <button onclick="location.reload()" style="
            margin-top: 10px;
            padding: 8px 16px;
            background: white;
            color: #ff9800;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
        ">重新加载</button>
    `;
    
    document.body.appendChild(errorDiv);
}

/**
 * 全局错误处理
 */
window.addEventListener('error', (event) => {
    console.error('全局错误:', event.error);
});

/**
 * 未处理的Promise拒绝
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise拒绝:', event.reason);
});

/**
 * 防止右键菜单
 */
document.addEventListener('contextmenu', (event) => {
    event.preventDefault();
});

/**
 * 防止选择文本
 */
document.addEventListener('selectstart', (event) => {
    if (event.target.tagName !== 'INPUT' && event.target.tagName !== 'TEXTAREA') {
        event.preventDefault();
    }
});

/**
 * 防止拖拽
 */
document.addEventListener('dragstart', (event) => {
    event.preventDefault();
});

/**
 * 页面可见性变化处理
 */
document.addEventListener('visibilitychange', () => {
    if (window.game) {
        if (document.hidden) {
            // 页面隐藏时暂停游戏
            if (window.game.gameState === 'playing') {
                window.game.togglePause();
            }
        }
    }
});

/**
 * 窗口失焦处理
 */
window.addEventListener('blur', () => {
    if (window.game) {
        // 窗口失焦时暂停游戏
        if (window.game.gameState === 'playing') {
            window.game.togglePause();
        }
    }
});

/**
 * 性能监控
 */
if (window.performance && window.performance.memory) {
    setInterval(() => {
        const memoryInfo = window.performance.memory;
        const memoryUsage = {
            used: Math.round(memoryInfo.usedJSHeapSize / 1048576), // MB
            total: Math.round(memoryInfo.totalJSHeapSize / 1048576), // MB
            limit: Math.round(memoryInfo.jsHeapSizeLimit / 1048576) // MB
        };
        
        // 如果内存使用超过80%，显示警告
        if (memoryUsage.used / memoryUsage.limit > 0.8) {
            console.warn('内存使用过高:', memoryUsage);
        }
    }, 30000); // 每30秒检查一次
}

/**
 * 游戏快捷键说明
 */
const GAME_CONTROLS = {
    '鼠标左键': '拖拽弹弓发射小鸟',
    '空格键': '使用小鸟特殊技能',
    'ESC': '返回主菜单/暂停',
    'R': '重新开始关卡',
    'D': '显示调试信息',
    'P': '暂停/继续游戏'
};

/**
 * 在控制台输出游戏信息
 */
console.log(`
╔══════════════════════════════════════════════════════════════╗
║                        愤怒的小鸟                              ║
║                     Angry Birds Game                          ║
╠══════════════════════════════════════════════════════════════╣
║ 版本: 1.0.0                                                   ║
║ 作者: AI Assistant                                             ║
║ 技术: HTML5 Canvas, JavaScript, Web Audio API                 ║
╠══════════════════════════════════════════════════════════════╣
║ 游戏控制:                                                      ║
${Object.entries(GAME_CONTROLS).map(([key, value]) => 
    `║ ${key.padEnd(12)} ${value.padEnd(45)} ║`
).join('\n')}
╚══════════════════════════════════════════════════════════════╝
`);