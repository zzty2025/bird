/**
 * 障碍物类
 * 愤怒的小鸟游戏中的可破坏物体
 */
class Obstacle extends GameObject {
    /**
     * 构造函数
     * @param {Vector2D} position - 初始位置
     * @param {string} obstacleType - 障碍物类型 ('wood', 'stone', 'ice', 'glass')
     * @param {Object} size - 尺寸 {width, height}
     */
    constructor(position, obstacleType = 'wood', size = { width: 40, height: 60 }) {
        super(position, 'Obstacle');
        this.obstacleType = obstacleType;
        this.width = size.width;
        this.height = size.height;
        this.health = 100;
        this.maxHealth = 100;
        this.isDestroyed = false;
        this.damageFlashTime = 0;
        this.shakeAmount = 0;
        
        // 根据障碍物类型设置属性
        this.setupObstacleProperties();
        
        // 设置物理属性
        this.setupPhysics();
        
        // 设置渲染属性
        this.setupRendering();
    }

    /**
     * 根据障碍物类型设置属性
     */
    setupObstacleProperties() {
        switch (this.obstacleType) {
            case 'wood':
                this.color = '#8B4513';
                this.mass = 1;
                this.health = 100;
                this.maxHealth = 100;
                this.restitution = 0.3;
                this.score = 100;
                this.destructionEffect = 'splinter';
                break;
                
            case 'stone':
                this.color = '#808080';
                this.mass = 3;
                this.health = 300;
                this.maxHealth = 300;
                this.restitution = 0.1;
                this.score = 200;
                this.destructionEffect = 'rubble';
                break;
                
            case 'ice':
                this.color = '#87CEEB';
                this.mass = 0.5;
                this.health = 50;
                this.maxHealth = 50;
                this.restitution = 0.6;
                this.score = 150;
                this.destructionEffect = 'shatter';
                break;
                
            case 'glass':
                this.color = '#B0E0E6';
                this.mass = 0.8;
                this.health = 80;
                this.maxHealth = 80;
                this.restitution = 0.4;
                this.score = 120;
                this.destructionEffect = 'shatter';
                break;
                
            default:
                this.color = '#8B4513';
                this.mass = 1;
                this.health = 100;
                this.maxHealth = 100;
                this.restitution = 0.3;
                this.score = 100;
                this.destructionEffect = 'splinter';
        }
    }

    /**
     * 设置物理属性
     */
    setupPhysics() {
        // 创建刚体
        this.rigidBody = new RigidBody(this.position, this.mass);
        this.rigidBody.restitution = this.restitution;
        this.rigidBody.drag = 0.02;
        
        // 创建碰撞体
        this.collider = new RectangleCollider(this.position, this.width, this.height, this.rigidBody);
    }

    /**
     * 设置渲染属性
     */
    setupRendering() {
        this.scale = new Vector2D(1, 1);
        this.opacity = 1;
        this.originalColor = this.color;
    }

    /**
     * 受到伤害
     * @param {number} damage - 伤害值
     */
    takeDamage(damage) {
        if (this.isDestroyed) {
            return;
        }
        
        this.health -= damage;
        this.damageFlashTime = 0.15; // 闪烁0.15秒
        
        // 触发摇晃效果
        this.shakeAmount = Math.min(damage / 100, 0.5);
        
        if (this.health <= 0) {
            this.destroy();
        }
        
        // 创建受击特效
        this.createHitEffect();
    }

    /**
     * 销毁障碍物
     */
    destroy() {
        if (this.isDestroyed) {
            return;
        }
        
        this.isDestroyed = true;
        
        // 创建破坏特效
        this.createDestructionEffect();
        
        // 添加分数
        if (window.game) {
            window.game.addScore(this.score);
        }
        
        // 创建碎片粒子效果
        this.createDebrisParticles();
        
        // 延迟销毁对象
        setTimeout(() => {
            super.destroy();
        }, 200);
    }

    /**
     * 创建受击特效
     */
    createHitEffect() {
        if (window.game && window.game.particleSystem) {
            const particleCount = 5;
            for (let i = 0; i < particleCount; i++) {
                const particle = {
                    position: this.position.clone(),
                    velocity: Vector2D.fromAngle(Math.random() * Math.PI * 2).multiply(Math.random() * 100 + 50),
                    life: 0.5,
                    color: this.color + '80'
                };
                window.game.particleSystem.addParticle(particle);
            }
        }
    }

    /**
     * 创建破坏特效
     */
    createDestructionEffect() {
        if (window.game && window.game.particleSystem) {
            const particleCount = this.destructionEffect === 'shatter' ? 20 : 15;
            for (let i = 0; i < particleCount; i++) {
                const velocity = Vector2D.fromAngle(Math.random() * Math.PI * 2)
                    .multiply(Math.random() * 400 + 100);
                
                const particle = {
                    position: this.position.clone(),
                    velocity: velocity,
                    life: 1.5,
                    color: this.color,
                    size: Math.random() * 8 + 4,
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 20
                };
                
                window.game.particleSystem.addParticle(particle);
            }
        }
    }

    /**
     * 创建碎片粒子效果
     */
    createDebrisParticles() {
        if (window.game && window.game.particleSystem) {
            const debrisCount = 8;
            for (let i = 0; i < debrisCount; i++) {
                const debris = {
                    position: this.position.clone(),
                    velocity: Vector2D.fromAngle(Math.random() * Math.PI * 2).multiply(Math.random() * 300 + 100),
                    life: 2.0,
                    color: this.originalColor,
                    size: Math.random() * 10 + 5,
                    isDebris: true
                };
                window.game.particleSystem.addParticle(debris);
            }
        }
    }

    /**
     * 更新对象
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime) {
        super.update(deltaTime);
        
        // 更新伤害闪烁
        if (this.damageFlashTime > 0) {
            this.damageFlashTime -= deltaTime;
            this.color = this.damageFlashTime > 0 ? '#FF0000' : this.originalColor;
        }
        
        // 更新摇晃效果
        if (this.shakeAmount > 0) {
            this.shakeAmount -= deltaTime * 2;
            if (this.shakeAmount < 0) {
                this.shakeAmount = 0;
            }
        }
        
        // 检查是否掉出屏幕
        if (this.position.y > 700) {
            this.destroy();
        }
    }

    /**
     * 渲染对象
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    render(ctx) {
        if (!this.visible || this.isDestroyed) {
            return;
        }

        ctx.save();
        
        // 应用摇晃效果
        if (this.shakeAmount > 0) {
            const shakeX = (Math.random() - 0.5) * this.shakeAmount * 10;
            const shakeY = (Math.random() - 0.5) * this.shakeAmount * 10;
            ctx.translate(shakeX, shakeY);
        }
        
        // 渲染障碍物本体
        this.renderObstacle(ctx);
        
        // 渲染血条
        this.renderHealthBar(ctx);
        
        // 渲染纹理
        this.renderTexture(ctx);
        
        ctx.restore();
    }

    /**
     * 渲染障碍物
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderObstacle(ctx) {
        // 设置样式
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // 绘制矩形主体
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);
        
        // 绘制边角装饰
        this.renderCornerDecorations(ctx);
    }

    /**
     * 渲染边角装饰
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderCornerDecorations(ctx) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        
        const cornerSize = 8;
        
        // 左上角
        ctx.beginPath();
        ctx.moveTo(-this.width / 2, -this.height / 2 + cornerSize);
        ctx.lineTo(-this.width / 2, -this.height / 2);
        ctx.lineTo(-this.width / 2 + cornerSize, -this.height / 2);
        ctx.stroke();
        
        // 右上角
        ctx.beginPath();
        ctx.moveTo(this.width / 2 - cornerSize, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 2 + cornerSize);
        ctx.stroke();
        
        // 左下角
        ctx.beginPath();
        ctx.moveTo(-this.width / 2, this.height / 2 - cornerSize);
        ctx.lineTo(-this.width / 2, this.height / 2);
        ctx.lineTo(-this.width / 2 + cornerSize, this.height / 2);
        ctx.stroke();
        
        // 右下角
        ctx.beginPath();
        ctx.moveTo(this.width / 2 - cornerSize, this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 2, this.height / 2 - cornerSize);
        ctx.stroke();
    }

    /**
     * 渲染血条
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderHealthBar(ctx) {
        if (this.health >= this.maxHealth) {
            return;
        }
        
        const barWidth = this.width;
        const barHeight = 4;
        const barY = -this.height / 2 - 10;
        
        // 背景
        ctx.fillStyle = '#000000';
        ctx.fillRect(-barWidth / 2, barY, barWidth, barHeight);
        
        // 血量
        const healthPercent = this.health / this.maxHealth;
        const healthColor = healthPercent > 0.5 ? '#00FF00' : 
                           healthPercent > 0.25 ? '#FFFF00' : '#FF0000';
        
        ctx.fillStyle = healthColor;
        ctx.fillRect(-barWidth / 2, barY, barWidth * healthPercent, barHeight);
        
        // 边框
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(-barWidth / 2, barY, barWidth, barHeight);
    }

    /**
     * 渲染纹理
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderTexture(ctx) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        
        switch (this.obstacleType) {
            case 'wood':
                this.renderWoodTexture(ctx);
                break;
            case 'stone':
                this.renderStoneTexture(ctx);
                break;
            case 'ice':
                this.renderIceTexture(ctx);
                break;
            case 'glass':
                this.renderGlassTexture(ctx);
                break;
        }
        
        ctx.restore();
    }

    /**
     * 渲染木头纹理
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderWoodTexture(ctx) {
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        
        // 绘制木纹
        for (let i = -this.height / 2; i < this.height / 2; i += 8) {
            ctx.beginPath();
            ctx.moveTo(-this.width / 2, i);
            ctx.lineTo(this.width / 2, i + 2);
            ctx.stroke();
        }
    }

    /**
     * 渲染石头纹理
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderStoneTexture(ctx) {
        ctx.fillStyle = '#696969';
        
        // 绘制石斑
        for (let i = 0; i < 5; i++) {
            const x = (Math.random() - 0.5) * this.width;
            const y = (Math.random() - 0.5) * this.height;
            const size = Math.random() * 5 + 2;
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /**
     * 渲染冰块纹理
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderIceTexture(ctx) {
        ctx.strokeStyle = '#B0E0E6';
        ctx.lineWidth = 2;
        
        // 绘制冰裂纹
        ctx.beginPath();
        ctx.moveTo(-this.width / 4, -this.height / 2);
        ctx.lineTo(0, 0);
        ctx.lineTo(this.width / 4, this.height / 2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width / 4, -this.height / 2);
        ctx.lineTo(0, 0);
        ctx.lineTo(-this.width / 4, this.height / 2);
        ctx.stroke();
    }

    /**
     * 渲染玻璃纹理
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderGlassTexture(ctx) {
        ctx.strokeStyle = '#E0FFFF';
        ctx.lineWidth = 1;
        
        // 绘制玻璃反光
        ctx.beginPath();
        ctx.moveTo(-this.width / 2, -this.height / 2);
        ctx.lineTo(-this.width / 4, -this.height / 4);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(this.width / 2, -this.height / 2);
        ctx.lineTo(this.width / 4, -this.height / 4);
        ctx.stroke();
    }

    /**
     * 处理碰撞
     * @param {GameObject} other - 碰撞对象
     * @param {Object} collisionInfo - 碰撞信息
     */
    onCollisionEnter(other, collisionInfo) {
        if (other.type === 'Bird') {
            // 根据碰撞力度计算伤害
            const impactForce = other.rigidBody.velocity.magnitude();
            const damage = Math.min(impactForce * 0.3, this.maxHealth);
            this.takeDamage(damage);
        } else if (other.type === 'Obstacle') {
            // 被其他障碍物撞击
            const impactForce = other.rigidBody.velocity.magnitude();
            if (impactForce > 50) {
                const damage = Math.min(impactForce * 0.1, 20);
                this.takeDamage(damage);
            }
        }
    }

    /**
     * 序列化障碍物
     * @returns {Object} 序列化数据
     */
    serialize() {
        const data = super.serialize();
        data.obstacleType = this.obstacleType;
        data.width = this.width;
        data.height = this.height;
        data.health = this.health;
        data.maxHealth = this.maxHealth;
        return data;
    }

    /**
     * 反序列化障碍物
     * @param {Object} data - 序列化数据
     */
    deserialize(data) {
        super.deserialize(data);
        this.obstacleType = data.obstacleType || 'wood';
        this.width = data.width || 40;
        this.height = data.height || 60;
        this.health = data.health || 100;
        this.maxHealth = data.maxHealth || 100;
        this.setupObstacleProperties();
        this.setupPhysics();
        this.setupRendering();
    }
}