/**
 * 数学工具类
 * 提供游戏中常用的数学计算功能
 */
class MathUtils {
    /**
     * 将角度转换为弧度
     * @param {number} degrees - 角度值
     * @returns {number} 弧度值
     */
    static degreesToRadians(degrees) {
        return degrees * Math.PI / 180;
    }

    /**
     * 将弧度转换为角度
     * @param {number} radians - 弧度值
     * @returns {number} 角度值
     */
    static radiansToDegrees(radians) {
        return radians * 180 / Math.PI;
    }

    /**
     * 计算两点之间的距离
     * @param {number} x1 - 第一个点的x坐标
     * @param {number} y1 - 第一个点的y坐标
     * @param {number} x2 - 第二个点的x坐标
     * @param {number} y2 - 第二个点的y坐标
     * @returns {number} 两点之间的距离
     */
    static distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * 限制数值在指定范围内
     * @param {number} value - 要限制的值
     * @param {number} min - 最小值
     * @param {number} max - 最大值
     * @returns {number} 限制后的值
     */
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    /**
     * 线性插值
     * @param {number} start - 起始值
     * @param {number} end - 结束值
     * @param {number} t - 插值参数 (0-1)
     * @returns {number} 插值结果
     */
    static lerp(start, end, t) {
        return start + (end - start) * t;
    }

    /**
     * 计算抛物线轨迹点
     * @param {number} startX - 起始x坐标
     * @param {number} startY - 起始y坐标
     * @param {number} velocityX - x方向速度
     * @param {number} velocityY - y方向速度
     * @param {number} gravity - 重力加速度
     * @param {number} time - 时间
     * @returns {Object} 包含x和y坐标的对象
     */
    static calculateTrajectory(startX, startY, velocityX, velocityY, gravity, time) {
        return {
            x: startX + velocityX * time,
            y: startY + velocityY * time + 0.5 * gravity * time * time
        };
    }

    /**
     * 计算抛物线轨迹点数组
     * @param {number} startX - 起始x坐标
     * @param {number} startY - 起始y坐标
     * @param {number} velocityX - x方向速度
     * @param {number} velocityY - y方向速度
     * @param {number} gravity - 重力加速度
     * @param {number} maxTime - 最大时间
     * @param {number} step - 时间步长
     * @returns {Array} 轨迹点数组
     */
    static calculateTrajectoryPoints(startX, startY, velocityX, velocityY, gravity, maxTime = 3, step = 0.1) {
        const points = [];
        for (let t = 0; t <= maxTime; t += step) {
            const point = this.calculateTrajectory(startX, startY, velocityX, velocityY, gravity, t);
            points.push(point);
            
            // 如果y坐标超过画布底部，停止计算
            if (point.y > 600) {
                break;
            }
        }
        return points;
    }

    /**
     * 检查两个矩形是否相交
     * @param {Object} rect1 - 第一个矩形 {x, y, width, height}
     * @param {Object} rect2 - 第二个矩形 {x, y, width, height}
     * @returns {boolean} 是否相交
     */
    static rectIntersect(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    /**
     * 检查两个圆形是否相交
     * @param {Object} circle1 - 第一个圆形 {x, y, radius}
     * @param {Object} circle2 - 第二个圆形 {x, y, radius}
     * @returns {boolean} 是否相交
     */
    static circleIntersect(circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < circle1.radius + circle2.radius;
    }

    /**
     * 生成随机整数
     * @param {number} min - 最小值
     * @param {number} max - 最大值
     * @returns {number} 随机整数
     */
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * 生成随机浮点数
     * @param {number} min - 最小值
     * @param {number} max - 最大值
     * @returns {number} 随机浮点数
     */
    static randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    }

    /**
     * 计算向量的点积
     * @param {number} x1 - 第一个向量的x分量
     * @param {number} y1 - 第一个向量的y分量
     * @param {number} x2 - 第二个向量的x分量
     * @param {number} y2 - 第二个向量的y分量
     * @returns {number} 点积结果
     */
    static dotProduct(x1, y1, x2, y2) {
        return x1 * x2 + y1 * y2;
    }

    /**
     * 计算向量的叉积（2D）
     * @param {number} x1 - 第一个向量的x分量
     * @param {number} y1 - 第一个向量的y分量
     * @param {number} x2 - 第二个向量的x分量
     * @param {number} y2 - 第二个向量的y分量
     * @returns {number} 叉积结果
     */
    static crossProduct(x1, y1, x2, y2) {
        return x1 * y2 - y1 * x2;
    }
}