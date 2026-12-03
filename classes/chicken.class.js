/** Pollo Bandido patrols the level. */
class Chicken extends MovableObject {
    IMAGES_DEATH = [
        'img/enemies/pollo-bandido/death/pollo-bandido-death-01-hit-react.png',
        'img/enemies/pollo-bandido/death/pollo-bandido-death-02-dazed.png',
        'img/enemies/pollo-bandido/death/pollo-bandido-death-03-backflip.png',
        'img/enemies/pollo-bandido/death/pollo-bandido-death-04-defeated.png',
    ];

    /**
     * Creates a chicken.
     * @param {number} x - X position in pixels.
     */
    constructor(x = 480) {
        super();
        this.loadImage('img/enemies/pollo-bandido-idle-01.png');
        this.loadImages(this.IMAGES_DEATH);
        this.setupWalkImages('pollo-bandido');
        this.x = x;
        this.y = 290;
        this.startX = x;
        this.speed = 55;
        this.direction = -1;
        this.isDead = false;
        this.deadAt = 0;
        this.setupOffsets();
    }

    /** Sets the hitbox. */
    setupOffsets() {
        this.offsetLeft = 20;
        this.offsetRight = 20;
        this.offsetTop = 25;
        this.offsetBottom = 15;
    }

    /**
     * Moves the enemy and updates its walking image.
     * @param {number} dt - Time since the last frame in seconds.
     */
    update(dt) {
        if (this.isDead) return this.updateDeathAnimation();
        if (this.x < this.startX - 55) this.direction = 1;
        if (this.x > this.startX + 55) this.direction = -1;
        this.x += this.direction * this.speed * dt;
        this.otherDirection = this.direction < 0;
        this.updateWalkAnimation();
    }

    /** Loads the six walking frames for this enemy type.
     * @param {string} type - Enemy asset folder.
     */
    setupWalkImages(type) {
        this.walkImages = Array.from({ length: 6 }, (_, index) =>
            'img/enemies/' + type + '/walk/' + type + '-walk-0' + (index + 1) + '.png');
        this.loadImages(this.walkImages);
        this.img = this.imageCache[this.walkImages[0]];
        this.walkAt = GameState.now();
        this.currentImage = 1;
    }

    /** Advances the walking animation at a steady rate. */
    updateWalkAnimation() {
        const now = GameState.now();
        if (now - this.walkAt < 130) return;
        this.playAnimation(this.walkImages);
        this.walkAt = now;
    }

    /** Starts the death animation. */
    die() {
        if (this.isDead) return;
        this.isDead = true;
        this.deadAt = GameState.now();
        this.currentImage = 0;
    }

    /** Shows the death frames and removes the enemy. */
    updateDeathAnimation() {
        const elapsed = GameState.now() - this.deadAt;
        const index = Math.min(3, Math.floor(elapsed / 180));
        this.img = this.imageCache[this.IMAGES_DEATH[index]];
        if (elapsed > 1150) this.isRemoved = true;
    }
}

/** Neon Gallo is a fast enemy. */
class SmallChicken extends Chicken {
    /**
     * Creates Neon Gallo.
     * @param {number} x - X position in pixels.
     */
    constructor(x) {
        super(x);
        this.width = 123;
        this.height = 184;
        this.y = 261;
        this.speed = 110;
        this.setupGalloOffsets();
        this.setupWalkImages('neon-gallo');
        this.IMAGES_DEATH = [];
    }

    /** Sets the hitbox for Neon Gallo. */
    setupGalloOffsets() {
        this.offsetLeft = 26;
        this.offsetRight = 26;
        this.offsetTop = 52;
        this.offsetBottom = 26;
    }

    /** Removes Neon Gallo after the fall. */
    updateDeathAnimation() {
        if (GameState.now() - this.deadAt > 1150) this.isRemoved = true;
    }

    /**
     * Draws Neon Gallo in his current pose.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     */
    draw(ctx) {
        if (this.isRemoved || !this.img || !this.img.complete || !this.img.naturalWidth) return;
        ctx.save();
        if (this.isDead) {
            this.drawFalling(ctx);
        } else {
            ctx.translate(this.x + this.width / 2, this.y);
            ctx.scale(this.otherDirection ? -1 : 1, 1);
            ctx.drawImage(this.img, -this.width / 2, 0, this.width, this.height);
        }
        ctx.restore();
    }

    /**
     * Turns the original image until it lies on the ground.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     */
    drawFalling(ctx) {
        const elapsed = Math.max(0, GameState.now() - this.deadAt);
        const angle = Math.min(1, elapsed / 540) * Math.PI / 2;
        const ground = this.y + this.height * 110 / 128;
        const halfHeight = this.height * 37 / 128;
        const halfWidth = this.width * 38 / 128;
        const centerY = ground - halfHeight * Math.cos(angle) - halfWidth * Math.sin(angle);
        ctx.translate(this.x + this.width / 2, centerY);
        ctx.scale(this.otherDirection ? -1 : 1, 1);
        ctx.rotate(-angle);
        ctx.globalAlpha *= Math.max(0, Math.min(1, (1150 - elapsed) / 250));
        ctx.drawImage(this.img, -this.width / 2, -this.height * 73 / 128, this.width, this.height);
    }
}
