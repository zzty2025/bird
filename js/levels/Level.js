/**
 * 关卡类
 * 定义单个关卡的数据和逻辑
 */
class Level {
    /**
     * 构造函数
     * @param {number} id - 关卡ID
     * @param {string} name - 关卡名称
     * @param {Object} data - 关卡数据
     */
    constructor(id, name, data = {}) {
        this.id = id;
        this.name = name;
        this.description = data.description || '';
        this.stars = 0; // 获得的星数
        this.score = 0; // 得分
        this.highScore = data.highScore || 0;
        this.isUnlocked = data.isUnlocked !== false;
        this.birds = [];
        this.pigs = [];
        this.obstacles = [];
        this.ground = null;
        this.background = data.background || 'sky';
        this.gravity = data.gravity || 500;
        this.windForce = data.windForce || 0;
        this.timeLimit = data.timeLimit || 0; // 0表示无时间限制
        this.parScore = data.parScore || 10000; // 标准分数
        this.birdTypes = data.birdTypes || ['red', 'red', 'red']; // 可用的小鸟类型
        
        // 关卡目标
        this.objectives = {
            destroyAllPigs: data.destroyAllPigs !== false,
            scoreTarget: data.scoreTarget || 0,
            timeLimit: data.timeLimit || 0,
            birdLimit: data.birdLimit || this.birdTypes.length
        };
        
        // 解析关卡数据
        this.parseLevelData(data);
    }

    /**
     * 解析关卡数据
     * @param {Object} data - 关卡数据
     */
    parseLevelData(data) {
        // 解析小鸟数据
        if (data.birds) {
            this.birds = data.birds.map(birdData => ({
                type: birdData.type || 'red',
                position: new Vector2D(birdData.x || 100, birdData.y || 400),
                rotation: birdData.rotation || 0
            }));
        }
        
        // 解析猪数据
        if (data.pigs) {
            this.pigs = data.pigs.map(pigData => ({
                type: pigData.type || 'normal',
                position: new Vector2D(pigData.x, pigData.y),
                rotation: pigData.rotation || 0
            }));
        }
        
        // 解析障碍物数据
        if (data.obstacles) {
            this.obstacles = data.obstacles.map(obstacleData => ({
                type: obstacleData.type || 'wood',
                position: new Vector2D(obstacleData.x, obstacleData.y),
                size: {
                    width: obstacleData.width || 40,
                    height: obstacleData.height || 60
                },
                rotation: obstacleData.rotation || 0
            }));
        }
        
        // 解析地面数据
        if (data.ground) {
            this.ground = {
                y: data.ground.y || 550,
                height: data.ground.height || 50,
                texture: data.ground.texture || 'grass'
            };
        }
    }

    /**
     * 创建游戏对象
     * @returns {Object} 包含所有游戏对象的集合
     */
    createGameObjects() {
        const objects = {
            birds: [],
            pigs: [],
            obstacles: [],
            ground: null
        };
        
        // 创建小鸟
        this.birds.forEach((birdData, index) => {
            const bird = new Bird(birdData.position, birdData.type);
            bird.setRotation(birdData.rotation);
            objects.birds.push(bird);
        });
        
        // 创建猪
        this.pigs.forEach(pigData => {
            const pig = new Pig(pigData.position, pigData.type);
            pig.setRotation(pigData.rotation);
            objects.pigs.push(pig);
        });
        
        // 创建障碍物
        this.obstacles.forEach(obstacleData => {
            const obstacle = new Obstacle(
                obstacleData.position,
                obstacleData.type,
                obstacleData.size
            );
            obstacle.setRotation(obstacleData.rotation);
            objects.obstacles.push(obstacle);
        });
        
        // 创建地面
        if (this.ground) {
            objects.ground = {
                y: this.ground.y,
                height: this.ground.height,
                texture: this.ground.texture
            };
        }
        
        return objects;
    }

    /**
     * 检查关卡是否完成
     * @param {Object} gameState - 当前游戏状态
     * @returns {Object} 完成状态信息
     */
    checkLevelCompletion(gameState) {
        const completion = {
            isComplete: false,
            stars: 0,
            score: gameState.score || 0,
            timeUsed: gameState.timeUsed || 0,
            birdsUsed: gameState.birdsUsed || 0,
            objectives: {}
        };
        
        // 检查目标完成情况
        let objectivesCompleted = 0;
        let totalObjectives = 0;
        
        // 检查消灭所有猪的目标
        if (this.objectives.destroyAllPigs) {
            totalObjectives++;
            const pigsRemaining = gameState.pigs ? gameState.pigs.filter(pig => !pig.isDead).length : 0;
            if (pigsRemaining === 0) {
                completion.objectives.destroyAllPigs = true;
                objectivesCompleted++;
            } else {
                completion.objectives.destroyAllPigs = false;
            }
        }
        
        // 检查分数目标
        if (this.objectives.scoreTarget > 0) {
            totalObjectives++;
            if (completion.score >= this.objectives.scoreTarget) {
                completion.objectives.scoreTarget = true;
                objectivesCompleted++;
            } else {
                completion.objectives.scoreTarget = false;
            }
        }
        
        // 检查时间限制
        if (this.objectives.timeLimit > 0) {
            totalObjectives++;
            if (completion.timeUsed <= this.objectives.timeLimit) {
                completion.objectives.timeLimit = true;
                objectivesCompleted++;
            } else {
                completion.objectives.timeLimit = false;
            }
        }
        
        // 检查小鸟使用限制
        if (this.objectives.birdLimit > 0) {
            totalObjectives++;
            if (completion.birdsUsed <= this.objectives.birdLimit) {
                completion.objectives.birdLimit = true;
                objectivesCompleted++;
            } else {
                completion.objectives.birdLimit = false;
            }
        }
        
        // 计算星数
        completion.stars = this.calculateStars(completion.score, completion.birdsUsed, completion.timeUsed);
        
        // 判断是否完成
        completion.isComplete = objectivesCompleted > 0; // 至少完成一个目标
        
        return completion;
    }

    /**
     * 计算星数
     * @param {number} score - 得分
     * @param {number} birdsUsed - 使用的小鸟数量
     * @param {number} timeUsed - 使用的时间
     * @returns {number} 星数 (1-3)
     */
    calculateStars(score, birdsUsed, timeUsed) {
        let stars = 1; // 至少1星
        
        // 基于分数的星数
        if (score >= this.parScore) {
            stars = 2;
        }
        if (score >= this.parScore * 1.5) {
            stars = 3;
        }
        
        // 基于小鸟使用效率的加成
        const birdEfficiency = this.birdTypes.length - birdsUsed;
        if (birdEfficiency >= 2 && stars < 3) {
            stars++;
        }
        
        // 基于时间的加成（如果有时间限制）
        if (this.timeLimit > 0) {
            const timeEfficiency = 1 - (timeUsed / this.timeLimit);
            if (timeEfficiency > 0.5 && stars < 3) {
                stars++;
            }
        }
        
        return Math.min(stars, 3);
    }

    /**
     * 更新关卡数据
     * @param {Object} completion - 完成状态
     */
    updateLevelData(completion) {
        this.score = completion.score;
        this.stars = completion.stars;
        
        if (completion.score > this.highScore) {
            this.highScore = completion.score;
        }
    }

    /**
     * 重置关卡
     */
    reset() {
        this.score = 0;
        this.stars = 0;
        // 其他状态会在游戏管理器中重置
    }

    /**
     * 序列化关卡
     * @returns {Object} 序列化数据
     */
    serialize() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            stars: this.stars,
            score: this.score,
            highScore: this.highScore,
            isUnlocked: this.isUnlocked,
            birds: this.birds,
            pigs: this.pigs,
            obstacles: this.obstacles,
            ground: this.ground,
            background: this.background,
            gravity: this.gravity,
            windForce: this.windForce,
            timeLimit: this.timeLimit,
            parScore: this.parScore,
            birdTypes: this.birdTypes,
            objectives: this.objectives
        };
    }

    /**
     * 反序列化关卡
     * @param {Object} data - 序列化数据
     */
    deserialize(data) {
        this.id = data.id || this.id;
        this.name = data.name || this.name;
        this.description = data.description || this.description;
        this.stars = data.stars || 0;
        this.score = data.score || 0;
        this.highScore = data.highScore || 0;
        this.isUnlocked = data.isUnlocked !== false;
        this.birds = data.birds || [];
        this.pigs = data.pigs || [];
        this.obstacles = data.obstacles || [];
        this.ground = data.ground || null;
        this.background = data.background || 'sky';
        this.gravity = data.gravity || 500;
        this.windForce = data.windForce || 0;
        this.timeLimit = data.timeLimit || 0;
        this.parScore = data.parScore || 10000;
        this.birdTypes = data.birdTypes || ['red', 'red', 'red'];
        this.objectives = data.objectives || {};
    }
}

/**
 * 关卡数据模板
 */
class LevelTemplates {
    /**
     * 创建第一关（教程关）
     * @returns {Level} 第一关实例
     */
    static createLevel1() {
        const data = {
            description: '学习基本操作，消灭所有猪！',
            background: 'sky',
            gravity: 500,
            birdTypes: ['red'],
            birds: [
                { x: 100, y: 400, type: 'red' }
            ],
            pigs: [
                { x: 800, y: 500, type: 'normal' }
            ],
            obstacles: [],
            ground: {
                y: 550,
                height: 50,
                texture: 'grass'
            },
            parScore: 5000,
            objectives: {
                destroyAllPigs: true,
                scoreTarget: 0,
                timeLimit: 0,
                birdLimit: 1
            }
        };
        
        return new Level(1, '第一关', data);
    }

    /**
     * 创建第二关
     * @returns {Level} 第二关实例
     */
    static createLevel2() {
        const data = {
            description: '使用不同的小鸟消灭猪群！',
            background: 'sky',
            gravity: 500,
            birdTypes: ['red', 'yellow'],
            birds: [
                { x: 100, y: 400, type: 'red' },
                { x: 100, y: 450, type: 'yellow' }
            ],
            pigs: [
                { x: 800, y: 500, type: 'normal' },
                { x: 900, y: 500, type: 'normal' }
            ],
            obstacles: [
                { x: 750, y: 520, type: 'wood', width: 40, height: 30 },
                { x: 950, y: 520, type: 'wood', width: 40, height: 30 }
            ],
            ground: {
                y: 550,
                height: 50,
                texture: 'grass'
            },
            parScore: 8000,
            objectives: {
                destroyAllPigs: true,
                scoreTarget: 0,
                timeLimit: 0,
                birdLimit: 2
            }
        };
        
        return new Level(2, '第二关', data);
    }

    /**
     * 创建第三关（城堡关）
     * @returns {Level} 第三关实例
     */
    static createLevel3() {
        const data = {
            description: '攻破猪的城堡！',
            background: 'sky',
            gravity: 500,
            birdTypes: ['red', 'yellow', 'blue'],
            birds: [
                { x: 100, y: 400, type: 'red' },
                { x: 100, y: 450, type: 'yellow' },
                { x: 100, y: 500, type: 'blue' }
            ],
            pigs: [
                { x: 800, y: 450, type: 'helmet' },
                { x: 900, y: 500, type: 'normal' },
                { x: 850, y: 400, type: 'normal' }
            ],
            obstacles: [
                // 城墙
                { x: 750, y: 480, type: 'stone', width: 30, height: 70 },
                { x: 950, y: 480, type: 'stone', width: 30, height: 70 },
                { x: 750, y: 430, type: 'wood', width: 230, height: 20 },
                { x: 750, y: 380, type: 'wood', width: 230, height: 20 },
                // 支柱
                { x: 800, y: 520, type: 'wood', width: 40, height: 30 },
                { x: 900, y: 520, type: 'wood', width: 40, height: 30 }
            ],
            ground: {
                y: 550,
                height: 50,
                texture: 'grass'
            },
            parScore: 12000,
            objectives: {
                destroyAllPigs: true,
                scoreTarget: 0,
                timeLimit: 0,
                birdLimit: 3
            }
        };
        
        return new Level(3, '城堡攻防', data);
    }

    /**
     * 创建所有默认关卡
     * @returns {Array} 关卡数组
     */
    static createAllLevels() {
        return [
            this.createLevel1(),
            this.createLevel2(),
            this.createLevel3()
        ];
    }
}