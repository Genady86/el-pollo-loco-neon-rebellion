/** A heart that restores Pico's health. */
class HealthPack extends Coin {
    /**
     * Creates a heart.
     * @param {number} x - X position.
     * @param {number} y - Y position.
     */
    constructor(x, y) {
        super(x, y);
        this.loadImage('img/collectibles/heart.svg');
    }
}
