/**
 * 游戏对象基类
 * 所有游戏中的实体都继承自这个类
 */
class GameObject {
    /**
     * 构造函数
     * @param {Vector2D} position - 初始位置
     * @param {string} type - 对象类型
     */
    constructor(position = Vector2D.zero(), type = 'GameObject') {
        // 基本属性
        this.id = this.generateId();
        this.type = type;
        this.position = position.clone();
        this.rotation = 0;
        this.scale = new Vector2D(1, 1);
        
        // 渲染属性
        this.visible = true;
        this.opacity = 1;
        this.color = '#FFFFFF';
        this.sprite = null;
        this.spriteSheet = null;
        this.currentFrame = 0;
        this.frameTime = 0;
        this.animationSpeed = 0.1;
        
        // 物理属性
        this.rigidBody = null;
        this.collider = null;
        
        // 游戏逻辑属性
        this.active = true;
        this.parent = null;
        this.children = [];
        this.components = [];
        
        // 生命周期
        this.markedForDestruction = false;
        
        // 自定义数据
        this.userData = {};
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    generateId() {
        return 'gameobject_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 添加子对象
     * @param {GameObject} child - 子对象
     */
    addChild(child) {
        if (child && !this.children.includes(child)) {
            this.children.push(child);
            child.parent = this;
        }
    }

    /**
     * 移除子对象
     * @param {GameObject} child - 子对象
     */
    removeChild(child) {
        const index = this.children.indexOf(child);
        if (index > -1) {
            this.children.splice(index, 1);
            child.parent = null;
        }
    }

    /**
     * 添加组件
     * @param {Object} component - 组件对象
     */
    addComponent(component) {
        if (component && !this.components.includes(component)) {
            this.components.push(component);
            if (component.setGameObject) {
                component.setGameObject(this);
            }
        }
    }

    /**
     * 移除组件
     * @param {Object} component - 组件对象
     */
    removeComponent(component) {
        const index = this.components.indexOf(component);
        if (index > -1) {
            this.components.splice(index, 1);
            if (component.setGameObject) {
                component.setGameObject(null);
            }
        }
    }

    /**
     * 获取指定类型的组件
     * @param {Function} componentType - 组件类型
     * @returns {Object|null} 组件实例
     */
    getComponent(componentType) {
        for (const component of this.components) {
            if (component instanceof componentType) {
                return component;
            }
        }
        return null;
    }

    /**
     * 获取世界坐标位置
     * @returns {Vector2D} 世界坐标位置
     */
    getWorldPosition() {
        if (this.parent) {
            const parentWorldPos = this.parent.getWorldPosition();
            return parentWorldPos.add(this.position);
        }
        return this.position.clone();
    }

    /**
     * 获取世界旋转角度
     * @returns {number} 世界旋转角度（弧度）
     */
    getWorldRotation() {
        if (this.parent) {
            return this.parent.getWorldRotation() + this.rotation;
        }
        return this.rotation;
    }

    /**
     * 设置位置
     * @param {Vector2D} position - 新位置
     */
    setPosition(position) {
        this.position = position.clone();
        if (this.rigidBody) {
            this.rigidBody.setPosition(position);
        }
    }

    /**
     * 设置旋转
     * @param {number} rotation - 新旋转角度（弧度）
     */
    setRotation(rotation) {
        this.rotation = rotation;
        if (this.rigidBody) {
            this.rigidBody.setRotation(rotation);
        }
    }

    /**
     * 设置缩放
     * @param {Vector2D} scale - 新缩放值
     */
    setScale(scale) {
        this.scale = scale.clone();
    }

    /**
     * 移动对象
     * @param {Vector2D} delta - 移动增量
     */
    move(delta) {
        this.position = this.position.add(delta);
        if (this.rigidBody) {
            this.rigidBody.setPosition(this.position);
        }
    }

    /**
     * 旋转对象
     * @param {number} deltaRotation - 旋转增量（弧度）
     */
    rotate(deltaRotation) {
        this.rotation += deltaRotation;
        if (this.rigidBody) {
            this.rigidBody.setRotation(this.rotation);
        }
    }

    /**
     * 缩放对象
     * @param {Vector2D} deltaScale - 缩放增量
     */
    scaleObject(deltaScale) {
        this.scale.x *= deltaScale.x;
        this.scale.y *= deltaScale.y;
    }

    /**
     * 销毁对象
     */
    destroy() {
        this.markedForDestruction = true;
        
        // 销毁所有子对象
        for (const child of this.children) {
            child.destroy();
        }
        
        // 销毁物理组件
        if (this.rigidBody) {
            this.rigidBody = null;
        }
        if (this.collider) {
            this.collider = null;
        }
    }

    /**
     * 初始化对象
     * 在对象创建后调用
     */
    initialize() {
        // 子类可以重写此方法
    }

    /**
     * 更新对象
     * @param {number} deltaTime - 时间增量（秒）
     */
    update(deltaTime) {
        if (!this.active) {
            return;
        }

        // 更新物理
        if (this.rigidBody) {
            this.rigidBody.update(deltaTime);
            this.position = this.rigidBody.position.clone();
            this.rotation = this.rigidBody.rotation;
        }

        // 更新碰撞体
        if (this.collider) {
            this.collider.updatePosition(this.position);
        }

        // 更新动画
        this.updateAnimation(deltaTime);

        // 更新组件
        for (const component of this.components) {
            if (component.update) {
                component.update(deltaTime);
            }
        }

        // 更新子对象
        for (const child of this.children) {
            child.update(deltaTime);
        }
    }

    /**
     * 更新动画
     * @param {number} deltaTime - 时间增量
     */
    updateAnimation(deltaTime) {
        if (this.spriteSheet && this.animationSpeed > 0) {
            this.frameTime += deltaTime;
            if (this.frameTime >= this.animationSpeed) {
                this.frameTime = 0;
                this.currentFrame = (this.currentFrame + 1) % this.spriteSheet.frames;
            }
        }
    }

    /**
     * 渲染对象
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     */
    render(ctx) {
        if (!this.visible || !this.active) {
            return;
        }

        ctx.save();

        // 应用变换
        const worldPos = this.getWorldPosition();
        ctx.translate(worldPos.x, worldPos.y);
        ctx.rotate(this.getWorldRotation());
        ctx.scale(this.scale.x, this.scale.y);
        ctx.globalAlpha = this.opacity;

        // 渲染组件
        for (const component of this.components) {
            if (component.render) {
                component.render(ctx);
            }
        }

        // 渲染子对象
        for (const child of this.children) {
            child.render(ctx);
        }

        ctx.restore();
    }

    /**
     * 处理碰撞
     * @param {GameObject} other - 碰撞的另一个对象
     * @param {Object} collisionInfo - 碰撞信息
     */
    onCollisionEnter(other, collisionInfo) {
        // 子类可以重写此方法
    }

    /**
     * 处理碰撞持续
     * @param {GameObject} other - 碰撞的另一个对象
     * @param {Object} collisionInfo - 碰撞信息
     */
    onCollisionStay(other, collisionInfo) {
        // 子类可以重写此方法
    }

    /**
     * 处理碰撞结束
     * @param {GameObject} other - 碰撞的另一个对象
     */
    onCollisionExit(other) {
        // 子类可以重写此方法
    }

    /**
     * 处理鼠标点击
     * @param {Vector2D} mousePosition - 鼠标位置
     */
    onMouseClick(mousePosition) {
        // 子类可以重写此方法
    }

    /**
     * 处理鼠标按下
     * @param {Vector2D} mousePosition - 鼠标位置
     */
    onMouseDown(mousePosition) {
        // 子类可以重写此方法
    }

    /**
     * 处理鼠标释放
     * @param {Vector2D} mousePosition - 鼠标位置
     */
    onMouseUp(mousePosition) {
        // 子类可以重写此方法
    }

    /**
     * 处理鼠标移动
     * @param {Vector2D} mousePosition - 鼠标位置
     */
    onMouseMove(mousePosition) {
        // 子类可以重写此方法
    }

    /**
     * 检查点是否在对象内
     * @param {Vector2D} point - 检查的点
     * @returns {boolean} 点是否在对象内
     */
    containsPoint(point) {
        if (this.collider) {
            return this.collider.containsPoint(point);
        }
        return false;
    }

    /**
     * 获取边界框
     * @returns {Object} 边界框 {x, y, width, height}
     */
    getBounds() {
        if (this.collider) {
            return this.collider.getBounds();
        }
        
        // 默认边界框
        const size = 50; // 默认大小
        return {
            x: this.position.x - size / 2,
            y: this.position.y - size / 2,
            width: size,
            height: size
        };
    }

    /**
     * 序列化对象
     * @returns {Object} 序列化后的数据
     */
    serialize() {
        return {
            id: this.id,
            type: this.type,
            position: { x: this.position.x, y: this.position.y },
            rotation: this.rotation,
            scale: { x: this.scale.x, y: this.scale.y },
            visible: this.visible,
            active: this.active,
            userData: this.userData
        };
    }

    /**
     * 反序列化对象
     * @param {Object} data - 序列化数据
     */
    deserialize(data) {
        this.id = data.id || this.generateId();
        this.type = data.type || this.type;
        this.position = new Vector2D(data.position.x, data.position.y);
        this.rotation = data.rotation || 0;
        this.scale = new Vector2D(data.scale.x, data.scale.y);
        this.visible = data.visible !== undefined ? data.visible : true;
        this.active = data.active !== undefined ? data.active : true;
        this.userData = data.userData || {};
    }
}