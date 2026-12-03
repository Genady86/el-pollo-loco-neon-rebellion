/** Connects the game objects and game loop. */
class World {
    /**
     * Creates the game world.
     * @param {HTMLCanvasElement} canvas - Game canvas.
     * @param {Keyboard} keyboard - Current keyboard state.
     */
    constructor(canvas, keyboard) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.keyboard = keyboard;
        this.level = createLevel1();
        this.loadLevel();
        this.createCharacter();
        this.createStatusBars();
        this.setupManagers();
        this.renderer = new WorldRenderer(this);
        this.prepareGame();
    }

    /** Creates the game managers. */
    setupManagers() {
        this.collisionManager = new CollisionManager(this);
        this.projectileManager = new ProjectileManager(this);
        this.particleManager = new ParticleManager(this);
    }

    /** Stops the current game. */
    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.frameId);
        audioManager.stopAll();
    }

    /**
     * Draws and updates each frame.
     * @param {number} now - Current time in milliseconds.
     */
    draw(now) {
        if (this.disposed) return;
        const dt = this.lastFrameAt ? Math.min((now - this.lastFrameAt) / 1000, .05) : 0;
        this.lastFrameAt = now;
        if (!GameState.isPaused && !this.ended) this.update(dt);
        this.updateCamera();
        this.renderer.draw();
        this.frameId = requestAnimationFrame((time) => this.draw(time));
    }

    /**
     * Updates the game world.
     * @param {number} dt - Time in seconds.
     */
    update(dt) {
        if (this.endboss.isDead) return this.finishBoss(dt);
        this.character.update(dt);
        this.enemies.forEach((enemy) => enemy.update(dt, this.character.x));
        this.endboss.update(dt, this);
        this.updateDrops(dt);
        this.clouds.forEach((cloud) => cloud.update(dt, this.levelWidth));
        this.checkCollisions();
        this.checkThrowInput();
        this.updateProjectiles(dt);
        this.updateParticles(dt);
        this.updateLanding();
        this.updateBars();
    }


    /**
     * Moves the dropped coins and hearts.
     * @param {number} dt - Time in seconds.
     */
    updateDrops(dt) {
        this.coins.forEach((coin) => coin.update(dt));
        this.hearts.forEach((heart) => heart.update(dt));
    }

    /**
     * Adds a coin or heart near the boss.
     * @param {Endboss} boss - The boss.
     * @param {boolean} heart - True for a heart.
     */
    dropBossItem(boss, heart) {
        if (this.ended || boss.isDead || GameState.isPaused) return;
        if (heart && !this.canDropHeart()) return;
        if (!heart && !this.canDropCoin()) return;
        const x = Math.max(1835, Math.min(this.levelWidth - 45, boss.x - 25 - boss.dropCount * 40));
        const y = boss.y + 65;
        const item = heart ? new HealthPack(x, y) : new Coin(x, y);
        item.bossDrop = true;
        item.startDrop();
        if (heart) this.hearts.push(item);
        else this.coins.push(item);
        GameUI.updateHUD(this);
    }

    /** @returns {boolean} True if Pico needs a heart. */
    canDropHeart() {
        return this.energy <= 80 && !this.hearts.some((heart) => !heart.isRemoved);
    }

    /** @returns {boolean} True if Pico needs more coins. */
    canDropCoin() {
        const available = this.collectedCoins - this.coinsSpent;
        const dropped = this.coins.filter((coin) => coin.bossDrop && !coin.isRemoved);
        return available < 3 && this.bottleCount < 5 && dropped.length < 3;
    }

    /**
     * Waits for the final boss animation before showing victory.
     * @param {number} dt - Time in seconds.
     */
    finishBoss(dt) {
        this.endboss.update(dt, this);
        if (this.endboss.deathDone) this.endGame(true);
    }

    /** The camera follows Pico. */
    updateCamera() {
        const center = this.character.x + this.character.width / 2 - this.canvas.width / 2;
        this.cameraX = Math.max(0, Math.min(center, this.levelWidth - this.canvas.width));
    }

    /** Checks collisions. */
    checkCollisions() {
        this.collisionManager.checkCollisions();
    }

    /** Collects coins. */
    collectCoins() {
        this.collisionManager.collectCoins();
    }

    /** Collects bottles. */
    collectBottles() {
        this.collisionManager.collectBottles();
    }

    /**
     * Checks contact with an enemy.
     * @param {Chicken} enemy - The enemy.
     */
    checkEnemyCollision(enemy) {
        this.collisionManager.checkEnemyCollision(enemy);
    }

    /** Checks contact with the boss. */
    checkBossCollision() {
        this.collisionManager.checkBossCollision();
    }

    /**
     * Handles enemy collisions.
     * @param {Chicken} enemy - The enemy.
     */
    reportCollision(enemy) {
        this.collisionManager.reportCollision(enemy);
    }

    /**
     * Damages Pico.
     * @param {number} amount - Health points.
     */
    damageCharacter(amount) {
        this.collisionManager.damageCharacter(amount);
    }

    /** Checks the distance and available coins. */
    interactWithForge() {
        if (!this.forge || this.ended || GameState.isPaused) return;
        const center = this.character.x + this.character.width / 2;
        const forgeCenter = this.forge.x + this.forge.width / 2;
        if (Math.abs(center - forgeCenter) > 150) {
            return GameUI.setForgeStatus('⚒️ Gehe näher an die Schmiede.');
        }
        if (this.collectedCoins - this.coinsSpent < this.forge.price) {
            return GameUI.setForgeStatus('⚒️ Nicht genug Münzen für +2 Flaschen.');
        }
        this.craftBottles();
    }

    /** Trades three coins for two bottles. */
    craftBottles() {
        this.coinsSpent += this.forge.price;
        this.bottleCount += 2;
        this.emitParticles(this.forge.x + 85, this.forge.y + 60, '#52e9ff');
        audioManager.playSound('coin');
        GameUI.updateHUD(this);
        GameUI.setForgeStatus('⚒️ Geschmiedet! +2 Flaschen, 3 Münzen eingesetzt.');
    }

    /** Checks throw input. */
    checkThrowInput() { this.projectileManager.checkThrowInput(); }

    /** Throws a bottle. */
    throwBottle() { this.projectileManager.throwBottle(); }

    /**
     * Moves thrown bottles.
     * @param {number} dt - Time in seconds.
     */
    updateProjectiles(dt) { this.projectileManager.updateProjectiles(dt); }

    /**
     * Checks a bottle hit.
     * @param {ThrowableObject} bottle - The thrown bottle.
     */
    checkProjectileHit(bottle) { this.projectileManager.checkProjectileHit(bottle); }

    /**
     * Hits an enemy with a bottle.
     * @param {ThrowableObject} bottle - The thrown bottle.
     * @param {Chicken} enemy - The enemy.
     */
    hitEnemyWithBottle(bottle, enemy) { this.projectileManager.hitEnemyWithBottle(bottle, enemy); }

    /**
     * Hits the boss with a bottle.
     * @param {ThrowableObject} bottle - The thrown bottle.
     */
    hitBossWithBottle(bottle) { this.projectileManager.hitBossWithBottle(bottle); }

    /**
     * Breaks a bottle.
     * @param {ThrowableObject} bottle - The thrown bottle.
     */
    breakBottle(bottle) { this.projectileManager.breakBottle(bottle); }

    /**
     * Creates a visual effect.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     * @param {string} color - Color of the effect.
     */
    emitParticles(x, y, color) { this.particleManager.emitParticles(x, y, color); }

    /**
     * Moves the particles.
     * @param {number} dt - Time in seconds.
     */
    updateParticles(dt) { this.particleManager.updateParticles(dt); }

    /** Shows an effect when Pico lands. */
    updateLanding() { this.particleManager.updateLanding(); }

    /** Updates the status bars. */
    updateBars() {
        this.playerBar.setPercentage(this.energy);
        this.bottleBar.setPercentage(this.bottleCount * 20);
        this.bossBar.setPercentage(this.endboss.energy);
    }

    /**
     * Checks if the boss bar should be shown.
     * @returns {boolean} True if the boss bar should be shown.
     */
    isBossVisible() {
        return !this.endboss.isDead && this.character.x > this.endboss.x - 680;
    }

    /**
     * Ends the game.
     * @param {boolean} victory - True if Pico wins.
     */
    endGame(victory) {
        if (this.ended) return;
        this.ended = true;
        if (!victory) this.character.die();
        audioManager.updatePlayback(true);
        if (!victory) audioManager.playSound('dead');
        GameUI.showResult(victory);
    }

    /** Loads the level objects. */
    loadLevel() {
        const game = this;
        game.enemies = game.level.enemies;
        game.clouds = game.level.clouds;
        game.backgroundObjects = game.level.backgroundObjects;
        game.coins = game.level.coins;
        game.hearts = [];
        game.bottles = game.level.bottles;
        game.obstacles = game.level.obstacles;
        game.endboss = game.level.endboss;
        game.forge = game.level.forge;
        game.levelWidth = game.level.level_end_x;
    }

    /** Creates Pico. */
    createCharacter() {
        const game = this;
        game.character = new Character(game.keyboard);
        game.character.levelWidth = game.levelWidth;
        game.character.obstacles = game.obstacles;
        game.character.sleepBlockers = [...game.obstacles, ...game.enemies, game.endboss];
    }

    /** Creates the status bars. */
    createStatusBars() {
        const game = this;
        game.playerBar = new StatusBar(16, 30, 160, '#ff497b', 'LEBEN');
        game.bottleBar = new StatusBar(195, 30, 100, '#43e6db', 'FLASCHEN');
        game.bossBar = new StatusBar(430, 30, 270, '#b65aff', 'ENDBOSS');
    }

    /** Prepares a new game. */
    prepareGame() {
        const game = this;
        this.resetCounters();
        game.projectiles = [];
        game.particles = [];
        game.disposed = false;
        game.lastFrameAt = 0;
        game.lastAboveGround = false;
        game.frameId = requestAnimationFrame((now) => game.draw(now));
    }

    /** Resets health, coins and bottles. */
    resetCounters() {
        const game = this;
        game.cameraX = 0;
        game.energy = 100;
        game.collectedCoins = 0;
        game.coinsSpent = 0;
        game.bottleCount = 0;
        game.lastThrowAt = 0;
        game.lastDamageAt = -Infinity;
        game.throwWasDown = false;
        game.ended = false;
    }
}
