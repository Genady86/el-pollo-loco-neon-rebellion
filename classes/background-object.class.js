/** A background image. */
class BackgroundObject extends MovableObject {
    /**
     * Creates a background object.
     * @param {string} path - Image or sound path.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     */
    constructor(path, x, y = 0) {
        super();
        this.loadImage(path);
        this.x = x;
        this.y = y;
        this.width = 720;
        this.height = 480;
    }
}
