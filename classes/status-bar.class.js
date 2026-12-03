/** Shows health or bottles. */
class StatusBar {
    /**
     * Creates a status bar.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     * @param {number} width - Width in pixels.
     * @param {string} color - Color of the effect.
     * @param {string} label - Display text.
     */
    constructor(x, y, width, color, label) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.color = color;
        this.label = label;
        this.percentage = 100;
    }

    /**
     * Keeps the value between 0 and 100.
     * @param {number} value - New value.
     */
    setPercentage(value) {
        this.percentage = Math.max(0, Math.min(100, value));
    }

    /**
     * Draws the status bar.
     * @param {CanvasRenderingContext2D} ctx - Canvas context.
     */
    draw(ctx) {
        ctx.save();
        ctx.fillStyle = '#130e27';
        ctx.fillRect(this.x, this.y, this.width, 18);
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 3, this.y + 3, (this.width - 6) * this.percentage / 100, 12);
        ctx.strokeStyle = '#fff7de';
        ctx.strokeRect(this.x, this.y, this.width, 18);
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.fillText(this.label, this.x, this.y - 5);
        ctx.restore();
    }
}
