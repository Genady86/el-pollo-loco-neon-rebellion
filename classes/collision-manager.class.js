/** Checks collisions and item collection. */
class CollisionManager {
    /**
     * Creates the collision manager.
     * @param {World} world - Current game world.
     */
    constructor(world) {
        this.world = world;
    }

    /** Checks all collisions. */
    checkCollisions() {
        this.collectCoins();
        this.collectBottles();
        this.collectHearts();
        this.world.enemies.forEach((enemy) => this.checkEnemyCollision(enemy));
        this.checkBossCollision();
    }

    /** Collects each coin once. */
    collectCoins() {
        const world = this.world;
        world.coins.forEach((coin) => {
            if (coin.isRemoved || !world.character.isColliding(coin)) return;
            coin.isRemoved = true;
            world.collectedCoins++;
            audioManager.playSound('coin');
            GameUI.updateHUD(world);
        });
    }

    /** Collects bottles. */
    collectBottles() {
        const world = this.world;
        world.bottles.forEach((bottle) => {
            if (bottle.isRemoved || !world.character.isColliding(bottle)) return;
            bottle.isRemoved = true;
            world.bottleCount++;
            audioManager.playSound('pickupBottle');
            GameUI.updateHUD(world);
        });
    }

    /**
     * Checks contact with an enemy.
     * @param {Chicken} enemy - The enemy.
     */
    checkEnemyCollision(enemy) {
        if (enemy.isDead || enemy.isRemoved) return;
        const collision = this.world.character.isColliding(enemy);
        if (collision && !enemy.wasColliding) this.reportCollision(enemy);
        enemy.wasColliding = collision;
    }

    /** Checks whether the boss punch hits Pico. */
    checkBossCollision() {
        const world = this.world;
        if (world.endboss.canHit(world.character)) this.damageCharacter(20);
    }

    /** Restores health when Pico collects a heart. */
    collectHearts() {
        const world = this.world;
        world.hearts.forEach((heart) => {
            if (heart.isRemoved || world.energy >= 100 || !world.character.isColliding(heart)) return;
            heart.isRemoved = true;
            world.energy = Math.min(100, world.energy + 20);
            audioManager.playSound('coin');
            GameUI.updateHUD(world);
        });
    }

    /**
     * Checks if Pico stomps an enemy.
     * @param {Chicken} enemy - The enemy.
     */
    reportCollision(enemy) {
        const world = this.world;
        if (!(enemy instanceof Chicken) || !world.character.isStomping(enemy)) {
            return this.damageCharacter(20);
        }
        enemy.die();
        world.character.speedY = 410;
        world.emitParticles(enemy.x + 50, enemy.y + 20, '#57f5ff');
        audioManager.playSound('bandit');
    }

    /**
     * Damages Pico with a short cooldown.
     * @param {number} amount - Health points.
     */
    damageCharacter(amount) {
        const world = this.world;
        if (GameState.now() - world.lastDamageAt < 1000) return;
        world.lastDamageAt = GameState.now();
        world.energy = Math.max(0, world.energy - amount);
        world.character.hit();
        audioManager.playSound('hurt');
        GameUI.updateHUD(world);
        if (world.energy <= 0) world.endGame(false);
    }
}
