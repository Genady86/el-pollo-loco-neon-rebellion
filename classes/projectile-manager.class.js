/** Handles thrown bottles and their hits. */
class ProjectileManager {
    /**
     * Creates the projectile manager.
     * @param {World} world - Current game world.
     */
    constructor(world) {
        this.world = world;
    }

    /** Checks if a bottle can be thrown. */
    checkThrowInput() {
        const world = this.world;
        const pressed = world.keyboard.THROW;
        const allowed = GameState.now() - world.lastThrowAt >= 350;
        if (pressed && !world.throwWasDown && allowed) this.throwBottle();
        world.throwWasDown = pressed;
    }

    /** Throws a bottle in the current direction. */
    throwBottle() {
        const world = this.world;
        if (world.bottleCount <= 0) return;
        const direction = world.character.otherDirection ? -1 : 1;
        const x = world.character.x + (direction > 0 ? 85 : 0);
        world.projectiles.push(new ThrowableObject(x, world.character.y + 50, direction));
        world.bottleCount--;
        world.lastThrowAt = GameState.now();
        GameUI.updateHUD(world);
    }

    /**
     * Moves and removes thrown bottles.
     * @param {number} dt - Time in seconds.
     */
    updateProjectiles(dt) {
        const world = this.world;
        world.projectiles.forEach((bottle) => {
            if (bottle.isRemoved) return;
            bottle.update(dt);
            this.checkProjectileHit(bottle);
        });
        world.projectiles = world.projectiles.filter((bottle) => !bottle.isRemoved);
    }

    /**
     * Checks what a bottle hits.
     * @param {ThrowableObject} bottle - The thrown bottle.
     */
    checkProjectileHit(bottle) {
        const world = this.world;
        if (bottle.x < 0 || bottle.x > world.levelWidth || bottle.y > 450) return this.breakBottle(bottle);
        const obstacle = world.obstacles.find((item) => bottle.isColliding(item));
        if (obstacle) return this.breakBottle(bottle);
        const enemy = world.enemies.find((item) => !item.isDead && bottle.isColliding(item));
        if (enemy) return this.hitEnemyWithBottle(bottle, enemy);
        if (!world.endboss.isDead && bottle.isColliding(world.endboss)) this.hitBossWithBottle(bottle);
    }

    /**
     * Hits an enemy with a bottle.
     * @param {ThrowableObject} bottle - The thrown bottle.
     * @param {Chicken} enemy - The enemy.
     */
    hitEnemyWithBottle(bottle, enemy) {
        enemy.die();
        this.breakBottle(bottle);
        audioManager.playSound('bandit');
    }

    /**
     * Hits the boss with a bottle.
     * @param {ThrowableObject} bottle - The thrown bottle.
     */
    hitBossWithBottle(bottle) {
        const world = this.world;
        world.endboss.hit(20);
        this.breakBottle(bottle);
        audioManager.playSound('boss');
        GameUI.updateHUD(world);
    }

    /**
     * Breaks the bottle and shows sparks.
     * @param {ThrowableObject} bottle - The thrown bottle.
     */
    breakBottle(bottle) {
        if (bottle.isRemoved) return;
        bottle.isRemoved = true;
        audioManager.playSound('bottle');
        this.world.emitParticles(bottle.x, bottle.y, '#54ffe6');
    }
}
