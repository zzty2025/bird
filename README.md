# 愤怒的小鸟 (Angry Birds)

一个基于HTML5 Canvas和JavaScript开发的愤怒的小鸟游戏，具有完整的物理引擎、关卡系统和丰富的游戏功能。

## 🎮 游戏特性

### 核心功能
- **物理引擎**: 自定义2D物理引擎，支持重力、碰撞检测、弹性碰撞
- **多种小鸟**: 红色、黄色、蓝色、黑色、白色小鸟，各有特殊技能
- **丰富关卡**: 包含教程关、城堡攻防等多种关卡类型
- **障碍物系统**: 木头、石头、冰块、玻璃等可破坏障碍物
- **敌人类型**: 普通猪、头盔猪、国王猪

### 游戏系统
- **关卡管理器**: 关卡进度保存、解锁系统、星级评定
- **音效系统**: 背景音乐、音效播放、音量控制
- **粒子系统**: 爆炸、烟雾、火花、羽毛等特效
- **输入管理**: 鼠标、触摸、键盘输入支持
- **UI管理**: 主菜单、关卡选择、设置界面

### 特殊能力
- **黄色小鸟**: 速度提升
- **蓝色小鸟**: 分裂成三只
- **黑色小鸟**: 爆炸攻击
- **白色小鸟**: 投掷蛋炸弹

## 🏗️ 项目结构

```
angry-birds/
├── index.html                 # 主页面
├── styles/
│   └── main.css              # 样式文件
├── js/
│   ├── main.js               # 游戏入口
│   ├── Game.js               # 游戏主类
│   ├── utils/
│   │   ├── MathUtils.js      # 数学工具
│   │   └── Vector2D.js       # 2D向量类
│   ├── physics/
│   │   ├── PhysicsEngine.js  # 物理引擎
│   │   ├── Collider.js       # 碰撞检测
│   │   └── RigidBody.js      # 刚体
│   ├── gameobjects/
│   │   ├── GameObject.js     # 游戏对象基类
│   │   ├── Bird.js           # 小鸟类
│   │   ├── Pig.js            # 猪类
│   │   ├── Obstacle.js       # 障碍物类
│   │   └── Slingshot.js      # 弓弩类
│   ├── levels/
│   │   ├── Level.js          # 关卡类
│   │   └── LevelManager.js   # 关卡管理器
│   ├── audio/
│   │   └── AudioManager.js   # 音频管理器
│   ├── particles/
│   │   └── ParticleSystem.js # 粒子系统
│   ├── input/
│   │   └── InputManager.js   # 输入管理器
│   └── ui/
│       └── UIManager.js      # UI管理器
└── README.md                 # 项目说明
```

## 🚀 快速开始

### 环境要求
- 现代浏览器 (Chrome, Firefox, Safari, Edge)
- 支持HTML5 Canvas和Web Audio API

### 运行游戏
1. 克隆或下载项目文件
2. 使用本地服务器运行（推荐）
   ```bash
   # 使用Python
   python -m http.server 8000
   
   # 使用Node.js
   npx http-server
   
   # 使用PHP
   php -S localhost:8000
   ```
3. 在浏览器中访问 `http://localhost:8000`

### 直接运行
也可以直接双击`index.html`文件运行，但某些功能可能受限。

## 🎯 游戏玩法

### 基本操作
1. **发射小鸟**: 在弹弓附近按住鼠标左键，向后拖拽瞄准，释放发射
2. **使用技能**: 小鸟飞行中按空格键使用特殊技能
3. **游戏目标**: 消灭所有猪，获得最高分数

### 控制方式
- **鼠标左键**: 拖拽弹弓发射小鸟
- **空格键**: 使用小鸟特殊技能
- **ESC**: 返回主菜单/暂停
- **R**: 重新开始关卡
- **D**: 显示调试信息
- **P**: 暂停/继续游戏

## 🔧 技术实现

### 物理引擎
- 自定义2D物理引擎
- 支持重力、碰撞检测、弹性碰撞
- 刚体动力学模拟
- 碰撞响应和分离算法

### 渲染系统
- HTML5 Canvas 2D渲染
- 分层渲染架构
- 粒子特效系统
- 动画和过渡效果

### 架构设计
- 模块化设计，松耦合
- 组件系统
- 事件驱动架构
- 状态管理模式

## 🎨 自定义内容

### 创建新关卡
在`js/levels/Level.js`中添加新的关卡模板：

```javascript
static createCustomLevel() {
    const data = {
        description: '自定义关卡',
        background: 'sky',
        gravity: 500,
        birdTypes: ['red', 'yellow', 'blue'],
        birds: [
            { x: 100, y: 400, type: 'red' }
        ],
        pigs: [
            { x: 800, y: 500, type: 'normal' }
        ],
        obstacles: [
            { x: 750, y: 520, type: 'wood', width: 40, height: 30 }
        ],
        ground: {
            y: 550,
            height: 50,
            texture: 'grass'
        },
        parScore: 10000
    };
    
    return new Level(4, '自定义关卡', data);
}
```

### 添加新小鸟类型
在`js/gameobjects/Bird.js`中扩展小鸟类型：

```javascript
case 'custom':
    this.color = '#FF00FF';
    this.mass = 1.5;
    this.damage = 20;
    this.specialAbility = 'custom';
    break;
```

## 🎵 音频资源

游戏支持以下音频格式：
- **音效**: MP3, OGG, WAV
- **背景音乐**: MP3, OGG

将音频文件放在相应的目录中：
- `sounds/` - 音效文件
- `music/` - 背景音乐文件

## 📱 移动端支持

游戏支持触摸操作：
- 触摸拖拽发射小鸟
- 触摸按钮进行UI交互
- 响应式设计适配不同屏幕

## 🐛 调试功能

按`D`键启用调试模式，显示：
- FPS帧率
- 游戏对象数量
- 粒子数量
- 当前分数和时间
- 物理调试信息

## 🔄 数据保存

游戏使用localStorage保存：
- 关卡进度
- 最高分数
- 获得星数
- 游戏设置

## 📈 性能优化

- 对象池管理
- 粒子数量限制
- 碰撞检测优化
- 渲染层级管理
- 内存泄漏防护

## 🤝 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 发起Pull Request

## 📄 许可证

本项目仅供学习和研究使用。

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和玩家。

---

**享受游戏！** 🎮🐦💥