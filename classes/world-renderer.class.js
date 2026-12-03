/** Draws the game world. */
class WorldRenderer {
    /**
     * Creates the renderer.
     * @param {World} world - Current game world.
     */
    constructor(world) {
        this.world = world;
        this.ctx = world.ctx;
        this.fiestaVillage = new Image();
        this.fiestaVillage.src = versionedResource('img/fiesta/fiesta-village-neon-grounded.webp');
    }

    /** Draws the game layers. */
    draw() {
        const world = this.world;
        this.ctx.clearRect(0, 0, world.canvas.width, world.canvas.height);
        this.drawBackground();
        this.drawObjects(world.clouds, .65);
        this.drawForeground();
        this.drawStatusBars();
    }

    /** Draws the background. */
    drawBackground() {
        this.drawOldBackground();
        if (!this.fiestaVillage.naturalWidth) return;
        this.drawFiestaLayer(this.fiestaVillage, 0, 480, .75);
    }

    /**
     * Draws a part of the background.
     * @param {HTMLImageElement} image - Background image.
     * @param {number} y - Y position in pixels.
     * @param {number} height - Height in pixels.
     * @param {number} speed - Movement speed.
     */
    drawFiestaLayer(image, y, height, speed) {
        const canvasWidth = this.world.canvas.width;
        const width = image.naturalWidth * height / image.naturalHeight;
        const shown = Math.min(image.naturalWidth, image.naturalWidth * canvasWidth / width);
        const maxCamera = Math.max(1, this.world.levelWidth - canvasWidth);
        const progress = Math.min(1, this.world.cameraX / maxCamera);
        const x = (image.naturalWidth - shown) * progress * speed;
        this.ctx.drawImage(image, x, 0, shown, image.naturalHeight,
            0, y, canvasWidth, height);
    }

    /** Draws the repeating background. */
    drawOldBackground() {
        const images = this.world.backgroundObjects;
        const camera = this.world.cameraX * .75;
        const first = Math.floor(camera / 720);
        for (let i = first; i <= first + 2; i++) {
            const image = images[((i % images.length) + images.length) % images.length];
            if (!this.ready(image)) continue;
            this.ctx.drawImage(image.img, Math.round(i * 720 - camera), 0, 721, 480);
        }
    }

    /** Draws the level objects. */
    drawForeground() {
        const world = this.world;
        this.drawObjects([world.forge], 1);
        this.drawObjects(world.coins, 1);
        this.drawObjects(world.hearts, 1);
        this.drawObjects(world.bottles, 1);
        this.drawObjects(world.obstacles, 1);
        this.drawObjects(world.enemies, 1);
        this.drawObjects([world.endboss, world.character], 1);
        this.drawObjects(world.projectiles, 1);
        this.drawObjects(world.particles, 1);
    }

    /**
     * Draws objects with the camera offset.
     * @param {MovableObject[]} objects - Objects to draw.
     * @param {number} factor - Camera movement factor.
     */
    drawObjects(objects, factor) {
        this.ctx.save();
        this.ctx.translate(-this.world.cameraX * factor, 0);
        objects.forEach((object) => {
            if (object && !object.isRemoved) this.drawObject(object);
        });
        this.ctx.restore();
    }

    /**
     * Draws one object.
     * @param {MovableObject} object - Game object.
     */
    drawObject(object) {
        if (typeof object.draw === 'function') return object.draw(this.ctx);
        if (!this.ready(object)) return;
        this.ctx.save();
        if (object === this.world.character) this.applyCharacterEffects(object);
        if (object.visualFilter) this.ctx.filter = object.visualFilter;
        this.drawSprite(object);
        this.ctx.restore();
    }

    /**
     * Shows hurt and sleep effects.
     * @param {Character} character - Pico.
     */
    applyCharacterEffects(character) {
        if (character.isHurt()) this.ctx.globalAlpha = .65;
        if (character.isDead) this.ctx.filter = 'grayscale(1)';
        if (character.isSleeping) this.ctx.filter = 'brightness(.75)';
        if (character.isSleeping) this.drawSleepIndicator(character);
    }

    /**
     * Shows the sleep symbol.
     * @param {Character} character - Pico.
     */
    drawSleepIndicator(character) {
        this.ctx.fillStyle = '#def8ff';
        this.ctx.font = 'bold 22px Arial';
        this.ctx.fillText('Zzz', character.x + 35, character.y + 45);
    }

    /**
     * Draws the current pose.
     * @param {MovableObject} object - Game object.
     */
    drawSprite(object) {
        const character = object === this.world.character;
        if (character && object.isSleeping) return this.drawSleepingSprite(object);
        if (character && object.isDead) return this.drawDefeatedSprite(object);
        if (character && object.isHurt()) this.ctx.filter = 'sepia(1) saturate(5)';
        this.drawWalkingSprite(object);
    }

    /**
     * Draws the image in the correct direction.
     * @param {MovableObject} object - Game object.
     */
    drawWalkingSprite(object) {
        if (!object.otherDirection) {
            return this.ctx.drawImage(object.img, object.x, object.y, object.width, object.height);
        }
        this.ctx.translate(object.x + object.width, object.y);
        this.ctx.scale(-1, 1);
        this.ctx.drawImage(object.img, 0, 0, object.width, object.height);
    }

    /**
     * Draws the sleeping pose.
     * @param {MovableObject} object - Game object.
     */
    drawSleepingSprite(object) {
        const breathe = 1 + .02 * Math.sin(performance.now() / 420);
        this.ctx.translate(object.x - 28, object.y + 151);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.scale(breathe, 1);
        this.ctx.drawImage(object.img, 0, 0, object.width, object.height);
    }

    /**
     * Draws the defeated pose.
     * @param {MovableObject} object - Game object.
     */
    drawDefeatedSprite(object) {
        this.ctx.translate(object.x + 25, object.y + 130);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.drawImage(object.img, 0, 0, object.width, object.height);
    }

    /**
     * Checks if the image is ready.
     * @param {MovableObject} object - Game object.
     * @returns {boolean} True if the image is ready.
     */
    ready(object) {
        return Boolean(object.img && object.img.complete && object.img.naturalWidth > 0);
    }

    /** Draws the status bars. */
    drawStatusBars() {
        this.world.playerBar.draw(this.ctx);
        this.world.bottleBar.draw(this.ctx);
        if (this.world.isBossVisible()) this.world.bossBar.draw(this.ctx);
    }
}
