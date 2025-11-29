/**
 * 刚体类
 * 定义物体的物理属性，如质量、速度、加速度等
 */
class RigidBody {
    /**
     * 构造函数
     * @param {Vector2D} position - 初始位置
     * @param {number} mass - 质量
     */
    constructor(position = Vector2D.zero(), mass = 1) {
        // 基本属性
        this.position = position.clone();
        this.velocity = Vector2D.zero();
        this.acceleration = Vector2D.zero();
        this.mass = mass;
        this.inverseMass = mass > 0 ? 1 / mass : 0; // 反质量，用于计算
        
        // 旋转属性
        this.rotation = 0; // 旋转角度（弧度）
        this.angularVelocity = 0; // 角速度
        this.angularAcceleration = 0; // 角加速度
        
        // 力学属性
        this.force = Vector2D.zero(); // 累积的力
        this.torque = 0; // 累积的力矩
        
        // 材质属性
        this.restitution = 0.5; // 弹性系数 (0-1)
        this.friction = 0.3; // 摩擦系数
        this.drag = 0.01; // 空气阻力系数
        this.angularDrag = 0.01; // 角阻力系数
        
        // 状态标志
        this.isStatic = false; // 是否为静态物体
        this.isKinematic = false; // 是否为运动学物体（不受力影响）
        this.useGravity = true; // 是否受重力影响
        this.isSleeping = false; // 是否处于睡眠状态
        this.enabled = true; // 是否启用物理模拟
        
        // 睡眠阈值
        this.sleepThreshold = 0.1; // 睡眠速度阈值
        this.sleepTimeThreshold = 1.0; // 睡眠时间阈值
        this.sleepTimer = 0; // 睡眠计时器
    }

    /**
     * 添加力
     * @param {Vector2D} force - 要添加的力
     */
    addForce(force) {
        if (this.isStatic || !this.enabled) {
            return;
        }
        this.force = this.force.add(force);
    }

    /**
     * 添加冲量
     * @param {Vector2D} impulse - 要添加的冲量
     */
    addImpulse(impulse) {
        if (this.isStatic || !this.enabled) {
            return;
        }
        this.velocity = this.velocity.add(impulse.multiply(this.inverseMass));
    }

    /**
     * 添加力矩
     * @param {number} torque - 要添加的力矩
     */
    addTorque(torque) {
        if (this.isStatic || !this.enabled) {
            return;
        }
        this.torque += torque;
    }

    /**
     * 在指定点添加力
     * @param {Vector2D} force - 力
     * @param {Vector2D} point - 施力点（世界坐标）
     */
    addForceAtPoint(force, point) {
        if (this.isStatic || !this.enabled) {
            return;
        }
        
        this.addForce(force);
        
        // 计算力矩 = r × F (叉积)
        const r = point.subtract(this.position);
        const torque = r.cross(force);
        this.addTorque(torque);
    }

    /**
     * 设置速度
     * @param {Vector2D} velocity - 新速度
     */
    setVelocity(velocity) {
        this.velocity = velocity.clone();
        this.wakeUp(); // 唤醒物体
    }

    /**
     * 设置角速度
     * @param {number} angularVelocity - 新角速度
     */
    setAngularVelocity(angularVelocity) {
        this.angularVelocity = angularVelocity;
        this.wakeUp(); // 唤醒物体
    }

    /**
     * 设置位置
     * @param {Vector2D} position - 新位置
     */
    setPosition(position) {
        this.position = position.clone();
    }

    /**
     * 设置旋转
     * @param {number} rotation - 新旋转角度（弧度）
     */
    setRotation(rotation) {
        this.rotation = rotation;
    }

    /**
     * 获取速度大小
     * @returns {number} 速度大小
     */
    getSpeed() {
        return this.velocity.magnitude();
    }

    /**
     * 获取动能
     * @returns {number} 动能
     */
    getKineticEnergy() {
        const linearEnergy = 0.5 * this.mass * this.velocity.magnitudeSquared();
        // 假设转动惯量为 0.5 * mass * radius^2，这里简化处理
        const rotationalEnergy = 0.5 * 0.5 * this.mass * this.angularVelocity * this.angularVelocity;
        return linearEnergy + rotationalEnergy;
    }

    /**
     * 唤醒物体
     */
    wakeUp() {
        this.isSleeping = false;
        this.sleepTimer = 0;
    }

    /**
     * 让物体进入睡眠状态
     */
    sleep() {
        this.isSleeping = true;
        this.velocity = Vector2D.zero();
        this.angularVelocity = 0;
        this.force = Vector2D.zero();
        this.torque = 0;
    }

    /**
     * 更新物理状态
     * @param {number} deltaTime - 时间增量（秒）
     */
    update(deltaTime) {
        if (!this.enabled || this.isStatic || this.isSleeping) {
            return;
        }

        // 如果是运动学物体，只更新位置和旋转
        if (this.isKinematic) {
            this.position = this.position.add(this.velocity.multiply(deltaTime));
            this.rotation += this.angularVelocity * deltaTime;
            return;
        }

        // 计算加速度 F = ma -> a = F/m
        this.acceleration = this.force.multiply(this.inverseMass);

        // 更新速度 v = v0 + a*t
        this.velocity = this.velocity.add(this.acceleration.multiply(deltaTime));

        // 应用空气阻力
        if (this.drag > 0) {
            const dragForce = this.velocity.multiply(-this.drag);
            this.velocity = this.velocity.add(dragForce.multiply(deltaTime));
        }

        // 更新位置 x = x0 + v*t
        this.position = this.position.add(this.velocity.multiply(deltaTime));

        // 更新角加速度和角速度
        this.angularAcceleration = this.torque / (0.5 * this.mass); // 简化的转动惯量
        this.angularVelocity += this.angularAcceleration * deltaTime;

        // 应用角阻力
        if (this.angularDrag > 0) {
            this.angularVelocity *= (1 - this.angularDrag * deltaTime);
        }

        // 更新旋转
        this.rotation += this.angularVelocity * deltaTime;

        // 清除累积的力和力矩
        this.force = Vector2D.zero();
        this.torque = 0;

        // 检查是否应该进入睡眠状态
        this.checkSleepState(deltaTime);
    }

    /**
     * 检查睡眠状态
     * @param {number} deltaTime - 时间增量
     */
    checkSleepState(deltaTime) {
        const speed = this.getSpeed();
        const angularSpeed = Math.abs(this.angularVelocity);

        // 如果速度和角速度都很小，增加睡眠计时器
        if (speed < this.sleepThreshold && angularSpeed < this.sleepThreshold) {
            this.sleepTimer += deltaTime;
            if (this.sleepTimer >= this.sleepTimeThreshold) {
                this.sleep();
            }
        } else {
            this.sleepTimer = 0;
        }
    }

    /**
     * 设置为静态物体
     * @param {boolean} isStatic - 是否为静态
     */
    setStatic(isStatic) {
        this.isStatic = isStatic;
        if (isStatic) {
            this.velocity = Vector2D.zero();
            this.angularVelocity = 0;
            this.force = Vector2D.zero();
            this.torque = 0;
        }
    }

    /**
     * 设置为运动学物体
     * @param {boolean} isKinematic - 是否为运动学
     */
    setKinematic(isKinematic) {
        this.isKinematic = isKinematic;
    }

    /**
     * 设置质量
     * @param {number} mass - 新质量
     */
    setMass(mass) {
        this.mass = mass;
        this.inverseMass = mass > 0 ? 1 / mass : 0;
    }

    /**
     * 启用/禁用物理模拟
     * @param {boolean} enabled - 是否启用
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) {
            this.velocity = Vector2D.zero();
            this.angularVelocity = 0;
            this.force = Vector2D.zero();
            this.torque = 0;
        }
    }

    /**
     * 克隆刚体
     * @returns {RigidBody} 克隆的刚体
     */
    clone() {
        const clone = new RigidBody(this.position.clone(), this.mass);
        
        clone.velocity = this.velocity.clone();
        clone.acceleration = this.acceleration.clone();
        clone.rotation = this.rotation;
        clone.angularVelocity = this.angularVelocity;
        clone.angularAcceleration = this.angularAcceleration;
        clone.restitution = this.restitution;
        clone.friction = this.friction;
        clone.drag = this.drag;
        clone.angularDrag = this.angularDrag;
        clone.isStatic = this.isStatic;
        clone.isKinematic = this.isKinematic;
        clone.useGravity = this.useGravity;
        clone.enabled = this.enabled;
        
        return clone;
    }

    /**
     * 转换为字符串表示
     * @returns {string} 字符串表示
     */
    toString() {
        return `RigidBody(pos=${this.position.toString()}, vel=${this.velocity.toString()}, mass=${this.mass})`;
    }
}