/** Pico can walk, jump and take damage. */
class Character extends MovableObject {
    /**
     * Creates Pico.
     * @param {Keyboard} keyboard - Current keyboard state.
     */
    constructor(keyboard) {
        super();
        this.keyboard = keyboard;
        this.setupPosition();
        this.setupState();
        this.setupHitbox();
        this.loadAllImages();
    }

    /**
     * Moves Pico and updates the animation.
     * @param {number} dt - Time in seconds.
     */
    update(dt) {
        if (this.isDead) return;
        this.checkJump();
        this.updateMovement(dt);
        this.applyGravity(dt);
        this.updateAnimation();
    }

    /** Checks if Pico can jump. */
    checkJump() {
        if (this.keyboard.SPACE && !this.jumpKeyWasDown && !this.isAboveGround()) {
            this.jump();
            audioManager.playSound('jump');
        }
        this.jumpKeyWasDown = this.keyboard.SPACE;
    }

    /** Makes Pico jump. */
    jump() {
        this.speedY = 640;
    }

    /**
     * Moves Pico back to the ground.
     * @param {number} dt - Time in seconds.
     */
    applyGravity(dt) {
        this.previousY = this.y;
        if (this.isAboveGround() || this.speedY > 0) {
            this.y -= this.speedY * dt;
            this.speedY -= this.acceleration * dt;
        }
        if (this.y >= this.groundY) {
            this.y = this.groundY;
            this.speedY = 0;
        }
    }

    /**
     * Checks if Pico is in the air.
     * @returns {boolean} True if Pico is in the air.
     */
    isAboveGround() {
        return this.y < this.groundY;
    }

    /**
     * Moves Pico left or right.
     * @param {number} dt - Time in seconds.
     */
    updateMovement(dt) {
        const direction = Number(this.keyboard.RIGHT) - Number(this.keyboard.LEFT);
        this.isMoving = direction !== 0;
        if (this.isMoving || this.keyboard.SPACE || this.isAboveGround()) this.resetIdleState();
        if (this.isMoving) this.moveCharacter(direction * 300 * dt);
    }

    /**
     * Moves Pico if the path is clear.
     * @param {number} step - Movement in pixels.
     */
    moveCharacter(step) {
        const nextX = Math.max(0, Math.min(this.levelWidth - this.width, this.x + step));
        this.otherDirection = step < 0;
        if (this.canMoveTo(nextX)) this.x = nextX;
    }

    /**
     * Checks if the new position is clear.
     * @param {number} nextX - New X position.
     * @returns {boolean} True if the position is clear.
     */
    canMoveTo(nextX) {
        const oldX = this.x;
        this.x = nextX;
        const blocked = this.obstacles.some((obstacle) => {
            const newOverlap = this.horizontalOverlap(obstacle);
            this.x = oldX;
            const oldOverlap = this.horizontalOverlap(obstacle);
            this.x = nextX;
            return this.isColliding(obstacle) && newOverlap > oldOverlap;
        });
        this.x = oldX;
        return !blocked;
    }

    /**
     * Measures the horizontal overlap.
     * @param {Obstacle} obstacle - The obstacle.
     * @returns {number} Overlap in pixels.
     */
    horizontalOverlap(obstacle) {
        const mine = this.hitbox();
        const other = obstacle.hitbox();
        return Math.max(0, Math.min(mine.right, other.right) - Math.max(mine.left, other.left));
    }

    /**
     * Checks if Pico lands on an enemy.
     * @param {Chicken} enemy - The enemy.
     * @returns {boolean} True if Pico lands on the enemy.
     */
    isStomping(enemy) {
        const top = enemy.y + enemy.offsetTop;
        const before = this.previousY + this.height - this.offsetBottom;
        const now = this.y + this.height - this.offsetBottom;
        return this.speedY < 0 && before <= top && now >= top && this.isColliding(enemy);
    }

    /** Starts the hurt state. */
    hit() {
        this.hurtUntil = GameState.now() + 850;
        this.resetIdleState();
    }

    /**
     * Checks if Pico is hurt.
     * @returns {boolean} True while Pico is hurt.
     */
    isHurt() {
        return GameState.now() < this.hurtUntil;
    }

    /** Stops Pico when his health is empty. */
    die() {
        this.isDead = true;
        this.speedY = 0;
        this.isSleeping = false;
        this.currentAnimation = 'death';
    }

    /** Sets the start position and jump values. */
    setupPosition() {
        const pico = this;
        pico.x = 90;
        pico.y = 290;
        pico.groundY = 290;
        pico.previousY = pico.y;
        pico.levelWidth = 2480;
        pico.obstacles = [];
        pico.sleepBlockers = [];
        pico.speedY = 0;
        pico.acceleration = 1450;
    }

    /** Sets the start values. */
    setupState() {
        const pico = this;
        pico.jumpKeyWasDown = false;
        pico.isMoving = false;
        pico.isDead = false;
        pico.isSleeping = false;
        pico.otherDirection = false;
        pico.hurtUntil = 0;
        this.setupIdleState();
    }

    /** Sets the idle values. */
    setupIdleState() {
        const pico = this;
        pico.idleSince = GameState.now();
        pico.danceSince = 0;
        pico.dancePlayed = false;
        pico.currentAnimation = '';
        pico.lastAnimationAt = 0;
    }

    /** Sets the hitbox. */
    setupHitbox() {
        const pico = this;
        pico.offsetLeft = 25;
        pico.offsetRight = 25;
        pico.offsetTop = 20;
        pico.offsetBottom = 15;
    }

    /**
     * Builds the image paths.
     * @param {string} prefix - Start of the image path.
     * @param {number} count - Number of images.
     * @returns {string[]} Image paths.
     */
    imagePaths(prefix, count) {
        const paths = [];
        for (let i = 1; i <= count; i++) {
            paths.push(prefix + i + '.png');
        }
        return paths;
    }

    /** Sets the animation image paths. */
    setImagePaths() {
        const pico = this;
        pico.IMAGES_WALKING = this.imagePaths('img/player/player-run-0', 6);
        pico.IMAGES_IDLE = this.imagePaths('img/player/idle-premium/pico-idle-premium-0', 7);
        pico.IMAGES_DANCE = this.imagePaths('img/player/dance/pico-idle-funny-0', 6);
        pico.IMAGES_JUMPING = this.imagePaths('img/player/jump/pico-jump-0', 3);
        pico.IMAGES_FALLING = this.imagePaths('img/player/fall/pico-fall-0', 3);
    }

    /** Loads all Pico images. */
    loadAllImages() {
        const pico = this;
        this.setImagePaths();
        pico.loadImages(pico.IMAGES_WALKING);
        pico.loadImages(pico.IMAGES_IDLE);
        pico.loadImages(pico.IMAGES_DANCE);
        pico.loadImages(pico.IMAGES_JUMPING);
        pico.loadImages(pico.IMAGES_FALLING);
        pico.img = pico.imageCache[pico.IMAGES_IDLE[0]];
    }

    /** Selects the current animation. */
    updateAnimation() {
        const pico = this;
        const now = GameState.now();
        if (pico.isAboveGround()) this.selectAirAnimation(now);
        else if (pico.isMoving) this.showAnimation('walk', pico.IMAGES_WALKING, now);
        else this.updateIdleAnimation(now);
    }

    /**
     * Selects the jump or fall animation.
     * @param {number} now - Current time in milliseconds.
     */
    selectAirAnimation(now) {
        const pico = this;
        if (pico.speedY > 0) this.showAnimation('jump', pico.IMAGES_JUMPING, now);
        else this.showAnimation('fall', pico.IMAGES_FALLING, now);
    }

    /**
     * Shows the next animation frame.
     * @param {string} state - Animation name.
     * @param {string[]} images - Animation image paths.
     * @param {number} now - Current time in milliseconds.
     */
    showAnimation(state, images, now) {
        const pico = this;
        if (pico.currentAnimation !== state) {
            pico.currentAnimation = state;
            pico.currentImage = 0;
            pico.lastAnimationAt = 0;
        }
        if (now - pico.lastAnimationAt < 130) return;
        pico.playAnimation(images);
        pico.lastAnimationAt = now;
    }

    /** Resets the idle time. */
    resetIdleState() {
        const pico = this;
        if (pico.isSleeping) audioManager.stopSound('snore');
        pico.idleSince = GameState.now();
        pico.isSleeping = false;
        pico.dancePlayed = false;
        pico.danceSince = 0;
    }

    /**
     * Makes Pico dance or sleep after waiting.
     * @param {number} now - Current time in milliseconds.
     */
    updateIdleAnimation(now) {
        const pico = this;
        const idleFor = now - pico.idleSince;
        this.updateSleepState(idleFor);
        if (pico.isSleeping) return this.showAnimation('sleep', pico.IMAGES_IDLE, now);
        if (!pico.dancePlayed && idleFor >= 10000) this.startDance(now);
        if (pico.dancePlayed && now - pico.danceSince < 3000) {
            return this.showAnimation('dance', pico.IMAGES_DANCE, now);
        }
        this.showAnimation('idle', pico.IMAGES_IDLE, now);
    }

    /** Returns the hitbox for the current pose. */
    hitbox() {
        if (!this.isSleeping) return super.hitbox();
        return { left: this.x - 7, right: this.x + 107,
            top: this.y + 61, bottom: this.y + 132 };
    }

    /** Checks if there is enough space to sleep. */
    canSleepHere() {
        const previous = this.isSleeping;
        this.isSleeping = true;
        const blocked = this.sleepBlockers.some((object) =>
            !object.isRemoved && !object.isDead && this.isColliding(object));
        this.isSleeping = previous;
        return !blocked && this.x >= 7 && this.x + 107 <= this.levelWidth;
    }

    /**
     * Starts or stops sleeping.
     * @param {number} idleFor - Idle time in milliseconds.
     */
    updateSleepState(idleFor) {
        const sleeping = idleFor >= 15000 && this.canSleepHere();
        if (sleeping && !this.isSleeping) audioManager.playSound('snore');
        if (!sleeping && this.isSleeping) audioManager.stopSound('snore');
        this.isSleeping = sleeping;
    }

    /**
     * Starts the dance animation.
     * @param {number} now - Current time in milliseconds.
     */
    startDance(now) {
        const pico = this;
        pico.dancePlayed = true;
        pico.danceSince = now;
        pico.currentAnimation = '';
    }
}
