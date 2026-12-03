/** A thrown bottle. */
class ThrowableObject extends MovableObject {
    /**
     * Creates a thrown bottle.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     * @param {number} direction - Movement direction.
     */
    constructor(x, y, direction) {
        super();
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 35;
        this.speedX = direction * 420;
        this.speedY = 340;
        this.loadImage('img/collectibles/salsa-bottle.svg');
    }

    /**
     * Moves the thrown bottle.
     * @param {number} dt - Time in seconds.
     */
    update(dt) {
        this.x += this.speedX * dt;
        this.y -= this.speedY * dt;
        this.speedY -= 850 * dt;
    }

}
