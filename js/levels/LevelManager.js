/**
 * 关卡管理器类
 * 负责管理所有关卡和关卡进度
 */
class LevelManager {
    constructor() {
        this.levels = [];
        this.currentLevel = null;
        this.currentLevelIndex = -1;
        this.totalLevels = 0;
        this.unlockedLevels = 1; // 默认解锁第一关
        this.totalStars = 0;
        this.totalScore = 0;
        
        // 初始化关卡
        this.initializeLevels();
        
        // 加载保存的进度
        this.loadProgress();
    }

    /**
     * 初始化关卡
     */
    initializeLevels() {
        // 使用模板创建默认关卡
        this.levels = LevelTemplates.createAllLevels();
        this.totalLevels = this.levels.length;
        
        // 确保第一关是解锁的
        if (this.levels.length > 0) {
            this.levels[0].isUnlocked = true;
        }
    }

    /**
     * 加载关卡进度
     */
    loadProgress() {
        try {
            const savedProgress = localStorage.getItem('angryBirdsProgress');
            if (savedProgress) {
                const progress = JSON.parse(savedProgress);
                this.unlockedLevels = progress.unlockedLevels || 1;
                this.totalStars = progress.totalStars || 0;
                this.totalScore = progress.totalScore || 0;
                
                // 恢复关卡数据
                if (progress.levelData) {
                    progress.levelData.forEach((levelData, index) => {
                        if (this.levels[index]) {
                            this.levels[index].deserialize(levelData);
                        }
                    });
                }
                
                // 更新解锁状态
                this.updateUnlockStatus();
            }
        } catch (error) {
            console.warn('Failed to load level progress:', error);
        }
    }

    /**
     * 保存关卡进度
     */
    saveProgress() {
        try {
            const progress = {
                unlockedLevels: this.unlockedLevels,
                totalStars: this.totalStars,
                totalScore: this.totalScore,
                levelData: this.levels.map(level => level.serialize())
            };
            
            localStorage.setItem('angryBirdsProgress', JSON.stringify(progress));
        } catch (error) {
            console.warn('Failed to save level progress:', error);
        }
    }

    /**
     * 更新解锁状态
     */
    updateUnlockStatus() {
        for (let i = 0; i < this.levels.length; i++) {
            this.levels[i].isUnlocked = i < this.unlockedLevels;
        }
    }

    /**
     * 获取指定关卡
     * @param {number} levelId - 关卡ID
     * @returns {Level|null} 关卡实例
     */
    getLevel(levelId) {
        return this.levels.find(level => level.id === levelId) || null;
    }

    /**
     * 获取指定索引的关卡
     * @param {number} index - 关卡索引
     * @returns {Level|null} 关卡实例
     */
    getLevelByIndex(index) {
        return this.levels[index] || null;
    }

    /**
     * 获取所有关卡
     * @returns {Array} 关卡数组
     */
    getAllLevels() {
        return this.levels;
    }

    /**
     * 开始指定关卡
     * @param {number} levelId - 关卡ID
     * @returns {boolean} 是否成功开始
     */
    startLevel(levelId) {
        const level = this.getLevel(levelId);
        if (!level || !level.isUnlocked) {
            return false;
        }
        
        this.currentLevel = level;
        this.currentLevelIndex = this.levels.indexOf(level);
        
        // 重置关卡状态
        level.reset();
        
        return true;
    }

    /**
     * 开始下一关
     * @returns {boolean} 是否有下一关
     */
    startNextLevel() {
        if (this.currentLevelIndex < this.levels.length - 1) {
            return this.startLevel(this.levels[this.currentLevelIndex + 1].id);
        }
        return false;
    }

    /**
     * 重新开始当前关卡
     * @returns {boolean} 是否成功重启
     */
    restartCurrentLevel() {
        if (this.currentLevel) {
            return this.startLevel(this.currentLevel.id);
        }
        return false;
    }

    /**
     * 完成关卡
     * @param {Object} gameState - 游戏状态
     * @returns {Object} 完成信息
     */
    completeLevel(gameState) {
        if (!this.currentLevel) {
            return { success: false, message: 'No current level' };
        }
        
        // 检查关卡完成情况
        const completion = this.currentLevel.checkLevelCompletion(gameState);
        
        if (completion.isComplete) {
            // 更新关卡数据
            this.currentLevel.updateLevelData(completion);
            
            // 解锁下一关
            if (this.currentLevelIndex === this.unlockedLevels - 1) {
                this.unlockedLevels = Math.min(this.unlockedLevels + 1, this.totalLevels);
                this.updateUnlockStatus();
            }
            
            // 更新总计数据
            this.updateTotalStats();
            
            // 保存进度
            this.saveProgress();
            
            return {
                success: true,
                levelId: this.currentLevel.id,
                stars: completion.stars,
                score: completion.score,
                isNewHighScore: completion.score > this.currentLevel.highScore - completion.score,
                nextLevelUnlocked: this.currentLevelIndex === this.unlockedLevels - 2
            };
        }
        
        return {
            success: false,
            message: 'Level objectives not completed',
            completion: completion
        };
    }

    /**
     * 更新总计统计
     */
    updateTotalStats() {
        this.totalStars = this.levels.reduce((sum, level) => sum + level.stars, 0);
        this.totalScore = this.levels.reduce((sum, level) => sum + level.highScore, 0);
    }

    /**
     * 获取当前关卡
     * @returns {Level|null} 当前关卡
     */
    getCurrentLevel() {
        return this.currentLevel;
    }

    /**
     * 获取当前关卡索引
     * @returns {number} 当前关卡索引
     */
    getCurrentLevelIndex() {
        return this.currentLevelIndex;
    }

    /**
     * 检查是否有下一关
     * @returns {boolean} 是否有下一关
     */
    hasNextLevel() {
        return this.currentLevelIndex < this.levels.length - 1;
    }

    /**
     * 获取解锁的关卡数量
     * @returns {number} 解锁的关卡数量
     */
    getUnlockedLevelsCount() {
        return this.unlockedLevels;
    }

    /**
     * 获取总星数
     * @returns {number} 总星数
     */
    getTotalStars() {
        return this.totalStars;
    }

    /**
     * 获取总分数
     * @returns {number} 总分数
     */
    getTotalScore() {
        return this.totalScore;
    }

    /**
     * 重置所有进度
     */
    resetProgress() {
        // 重置所有关卡
        this.levels.forEach((level, index) => {
            level.reset();
            level.isUnlocked = index === 0; // 只解锁第一关
        });
        
        // 重置管理器状态
        this.currentLevel = null;
        this.currentLevelIndex = -1;
        this.unlockedLevels = 1;
        this.totalStars = 0;
        this.totalScore = 0;
        
        // 清除保存的数据
        localStorage.removeItem('angryBirdsProgress');
    }

    /**
     * 添加自定义关卡
     * @param {Level} level - 关卡实例
     */
    addCustomLevel(level) {
        if (level instanceof Level) {
            // 确保ID唯一
            const maxId = Math.max(...this.levels.map(l => l.id), 0);
            level.id = maxId + 1;
            
            this.levels.push(level);
            this.totalLevels = this.levels.length;
        }
    }

    /**
     * 移除关卡
     * @param {number} levelId - 关卡ID
     * @returns {boolean} 是否成功移除
     */
    removeLevel(levelId) {
        const index = this.levels.findIndex(level => level.id === levelId);
        if (index > -1) {
            this.levels.splice(index, 1);
            this.totalLevels = this.levels.length;
            
            // 如果移除的是当前关卡，清空当前关卡
            if (this.currentLevel && this.currentLevel.id === levelId) {
                this.currentLevel = null;
                this.currentLevelIndex = -1;
            }
            
            return true;
        }
        return false;
    }

    /**
     * 导出关卡数据
     * @returns {string} JSON格式的关卡数据
     */
    exportLevels() {
        const exportData = {
            version: '1.0',
            timestamp: Date.now(),
            levels: this.levels.map(level => level.serialize()),
            progress: {
                unlockedLevels: this.unlockedLevels,
                totalStars: this.totalStars,
                totalScore: this.totalScore
            }
        };
        
        return JSON.stringify(exportData, null, 2);
    }

    /**
     * 导入关卡数据
     * @param {string} jsonData - JSON格式的关卡数据
     * @returns {boolean} 是否成功导入
     */
    importLevels(jsonData) {
        try {
            const importData = JSON.parse(jsonData);
            
            if (importData.levels && Array.isArray(importData.levels)) {
                // 清空现有关卡
                this.levels = [];
                
                // 导入关卡
                importData.levels.forEach(levelData => {
                    const level = new Level(levelData.id, levelData.name);
                    level.deserialize(levelData);
                    this.levels.push(level);
                });
                
                // 导入进度
                if (importData.progress) {
                    this.unlockedLevels = importData.progress.unlockedLevels || 1;
                    this.totalStars = importData.progress.totalStars || 0;
                    this.totalScore = importData.progress.totalScore || 0;
                }
                
                // 更新状态
                this.totalLevels = this.levels.length;
                this.updateUnlockStatus();
                this.saveProgress();
                
                return true;
            }
        } catch (error) {
            console.error('Failed to import levels:', error);
        }
        
        return false;
    }

    /**
     * 获取关卡统计信息
     * @returns {Object} 统计信息
     */
    getStatistics() {
        const completedLevels = this.levels.filter(level => level.stars > 0).length;
        const perfectLevels = this.levels.filter(level => level.stars === 3).length;
        const averageScore = completedLevels > 0 ? 
            Math.round(this.totalScore / completedLevels) : 0;
        
        return {
            totalLevels: this.totalLevels,
            completedLevels: completedLevels,
            perfectLevels: perfectLevels,
            unlockedLevels: this.unlockedLevels,
            totalStars: this.totalStars,
            totalScore: this.totalScore,
            averageScore: averageScore,
            completionRate: Math.round((completedLevels / this.totalLevels) * 100)
        };
    }
}