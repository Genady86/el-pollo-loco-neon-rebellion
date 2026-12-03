/** A coin that Pico can collect. */
class Coin extends MovableObject {
    /**
     * Creates a coin.
     * @param {number} x - X position.
     * @param {number} y - Y position.
     */
    constructor(x, y) {
        super();
        this.x = x;
        this.y = y;
        this.width = 45;
        this.height = 45;
        this.loadImage('img/coins/coin.svg');
    }

    /** Starts the fall of an item dropped by the boss. */
    startDrop() {
        this.fallSpeed = 0;
        this.dropGroundY = 375;
    }

    /**
     * Moves a dropped item down to the ground.
     * @param {number} dt - Time in seconds.
     */
    update(dt) {
        if (this.fallSpeed === undefined || this.isRemoved) return;
        this.fallSpeed += 900 * dt;
        this.y = Math.min(this.dropGroundY, this.y + this.fallSpeed * dt);
        if (this.y >= this.dropGroundY) this.fallSpeed = undefined;
    }
}
