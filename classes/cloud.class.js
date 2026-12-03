/** A moving cloud. */
class Cloud extends MovableObject {
    /**
     * Creates a cloud.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     * @param {number} speed - Movement speed.
     * @param {number} scale - Size factor.
     */
    constructor(x, y, speed = 0.15, scale = 1) {
        super();
        this.loadImage('img/clouds/fiesta-cloud.svg');
        this.x = x;
        this.y = y;
        this.width = 180 * scale;
        this.height = 85 * scale;
        this.speed = speed * 60;
    }

    /**
     * Moves the cloud.
     * @param {number} dt - Time in seconds.
     * @param {number} levelWidth - Level width.
     */
    update(dt, levelWidth) {
        this.x -= this.speed * dt;
        if (this.x + this.width < 0) this.x = levelWidth;
    }
}
