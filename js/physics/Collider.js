/**
 * 碰撞体类
 * 定义物体的碰撞形状和属性
 */
class Collider {
    /**
     * 构造函数
     * @param {string} type - 碰撞体类型 ('circle' 或 'rectangle')
     * @param {Vector2D} position - 位置
     * @param {RigidBody} rigidBody - 关联的刚体
     */
    constructor(type, position, rigidBody = null) {
        this.type = type;
        this.position = position || Vector2D.zero();
        this.rigidBody = rigidBody;
        this.isTrigger = false; // 是否为触发器（不产生物理响应）
        this.enabled = true;
    }

    /**
     * 更新碰撞体位置
     * @param {Vector2D} newPosition - 新位置
     */
    updatePosition(newPosition) {
        this.position = newPosition;
        
        // 如果有关联的刚体，同步更新刚体位置
        if (this.rigidBody) {
            this.rigidBody.position = newPosition;
        }
    }

    /**
     * 设置为触发器
     * @param {boolean} isTrigger - 是否为触发器
     */
    setTrigger(isTrigger) {
        this.isTrigger = isTrigger;
    }

    /**
     * 启用/禁用碰撞体
     * @param {boolean} enabled - 是否启用
     */
    setEnabled(enabled) {
        this.enabled = enabled;
    }

    /**
     * 检查点是否在碰撞体内
     * @param {Vector2D} point - 检查的点
     * @returns {boolean} 点是否在碰撞体内
     */
    containsPoint(point) {
        if (!this.enabled) {
            return false;
        }

        if (this.type === 'circle') {
            const distance = this.position.distanceTo(point);
            return distance <= this.radius;
        } else if (this.type === 'rectangle') {
            return point.x >= this.position.x &&
                   point.x <= this.position.x + this.width &&
                   point.y >= this.position.y &&
                   point.y <= this.position.y + this.height;
        }

        return false;
    }

    /**
     * 获取碰撞体的边界框
     * @returns {Object} 边界框 {x, y, width, height}
     */
    getBounds() {
        if (this.type === 'circle') {
            return {
                x: this.position.x - this.radius,
                y: this.position.y - this.radius,
                width: this.radius * 2,
                height: this.radius * 2
            };
        } else if (this.type === 'rectangle') {
            return {
                x: this.position.x,
                y: this.position.y,
                width: this.width,
                height: this.height
            };
        }

        return { x: 0, y: 0, width: 0, height: 0 };
    }
}

/**
 * 圆形碰撞体
 */
class CircleCollider extends Collider {
    /**
     * 构造函数
     * @param {Vector2D} position - 圆心位置
     * @param {number} radius - 半径
     * @param {RigidBody} rigidBody - 关联的刚体
     */
    constructor(position, radius, rigidBody = null) {
        super('circle', position, rigidBody);
        this.radius = radius;
    }

    /**
     * 设置半径
     * @param {number} radius - 新半径
     */
    setRadius(radius) {
        this.radius = radius;
    }
}

/**
 * 矩形碰撞体
 */
class RectangleCollider extends Collider {
    /**
     * 构造函数
     * @param {Vector2D} position - 左上角位置
     * @param {number} width - 宽度
     * @param {number} height - 高度
     * @param {RigidBody} rigidBody - 关联的刚体
     */
    constructor(position, width, height, rigidBody = null) {
        super('rectangle', position, rigidBody);
        this.width = width;
        this.height = height;
    }

    /**
     * 设置尺寸
     * @param {number} width - 新宽度
     * @param {number} height - 新高度
     */
    setSize(width, height) {
        this.width = width;
        this.height = height;
    }

    /**
     * 获取中心点
     * @returns {Vector2D} 中心点位置
     */
    getCenter() {
        return new Vector2D(
            this.position.x + this.width / 2,
            this.position.y + this.height / 2
        );
    }

    /**
     * 获取四个角的顶点
     * @returns {Array} 四个顶点的位置数组
     */
    getCorners() {
        return [
            this.position,
            new Vector2D(this.position.x + this.width, this.position.y),
            new Vector2D(this.position.x + this.width, this.position.y + this.height),
            new Vector2D(this.position.x, this.position.y + this.height)
        ];
    }
}

/**
 * 碰撞检测工具类
 */
class CollisionUtils {
    /**
     * 检查圆形与圆形碰撞
     * @param {CircleCollider} circleA - 圆形A
     * @param {CircleCollider} circleB - 圆形B
     * @returns {Object} 碰撞信息 {hasCollision: boolean, normal: Vector2D, penetration: number}
     */
    static circleCircleCollision(circleA, circleB) {
        const distance = circleA.position.distanceTo(circleB.position);
        const totalRadius = circleA.radius + circleB.radius;
        
        if (distance >= totalRadius) {
            return { hasCollision: false, normal: Vector2D.zero(), penetration: 0 };
        }

        const normal = circleB.position.subtract(circleA.position).normalize();
        const penetration = totalRadius - distance;

        return { hasCollision: true, normal, penetration };
    }

    /**
     * 检查矩形与矩形碰撞
     * @param {RectangleCollider} rectA - 矩形A
     * @param {RectangleCollider} rectB - 矩形B
     * @returns {Object} 碰撞信息 {hasCollision: boolean, normal: Vector2D, penetration: number}
     */
    static rectangleRectangleCollision(rectA, rectB) {
        const aRight = rectA.position.x + rectA.width;
        const aBottom = rectA.position.y + rectA.height;
        const bRight = rectB.position.x + rectB.width;
        const bBottom = rectB.position.y + rectB.height;

        if (rectA.position.x >= bRight || aRight <= rectB.position.x ||
            rectA.position.y >= bBottom || aBottom <= rectB.position.y) {
            return { hasCollision: false, normal: Vector2D.zero(), penetration: 0 };
        }

        // 计算重叠量
        const overlapX = Math.min(aRight - rectB.position.x, bRight - rectA.position.x);
        const overlapY = Math.min(aBottom - rectB.position.y, bBottom - rectA.position.y);

        // 确定碰撞法线
        let normal = Vector2D.zero();
        let penetration = 0;

        if (overlapX < overlapY) {
            // 水平碰撞
            penetration = overlapX;
            if (rectA.position.x < rectB.position.x) {
                normal = Vector2D.left();
            } else {
                normal = Vector2D.right();
            }
        } else {
            // 垂直碰撞
            penetration = overlapY;
            if (rectA.position.y < rectB.position.y) {
                normal = Vector2D.up();
            } else {
                normal = Vector2D.down();
            }
        }

        return { hasCollision: true, normal, penetration };
    }

    /**
     * 检查圆形与矩形碰撞
     * @param {CircleCollider} circle - 圆形
     * @param {RectangleCollider} rect - 矩形
     * @returns {Object} 碰撞信息 {hasCollision: boolean, normal: Vector2D, penetration: number}
     */
    static circleRectangleCollision(circle, rect) {
        // 找到矩形上距离圆心最近的点
        const closestX = MathUtils.clamp(circle.position.x, rect.position.x, rect.position.x + rect.width);
        const closestY = MathUtils.clamp(circle.position.y, rect.position.y, rect.position.y + rect.height);
        
        // 计算圆心到最近点的距离
        const distanceX = circle.position.x - closestX;
        const distanceY = circle.position.y - closestY;
        const distanceSquared = distanceX * distanceX + distanceY * distanceY;
        
        if (distanceSquared >= circle.radius * circle.radius) {
            return { hasCollision: false, normal: Vector2D.zero(), penetration: 0 };
        }

        const distance = Math.sqrt(distanceSquared);
        const penetration = circle.radius - distance;
        
        // 计算法线
        let normal = Vector2D.zero();
        if (distance > 0) {
            normal = new Vector2D(distanceX / distance, distanceY / distance);
        } else {
            // 圆心在矩形内部，选择最短的法线
            const distances = [
                { dist: circle.position.x - rect.position.x, normal: Vector2D.left() },
                { dist: (rect.position.x + rect.width) - circle.position.x, normal: Vector2D.right() },
                { dist: circle.position.y - rect.position.y, normal: Vector2D.up() },
                { dist: (rect.position.y + rect.height) - circle.position.y, normal: Vector2D.down() }
            ];
            
            const minDist = distances.reduce((min, curr) => curr.dist < min.dist ? curr : min);
            normal = minDist.normal;
        }

        return { hasCollision: true, normal, penetration };
    }
}