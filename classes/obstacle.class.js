/** An obstacle in the level. */
class Obstacle extends MovableObject {
    /**
     * Creates an obstacle.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     * @param {number} width - Width in pixels.
     * @param {number} height - Height in pixels.
     */
    constructor(x, y, width, height) {
        super();
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.offsetLeft = 7;
        this.offsetRight = 7;
        this.offsetTop = 5;
        this.loadImage('img/obstacles/neon-cactus-v2.svg');
    }
}
