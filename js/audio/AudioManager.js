/**
 * 音频管理器类
 * 负责游戏中的音效和背景音乐管理
 */
class AudioManager {
    constructor() {
        this.sounds = {};
        this.music = {};
        this.isMuted = false;
        this.soundVolume = 0.7;
        this.musicVolume = 0.5;
        this.currentMusic = null;
        this.audioContext = null;
        
        // 初始化音频上下文
        this.initializeAudioContext();
        
        // 预加载音频文件
        this.preloadAudio();
    }

    /**
     * 初始化音频上下文
     */
    initializeAudioContext() {
        try {
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
        }
    }

    /**
     * 预加载音频文件
     */
    preloadAudio() {
        // 音效文件列表
        const soundFiles = {
            // 小鸟相关
            'bird_launch': 'sounds/bird_launch.mp3',
            'bird_fly': 'sounds/bird_fly.mp3',
            'bird_hit': 'sounds/bird_hit.mp3',
            'bird_special': 'sounds/bird_special.mp3',
            
            // 猪相关
            'pig_hit': 'sounds/pig_hit.mp3',
            'pig_destroy': 'sounds/pig_destroy.mp3',
            'pig_laugh': 'sounds/pig_laugh.mp3',
            
            // 障碍物相关
            'wood_break': 'sounds/wood_break.mp3',
            'stone_break': 'sounds/stone_break.mp3',
            'ice_break': 'sounds/ice_break.mp3',
            'glass_break': 'sounds/glass_break.mp3',
            
            // 游戏相关
            'slingshot_pull': 'sounds/slingshot_pull.mp3',
            'slingshot_release': 'sounds/slingshot_release.mp3',
            'explosion': 'sounds/explosion.mp3',
            'star_collect': 'sounds/star_collect.mp3',
            'level_complete': 'sounds/level_complete.mp3',
            'game_over': 'sounds/game_over.mp3',
            
            // UI相关
            'button_click': 'sounds/button_click.mp3',
            'menu_open': 'sounds/menu_open.mp3',
            'menu_close': 'sounds/menu_close.mp3'
        };

        // 背景音乐文件列表
        const musicFiles = {
            'main_theme': 'music/main_theme.mp3',
            'level_theme': 'music/level_theme.mp3',
            'victory_theme': 'music/victory_theme.mp3',
            'menu_theme': 'music/menu_theme.mp3'
        };

        // 加载音效
        this.loadSounds(soundFiles);
        
        // 加载背景音乐
        this.loadMusic(musicFiles);
    }

    /**
     * 加载音效
     * @param {Object} soundFiles - 音效文件映射
     */
    loadSounds(soundFiles) {
        for (const [name, path] of Object.entries(soundFiles)) {
            this.loadSound(name, path);
        }
    }

    /**
     * 加载单个音效
     * @param {string} name - 音效名称
     * @param {string} path - 文件路径
     */
    loadSound(name, path) {
        const audio = new Audio(path);
        audio.preload = 'auto';
        
        audio.addEventListener('canplaythrough', () => {
            console.log(`Sound loaded: ${name}`);
        }, { once: true });
        
        audio.addEventListener('error', () => {
            console.warn(`Failed to load sound: ${name}`);
        }, { once: true });
        
        this.sounds[name] = audio;
    }

    /**
     * 加载背景音乐
     * @param {Object} musicFiles - 音乐文件映射
     */
    loadMusic(musicFiles) {
        for (const [name, path] of Object.entries(musicFiles)) {
            this.loadMusicTrack(name, path);
        }
    }

    /**
     * 加载单个音乐轨道
     * @param {string} name - 音乐名称
     * @param {string} path - 文件路径
     */
    loadMusicTrack(name, path) {
        const audio = new Audio(path);
        audio.preload = 'auto';
        audio.loop = true;
        audio.volume = this.musicVolume;
        
        audio.addEventListener('canplaythrough', () => {
            console.log(`Music loaded: ${name}`);
        }, { once: true });
        
        audio.addEventListener('error', () => {
            console.warn(`Failed to load music: ${name}`);
        }, { once: true });
        
        this.music[name] = audio;
    }

    /**
     * 播放音效
     * @param {string} name - 音效名称
     * @param {number} volume - 音量 (0-1)
     * @param {number} pitch - 音调变化 (-1 到 1)
     */
    playSound(name, volume = 1, pitch = 0) {
        if (this.isMuted || !this.sounds[name]) {
            return;
        }

        const sound = this.sounds[name];
        
        // 克隆音频对象以支持同时播放多个相同音效
        const soundClone = sound.cloneNode();
        soundClone.volume = volume * this.soundVolume;
        
        // 应用音调变化（如果支持）
        if (pitch !== 0 && soundClone.playbackRate !== undefined) {
            soundClone.playbackRate = 1 + pitch;
        }
        
        soundClone.play().catch(error => {
            console.warn(`Failed to play sound: ${name}`, error);
        });
    }

    /**
     * 播放背景音乐
     * @param {string} name - 音乐名称
     * @param {boolean} fadeIn - 是否淡入
     */
    playMusic(name, fadeIn = true) {
        if (this.isMuted || !this.music[name]) {
            return;
        }

        // 停止当前音乐
        this.stopMusic(fadeIn);

        this.currentMusic = this.music[name];
        this.currentMusic.volume = fadeIn ? 0 : this.musicVolume;
        
        this.currentMusic.play().catch(error => {
            console.warn(`Failed to play music: ${name}`, error);
        });

        // 淡入效果
        if (fadeIn) {
            this.fadeMusicIn(this.currentMusic, 1000);
        }
    }

    /**
     * 停止背景音乐
     * @param {boolean} fadeOut - 是否淡出
     */
    stopMusic(fadeOut = true) {
        if (this.currentMusic) {
            if (fadeOut) {
                this.fadeMusicOut(this.currentMusic, 500, () => {
                    this.currentMusic.pause();
                    this.currentMusic.currentTime = 0;
                });
            } else {
                this.currentMusic.pause();
                this.currentMusic.currentTime = 0;
            }
            this.currentMusic = null;
        }
    }

    /**
     * 暂停背景音乐
     */
    pauseMusic() {
        if (this.currentMusic) {
            this.currentMusic.pause();
        }
    }

    /**
     * 恢复背景音乐
     */
    resumeMusic() {
        if (this.currentMusic && !this.isMuted) {
            this.currentMusic.play().catch(error => {
                console.warn('Failed to resume music:', error);
            });
        }
    }

    /**
     * 音乐淡入
     * @param {HTMLAudioElement} audio - 音频元素
     * @param {number} duration - 淡入时间（毫秒）
     */
    fadeMusicIn(audio, duration) {
        const targetVolume = this.musicVolume;
        const startVolume = 0;
        const startTime = Date.now();
        
        const fade = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            audio.volume = startVolume + (targetVolume - startVolume) * progress;
            
            if (progress < 1) {
                requestAnimationFrame(fade);
            }
        };
        
        fade();
    }

    /**
     * 音乐淡出
     * @param {HTMLAudioElement} audio - 音频元素
     * @param {number} duration - 淡出时间（毫秒）
     * @param {Function} callback - 完成回调
     */
    fadeMusicOut(audio, duration, callback) {
        const startVolume = audio.volume;
        const startTime = Date.now();
        
        const fade = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            audio.volume = startVolume * (1 - progress);
            
            if (progress < 1) {
                requestAnimationFrame(fade);
            } else if (callback) {
                callback();
            }
        };
        
        fade();
    }

    /**
     * 设置音效音量
     * @param {number} volume - 音量 (0-1)
     */
    setSoundVolume(volume) {
        this.soundVolume = Math.max(0, Math.min(1, volume));
    }

    /**
     * 设置音乐音量
     * @param {number} volume - 音量 (0-1)
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        
        // 更新当前播放的音乐音量
        if (this.currentMusic) {
            this.currentMusic.volume = this.musicVolume;
        }
    }

    /**
     * 静音/取消静音
     * @param {boolean} muted - 是否静音
     */
    setMuted(muted) {
        this.isMuted = muted;
        
        if (muted) {
            this.pauseMusic();
        } else {
            this.resumeMusic();
        }
    }

    /**
     * 切换静音状态
     */
    toggleMute() {
        this.setMuted(!this.isMuted);
        return this.isMuted;
    }

    /**
     * 创建程序化音效
     * @param {string} type - 音效类型
     * @param {Object} options - 音效选项
     */
    createProceduralSound(type, options = {}) {
        if (!this.audioContext) {
            return;
        }

        const context = this.audioContext;
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);

        switch (type) {
            case 'hit':
                oscillator.frequency.setValueAtTime(200, context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(50, context.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.3, context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.1);
                oscillator.start(context.currentTime);
                oscillator.stop(context.currentTime + 0.1);
                break;
                
            case 'explosion':
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(100, context.currentTime);
                gainNode.gain.setValueAtTime(0.5, context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
                oscillator.start(context.currentTime);
                oscillator.stop(context.currentTime + 0.3);
                break;
                
            case 'collect':
                oscillator.frequency.setValueAtTime(400, context.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(800, context.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.2, context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.1);
                oscillator.start(context.currentTime);
                oscillator.stop(context.currentTime + 0.1);
                break;
        }
    }

    /**
     * 播放游戏相关音效的便捷方法
     */
    playBirdLaunch() {
        this.playSound('bird_launch');
    }

    playBirdHit() {
        this.playSound('bird_hit');
    }

    playPigDestroy() {
        this.playSound('pig_destroy');
    }

    playWoodBreak() {
        this.playSound('wood_break');
    }

    playStoneBreak() {
        this.playSound('stone_break');
    }

    playIceBreak() {
        this.playSound('ice_break');
    }

    playGlassBreak() {
        this.playSound('glass_break');
    }

    playSlingshotPull() {
        this.playSound('slingshot_pull');
    }

    playSlingshotRelease() {
        this.playSound('slingshot_release');
    }

    playExplosion() {
        this.playSound('explosion');
    }

    playStarCollect() {
        this.playSound('star_collect');
    }

    playLevelComplete() {
        this.playSound('level_complete');
    }

    playGameOver() {
        this.playSound('game_over');
    }

    playButtonClick() {
        this.playSound('button_click');
    }

    playMainTheme() {
        this.playMusic('main_theme');
    }

    playLevelTheme() {
        this.playMusic('level_theme');
    }

    playVictoryTheme() {
        this.playMusic('victory_theme');
    }

    playMenuTheme() {
        this.playMusic('menu_theme');
    }

    /**
     * 获取音频状态
     * @returns {Object} 音频状态信息
     */
    getAudioStatus() {
        return {
            isMuted: this.isMuted,
            soundVolume: this.soundVolume,
            musicVolume: this.musicVolume,
            currentMusic: this.currentMusic ? this.currentMusic.src : null,
            soundsLoaded: Object.keys(this.sounds).length,
            musicLoaded: Object.keys(this.music).length
        };
    }

    /**
     * 销毁音频管理器
     */
    destroy() {
        this.stopMusic(false);
        
        // 停止所有音效
        Object.values(this.sounds).forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });
        
        // 停止所有音乐
        Object.values(this.music).forEach(music => {
            music.pause();
            music.currentTime = 0;
        });
        
        // 清空引用
        this.sounds = {};
        this.music = {};
        this.currentMusic = null;
    }
}