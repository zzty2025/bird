/**
 * 猪类
 * 愤怒的小鸟游戏中的敌人
 */
class Pig extends GameObject {
    /**
     * 构造函数
     * @param {Vector2D} position - 初始位置
     * @param {string} pigType - 猪的类型 ('normal', 'helmet', 'king')
     */
    constructor(position, pigType = 'normal') {
        super(position, 'Pig');
        this.pigType = pigType;
        this.radius = 25;
        this.health = 100;
        this.maxHealth = 100;
        this.isDead = false;
        this.damageFlashTime = 0;
        this.wobbleAnimation = 0;
        
        // 根据猪类型设置属性
        this.setupPigProperties();
        
        // 设置物理属性
        this.setupPhysics();
        
        // 设置渲染属性
        this.setupRendering();
    }

    /**
     * 根据猪类型设置属性
     */
    setupPigProperties() {
        switch (this.pigType) {
            case 'normal':
                this.color = '#90EE90';
                this.mass = 0.8;
                this.health = 100;
                this.maxHealth = 100;
                this.radius = 25;
                this.score = 1000;
                break;
                
            case 'helmet':
                this.color = '#98FB98';
                this.mass = 1.2;
                this.health = 150;
                this.maxHealth = 150;
                this.radius = 28;
                this.score = 2000;
                this.hasHelmet = true;
                break;
                
            case 'king':
                this.color = '#228B22';
                this.mass = 2;
                this.health = 300;
                this.maxHealth = 300;
                this.radius = 35;
                this.score = 5000;
                this.hasCrown = true;
                break;
                
            default:
                this.color = '#90EE90';
                this.mass = 0.8;
                this.health = 100;
                this.maxHealth = 100;
                this.radius = 25;
                this.score = 1000;
        }
    }

    /**
     * 设置物理属性
     */
    setupPhysics() {
        // 创建刚体
        this.rigidBody = new RigidBody(this.position, this.mass);
        this.rigidBody.restitution = 0.4; // 较低的弹性
        this.rigidBody.drag = 0.03; // 较高的空气阻力
        
        // 创建碰撞体
        this.collider = new CircleCollider(this.position, this.radius, this.rigidBody);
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
        if (this.isDead) {
            return;
        }
        
        this.health -= damage;
        this.damageFlashTime = 0.2; // 闪烁0.2秒
        
        // 触发摇晃动画
        this.wobbleAnimation = 0.5;
        
        if (this.health <= 0) {
            this.die();
        }
        
        // 创建受击特效
        this.createHitEffect();
    }

    /**
     * 死亡
     */
    die() {
        if (this.isDead) {
            return;
        }
        
        this.isDead = true;
        
        // 创建死亡特效
        this.createDeathEffect();
        
        // 添加分数
        if (window.game) {
            window.game.addScore(this.score);
        }
        
        // 创建羽毛粒子效果
        this.createFeatherParticles();
        
        // 延迟销毁对象
        setTimeout(() => {
            this.destroy();
        }, 500);
    }

    /**
     * 创建受击特效
     */
    createHitEffect() {
        if (window.game && window.game.particleSystem) {
            for (let i = 0; i < 8; i++) {
                const particle = {
                    position: this.position.clone(),
                    velocity: Vector2D.fromAngle(Math.random() * Math.PI * 2).multiply(Math.random() * 150 + 50),
                    life: 0.8,
                    color: '#FF000080'
                };
                window.game.particleSystem.addParticle(particle);
            }
        }
    }

    /**
     * 创建死亡特效
     */
    createDeathEffect() {
        if (window.game && window.game.particleSystem) {
            for (let i = 0; i < 15; i++) {
                const particle = {
                    position: this.position.clone(),
                    velocity: Vector2D.fromAngle(Math.random() * Math.PI * 2).multiply(Math.random() * 300 + 100),
                    life: 1.5,
                    color: this.color
                };
                window.game.particleSystem.addParticle(particle);
            }
        }
    }

    /**
     * 创建羽毛粒子效果
     */
    createFeatherParticles() {
        if (window.game && window.game.particleSystem) {
            for (let i = 0; i < 10; i++) {
                const feather = {
                    position: this.position.clone(),
                    velocity: Vector2D.fromAngle(Math.random() * Math.PI * 2).multiply(Math.random() * 200),
                    life: 2.0,
                    color: '#FFFFFF',
                    size: Math.random() * 5 + 3,
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 10
                };
                window.game.particleSystem.addParticle(feather);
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
        
        // 更新摇晃动画
        if (this.wobbleAnimation > 0) {
            this.wobbleAnimation -= deltaTime;
            const wobbleAmount = Math.sin(this.wobbleAnimation * 20) * this.wobbleAnimation * 0.1;
            this.rotation = wobbleAmount;
        }
        
        // 检查是否掉出屏幕
        if (this.position.y > 700) {
            this.die();
        }
    }

    /**
     * 渲染对象
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    render(ctx) {
        if (!this.visible || this.isDead) {
            return;
        }

        ctx.save();
        
        // 渲染猪本体
        this.renderPig(ctx);
        
        // 渲染装备
        this.renderEquipment(ctx);
        
        // 渲染血条
        this.renderHealthBar(ctx);
        
        ctx.restore();
    }

    /**
     * 渲染猪
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderPig(ctx) {
        // 设置样式
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // 绘制身体（圆形）
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 绘制鼻子
        this.renderSnout(ctx);
        
        // 绘制眼睛
        this.renderEyes(ctx);
        
        // 绘制耳朵
        this.renderEars(ctx);
    }

    /**
     * 渲染鼻子
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderSnout(ctx) {
        ctx.fillStyle = '#FFB6C1';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        
        // 鼻子椭圆
        ctx.beginPath();
        ctx.ellipse(0, this.radius * 0.3, this.radius * 0.3, this.radius * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 鼻孔
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(-this.radius * 0.1, this.radius * 0.3, this.radius * 0.05, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.radius * 0.1, this.radius * 0.3, this.radius * 0.05, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 渲染眼睛
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderEyes(ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        
        // 左眼
        ctx.beginPath();
        ctx.arc(-this.radius * 0.3, -this.radius * 0.2, this.radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 右眼
        ctx.beginPath();
        ctx.arc(this.radius * 0.3, -this.radius * 0.2, this.radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 瞳孔
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(-this.radius * 0.3, -this.radius * 0.2, this.radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.radius * 0.3, -this.radius * 0.2, this.radius * 0.08, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 渲染耳朵
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderEars(ctx) {
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // 左耳
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.7, -this.radius * 0.5);
        ctx.lineTo(-this.radius * 0.5, -this.radius * 0.9);
        ctx.lineTo(-this.radius * 0.3, -this.radius * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 右耳
        ctx.beginPath();
        ctx.moveTo(this.radius * 0.7, -this.radius * 0.5);
        ctx.lineTo(this.radius * 0.5, -this.radius * 0.9);
        ctx.lineTo(this.radius * 0.3, -this.radius * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    /**
     * 渲染装备
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderEquipment(ctx) {
        if (this.hasHelmet) {
            this.renderHelmet(ctx);
        }
        
        if (this.hasCrown) {
            this.renderCrown(ctx);
        }
    }

    /**
     * 渲染头盔
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderHelmet(ctx) {
        ctx.fillStyle = '#808080';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // 头盔主体
        ctx.beginPath();
        ctx.arc(0, -this.radius * 0.3, this.radius * 0.8, Math.PI, 0);
        ctx.lineTo(this.radius * 0.8, 0);
        ctx.lineTo(-this.radius * 0.8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 头盔装饰
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, -this.radius * 0.5, this.radius * 0.15, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 渲染皇冠
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderCrown(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // 皇冠主体
        ctx.beginPath();
        ctx.moveTo(-this.radius * 0.6, -this.radius * 0.8);
        ctx.lineTo(-this.radius * 0.6, -this.radius * 1.2);
        ctx.lineTo(-this.radius * 0.3, -this.radius * 0.9);
        ctx.lineTo(0, -this.radius * 1.3);
        ctx.lineTo(this.radius * 0.3, -this.radius * 0.9);
        ctx.lineTo(this.radius * 0.6, -this.radius * 1.2);
        ctx.lineTo(this.radius * 0.6, -this.radius * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 皇冠宝石
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(0, -this.radius * 1.0, this.radius * 0.1, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 渲染血条
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderHealthBar(ctx) {
        if (this.health >= this.maxHealth) {
            return;
        }
        
        const barWidth = this.radius * 2;
        const barHeight = 6;
        const barY = -this.radius - 15;
        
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
     * 处理碰撞
     * @param {GameObject} other - 碰撞对象
     * @param {Object} collisionInfo - 碰撞信息
     */
    onCollisionEnter(other, collisionInfo) {
        if (other.type === 'Bird') {
            // 根据碰撞力度计算伤害
            const impactForce = other.rigidBody.velocity.magnitude();
            const damage = Math.min(impactForce * 0.5, 50);
            this.takeDamage(damage);
        } else if (other.type === 'Obstacle') {
            // 被障碍物砸到
            const impactForce = other.rigidBody.velocity.magnitude();
            if (impactForce > 100) {
                const damage = Math.min(impactForce * 0.2, 30);
                this.takeDamage(damage);
            }
        }
    }

    /**
     * 序列化猪
     * @returns {Object} 序列化数据
     */
    serialize() {
        const data = super.serialize();
        data.pigType = this.pigType;
        data.health = this.health;
        data.maxHealth = this.maxHealth;
        return data;
    }

    /**
     * 反序列化猪
     * @param {Object} data - 序列化数据
     */
    deserialize(data) {
        super.deserialize(data);
        this.pigType = data.pigType || 'normal';
        this.health = data.health || 100;
        this.maxHealth = data.maxHealth || 100;
        this.setupPigProperties();
        this.setupPhysics();
        this.setupRendering();
    }
}