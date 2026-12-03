/** A salsa bottle that Pico can collect. */
class Bottle extends MovableObject {
    /**
     * Creates a bottle.
     * @param {number} x - X position.
     * @param {number} y - Y position.
     */
    constructor(x, y = 365) {
        super();
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 58;
        this.offsetLeft = 4;
        this.offsetRight = 4;
        this.loadImage('img/collectibles/salsa-bottle.svg');
    }
}
