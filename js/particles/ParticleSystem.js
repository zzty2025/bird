/**
 * 粒子系统类
 * 负责游戏中的粒子效果管理
 */
class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 500;
        this.emitters = [];
        this.gravity = new Vector2D(0, 200); // 粒子重力
        this.windForce = new Vector2D(0, 0); // 风力
    }

    /**
     * 添加粒子
     * @param {Object} particle - 粒子对象
     */
    addParticle(particle) {
        if (this.particles.length >= this.maxParticles) {
            // 移除最老的粒子
            this.particles.shift();
        }
        
        // 设置默认属性
        const defaultParticle = {
            position: Vector2D.zero(),
            velocity: Vector2D.zero(),
            acceleration: Vector2D.zero(),
            size: 5,
            color: '#FFFFFF',
            life: 1.0,
            maxLife: 1.0,
            rotation: 0,
            rotationSpeed: 0,
            opacity: 1.0,
            fadeOut: true,
            scaleOut: true,
            isDebris: false,
            texture: null
        };
        
        // 合并粒子属性
        const finalParticle = { ...defaultParticle, ...particle };
        
        // 确保位置和速度是Vector2D对象
        if (!(finalParticle.position instanceof Vector2D)) {
            finalParticle.position = new Vector2D(finalParticle.position.x, finalParticle.position.y);
        }
        if (!(finalParticle.velocity instanceof Vector2D)) {
            finalParticle.velocity = new Vector2D(finalParticle.velocity.x, finalParticle.velocity.y);
        }
        if (!(finalParticle.acceleration instanceof Vector2D)) {
            finalParticle.acceleration = new Vector2D(finalParticle.acceleration.x, finalParticle.acceleration.y);
        }
        
        this.particles.push(finalParticle);
    }

    /**
     * 添加粒子发射器
     * @param {Object} emitter - 发射器对象
     */
    addEmitter(emitter) {
        this.emitters.push(emitter);
    }

    /**
     * 创建爆炸效果
     * @param {Vector2D} position - 爆炸位置
     * @param {number} particleCount - 粒子数量
     * @param {string} color - 粒子颜色
     * @param {number} size - 粒子大小
     */
    createExplosion(position, particleCount = 20, color = '#FF6B35', size = 8) {
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5;
            const speed = Math.random() * 300 + 100;
            const velocity = Vector2D.fromAngle(angle).multiply(speed);
            
            this.addParticle({
                position: position.clone(),
                velocity: velocity,
                acceleration: this.gravity.clone(),
                size: size + Math.random() * 4,
                color: color,
                life: 1.0 + Math.random() * 0.5,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 10,
                fadeOut: true,
                scaleOut: true
            });
        }
    }

    /**
     * 创建烟雾效果
     * @param {Vector2D} position - 烟雾位置
     * @param {number} particleCount - 粒子数量
     */
    createSmoke(position, particleCount = 10) {
        for (let i = 0; i < particleCount; i++) {
            const velocity = new Vector2D(
                (Math.random() - 0.5) * 50,
                -Math.random() * 100 - 50
            );
            
            this.addParticle({
                position: position.clone(),
                velocity: velocity,
                acceleration: new Vector2D(0, -50), // 烟雾上升
                size: 20 + Math.random() * 15,
                color: '#808080',
                life: 2.0 + Math.random() * 1.0,
                opacity: 0.6,
                fadeOut: true,
                scaleOut: true
            });
        }
    }

    /**
     * 创建火花效果
     * @param {Vector2D} position - 火花位置
     * @param {number} particleCount - 粒子数量
     */
    createSparks(position, particleCount = 15) {
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 200 + 100;
            const velocity = Vector2D.fromAngle(angle).multiply(speed);
            
            this.addParticle({
                position: position.clone(),
                velocity: velocity,
                acceleration: this.gravity.clone(),
                size: 2 + Math.random() * 2,
                color: '#FFD700',
                life: 0.5 + Math.random() * 0.5,
                fadeOut: true,
                scaleOut: false
            });
        }
    }

    /**
     * 创建羽毛效果
     * @param {Vector2D} position - 羽毛位置
     * @param {number} particleCount - 粒子数量
     */
    createFeathers(position, particleCount = 8) {
        for (let i = 0; i < particleCount; i++) {
            const velocity = new Vector2D(
                (Math.random() - 0.5) * 150,
                -Math.random() * 200 - 100
            );
            
            this.addParticle({
                position: position.clone(),
                velocity: velocity,
                acceleration: new Vector2D(0, 100), // 轻微重力
                size: 8 + Math.random() * 6,
                color: '#FFFFFF',
                life: 2.0 + Math.random() * 1.0,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 8,
                fadeOut: true,
                scaleOut: false,
                isDebris: true
            });
        }
    }

    /**
     * 创建碎片效果
     * @param {Vector2D} position - 碎片位置
     * @param {string} material - 材料类型 ('wood', 'stone', 'ice', 'glass')
     * @param {number} particleCount - 粒子数量
     */
    createDebris(position, material = 'wood', particleCount = 12) {
        const materialColors = {
            wood: '#8B4513',
            stone: '#808080',
            ice: '#87CEEB',
            glass: '#B0E0E6'
        };
        
        const color = materialColors[material] || '#8B4513';
        
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 150 + 50;
            const velocity = Vector2D.fromAngle(angle).multiply(speed);
            
            this.addParticle({
                position: position.clone(),
                velocity: velocity,
                acceleration: this.gravity.clone(),
                size: 4 + Math.random() * 8,
                color: color,
                life: 1.5 + Math.random() * 1.0,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 12,
                fadeOut: true,
                scaleOut: false,
                isDebris: true
            });
        }
    }

    /**
     * 创建轨迹效果
     * @param {Vector2D} position - 轨迹位置
     * @param {string} color - 轨迹颜色
     * @param {number} size - 粒子大小
     */
    createTrail(position, color = '#FFFFFF', size = 4) {
        this.addParticle({
            position: position.clone(),
            velocity: new Vector2D((Math.random() - 0.5) * 20, Math.random() * 20),
            acceleration: Vector2D.zero(),
            size: size,
            color: color,
            life: 0.3,
            opacity: 0.8,
            fadeOut: true,
            scaleOut: true
        });
    }

    /**
     * 创建星星效果
     * @param {Vector2D} position - 星星位置
     * @param {number} particleCount - 粒子数量
     */
    createStars(position, particleCount = 10) {
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 50 + 20;
            const targetPosition = position.add(Vector2D.fromAngle(angle).multiply(distance));
            
            this.addParticle({
                position: position.clone(),
                velocity: targetPosition.subtract(position).multiply(3),
                acceleration: Vector2D.zero(),
                size: 6 + Math.random() * 4,
                color: '#FFD700',
                life: 1.0,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: 2,
                fadeOut: true,
                scaleOut: true
            });
        }
    }

    /**
     * 更新粒子系统
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime) {
        // 更新粒子
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // 更新生命值
            particle.life -= deltaTime;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // 更新物理
            particle.velocity = particle.velocity.add(particle.acceleration.multiply(deltaTime));
            particle.velocity = particle.velocity.add(this.windForce.multiply(deltaTime));
            particle.position = particle.position.add(particle.velocity.multiply(deltaTime));
            
            // 更新旋转
            if (particle.rotationSpeed !== 0) {
                particle.rotation += particle.rotationSpeed * deltaTime;
            }
            
            // 更新透明度
            if (particle.fadeOut) {
                particle.opacity = particle.life / particle.maxLife;
            }
            
            // 更新大小
            if (particle.scaleOut) {
                const lifeRatio = particle.life / particle.maxLife;
                particle.currentSize = particle.size * lifeRatio;
            } else {
                particle.currentSize = particle.size;
            }
        }
        
        // 更新发射器
        for (let i = this.emitters.length - 1; i >= 0; i--) {
            const emitter = this.emitters[i];
            
            emitter.update(deltaTime);
            
            if (emitter.isFinished()) {
                this.emitters.splice(i, 1);
            }
        }
    }

    /**
     * 渲染粒子系统
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    render(ctx) {
        // 渲染粒子
        for (const particle of this.particles) {
            ctx.save();
            
            ctx.globalAlpha = particle.opacity * particle.life / particle.maxLife;
            ctx.fillStyle = particle.color;
            ctx.strokeStyle = particle.color;
            
            ctx.translate(particle.position.x, particle.position.y);
            ctx.rotate(particle.rotation);
            
            if (particle.isDebris) {
                // 渲染碎片（矩形）
                const size = particle.currentSize || particle.size;
                ctx.fillRect(-size/2, -size/2, size, size);
            } else {
                // 渲染普通粒子（圆形）
                const size = particle.currentSize || particle.size;
                ctx.beginPath();
                ctx.arc(0, 0, size, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        }
        
        // 渲染发射器
        for (const emitter of this.emitters) {
            emitter.render(ctx);
        }
    }

    /**
     * 清除所有粒子
     */
    clear() {
        this.particles = [];
        this.emitters = [];
    }

    /**
     * 设置重力
     * @param {Vector2D} gravity - 重力向量
     */
    setGravity(gravity) {
        this.gravity = gravity;
    }

    /**
     * 设置风力
     * @param {Vector2D} windForce - 风力向量
     */
    setWindForce(windForce) {
        this.windForce = windForce;
    }

    /**
     * 获取粒子数量
     * @returns {number} 当前粒子数量
     */
    getParticleCount() {
        return this.particles.length;
    }

    /**
     * 获取发射器数量
     * @returns {number} 当前发射器数量
     */
    getEmitterCount() {
        return this.emitters.length;
    }

    /**
     * 设置最大粒子数量
     * @param {number} maxParticles - 最大粒子数量
     */
    setMaxParticles(maxParticles) {
        this.maxParticles = maxParticles;
        
        // 如果当前粒子数量超过限制，移除多余的粒子
        while (this.particles.length > this.maxParticles) {
            this.particles.shift();
        }
    }
}

/**
 * 粒子发射器类
 */
class ParticleEmitter {
    constructor(position, options = {}) {
        this.position = position;
        this.duration = options.duration || 1.0;
        this.emissionRate = options.emissionRate || 10; // 每秒发射的粒子数
        this.particleTemplate = options.particleTemplate || {};
        this.time = 0;
        this.emissionAccumulator = 0;
        this.isLooping = options.isLooping || false;
        this.finished = false;
    }

    /**
     * 更新发射器
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime) {
        this.time += deltaTime;
        
        if (this.time >= this.duration) {
            if (this.isLooping) {
                this.time = 0;
            } else {
                this.finished = true;
                return;
            }
        }
        
        // 计算要发射的粒子数量
        this.emissionAccumulator += this.emissionRate * deltaTime;
        const particlesToEmit = Math.floor(this.emissionAccumulator);
        this.emissionAccumulator -= particlesToEmit;
        
        // 发射粒子
        for (let i = 0; i < particlesToEmit; i++) {
            this.emitParticle();
        }
    }

    /**
     * 发射粒子
     */
    emitParticle() {
        if (window.game && window.game.particleSystem) {
            const particle = {
                ...this.particleTemplate,
                position: this.position.clone()
            };
            
            window.game.particleSystem.addParticle(particle);
        }
    }

    /**
     * 渲染发射器
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    render(ctx) {
        // 发射器通常不需要渲染，但可以添加调试可视化
    }

    /**
     * 检查是否完成
     * @returns {boolean} 是否完成
     */
    isFinished() {
        return this.finished;
    }
}