/** Hindernis mit sichtbaren und physikalischen Abmessungen. */
class Obstacle extends MovableObject {
    /**
     * Erstellt ein Objekt der Klasse Obstacle.
     * @param {number} x - X-Position in Pixeln
     * @param {number} y - Y-Position in Pixeln
     * @param {number} width - Breite in Pixeln
     * @param {number} height - Hoehe in Pixeln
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
        this.loadImage('img/obstacles/neon-cactus.svg');
    }
}
