/** Sammelbare Goldmuenze. */
class Coin extends MovableObject {
    /**
     * Erstellt ein Objekt der Klasse Coin.
     * @param {number} x - X-Position in Pixeln
     * @param {number} y - Y-Position in Pixeln
     */
    constructor(x, y) {
        super();
        this.x = x;
        this.y = y;
        this.width = 45;
        this.height = 45;
        this.loadImage('img/coins/coin.svg');
    }
}
