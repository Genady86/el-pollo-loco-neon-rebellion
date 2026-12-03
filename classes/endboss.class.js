/** The final boss, El Gallo Supremo. */
class Endboss extends MovableObject {
    /** @param {number} x - Start position. */
    constructor(x = 2180) {
        super();
        this.x = x;
        this.setupPosition();
        this.setupState();
        this.loadBossImages();
    }

    /** Sets the size, ground and hitbox. */
    setupPosition() {
        this.width = 205;
        this.height = 205;
        this.groundY = 244;
        this.y = this.groundY;
        this.offsetLeft = 48;
        this.offsetRight = 48;
        this.offsetTop = 20;
        this.offsetBottom = 30;
        this.speedY = 0;
        this.otherDirection = true;
    }

    /** Sets the values for a new fight. */
    setupState() {
        this.energy = 100;
        this.isDead = false;
        this.deathDone = false;
        this.active = false;
        this.state = 'idle';
        this.elapsed = 0;
        this.rageTime = 0;
        this.jumpsLeft = 0;
        this.dropCount = 0;
        this.attackCooldown = 0;
        this.attackHit = false;
    }

    /** Loads the boss images and frame times. */
    loadBossImages() {
        this.images = {};
        this.frameTimes = {
            idle: [400, 350, 400, 350], walk: [150, 150, 150, 150, 150, 150],
            alert: [800], jump: [120, 100, 130, 160, 130, 240],
            attack: [150, 200, 200, 150, 120, 380],
            hurt: [100, 180, 220], death: [150, 200, 300, 350, 400, 600]
        };
        for (const [state, times] of Object.entries(this.frameTimes)) {
            this.images[state] = this.bossImagePaths(state, times.length);
            this.loadImages(this.images[state]);
        }
        this.img = this.imageCache[this.images.idle[0]];
    }

    /**
     * Builds the image paths.
     * @param {string} state - Animation name.
     * @param {number} count - Number of images.
     * @returns {string[]} Image paths.
     */
    bossImagePaths(state, count) {
        return Array.from({ length: count }, (_, i) =>
            'img/enemies/el-gallo-supremo/' + state + '/supremo-' + state + '-0' + (i + 1) + '.png');
    }

    /**
     * Updates the boss.
     * @param {number} dt - Time in seconds.
     * @param {World} world - Current game world.
     */
    update(dt, world) {
        if (this.isDead) return this.updateDeath(dt);
        this.elapsed += dt * 1000;
        if (this.active) this.rageTime += dt * 1000;
        this.attackCooldown = Math.max(0, this.attackCooldown - dt * 1000);
        if (this.state === 'alert') return this.updateAlert();
        if (this.state === 'jump') return this.updateJump(dt, world);
        if (this.state === 'land') return this.updateLanding();
        if (this.state === 'attack') return this.updateAttack(dt, world);
        if (this.state === 'hurt') return this.updateHurt();
        this.updateBehavior(dt, world);
    }

    /**
     * Changes the current animation.
     * @param {string} state - New state.
     */
    setState(state) {
        if (this.state === state) return;
        this.state = state;
        this.elapsed = 0;
        if (state === 'land') return this.showLastJumpFrame();
        this.img = this.imageCache[this.images[state][0]];
    }

    /**
     * Shows the correct animation frame.
     * @param {string} state - Animation name.
     * @param {boolean} loop - Repeat the animation.
     */
    showFrames(state, loop = false) {
        const times = this.frameTimes[state];
        const total = times.reduce((sum, time) => sum + time, 0);
        let time = loop ? this.elapsed % total : Math.min(this.elapsed, total - 1);
        let index = 0;
        while (index < times.length - 1 && time >= times[index]) {
            time -= times[index];
            index++;
        }
        this.img = this.imageCache[this.images[state][index]];
    }

    /** @param {Character} character - Pico. @returns {number} Horizontal distance. */
    distanceTo(character) {
        return character.x + character.width / 2 - (this.x + this.width / 2);
    }

    /**
     * Turns towards Pico.
     * @param {number} distance - Distance to Pico.
     */
    facePlayer(distance) {
        if (distance !== 0) this.otherDirection = distance < 0;
    }

    /**
     * Detects Pico, chases him or starts an attack.
     * @param {number} dt - Time in seconds.
     * @param {World} world - Current game world.
     */
    updateBehavior(dt, world) {
        const distance = this.distanceTo(world.character);
        if (Math.abs(distance) <= 520) this.facePlayer(distance);
        if (!this.active && Math.abs(distance) <= 520) return this.activate();
        if (!this.active) return this.showFrames('idle', true);
        if (this.rageTime >= 8000) return this.startRage();
        if (Math.abs(distance) <= 135 && this.attackCooldown === 0) {
            return this.startAttack();
        }
        this.walkOrWait(dt, distance, world.levelWidth);
    }

    /** Starts the first rage when Pico is close. */
    activate() {
        this.active = true;
        audioManager.playSound('boss');
        this.startRage();
    }

    /**
     * Moves towards Pico or waits.
     * @param {number} dt - Time in seconds.
     * @param {number} distance - Distance to Pico.
     * @param {number} levelWidth - Level width.
     */
    walkOrWait(dt, distance, levelWidth) {
        if (Math.abs(distance) > 135 && Math.abs(distance) <= 520) {
            this.moveBoss(Math.sign(distance) * 55 * dt, levelWidth);
            this.setState('walk');
            this.showFrames('walk', true);
        } else {
            this.setState('idle');
            this.showFrames('idle', true);
        }
    }

    /**
     * Keeps the boss inside his arena.
     * @param {number} step - Movement in pixels.
     * @param {number} levelWidth - Level width.
     */
    moveBoss(step, levelWidth) {
        this.x = Math.max(1910, Math.min(levelWidth - this.width, this.x + step));
    }

    /** Starts three angry jumps. */
    startRage() {
        this.jumpsLeft = 3;
        this.rageTime = 0;
        this.setState('alert');
    }

    /** Shows the warning pose before jumping. */
    updateAlert() {
        this.showFrames('alert');
        if (this.elapsed >= 800) this.startJump();
    }

    /** Starts a jump. */
    startJump() {
        this.speedY = 520;
        this.setState('jump');
    }

    /**
     * Moves the boss up and down.
     * @param {number} dt - Time in seconds.
     * @returns {boolean} True when on the ground.
     */
    applyGravity(dt) {
        this.y -= this.speedY * dt;
        this.speedY -= 1200 * dt;
        if (this.y < this.groundY || this.speedY > 0) return false;
        this.y = this.groundY;
        this.speedY = 0;
        return true;
    }

    /**
     * Updates a jump and drops an item when landing.
     * @param {number} dt - Time in seconds.
     * @param {World} world - Current game world.
     */
    updateJump(dt, world) {
        this.showFrames('jump');
        if (!this.applyGravity(dt)) return;
        this.dropItem(world);
        this.jumpsLeft--;
        this.setState('land');
    }

    /** Shows the last jump frame. */
    showLastJumpFrame() {
        this.img = this.imageCache[this.images.jump[5]];
    }

    /** Waits briefly before the next jump. */
    updateLanding() {
        if (this.elapsed < 240) return;
        if (this.jumpsLeft > 0) return this.startJump();
        this.rageTime = 0;
        this.setState('idle');
    }

    /**
     * Drops two coins and then a heart.
     * @param {World} world - Current game world.
     */
    dropItem(world) {
        this.dropCount++;
        world.dropBossItem(this, this.dropCount === 3);
        if (this.dropCount === 3) this.dropCount = 0;
    }

    /** Starts a punch. */
    startAttack() {
        this.attackHit = false;
        this.setState('attack');
    }

    /**
     * Shows a punch and a short step forward.
     * @param {number} dt - Time in seconds.
     * @param {World} world - Current game world.
     */
    updateAttack(dt, world) {
        this.showFrames('attack');
        if (this.elapsed >= 550 && this.elapsed < 700) {
            this.moveBoss((this.otherDirection ? -1 : 1) * 100 * dt, world.levelWidth);
        }
        if (this.elapsed >= 1200) {
            this.attackCooldown = 1000;
            this.setState('idle');
        }
    }

    /** @returns {Object} The area hit by the punch. */
    attackBox() {
        const body = this.hitbox();
        return {
            left: this.otherDirection ? body.left - 60 : body.right - 35,
            right: this.otherDirection ? body.left + 35 : body.right + 60,
            top: body.top + 5,
            bottom: body.bottom - 15
        };
    }

    /**
     * Checks the punch once during its hit frame.
     * @param {Character} character - Pico.
     * @returns {boolean} True if the punch hits Pico.
     */
    canHit(character) {
        if (this.isDead || this.state !== 'attack' || this.attackHit) return false;
        if (this.elapsed < 700 || this.elapsed >= 820) return false;
        const a = this.attackBox();
        const b = character.hitbox();
        if (a.left >= b.right || a.right <= b.left || a.top >= b.bottom || a.bottom <= b.top) return false;
        this.attackHit = true;
        return true;
    }

    /**
     * Takes damage from a bottle.
     * @param {number} damage - Health points lost.
     * @returns {boolean} True if the boss is defeated.
     */
    hit(damage = 20) {
        if (this.isDead) return false;
        this.energy = Math.max(0, this.energy - damage);
        if (this.energy === 0) {
            this.isDead = true;
            this.speedY = Math.min(0, this.speedY);
            this.setState('death');
        } else if (!['jump', 'land', 'alert'].includes(this.state)) {
            this.setState('hurt');
        }
        return this.isDead;
    }

    /** Shows the hurt frames. */
    updateHurt() {
        this.showFrames('hurt');
        if (this.elapsed >= 500) this.setState('idle');
    }

    /**
     * Finishes the death animation on the ground.
     * @param {number} dt - Time in seconds.
     */
    updateDeath(dt) {
        if (this.y < this.groundY && !this.applyGravity(dt)) return;
        this.elapsed += dt * 1000;
        this.showFrames('death');
        if (this.elapsed >= 2000) this.deathDone = true;
    }

    /**
     * Draws the boss in the current direction.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     */
    draw(ctx) {
        if (!this.img || !this.img.complete || !this.img.naturalWidth) return;
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y);
        if (this.otherDirection) ctx.scale(-1, 1);
        ctx.drawImage(this.img, -this.width * 165 / 256, 0, this.width, this.height);
        ctx.restore();
    }
}
