/** A small visual effect. */
class Particle {
    /**
     * Creates a particle.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     * @param {string} color - Color of the effect.
     */
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.speedX = (Math.random() - .5) * 220;
        this.speedY = (Math.random() - .5) * 220;
        this.opacity = 1;
    }

    /**
     * Moves the particle.
     * @param {number} dt - Time in seconds.
     */
    update(dt) {
        this.x += this.speedX * dt;
        this.y += this.speedY * dt;
        this.opacity = Math.max(0, this.opacity - dt * 2);
    }

    /**
     * Draws the particle.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     */
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, 4, 4);
        ctx.restore();
    }
}
