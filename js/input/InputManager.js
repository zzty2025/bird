/**
 * 输入管理器类
 * 负责处理用户输入（鼠标、触摸、键盘）
 */
class InputManager {
    constructor() {
        this.mousePosition = Vector2D.zero();
        this.lastMousePosition = Vector2D.zero();
        this.isMouseDown = false;
        this.isMouseDragging = false;
        this.mouseDragStart = Vector2D.zero();
        this.mouseDragEnd = Vector2D.zero();
        
        this.keys = {};
        this.lastKeys = {};
        
        this.touchPosition = Vector2D.zero();
        this.isTouching = false;
        this.isTouchDragging = false;
        this.touchDragStart = Vector2D.zero();
        this.touchDragEnd = Vector2D.zero();
        
        // 事件监听器
        this.eventListeners = {
            mouseDown: [],
            mouseUp: [],
            mouseMove: [],
            mouseClick: [],
            mouseDrag: [],
            keyDown: [],
            keyUp: [],
            touchStart: [],
            touchEnd: [],
            touchMove: [],
            touchDrag: []
        };
        
        // 初始化事件监听
        this.initializeEventListeners();
    }

    /**
     * 初始化事件监听器
     */
    initializeEventListeners() {
        // 鼠标事件
        document.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('click', this.handleClick.bind(this));
        
        // 键盘事件
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        document.addEventListener('keyup', this.handleKeyUp.bind(this));
        
        // 触摸事件
        document.addEventListener('touchstart', this.handleTouchStart.bind(this));
        document.addEventListener('touchend', this.handleTouchEnd.bind(this));
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        
        // 防止触摸事件的默认行为
        document.addEventListener('touchstart', this.preventDefault, { passive: false });
        document.addEventListener('touchmove', this.preventDefault, { passive: false });
    }

    /**
     * 防止默认行为
     * @param {Event} event - 事件对象
     */
    preventDefault(event) {
        if (event.touches.length > 1) {
            event.preventDefault();
        }
    }

    /**
     * 处理鼠标按下事件
     * @param {MouseEvent} event - 鼠标事件
     */
    handleMouseDown(event) {
        this.updateMousePosition(event);
        this.isMouseDown = true;
        this.isMouseDragging = false;
        this.mouseDragStart = this.mousePosition.clone();
        this.mouseDragEnd = this.mousePosition.clone();
        
        this.triggerEvent('mouseDown', {
            position: this.mousePosition.clone(),
            button: event.button,
            altKey: event.altKey,
            ctrlKey: event.ctrlKey,
            shiftKey: event.shiftKey
        });
    }

    /**
     * 处理鼠标释放事件
     * @param {MouseEvent} event - 鼠标事件
     */
    handleMouseUp(event) {
        this.updateMousePosition(event);
        const wasDragging = this.isMouseDragging;
        
        this.isMouseDown = false;
        this.isMouseDragging = false;
        this.mouseDragEnd = this.mousePosition.clone();
        
        this.triggerEvent('mouseUp', {
            position: this.mousePosition.clone(),
            button: event.button,
            wasDragging: wasDragging,
            dragStart: this.mouseDragStart,
            dragEnd: this.mouseDragEnd,
            dragDistance: this.mouseDragStart.distanceTo(this.mouseDragEnd)
        });
    }

    /**
     * 处理鼠标移动事件
     * @param {MouseEvent} event - 鼠标事件
     */
    handleMouseMove(event) {
        this.lastMousePosition = this.mousePosition.clone();
        this.updateMousePosition(event);
        
        if (this.isMouseDown) {
            if (!this.isMouseDragging) {
                // 检查是否开始拖拽
                const dragDistance = this.mouseDragStart.distanceTo(this.mousePosition);
                if (dragDistance > 5) { // 5像素的拖拽阈值
                    this.isMouseDragging = true;
                }
            }
            
            if (this.isMouseDragging) {
                this.mouseDragEnd = this.mousePosition.clone();
                
                this.triggerEvent('mouseDrag', {
                    position: this.mousePosition.clone(),
                    dragStart: this.mouseDragStart,
                    dragEnd: this.mouseDragEnd,
                    dragVector: this.mouseDragEnd.subtract(this.mouseDragStart),
                    dragDistance: this.mouseDragStart.distanceTo(this.mouseDragEnd),
                    delta: this.mousePosition.subtract(this.lastMousePosition)
                });
            }
        }
        
        this.triggerEvent('mouseMove', {
            position: this.mousePosition.clone(),
            delta: this.mousePosition.subtract(this.lastMousePosition),
            isDragging: this.isMouseDragging
        });
    }

    /**
     * 处理鼠标点击事件
     * @param {MouseEvent} event - 鼠标事件
     */
    handleClick(event) {
        this.updateMousePosition(event);
        
        this.triggerEvent('mouseClick', {
            position: this.mousePosition.clone(),
            button: event.button,
            altKey: event.altKey,
            ctrlKey: event.ctrlKey,
            shiftKey: event.shiftKey
        });
    }

    /**
     * 处理键盘按下事件
     * @param {KeyboardEvent} event - 键盘事件
     */
    handleKeyDown(event) {
        this.lastKeys[event.code] = this.keys[event.code] || false;
        this.keys[event.code] = true;
        
        this.triggerEvent('keyDown', {
            code: event.code,
            key: event.key,
            isRepeat: event.repeat,
            altKey: event.altKey,
            ctrlKey: event.ctrlKey,
            shiftKey: event.shiftKey
        });
    }

    /**
     * 处理键盘释放事件
     * @param {KeyboardEvent} event - 键盘事件
     */
    handleKeyUp(event) {
        this.lastKeys[event.code] = this.keys[event.code];
        this.keys[event.code] = false;
        
        this.triggerEvent('keyUp', {
            code: event.code,
            key: event.key,
            altKey: event.altKey,
            ctrlKey: event.ctrlKey,
            shiftKey: event.shiftKey
        });
    }

    /**
     * 处理触摸开始事件
     * @param {TouchEvent} event - 触摸事件
     */
    handleTouchStart(event) {
        if (event.touches.length === 1) {
            const touch = event.touches[0];
            this.updateTouchPosition(touch);
            this.isTouching = true;
            this.isTouchDragging = false;
            this.touchDragStart = this.touchPosition.clone();
            this.touchDragEnd = this.touchPosition.clone();
            
            this.triggerEvent('touchStart', {
                position: this.touchPosition.clone(),
                touch: touch
            });
        }
    }

    /**
     * 处理触摸结束事件
     * @param {TouchEvent} event - 触摸事件
     */
    handleTouchEnd(event) {
        const wasDragging = this.isTouchDragging;
        
        this.isTouching = false;
        this.isTouchDragging = false;
        
        this.triggerEvent('touchEnd', {
            position: this.touchPosition.clone(),
            wasDragging: wasDragging,
            dragStart: this.touchDragStart,
            dragEnd: this.touchDragEnd,
            dragDistance: this.touchDragStart.distanceTo(this.touchDragEnd)
        });
    }

    /**
     * 处理触摸移动事件
     * @param {TouchEvent} event - 触摸事件
     */
    handleTouchMove(event) {
        if (event.touches.length === 1) {
            const touch = event.touches[0];
            const lastPosition = this.touchPosition.clone();
            this.updateTouchPosition(touch);
            
            if (this.isTouching) {
                if (!this.isTouchDragging) {
                    // 检查是否开始拖拽
                    const dragDistance = this.touchDragStart.distanceTo(this.touchPosition);
                    if (dragDistance > 10) { // 10像素的拖拽阈值
                        this.isTouchDragging = true;
                    }
                }
                
                if (this.isTouchDragging) {
                    this.touchDragEnd = this.touchPosition.clone();
                    
                    this.triggerEvent('touchDrag', {
                        position: this.touchPosition.clone(),
                        dragStart: this.touchDragStart,
                        dragEnd: this.touchDragEnd,
                        dragVector: this.touchDragEnd.subtract(this.touchDragStart),
                        dragDistance: this.touchDragStart.distanceTo(this.touchDragEnd),
                        delta: this.touchPosition.subtract(lastPosition)
                    });
                }
            }
        }
    }

    /**
     * 更新鼠标位置
     * @param {MouseEvent} event - 鼠标事件
     */
    updateMousePosition(event) {
        const rect = event.target.getBoundingClientRect();
        this.mousePosition.x = event.clientX - rect.left;
        this.mousePosition.y = event.clientY - rect.top;
    }

    /**
     * 更新触摸位置
     * @param {Touch} touch - 触摸对象
     */
    updateTouchPosition(touch) {
        const rect = touch.target.getBoundingClientRect();
        this.touchPosition.x = touch.clientX - rect.left;
        this.touchPosition.y = touch.clientY - rect.top;
    }

    /**
     * 添加事件监听器
     * @param {string} eventType - 事件类型
     * @param {Function} callback - 回调函数
     */
    addEventListener(eventType, callback) {
        if (this.eventListeners[eventType]) {
            this.eventListeners[eventType].push(callback);
        }
    }

    /**
     * 移除事件监听器
     * @param {string} eventType - 事件类型
     * @param {Function} callback - 回调函数
     */
    removeEventListener(eventType, callback) {
        if (this.eventListeners[eventType]) {
            const index = this.eventListeners[eventType].indexOf(callback);
            if (index > -1) {
                this.eventListeners[eventType].splice(index, 1);
            }
        }
    }

    /**
     * 触发事件
     * @param {string} eventType - 事件类型
     * @param {Object} eventData - 事件数据
     */
    triggerEvent(eventType, eventData) {
        if (this.eventListeners[eventType]) {
            for (const callback of this.eventListeners[eventType]) {
                try {
                    callback(eventData);
                } catch (error) {
                    console.error(`Error in ${eventType} event callback:`, error);
                }
            }
        }
    }

    /**
     * 检查键是否被按下
     * @param {string} keyCode - 键码
     * @returns {boolean} 是否被按下
     */
    isKeyPressed(keyCode) {
        return this.keys[keyCode] || false;
    }

    /**
     * 检查键是否刚被按下
     * @param {string} keyCode - 键码
     * @returns {boolean} 是否刚被按下
     */
    isKeyJustPressed(keyCode) {
        return this.keys[keyCode] && !this.lastKeys[keyCode];
    }

    /**
     * 检查键是否刚被释放
     * @param {string} keyCode - 键码
     * @returns {boolean} 是否刚被释放
     */
    isKeyJustReleased(keyCode) {
        return !this.keys[keyCode] && this.lastKeys[keyCode];
    }

    /**
     * 获取鼠标位置
     * @returns {Vector2D} 鼠标位置
     */
    getMousePosition() {
        return this.mousePosition.clone();
    }

    /**
     * 获取触摸位置
     * @returns {Vector2D} 触摸位置
     */
    getTouchPosition() {
        return this.touchPosition.clone();
    }

    /**
     * 检查是否正在拖拽
     * @returns {boolean} 是否正在拖拽
     */
    isDragging() {
        return this.isMouseDragging || this.isTouchDragging;
    }

    /**
     * 获取拖拽向量
     * @returns {Vector2D} 拖拽向量
     */
    getDragVector() {
        if (this.isMouseDragging) {
            return this.mouseDragEnd.subtract(this.mouseDragStart);
        } else if (this.isTouchDragging) {
            return this.touchDragEnd.subtract(this.touchDragStart);
        }
        return Vector2D.zero();
    }

    /**
     * 获取拖拽距离
     * @returns {number} 拖拽距离
     */
    getDragDistance() {
        if (this.isMouseDragging) {
            return this.mouseDragStart.distanceTo(this.mouseDragEnd);
        } else if (this.isTouchDragging) {
            return this.touchDragStart.distanceTo(this.touchDragEnd);
        }
        return 0;
    }

    /**
     * 获取拖拽开始位置
     * @returns {Vector2D} 拖拽开始位置
     */
    getDragStart() {
        if (this.isMouseDragging) {
            return this.mouseDragStart.clone();
        } else if (this.isTouchDragging) {
            return this.touchDragStart.clone();
        }
        return Vector2D.zero();
    }

    /**
     * 获取拖拽结束位置
     * @returns {Vector2D} 拖拽结束位置
     */
    getDragEnd() {
        if (this.isMouseDragging) {
            return this.mouseDragEnd.clone();
        } else if (this.isTouchDragging) {
            return this.touchDragEnd.clone();
        }
        return Vector2D.zero();
    }

    /**
     * 将鼠标位置转换为世界坐标
     * @param {Canvas} canvas - Canvas元素
     * @param {Camera} camera - 摄像机（可选）
     * @returns {Vector2D} 世界坐标
     */
    mouseToWorld(canvas, camera = null) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        let worldX = this.mousePosition.x * scaleX;
        let worldY = this.mousePosition.y * scaleY;
        
        if (camera) {
            worldX += camera.position.x - canvas.width / 2;
            worldY += camera.position.y - canvas.height / 2;
        }
        
        return new Vector2D(worldX, worldY);
    }

    /**
     * 将触摸位置转换为世界坐标
     * @param {Canvas} canvas - Canvas元素
     * @param {Camera} camera - 摄像机（可选）
     * @returns {Vector2D} 世界坐标
     */
    touchToWorld(canvas, camera = null) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        let worldX = this.touchPosition.x * scaleX;
        let worldY = this.touchPosition.y * scaleY;
        
        if (camera) {
            worldX += camera.position.x - canvas.width / 2;
            worldY += camera.position.y - canvas.height / 2;
        }
        
        return new Vector2D(worldX, worldY);
    }

    /**
     * 重置输入状态
     */
    reset() {
        this.isMouseDown = false;
        this.isMouseDragging = false;
        this.isTouching = false;
        this.isTouchDragging = false;
        this.keys = {};
        this.lastKeys = {};
    }

    /**
     * 销毁输入管理器
     */
    destroy() {
        // 移除所有事件监听器
        document.removeEventListener('mousedown', this.handleMouseDown);
        document.removeEventListener('mouseup', this.handleMouseUp);
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('click', this.handleClick);
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
        document.removeEventListener('touchstart', this.handleTouchStart);
        document.removeEventListener('touchend', this.handleTouchEnd);
        document.removeEventListener('touchmove', this.handleTouchMove);
        
        // 清空事件监听器
        for (const eventType in this.eventListeners) {
            this.eventListeners[eventType] = [];
        }
        
        // 重置状态
        this.reset();
    }
}