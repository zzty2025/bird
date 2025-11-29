/**
 * 弓弩类
 * 用于发射小鸟的弹弓
 */
class Slingshot extends GameObject {
    /**
     * 构造函数
     * @param {Vector2D} position - 弹弓位置
     */
    constructor(position) {
        super(position, 'Slingshot');
        this.width = 30;
        this.height = 80;
        this.bandLength = 100; // 弹弓皮筋长度
        this.maxPullDistance = 150; // 最大拉动距离
        this.currentBird = null; // 当前准备发射的小鸟
        this.isPulling = false;
        this.pullStartPos = null;
        this.pullCurrentPos = null;
        
        // 设置渲染属性
        this.setupRendering();
    }

    /**
     * 设置渲染属性
     */
    setupRendering() {
        this.color = '#8B4513';
        this.bandColor = '#654321';
        this.bandWidth = 8;
    }

    /**
     * 设置小鸟
     * @param {Bird} bird - 要设置的小鸟
     */
    setBird(bird) {
        if (this.currentBird) {
            this.currentBird.endDrag();
        }
        
        this.currentBird = bird;
        if (bird) {
            bird.setPosition(this.position);
            bird.startDrag();
        }
    }

    /**
     * 开始拉动
     * @param {Vector2D} position - 拉动起始位置
     */
    startPull(position) {
        if (!this.currentBird || this.currentBird.isLaunched) {
            return false;
        }
        
        this.isPulling = true;
        this.pullStartPos = this.position.clone();
        this.pullCurrentPos = position.clone();
        
        return true;
    }

    /**
     * 更新拉动位置
     * @param {Vector2D} position - 当前拉动位置
     */
    updatePull(position) {
        if (!this.isPulling || !this.currentBird) {
            return;
        }
        
        // 限制拉动距离
        const pullVector = position.subtract(this.position);
        const pullDistance = pullVector.magnitude();
        
        if (pullDistance > this.maxPullDistance) {
            const limitedPosition = this.position.add(pullVector.normalize().multiply(this.maxPullDistance));
            this.pullCurrentPos = limitedPosition;
        } else {
            this.pullCurrentPos = position;
        }
        
        // 更新小鸟位置
        this.currentBird.drag(this.pullCurrentPos);
    }

    /**
     * 结束拉动并发射
     * @returns {Vector2D|null} 发射速度向量
     */
    endPull() {
        if (!this.isPulling || !this.currentBird) {
            return null;
        }
        
        this.isPulling = false;
        
        // 计算发射速度
        const velocity = this.calculateLaunchVelocity(this.pullCurrentPos);
        
        // 发射小鸟
        this.currentBird.launch(velocity);
        
        // 清除当前小鸟
        this.currentBird = null;
        this.pullCurrentPos = null;
        
        return velocity;
    }

    /**
     * 计算发射速度
     * @param {Vector2D} pullPosition - 拉动位置
     * @returns {Vector2D} 发射速度向量
     */
    calculateLaunchVelocity(pullPosition) {
        if (!pullPosition) {
            return Vector2D.zero();
        }
        
        // 计算拉动向量
        const pullVector = this.position.subtract(pullPosition);
        const pullDistance = pullVector.magnitude();
        
        // 速度与拉动距离成正比
        const speedMultiplier = 8; // 速度倍数
        const velocity = pullVector.normalize().multiply(pullDistance * speedMultiplier);
        
        return velocity;
    }

    /**
     * 获取拉动距离
     * @returns {number} 拉动距离
     */
    getPullDistance() {
        if (!this.pullCurrentPos) {
            return 0;
        }
        
        return this.pullCurrentPos.distanceTo(this.position);
    }

    /**
     * 获取拉动力度百分比
     * @returns {number} 拉动力度百分比 (0-1)
     */
    getPullPower() {
        const pullDistance = this.getPullDistance();
        return Math.min(pullDistance / this.maxPullDistance, 1);
    }

    /**
     * 检查是否有小鸟准备发射
     * @returns {boolean} 是否有准备发射的小鸟
     */
    hasBirdReady() {
        return this.currentBird !== null && !this.currentBird.isLaunched;
    }

    /**
     * 渲染对象
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    render(ctx) {
        if (!this.visible) {
            return;
        }

        ctx.save();
        
        // 渲染弹弓本体
        this.renderSlingshotFrame(ctx);
        
        // 渲染皮筋
        this.renderSlingshotBand(ctx);
        
        // 渲染力度指示器
        if (this.isPulling) {
            this.renderPowerIndicator(ctx);
        }
        
        ctx.restore();
    }

    /**
     * 渲染弹弓框架
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderSlingshotFrame(ctx) {
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        
        // 左支架
        ctx.beginPath();
        ctx.moveTo(-this.width / 2, this.height / 2);
        ctx.lineTo(-this.width / 2, -this.height / 2);
        ctx.lineTo(-this.width / 4, -this.height / 2 - 10);
        ctx.stroke();
        
        // 右支架
        ctx.beginPath();
        ctx.moveTo(this.width / 2, this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 2);
        ctx.lineTo(this.width / 4, -this.height / 2 - 10);
        ctx.stroke();
        
        // 底座
        ctx.fillRect(-this.width / 2 - 5, this.height / 2, this.width + 10, 10);
        ctx.strokeRect(-this.width / 2 - 5, this.height / 2, this.width + 10, 10);
        
        // 横梁
        ctx.fillRect(-this.width / 2 - 5, -this.height / 2 - 5, this.width + 10, 10);
        ctx.strokeRect(-this.width / 2 - 5, -this.height / 2 - 5, this.width + 10, 10);
    }

    /**
     * 渲染弹弓皮筋
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderSlingshotBand(ctx) {
        ctx.strokeStyle = this.bandColor;
        ctx.lineWidth = this.bandWidth;
        ctx.lineCap = 'round';
        
        // 皮筋固定点
        const leftAnchor = new Vector2D(-this.width / 2, -this.height / 2);
        const rightAnchor = new Vector2D(this.width / 2, -this.height / 2);
        
        // 皮筋连接点
        let bandPoint;
        if (this.currentBird && !this.currentBird.isLaunched) {
            bandPoint = this.currentBird.position;
        } else {
            bandPoint = this.position;
        }
        
        // 绘制左侧皮筋
        ctx.beginPath();
        ctx.moveTo(leftAnchor.x, leftAnchor.y);
        
        if (this.isPulling && this.pullCurrentPos) {
            // 拉动时的曲线效果
            const controlPoint1 = leftAnchor.add(new Vector2D(0, 20));
            const controlPoint2 = bandPoint.add(new Vector2D(-10, 0));
            ctx.quadraticCurveTo(controlPoint1.x, controlPoint1.y, bandPoint.x, bandPoint.y);
        } else {
            // 正常状态
            ctx.lineTo(bandPoint.x, bandPoint.y);
        }
        ctx.stroke();
        
        // 绘制右侧皮筋
        ctx.beginPath();
        ctx.moveTo(rightAnchor.x, rightAnchor.y);
        
        if (this.isPulling && this.pullCurrentPos) {
            // 拉动时的曲线效果
            const controlPoint1 = rightAnchor.add(new Vector2D(0, 20));
            const controlPoint2 = bandPoint.add(new Vector2D(10, 0));
            ctx.quadraticCurveTo(controlPoint1.x, controlPoint1.y, bandPoint.x, bandPoint.y);
        } else {
            // 正常状态
            ctx.lineTo(bandPoint.x, bandPoint.y);
        }
        ctx.stroke();
        
        // 绘制皮筋连接点
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.arc(bandPoint.x, bandPoint.y, this.bandWidth / 2, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 渲染力度指示器
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderPowerIndicator(ctx) {
        const power = this.getPullPower();
        const indicatorWidth = 200;
        const indicatorHeight = 20;
        const indicatorX = this.position.x - indicatorWidth / 2;
        const indicatorY = this.position.y + this.height / 2 + 30;
        
        // 背景
        ctx.fillStyle = '#00000080';
        ctx.fillRect(indicatorX, indicatorY, indicatorWidth, indicatorHeight);
        
        // 力度条
        const powerColor = power > 0.7 ? '#FF0000' : 
                          power > 0.4 ? '#FFFF00' : '#00FF00';
        
        ctx.fillStyle = powerColor;
        ctx.fillRect(indicatorX, indicatorY, indicatorWidth * power, indicatorHeight);
        
        // 边框
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(indicatorX, indicatorY, indicatorWidth, indicatorHeight);
        
        // 力度文字
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`力度: ${Math.round(power * 100)}%`, this.position.x, indicatorY - 5);
    }

    /**
     * 渲染轨迹预览
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    renderTrajectoryPreview(ctx) {
        if (!this.isPulling || !this.pullCurrentPos) {
            return;
        }
        
        const velocity = this.calculateLaunchVelocity(this.pullCurrentPos);
        
        if (velocity.magnitude() < 10) {
            return;
        }
        
        const points = MathUtils.calculateTrajectoryPoints(
            this.pullCurrentPos.x,
            this.pullCurrentPos.y,
            velocity.x,
            velocity.y,
            500,
            3,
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
     * 处理鼠标按下
     * @param {Vector2D} mousePosition - 鼠标位置
     */
    onMouseDown(mousePosition) {
        // 检查是否点击在弹弓附近
        const distance = mousePosition.distanceTo(this.position);
        if (distance < this.bandLength && this.hasBirdReady()) {
            return this.startPull(mousePosition);
        }
        
        return false;
    }

    /**
     * 处理鼠标移动
     * @param {Vector2D} mousePosition - 鼠标位置
     */
    onMouseMove(mousePosition) {
        if (this.isPulling) {
            this.updatePull(mousePosition);
        }
    }

    /**
     * 处理鼠标释放
     * @param {Vector2D} mousePosition - 鼠标位置
     */
    onMouseUp(mousePosition) {
        if (this.isPulling) {
            return this.endPull();
        }
        
        return null;
    }

    /**
     * 序列化弹弓
     * @returns {Object} 序列化数据
     */
    serialize() {
        const data = super.serialize();
        data.hasBird = this.currentBird !== null;
        data.isPulling = this.isPulling;
        return data;
    }

    /**
     * 反序列化弹弓
     * @param {Object} data - 序列化数据
     */
    deserialize(data) {
        super.deserialize(data);
        // 弹弓状态通常不需要完全序列化，因为小鸟状态会单独处理
    }
}