import Matter from 'matter-js';

const { Engine, Render, Runner, World, Bodies, Composite, Mouse, MouseConstraint, Constraint, Events, Vector } = Matter;

// Create engine
const engine = Engine.create();
const world = engine.world;

// Create renderer
const render = Render.create({
    element: document.body,
    engine: engine,
    options: {
        width: window.innerWidth,
        height: window.innerHeight,
        wireframes: false,
        background: '#87CEEB'
    }
});

Render.run(render);

// Create runner
const runner = Runner.create();
Runner.run(runner, engine);

// State
let bird;
let sling;
let isFiring = false;
let score = 0;
const anchor = { x: 200, y: window.innerHeight - 200 };

function updateScore(val) {
    score += val;
    const scoreEl = document.getElementById('score');
    if (scoreEl) scoreEl.innerText = score;
}

// Setup Level
function setupLevel() {
    Composite.clear(world);
    Engine.clear(engine);
    
    // Reset Score logic? Or keep it? Let's keep total score but maybe reset if we restart fully.
    // For now, "setupLevel" is like "Next Level" or "Retry", so we can keep score or reset. 
    // Let's NOT reset score here to allow accumulation, unless we want a full restart.
    // Actually, usually R restarts the level so score might reset for that level. 
    // Let's just keep accumulating for fun.

    // Re-add static bodies
    // Ground
    const ground = Bodies.rectangle(window.innerWidth / 2, window.innerHeight - 20, window.innerWidth, 40, { 
        isStatic: true,
        label: 'Ground',
        render: { fillStyle: '#2e2b44' }
    });

    // Platform
    const platform = Bodies.rectangle(window.innerWidth - 300, window.innerHeight - 150, 300, 20, { 
        isStatic: true,
        label: 'Platform',
        render: { fillStyle: '#8B4513' }
    });

    // Walls
    const wallRight = Bodies.rectangle(window.innerWidth + 25, window.innerHeight / 2, 50, window.innerHeight, { isStatic: true, label: 'Wall' });

    World.add(world, [ground, platform, wallRight]);

    // Bird
    bird = Bodies.circle(anchor.x, anchor.y, 20, {
        density: 0.004,
        restitution: 0.5,
        label: 'Bird',
        render: { fillStyle: '#ff0000' }
    });

    // Slingshot constraint
    sling = Constraint.create({
        pointA: anchor,
        bodyB: bird,
        stiffness: 0.05,
        length: 1,
        damping: 0.1,
        render: {
            visible: true,
            lineWidth: 5,
            strokeStyle: '#333'
        }
    });

    World.add(world, [bird, sling]);
    isFiring = false;

    // Targets (Simple structure)
    const boxOptions = { label: 'Block', render: { fillStyle: '#CD853F' } };
    const pigOptions = { label: 'Pig', render: { fillStyle: '#00FF00' } };

    const box1 = Bodies.rectangle(window.innerWidth - 300, window.innerHeight - 190, 40, 40, boxOptions);
    const box2 = Bodies.rectangle(window.innerWidth - 250, window.innerHeight - 190, 40, 40, boxOptions);
    const pig1 = Bodies.circle(window.innerWidth - 275, window.innerHeight - 190, 15, pigOptions);

    const box3 = Bodies.rectangle(window.innerWidth - 275, window.innerHeight - 240, 100, 20, boxOptions);
    const pig2 = Bodies.circle(window.innerWidth - 275, window.innerHeight - 270, 15, pigOptions);

    World.add(world, [box1, box2, pig1, box3, pig2]);
    
    // Re-add mouse constraint since we cleared the world
    addMouseControl();
}

let mouseConstraint;
function addMouseControl() {
    const mouse = Mouse.create(render.canvas);
    mouseConstraint = MouseConstraint.create(engine, {
        mouse: mouse,
        constraint: {
            stiffness: 0.2,
            render: { visible: false }
        }
    });
    World.add(world, mouseConstraint);
    render.mouse = mouse;
}

// Initial setup
setupLevel();

// Game Loop Logic
Events.on(mouseConstraint, 'enddrag', function(event) {
    if (event.body === bird) {
        isFiring = true;
    }
});

Events.on(engine, 'afterUpdate', function() {
    // Firing logic
    if (isFiring && sling.bodyB) {
        const birdPos = bird.position;
        if (birdPos.x > anchor.x + 5 && bird.velocity.x > 0) {
            sling.bodyB = null;
            sling.render.visible = false;
            isFiring = false;
            
            // Auto reset after 5 seconds if we want, or wait for user to press R
            // Let's only auto-reset if all pigs are dead?
        }
    }

    // Check for pigs falling off world
    const bodies = Composite.allBodies(world);
    for (let i = 0; i < bodies.length; i++) {
        const body = bodies[i];
        if (body.label === 'Pig' && !body.isDead) {
            if (body.position.y > window.innerHeight + 50) {
                // Pig fell off
                body.isDead = true;
                World.remove(world, body);
                updateScore(100);
            }
        } else if (body.label === 'Bird') {
             // If bird falls off, maybe reset?
             if (body.position.y > window.innerHeight + 100) {
                 // Bird fell off
             }
        }
    }
});

// Collision Logic for high impact
Events.on(engine, 'collisionStart', function(event) {
    const pairs = event.pairs;
    const speedThreshold = 8;

    for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i];
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        // Check A
        if (bodyA.label === 'Pig' && !bodyA.isDead) {
             if (bodyB.speed > speedThreshold || bodyA.speed > speedThreshold) {
                 bodyA.isDead = true;
                 World.remove(world, bodyA);
                 updateScore(100);
             }
        }

        // Check B
        if (bodyB.label === 'Pig' && !bodyB.isDead) {
             if (bodyA.speed > speedThreshold || bodyB.speed > speedThreshold) {
                 bodyB.isDead = true;
                 World.remove(world, bodyB);
                 updateScore(100);
             }
        }
    }
});

// Resize handler
window.addEventListener('resize', () => {
    render.canvas.width = window.innerWidth;
    render.canvas.height = window.innerHeight;
});

// Manual Reset with R key
window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        setupLevel();
        // Reset score if wanted: 
        // score = 0; updateScore(0);
    }
});
