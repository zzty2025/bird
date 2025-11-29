/**
 * 2D向量类
 * 用于处理游戏中的位置、速度、加速度等向量运算
 */
class Vector2D {
    /**
     * 构造函数
     * @param {number} x - x分量
     * @param {number} y - y分量
     */
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    /**
     * 向量加法
     * @param {Vector2D} other - 另一个向量
     * @returns {Vector2D} 新向量
     */
    add(other) {
        return new Vector2D(this.x + other.x, this.y + other.y);
    }

    /**
     * 向量减法
     * @param {Vector2D} other - 另一个向量
     * @returns {Vector2D} 新向量
     */
    subtract(other) {
        return new Vector2D(this.x - other.x, this.y - other.y);
    }

    /**
     * 向量数乘
     * @param {number} scalar - 标量
     * @returns {Vector2D} 新向量
     */
    multiply(scalar) {
        return new Vector2D(this.x * scalar, this.y * scalar);
    }

    /**
     * 向量除法
     * @param {number} scalar - 标量
     * @returns {Vector2D} 新向量
     */
    divide(scalar) {
        if (scalar === 0) {
            throw new Error('Cannot divide by zero');
        }
        return new Vector2D(this.x / scalar, this.y / scalar);
    }

    /**
     * 计算向量长度（模）
     * @returns {number} 向量长度
     */
    magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    /**
     * 计算向量长度的平方
     * @returns {number} 向量长度的平方
     */
    magnitudeSquared() {
        return this.x * this.x + this.y * this.y;
    }

    /**
     * 向量归一化
     * @returns {Vector2D} 归一化后的向量
     */
    normalize() {
        const mag = this.magnitude();
        if (mag === 0) {
            return new Vector2D(0, 0);
        }
        return this.divide(mag);
    }

    /**
     * 计算两个向量的点积
     * @param {Vector2D} other - 另一个向量
     * @returns {number} 点积结果
     */
    dot(other) {
        return this.x * other.x + this.y * other.y;
    }

    /**
     * 计算两个向量的叉积（2D）
     * @param {Vector2D} other - 另一个向量
     * @returns {number} 叉积结果
     */
    cross(other) {
        return this.x * other.y - this.y * other.x;
    }

    /**
     * 计算两个向量之间的角度
     * @param {Vector2D} other - 另一个向量
     * @returns {number} 角度（弧度）
     */
    angleBetween(other) {
        const dotProduct = this.dot(other);
        const magnitudes = this.magnitude() * other.magnitude();
        
        if (magnitudes === 0) {
            return 0;
        }
        
        return Math.acos(dotProduct / magnitudes);
    }

    /**
     * 旋转向量
     * @param {number} angle - 旋转角度（弧度）
     * @returns {Vector2D} 旋转后的向量
     */
    rotate(angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector2D(
            this.x * cos - this.y * sin,
            this.x * sin + this.y * cos
        );
    }

    /**
     * 计算两个向量之间的距离
     * @param {Vector2D} other - 另一个向量
     * @returns {number} 距离
     */
    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * 克隆向量
     * @returns {Vector2D} 克隆的向量
     */
    clone() {
        return new Vector2D(this.x, this.y);
    }

    /**
     * 设置向量分量
     * @param {number} x - x分量
     * @param {number} y - y分量
     * @returns {Vector2D} 当前向量
     */
    set(x, y) {
        this.x = x;
        this.y = y;
        return this;
    }

    /**
     * 检查向量是否相等
     * @param {Vector2D} other - 另一个向量
     * @param {number} tolerance - 容差
     * @returns {boolean} 是否相等
     */
    equals(other, tolerance = 0.0001) {
        return Math.abs(this.x - other.x) < tolerance &&
               Math.abs(this.y - other.y) < tolerance;
    }

    /**
     * 将向量转换为字符串
     * @returns {string} 字符串表示
     */
    toString() {
        return `Vector2D(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`;
    }

    /**
     * 从角度创建单位向量
     * @param {number} angle - 角度（弧度）
     * @returns {Vector2D} 单位向量
     */
    static fromAngle(angle) {
        return new Vector2D(Math.cos(angle), Math.sin(angle));
    }

    /**
     * 计算线性插值
     * @param {Vector2D} start - 起始向量
     * @param {Vector2D} end - 结束向量
     * @param {number} t - 插值参数 (0-1)
     * @returns {Vector2D} 插值结果
     */
    static lerp(start, end, t) {
        return new Vector2D(
            start.x + (end.x - start.x) * t,
            start.y + (end.y - start.y) * t
        );
    }

    /**
     * 创建零向量
     * @returns {Vector2D} 零向量
     */
    static zero() {
        return new Vector2D(0, 0);
    }

    /**
     * 创建单位向量 (1, 0)
     * @returns {Vector2D} 单位向量
     */
    static one() {
        return new Vector2D(1, 0);
    }

    /**
     * 创建上方向向量 (0, -1)
     * @returns {Vector2D} 上方向向量
     */
    static up() {
        return new Vector2D(0, -1);
    }

    /**
     * 创建下方向向量 (0, 1)
     * @returns {Vector2D} 下方向向量
     */
    static down() {
        return new Vector2D(0, 1);
    }

    /**
     * 创建左方向向量 (-1, 0)
     * @returns {Vector2D} 左方向向量
     */
    static left() {
        return new Vector2D(-1, 0);
    }

    /**
     * 创建右方向向量 (1, 0)
     * @returns {Vector2D} 右方向向量
     */
    static right() {
        return new Vector2D(1, 0);
    }
}