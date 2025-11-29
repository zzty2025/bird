/**
 * 小鸟类
 * 愤怒的小鸟游戏中的主要角色
 */
class Bird extends GameObject {
    /**
     * 构造函数
     * @param {Vector2D} position - 初始位置
     * @param {string} birdType - 小鸟类型 ('red', 'yellow', 'blue', 'black', 'white')
     */
    constructor(position, birdType = 'red') {
        super(position, 'Bird');
        this.birdType = birdType;
        this.radius = 20;
        this.isLaunched = false;
        this.isDragging = false;
        this.trailPoints = [];
        this.maxTrailLength = 20;
        this.specialAbilityUsed = false;
        this.damage = 10;
        
        // 根据小鸟类型设置属性
        this.setupBirdProperties();
        
        // 设置物理属性
        this.setupPhysics();
        
        // 设置渲染属性
        this.setupRendering();
    }

    /**
     * 根据小鸟类型设置属性
     */
    setupBirdProperties() {
        switch (this.birdType) {
            case 'red':
                this.color = '#FF0000';
                this.mass = 1;
                this.damage = 10;
                this.specialAbility = 'none';
                break;
                
            case 'yellow':
                this.color = '#FFD700';
                this.mass = 0.8;
                this.damage = 15;
                this.specialAbility = 'speed';
                break;
                
            case 'blue':
                this.color = '#0080FF';
                this.mass = 0.6;
                this.damage = 8;
                this.specialAbility = 'split';
                break;
                
            case 'black':
                this.color = '#000000';
                this.mass = 2;
                this.damage = 25;
                this.specialAbility = 'explode';
                break;
                
            case 'white':
                this.color = '#FFFFFF';
                this.mass = 1.2;
                this.damage = 12;
                this.specialAbility = 'egg';
                break;
                
            default:
                this.color = '#FF0000';
                this.mass = 1;
                this.damage = 10;
                this.specialAbility = 'none';
        }
    }

    /**
     * 设置物理属性
     */
    setupPhysics() {
        // 创建刚体
        this.rigidBody = new RigidBody(this.position, this.mass);
        this.rigidBody.restitution = 0.6; // 弹性
        this.rigidBody.drag = 0.02; // 空气阻力
        
        // 创建碰撞体
        this.collider = new CircleCollider(this.position, this.radius, this.rigidBody);
    }

    /**
     * 设置渲染属性
     */
    setupRendering() {
        this.scale = new Vector2D(1, 1);
        this.opacity = 1;
        this.trailColor = this.color + '40'; // 半透明
    }

    /**
     * 发射小鸟
     * @param {Vector2D} velocity - 发射速度
     */
    launch(velocity) {
        if (this.isLaunched) {
            return;
        }
        
        this.isLaunched = true;
        this.isDragging = false;
        this.rigidBody.setVelocity(velocity);
        this.rigidBody.wakeUp();
        
        // 清除弹弓上的力
        this.rigidBody.useGravity = true;
    }

    /**
     * 开始拖拽
     */
    startDrag() {
        if (this.isLaunched) {
            return;
        }
        
        this.isDragging = true;
        this.rigidBody.setStatic(true);
        this.rigidBody.useGravity = false;
    }

    /**
     * 拖拽中
     * @param {Vector2D} position - 拖拽位置
     */
    drag(position) {
        if (!this.isDragging || this.isLaunched) {
            return;
        }
        
        this.setPosition(position);
    }

    /**
     * 结束拖拽
     */
    endDrag() {
        if (!this.isDragging || this.isLaunched) {
            return;
        }
        
        this.isDragging = false;
        this.rigidBody.setStatic(false);
    }

    /**
     * 使用特殊能力
     */
    useSpecialAbility() {
        if (this.specialAbilityUsed || !this.isLaunched) {
            return;
        }
        
        this.specialAbilityUsed = true;
        
        switch (this.specialAbility) {
            case 'speed':
                this.speedBoost();
                break;
                
            case 'split':
                this.splitIntoThree();
                break;
                
            case 'explode':
                this.explode();
                break;
                
            case 'egg':
                this.dropEgg();
                break;
                
            default:
                // 无特殊能力
                break;
        }
    }

    /**
     * 速度提升（黄色小鸟）
     */
    speedBoost() {
        const currentVelocity = this.rigidBody.velocity;
        const boostedVelocity = currentVelocity.multiply(2);
        this.rigidBody.setVelocity(boostedVelocity);
        
        // 创建速度提升特效
        this.createSpeedEffect();
    }

    /**
     * 分裂成三只（蓝色小鸟）
     */
    splitIntoThree() {
        // 这个功能需要在游戏管理器中实现
        // 因为需要创建新的小鸟对象
        if (window.game && window.game.createSplitBirds) {
            window.game.createSplitBirds(this);
        }
    }

    /**
     * 爆炸（黑色小鸟）
     */
    explode() {
        // 创建爆炸效果
        if (window.game && window.game.createExplosion) {
            window.game.createExplosion(this.position, 150);
        }
        
        // 对周围物体造成伤害
        this.dealAreaDamage(150, 50);
        
        // 销毁自己
        this.destroy();
    }

    /**
     * 下蛋（白色小鸟）
     */
    dropEgg() {
        // 创建蛋炸弹
        if (window.game && window.game.createEggBomb) {
            window.game.createEggBomb(this.position);
        }
        
        // 减少质量，向上飞
        this.mass *= 0.5;
        this.rigidBody.setMass(this.mass);
        this.rigidBody.addImpulse(Vector2D.up().multiply(-300));
    }

    /**
     * 造成范围伤害
     * @param {number} radius - 伤害半径
     * @param {number} damage - 伤害值
     */
    dealAreaDamage(radius, damage) {
        // 这个功能需要在游戏管理器中实现
        if (window.game && window.game.dealAreaDamage) {
            window.game.dealAreaDamage(this.position, radius, damage);
        }
    }

    /**
     * 创建速度特效
     */
    createSpeedEffect() {
        // 创建粒子效果
        if (window.game && window.game.particleSystem) {
            for (let i = 0; i < 10; i++) {
                const particle = {
                    position: this.position.clone(),
                    velocity: Vector2D.fromAngle(Math.random() * Math.PI * 2).multiply(Math.random() * 200),
                    life: 1.0,
                    color: this.trailColor
                };
                window.game.particleSystem.addParticle(particle);
            }
        }
    }

    /**
     * 更新轨迹
     */
    updateTrail() {
        if (this.isLaunched && this.rigidBody.getSpeed() > 50) {
            this.trailPoints.push({
                position: this.position.clone(),
                time: Date.now()
            });
            
            // 限制轨迹长度
            if (this.trailPoints.length > this.maxTrailLength) {
                this.trailPoints.shift();
            }
        }
    }

    /**
     * 清理轨迹
     */
    clearTrail() {
        this.trailPoints = [];
    }

    /**
     * 更新对象
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime) {
        super.update(deltaTime);
        
        // 更新轨迹
        this.updateTrail();
        
        // 检查是否出界或速度过低
        if (this.isLaunched) {
            const speed = this.rigidBody.getSpeed();
            
            // 如果速度很低且不在拖拽状态，标记为睡眠
            if (speed < 10 && !this.isDragging) {
                this.rigidBody.sleep();
            }
            
            // 如果出界，销毁自己
            if (this.position.y > 700 || this.position.x < -100 || this.position.x > 1300) {
                this.destroy();
            }
        }
    }

    /**
     * 渲染对象
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    render(ctx) {
        if (!this.visible) {
            return;
        }

        // 渲染轨迹
        this.renderTrail(ctx);
        
        // 渲染小鸟本体
        this.renderBird(ctx);
        
        // 渲染拖拽线
        if (this.isDragging && !this.isLaunched) {
            this.renderTrajectoryPreview(ctx);
        }
    }

    /**
     * 渲染小鸟
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderBird(ctx) {
        ctx.save();
        
        // 设置样式
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        
        // 绘制身体（圆形）
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 绘制眼睛
        this.renderEyes(ctx);
        
        // 绘制嘴巴
        this.renderBeak(ctx);
        
        // 绘制特殊能力指示器
        if (!this.specialAbilityUsed && this.isLaunched) {
            this.renderAbilityIndicator(ctx);
        }
        
        ctx.restore();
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
        ctx.arc(-this.radius * 0.3, -this.radius * 0.2, this.radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 右眼
        ctx.beginPath();
        ctx.arc(this.radius * 0.3, -this.radius * 0.2, this.radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 瞳孔
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(-this.radius * 0.3, -this.radius * 0.2, this.radius * 0.1, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.radius * 0.3, -this.radius * 0.2, this.radius * 0.1, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 渲染嘴巴
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderBeak(ctx) {
        ctx.fillStyle = '#FFA500';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-this.radius * 0.3, this.radius * 0.3);
        ctx.lineTo(this.radius * 0.3, this.radius * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    /**
     * 渲染特殊能力指示器
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderAbilityIndicator(ctx) {
        ctx.fillStyle = '#FFFF00';
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.arc(0, -this.radius - 10, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    /**
     * 渲染轨迹
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderTrail(ctx) {
        if (this.trailPoints.length < 2) {
            return;
        }
        
        ctx.save();
        ctx.strokeStyle = this.trailColor;
        ctx.lineWidth = 3;
        
        for (let i = 1; i < this.trailPoints.length; i++) {
            const alpha = i / this.trailPoints.length;
            ctx.globalAlpha = alpha * 0.5;
            
            ctx.beginPath();
            ctx.moveTo(this.trailPoints[i - 1].position.x, this.trailPoints[i - 1].position.y);
            ctx.lineTo(this.trailPoints[i].position.x, this.trailPoints[i].position.y);
            ctx.stroke();
        }
        
        ctx.restore();
    }

    /**
     * 渲染轨迹预览
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderTrajectoryPreview(ctx) {
        if (!window.game || !window.game.slingshot) {
            return;
        }
        
        const slingshot = window.game.slingshot;
        const velocity = slingshot.calculateLaunchVelocity(this.position);
        
        if (velocity.magnitude() < 10) {
            return;
        }
        
        const points = MathUtils.calculateTrajectoryPoints(
            this.position.x,
            this.position.y,
            velocity.x,
            velocity.y,
            500,
            2,
            0.05
        );
        
        ctx.save();
        ctx.strokeStyle = '#FFFFFF80';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        
        ctx.beginPath();
        for (let i = 0; i < points.length; i++) {
            if (i === 0) {
                ctx.moveTo(points[i].x, points[i].y);
            } else {
                ctx.lineTo(points[i].x, points[i].y);
            }
        }
        ctx.stroke();
        
        ctx.restore();
    }

    /**
     * 处理碰撞
     * @param {GameObject} other - 碰撞对象
     * @param {Object} collisionInfo - 碰撞信息
     */
    onCollisionEnter(other, collisionInfo) {
        // 根据碰撞对象类型处理
        if (other.type === 'Pig') {
            // 对猪造成伤害
            other.takeDamage(this.damage);
            
            // 创建碰撞特效
            this.createCollisionEffect();
        } else if (other.type === 'Obstacle') {
            // 对障碍物造成伤害
            other.takeDamage(this.damage);
            
            // 创建碰撞特效
            this.createCollisionEffect();
        }
    }

    /**
     * 创建碰撞特效
     */
    createCollisionEffect() {
        if (window.game && window.game.particleSystem) {
            for (let i = 0; i < 5; i++) {
                const particle = {
                    position: this.position.clone(),
                    velocity: Vector2D.fromAngle(Math.random() * Math.PI * 2).multiply(Math.random() * 100),
                    life: 0.5,
                    color: this.color
                };
                window.game.particleSystem.addParticle(particle);
            }
        }
    }

    /**
     * 序列化小鸟
     * @returns {Object} 序列化数据
     */
    serialize() {
        const data = super.serialize();
        data.birdType = this.birdType;
        data.isLaunched = this.isLaunched;
        data.specialAbilityUsed = this.specialAbilityUsed;
        return data;
    }

    /**
     * 反序列化小鸟
     * @param {Object} data - 序列化数据
     */
    deserialize(data) {
        super.deserialize(data);
        this.birdType = data.birdType || 'red';
        this.isLaunched = data.isLaunched || false;
        this.specialAbilityUsed = data.specialAbilityUsed || false;
        this.setupBirdProperties();
        this.setupPhysics();
        this.setupRendering();
    }
}