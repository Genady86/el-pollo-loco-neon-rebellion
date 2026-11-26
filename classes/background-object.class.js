/** Eine einzelne Hintergrund-Kachel. */
class BackgroundObject extends MovableObject {
    /**
     * Erstellt ein Objekt der Klasse BackgroundObject.
     * @param {string} path - Dateipfad
     * @param {number} x - X-Position in Pixeln
     * @param {number} y - Y-Position in Pixeln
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
