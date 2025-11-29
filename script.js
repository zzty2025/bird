const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 600;

// Game Constants
const GRAVITY = 0.5;
const FRICTION = 0.99; // Air resistance
const GROUND_FRICTION = 0.8;
const BOUNCE = 0.6;

let score = 0;
const scoreElement = document.getElementById('score');

// Utility
class Vector {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    add(v) { return new Vector(this.x + v.x, this.y + v.y); }
    sub(v) { return new Vector(this.x - v.x, this.y - v.y); }
    mult(n) { return new Vector(this.x * n, this.y * n); }
    mag() { return Math.sqrt(this.x * this.x + this.y * this.y); }
    normalize() {
        const m = this.mag();
        if (m === 0) return new Vector(0, 0);
        return new Vector(this.x / m, this.y / m);
    }
    dist(v) { return Math.sqrt(Math.pow(this.x - v.x, 2) + Math.pow(this.y - v.y, 2)); }
    static distance(v1, v2) { return Math.sqrt(Math.pow(v1.x - v2.x, 2) + Math.pow(v1.y - v2.y, 2)); }
}

class Entity {
    constructor(x, y, color) {
        this.pos = new Vector(x, y);
        this.vel = new Vector(0, 0);
        this.acc = new Vector(0, 0);
        this.color = color;
        this.markedForDeletion = false;
        this.isStatic = false;
    }

    update() {
        if (this.isStatic) return;

        this.vel = this.vel.add(this.acc);
        this.vel = this.vel.mult(FRICTION);
        this.pos = this.pos.add(this.vel);
        this.acc = new Vector(0, 0);
    }

    draw(ctx) {
        // Override
    }
}

class Circle extends Entity {
    constructor(x, y, radius, color, mass = 1) {
        super(x, y, color);
        this.radius = radius;
        this.mass = mass;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.pos.x, this.pos.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
    }
}

class Rectangle extends Entity {
    constructor(x, y, width, height, color, mass = 5) {
        super(x, y, color);
        this.width = width;
        this.height = height;
        this.mass = mass;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.pos.x, this.pos.y, this.width, this.height);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.pos.x, this.pos.y, this.width, this.height);
    }
    
    getCenter() {
        return new Vector(this.pos.x + this.width / 2, this.pos.y + this.height / 2);
    }
}

// Game Objects
let bird;
let enemies = [];
let obstacles = [];
let sling;

class Slingshot {
    constructor(x, y) {
        this.pos = new Vector(x, y);
        this.active = false;
        this.dragPos = new Vector(x, y);
        this.maxPull = 100;
        this.isDragging = false;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.moveTo(this.pos.x, this.pos.y);
        ctx.lineTo(this.dragPos.x, this.dragPos.y);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#5D4037';
        ctx.stroke();
        ctx.closePath();

        // Base
        ctx.fillStyle = '#5D4037';
        ctx.fillRect(this.pos.x - 5, this.pos.y, 10, 60);
    }

    update(mousePos, isMouseDown) {
        if (isMouseDown && this.isDragging) {
            let pull = mousePos.sub(this.pos);
            if (pull.mag() > this.maxPull) {
                pull = pull.normalize().mult(this.maxPull);
            }
            this.dragPos = this.pos.add(pull);
        } else if (!isMouseDown && this.isDragging) {
            // Release
            this.isDragging = false;
            this.shoot();
            this.dragPos = new Vector(this.pos.x, this.pos.y);
        }
    }

    shoot() {
        if (!bird) return;
        
        let force = this.pos.sub(this.dragPos).mult(0.25); // Launch power multiplier
        bird.vel = force;
        bird.isStatic = false; // Enable physics for bird
        bird.launched = true;
    }
}

// Setup
function init() {
    score = 0;
    scoreElement.textContent = `Score: ${score}`;
    
    bird = new Circle(150, 400, 15, 'red', 10);
    bird.isStatic = true; // Held in slingshot initially
    bird.launched = false;

    sling = new Slingshot(150, 400);

    enemies = [];
    obstacles = [];

    // Create a simple level structure
    // Ground
    // We treat ground as a special case or just a big static rectangle
    
    // Pigs
    enemies.push(new Circle(600, 500, 15, 'green', 5));
    enemies.push(new Circle(680, 400, 15, 'green', 5));

    // Blocks (wood)
    // Structure 1
    obstacles.push(new Rectangle(550, 520, 20, 80, '#D2B48C', 10)); // Left pillar
    obstacles.push(new Rectangle(630, 520, 20, 80, '#D2B48C', 10)); // Right pillar
    obstacles.push(new Rectangle(550, 500, 100, 20, '#D2B48C', 5)); // Top plank

    // Structure 2 (taller)
    obstacles.push(new Rectangle(650, 450, 20, 150, '#8B4513', 20)); 
}

// Input Handling
let mousePos = new Vector(0, 0);
let isMouseDown = false;

canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    mousePos = new Vector(e.clientX - rect.left, e.clientY - rect.top);
    isMouseDown = true;

    // Check if clicking near slingshot/bird
    if (!bird.launched && mousePos.dist(sling.pos) < 50) {
        sling.isDragging = true;
    }
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mousePos = new Vector(e.clientX - rect.left, e.clientY - rect.top);
});

canvas.addEventListener('mouseup', () => {
    isMouseDown = false;
});

document.getElementById('reset-btn').addEventListener('click', init);

// Physics Engine
function checkCollisions() {
    // Ground collision
    const groundY = canvas.height - 20;

    // Bird
    if (bird.pos.y + bird.radius > groundY) {
        bird.pos.y = groundY - bird.radius;
        bird.vel.y *= -BOUNCE * GROUND_FRICTION;
        bird.vel.x *= GROUND_FRICTION;
    }
    if (bird.pos.x - bird.radius < 0) {
        bird.pos.x = bird.radius;
        bird.vel.x *= -BOUNCE;
    }
    if (bird.pos.x + bird.radius > canvas.width) {
        bird.pos.x = canvas.width - bird.radius;
        bird.vel.x *= -BOUNCE;
    }

    // Enemies collision with ground
    enemies.forEach(pig => {
        if (pig.pos.y + pig.radius > groundY) {
            pig.pos.y = groundY - pig.radius;
            pig.vel.y *= -BOUNCE * GROUND_FRICTION;
            pig.vel.x *= GROUND_FRICTION;
        }
    });

    // Obstacles collision with ground
    obstacles.forEach(obs => {
        if (obs.pos.y + obs.height > groundY) {
            obs.pos.y = groundY - obs.height;
            obs.vel.y *= -BOUNCE * GROUND_FRICTION;
            obs.vel.x *= GROUND_FRICTION;
        }
    });

    // Bird vs Enemies
    enemies.forEach(pig => {
        if (Vector.distance(bird.pos, pig.pos) < bird.radius + pig.radius) {
            // Kill pig if bird is fast enough
            if (bird.vel.mag() > 2 || pig.vel.mag() > 2) {
                pig.markedForDeletion = true;
                score += 100;
                scoreElement.textContent = `Score: ${score}`;
            }
            resolveCircleCollision(bird, pig);
        }
    });

    // Bird vs Obstacles (Circle vs Rect)
    obstacles.forEach(obs => {
        resolveCircleRectCollision(bird, obs);
        // Simple destruction logic for blocks if hit hard
        if (bird.vel.mag() > 15) {
             // Maybe damage block? For now just bounce.
        }
    });

    // Obstacles vs Obstacles (Rect vs Rect)
    // Simplified: Just naive iterating. 
    for (let i = 0; i < obstacles.length; i++) {
        for (let j = i + 1; j < obstacles.length; j++) {
            resolveRectCollision(obstacles[i], obstacles[j]);
        }
    }
    
    // Pigs vs Obstacles
    enemies.forEach(pig => {
        obstacles.forEach(obs => {
            resolveCircleRectCollision(pig, obs);
             // Kill pig if crushed by block
             if (obs.vel.mag() > 2) {
                 pig.markedForDeletion = true;
                 score += 100;
                 scoreElement.textContent = `Score: ${score}`;
             }
        });
    });
}

function resolveCircleCollision(c1, c2) {
    let dx = c2.pos.x - c1.pos.x;
    let dy = c2.pos.y - c1.pos.y;
    let dist = Math.sqrt(dx*dx + dy*dy);

    if (dist < c1.radius + c2.radius) {
        let angle = Math.atan2(dy, dx);
        let sin = Math.sin(angle);
        let cos = Math.cos(angle);

        // Rotate velocities
        let v1 = new Vector(c1.vel.x * cos + c1.vel.y * sin, c1.vel.y * cos - c1.vel.x * sin);
        let v2 = new Vector(c2.vel.x * cos + c2.vel.y * sin, c2.vel.y * cos - c2.vel.x * sin);

        // Collision reaction
        let vTotal = v1.x - v2.x;
        v1.x = ((c1.mass - c2.mass) * v1.x + 2 * c2.mass * v2.x) / (c1.mass + c2.mass);
        v2.x = vTotal + v1.x;

        c1.vel = new Vector(v1.x * cos - v1.y * sin, v1.y * cos + v1.x * sin);
        c2.vel = new Vector(v2.x * cos - v2.y * sin, v2.y * cos + v2.x * sin);

        // Separate
        let overlap = (c1.radius + c2.radius - dist) / 2;
        c1.pos.x -= overlap * cos;
        c1.pos.y -= overlap * sin;
        c2.pos.x += overlap * cos;
        c2.pos.y += overlap * sin;
        
        // Dampen
        c1.vel = c1.vel.mult(BOUNCE);
        c2.vel = c2.vel.mult(BOUNCE);
    }
}

function resolveRectCollision(r1, r2) {
    let dx = (r1.pos.x + r1.width/2) - (r2.pos.x + r2.width/2);
    let dy = (r1.pos.y + r1.height/2) - (r2.pos.y + r2.height/2);
    let width = (r1.width + r2.width) / 2;
    let height = (r1.height + r2.height) / 2;
    
    if (Math.abs(dx) <= width && Math.abs(dy) <= height) {
        let overlapX = width - Math.abs(dx);
        let overlapY = height - Math.abs(dy);
        
        if (overlapX < overlapY) {
            let shift = overlapX / 2;
            // Horizontal collision
            if (dx > 0) {
                // r1 is to the right of r2
                r1.pos.x += shift;
                r2.pos.x -= shift;
                
                // Elastic bounce (simplified)
                let vRelX = r1.vel.x - r2.vel.x;
                r1.vel.x -= vRelX * 0.5; // Transfer some momentum
                r2.vel.x += vRelX * 0.5;
            } else {
                r1.pos.x -= shift;
                r2.pos.x += shift;
                
                let vRelX = r1.vel.x - r2.vel.x;
                r1.vel.x -= vRelX * 0.5;
                r2.vel.x += vRelX * 0.5;
            }
        } else {
            let shift = overlapY / 2;
            // Vertical collision
            if (dy > 0) {
                // r1 is below r2
                r1.pos.y += shift;
                r2.pos.y -= shift;
                
                // Bounce vertical
                let vRelY = r1.vel.y - r2.vel.y;
                r1.vel.y -= vRelY * 0.5;
                r2.vel.y += vRelY * 0.5;
            } else {
                // r1 is above r2 (resting on it)
                r1.pos.y -= shift;
                r2.pos.y += shift;
                
                let vRelY = r1.vel.y - r2.vel.y;
                r1.vel.y -= vRelY * 0.5;
                r2.vel.y += vRelY * 0.5;
                
                // Friction
                r1.vel.x *= FRICTION;
                r2.vel.x *= FRICTION;
            }
        }
    }
}

function resolveCircleRectCollision(circle, rect) {
    // Find closest point on rect to circle center
    let testX = circle.pos.x;
    let testY = circle.pos.y;

    if (circle.pos.x < rect.pos.x) testX = rect.pos.x;
    else if (circle.pos.x > rect.pos.x + rect.width) testX = rect.pos.x + rect.width;
    
    if (circle.pos.y < rect.pos.y) testY = rect.pos.y;
    else if (circle.pos.y > rect.pos.y + rect.height) testY = rect.pos.y + rect.height;

    let distX = circle.pos.x - testX;
    let distY = circle.pos.y - testY;
    let distance = Math.sqrt((distX*distX) + (distY*distY));

    if (distance <= circle.radius) {
        // Collision
        // Normal vector from closest point to circle center
        let normal = new Vector(distX, distY).normalize();
        
        // Separate
        let overlap = circle.radius - distance;
        
        // If overlap is tiny or zero (center inside rect), force up
        if (distance === 0) {
            normal = new Vector(0, -1);
            overlap = circle.radius;
        }

        circle.pos = circle.pos.add(normal.mult(overlap));
        
        // Reflect velocity
        let dot = circle.vel.x * normal.x + circle.vel.y * normal.y;
        circle.vel = circle.vel.sub(normal.mult(2 * dot));
        circle.vel = circle.vel.mult(BOUNCE);
        
        // Transfer some energy to rect?
        // For this simple demo, we just make the block move a bit if hit hard
        if (circle.vel.mag() > 2) {
            // rect.vel = rect.vel.add(circle.vel.mult(0.2)); 
            // Simplifying: Static blocks stay static-ish unless implemented fully
        }
    }
}


function update() {
    sling.update(mousePos, isMouseDown);

    if (bird.launched) {
        bird.acc.y += GRAVITY;
        bird.update();
    } else {
        bird.pos = sling.dragPos; // Bird follows slingshot band
    }

    enemies.forEach((pig, index) => {
        pig.acc.y += GRAVITY;
        pig.update();
        if (pig.markedForDeletion) {
            enemies.splice(index, 1);
        }
    });

    obstacles.forEach(obs => {
        obs.acc.y += GRAVITY;
        obs.update();
    });

    checkCollisions();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Ground
    ctx.fillStyle = '#654321';
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
    // Grass
    ctx.fillStyle = '#228B22';
    ctx.fillRect(0, canvas.height - 25, canvas.width, 5);

    sling.draw(ctx); // Draw back band

    enemies.forEach(pig => pig.draw(ctx));
    obstacles.forEach(obs => obs.draw(ctx));

    if (!bird.launched) {
         // Draw bird on top of back band
         bird.draw(ctx);
         // Draw front band
         if (sling.isDragging) {
             ctx.beginPath();
             ctx.moveTo(sling.pos.x, sling.pos.y);
             ctx.lineTo(bird.pos.x, bird.pos.y);
             ctx.lineWidth = 5;
             ctx.strokeStyle = '#5D4037';
             ctx.stroke();
         }
    } else {
        bird.draw(ctx);
    }
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

// Start
init();
loop();
