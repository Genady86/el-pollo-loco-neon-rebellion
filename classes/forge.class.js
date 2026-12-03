/** The forge trades coins for bottles. */
class Forge extends MovableObject {
    /**
     * Creates the forge.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     */
    constructor(x, y) {
        super();
        this.x = x;
        this.y = y;
        this.width = 175;
        this.height = 155;
        this.price = 3;
        this.loadImage('img/forge/neon-forge.svg');
    }
}
