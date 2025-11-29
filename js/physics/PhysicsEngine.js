/**
 * 物理引擎类
 * 负责处理游戏中的物理模拟，包括重力、碰撞检测、力学响应等
 */
class PhysicsEngine {
    /**
     * 构造函数
     * @param {number} gravity - 重力加速度
     */
    constructor(gravity = 500) {
        this.gravity = gravity;
        this.rigidBodies = [];
        this.colliders = [];
        this.debugMode = false;
    }

    /**
     * 添加刚体
     * @param {RigidBody} rigidBody - 刚体对象
     */
    addRigidBody(rigidBody) {
        if (!this.rigidBodies.includes(rigidBody)) {
            this.rigidBodies.push(rigidBody);
        }
    }

    /**
     * 移除刚体
     * @param {RigidBody} rigidBody - 刚体对象
     */
    removeRigidBody(rigidBody) {
        const index = this.rigidBodies.indexOf(rigidBody);
        if (index > -1) {
            this.rigidBodies.splice(index, 1);
        }
    }

    /**
     * 添加碰撞体
     * @param {Collider} collider - 碰撞体对象
     */
    addCollider(collider) {
        if (!this.colliders.includes(collider)) {
            this.colliders.push(collider);
        }
    }

    /**
     * 移除碰撞体
     * @param {Collider} collider - 碰撞体对象
     */
    removeCollider(collider) {
        const index = this.colliders.indexOf(collider);
        if (index > -1) {
            this.colliders.splice(index, 1);
        }
    }

    /**
     * 更新物理模拟
     * @param {number} deltaTime - 时间增量（秒）
     */
    update(deltaTime) {
        // 更新所有刚体的物理状态
        for (const rigidBody of this.rigidBodies) {
            if (!rigidBody.isStatic) {
                this.updateRigidBody(rigidBody, deltaTime);
            }
        }

        // 碰撞检测和响应
        this.detectAndResolveCollisions();
    }

    /**
     * 更新单个刚体
     * @param {RigidBody} rigidBody - 刚体对象
     * @param {number} deltaTime - 时间增量（秒）
     */
    updateRigidBody(rigidBody, deltaTime) {
        // 应用重力
        if (rigidBody.useGravity) {
            rigidBody.velocity.y += this.gravity * deltaTime;
        }

        // 应用空气阻力
        if (rigidBody.drag > 0) {
            const dragForce = rigidBody.velocity.multiply(-rigidBody.drag);
            rigidBody.velocity = rigidBody.velocity.add(dragForce.multiply(deltaTime));
        }

        // 更新位置
        rigidBody.position = rigidBody.position.add(rigidBody.velocity.multiply(deltaTime));

        // 更新旋转
        if (rigidBody.angularVelocity !== 0) {
            rigidBody.rotation += rigidBody.angularVelocity * deltaTime;
            
            // 应用角阻力
            if (rigidBody.angularDrag > 0) {
                rigidBody.angularVelocity *= (1 - rigidBody.angularDrag * deltaTime);
            }
        }
    }

    /**
     * 碰撞检测和响应
     */
    detectAndResolveCollisions() {
        for (let i = 0; i < this.colliders.length; i++) {
            for (let j = i + 1; j < this.colliders.length; j++) {
                const colliderA = this.colliders[i];
                const colliderB = this.colliders[j];

                if (this.checkCollision(colliderA, colliderB)) {
                    this.resolveCollision(colliderA, colliderB);
                }
            }
        }
    }

    /**
     * 检查两个碰撞体是否碰撞
     * @param {Collider} colliderA - 碰撞体A
     * @param {Collider} colliderB - 碰撞体B
     * @returns {boolean} 是否碰撞
     */
    checkCollision(colliderA, colliderB) {
        // 圆形与圆形碰撞
        if (colliderA.type === 'circle' && colliderB.type === 'circle') {
            return this.checkCircleCircleCollision(colliderA, colliderB);
        }
        
        // 矩形与矩形碰撞
        if (colliderA.type === 'rectangle' && colliderB.type === 'rectangle') {
            return this.checkRectangleRectangleCollision(colliderA, colliderB);
        }
        
        // 圆形与矩形碰撞
        if ((colliderA.type === 'circle' && colliderB.type === 'rectangle') ||
            (colliderA.type === 'rectangle' && colliderB.type === 'circle')) {
            return this.checkCircleRectangleCollision(colliderA, colliderB);
        }
        
        return false;
    }

    /**
     * 圆形与圆形碰撞检测
     * @param {Collider} circleA - 圆形A
     * @param {Collider} circleB - 圆形B
     * @returns {boolean} 是否碰撞
     */
    checkCircleCircleCollision(circleA, circleB) {
        const distance = circleA.position.distanceTo(circleB.position);
        return distance < circleA.radius + circleB.radius;
    }

    /**
     * 矩形与矩形碰撞检测
     * @param {Collider} rectA - 矩形A
     * @param {Collider} rectB - 矩形B
     * @returns {boolean} 是否碰撞
     */
    checkRectangleRectangleCollision(rectA, rectB) {
        return rectA.position.x < rectB.position.x + rectB.width &&
               rectA.position.x + rectA.width > rectB.position.x &&
               rectA.position.y < rectB.position.y + rectB.height &&
               rectA.position.y + rectA.height > rectB.position.y;
    }

    /**
     * 圆形与矩形碰撞检测
     * @param {Collider} circle - 圆形
     * @param {Collider} rect - 矩形
     * @returns {boolean} 是否碰撞
     */
    checkCircleRectangleCollision(circle, rect) {
        // 找到矩形上距离圆心最近的点
        const closestX = MathUtils.clamp(circle.position.x, rect.position.x, rect.position.x + rect.width);
        const closestY = MathUtils.clamp(circle.position.y, rect.position.y, rect.position.y + rect.height);
        
        // 计算圆心到最近点的距离
        const distanceX = circle.position.x - closestX;
        const distanceY = circle.position.y - closestY;
        const distanceSquared = distanceX * distanceX + distanceY * distanceY;
        
        return distanceSquared < circle.radius * circle.radius;
    }

    /**
     * 解决碰撞
     * @param {Collider} colliderA - 碰撞体A
     * @param {Collider} colliderB - 碰撞体B
     */
    resolveCollision(colliderA, colliderB) {
        const rigidBodyA = colliderA.rigidBody;
        const rigidBodyB = colliderB.rigidBody;

        if (!rigidBodyA && !rigidBodyB) {
            return;
        }

        // 计算碰撞法线
        const normal = this.calculateCollisionNormal(colliderA, colliderB);
        
        // 计算相对速度
        const relativeVelocity = this.getRelativeVelocity(rigidBodyA, rigidBodyB);
        
        // 计算相对速度在法线方向的分量
        const velocityAlongNormal = relativeVelocity.dot(normal);
        
        // 如果物体正在分离，不处理碰撞
        if (velocityAlongNormal > 0) {
            return;
        }

        // 计算弹性系数
        const restitution = Math.min(rigidBodyA?.restitution || 0, rigidBodyB?.restitution || 0);
        
        // 计算冲量标量
        let impulseScalar = -(1 + restitution) * velocityAlongNormal;
        
        const totalMass = (rigidBodyA?.mass || 1) + (rigidBodyB?.mass || 1);
        impulseScalar /= totalMass;

        // 应用冲量
        const impulse = normal.multiply(impulseScalar);
        
        if (rigidBodyA && !rigidBodyA.isStatic) {
            rigidBodyA.velocity = rigidBodyA.velocity.subtract(impulse.multiply(rigidBodyB?.mass || 1));
        }
        
        if (rigidBodyB && !rigidBodyB.isStatic) {
            rigidBodyB.velocity = rigidBodyB.velocity.add(impulse.multiply(rigidBodyA?.mass || 1));
        }

        // 分离重叠的物体
        this.separateObjects(colliderA, colliderB);
    }

    /**
     * 计算碰撞法线
     * @param {Collider} colliderA - 碰撞体A
     * @param {Collider} colliderB - 碰撞体B
     * @returns {Vector2D} 碰撞法线
     */
    calculateCollisionNormal(colliderA, colliderB) {
        if (colliderA.type === 'circle' && colliderB.type === 'circle') {
            return colliderB.position.subtract(colliderA.position).normalize();
        }
        
        // 对于其他碰撞类型，使用简单的位置差值作为法线
        return colliderB.position.subtract(colliderA.position).normalize();
    }

    /**
     * 获取相对速度
     * @param {RigidBody} rigidBodyA - 刚体A
     * @param {RigidBody} rigidBodyB - 刚体B
     * @returns {Vector2D} 相对速度
     */
    getRelativeVelocity(rigidBodyA, rigidBodyB) {
        const velocityA = rigidBodyA?.velocity || Vector2D.zero();
        const velocityB = rigidBodyB?.velocity || Vector2D.zero();
        return velocityA.subtract(velocityB);
    }

    /**
     * 分离重叠的物体
     * @param {Collider} colliderA - 碰撞体A
     * @param {Collider} colliderB - 碰撞体B
     */
    separateObjects(colliderA, colliderB) {
        const rigidBodyA = colliderA.rigidBody;
        const rigidBodyB = colliderB.rigidBody;

        if (!rigidBodyA && !rigidBodyB) {
            return;
        }

        // 简单的分离逻辑，将物体推开
        const normal = this.calculateCollisionNormal(colliderA, colliderB);
        const overlap = this.calculateOverlap(colliderA, colliderB);
        
        const separation = normal.multiply(overlap * 0.5);
        
        if (rigidBodyA && !rigidBodyA.isStatic) {
            rigidBodyA.position = rigidBodyA.position.subtract(separation);
        }
        
        if (rigidBodyB && !rigidBodyB.isStatic) {
            rigidBodyB.position = rigidBodyB.position.add(separation);
        }
    }

    /**
     * 计算重叠量
     * @param {Collider} colliderA - 碰撞体A
     * @param {Collider} colliderB - 碰撞体B
     * @returns {number} 重叠量
     */
    calculateOverlap(colliderA, colliderB) {
        if (colliderA.type === 'circle' && colliderB.type === 'circle') {
            const distance = colliderA.position.distanceTo(colliderB.position);
            const totalRadius = colliderA.radius + colliderB.radius;
            return totalRadius - distance;
        }
        
        // 对于其他类型，返回一个默认值
        return 1;
    }

    /**
     * 清除所有物理对象
     */
    clear() {
        this.rigidBodies = [];
        this.colliders = [];
    }

    /**
     * 设置调试模式
     * @param {boolean} enabled - 是否启用调试模式
     */
    setDebugMode(enabled) {
        this.debugMode = enabled;
    }

    /**
     * 渲染调试信息
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderDebug(ctx) {
        if (!this.debugMode) {
            return;
        }

        ctx.save();
        
        // 渲染碰撞体
        for (const collider of this.colliders) {
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.lineWidth = 2;
            
            if (collider.type === 'circle') {
                ctx.beginPath();
                ctx.arc(collider.position.x, collider.position.y, collider.radius, 0, Math.PI * 2);
                ctx.stroke();
            } else if (collider.type === 'rectangle') {
                ctx.strokeRect(collider.position.x, collider.position.y, collider.width, collider.height);
            }
        }
        
        ctx.restore();
    }
}