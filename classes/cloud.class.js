/** Parallax-Wolke, die bei Pausen nicht weiterfliegt. */
class Cloud extends MovableObject {
    /**
     * Erstellt ein Objekt der Klasse Cloud.
     * @param {number} x - X-Position in Pixeln
     * @param {number} y - Y-Position in Pixeln
     * @param {number} speed - Geschwindigkeit
     * @param {number} scale - Groessenfaktor
     */
    constructor(x, y, speed = 0.15, scale = 1) {
        super();
        this.loadImage('img/clouds/fiesta-cloud.svg');
        this.x = x;
        this.y = y;
        this.width = 180 * scale;
        this.height = 85 * scale;
        this.speed = speed * 60;
    }

    /**
     * Verschiebt die Wolke zeitbasiert in der Welt.
     * @param {number} dt - Zeit seit dem letzten Bild in Sekunden
     * @param {number} levelWidth - Breite des Levels
     */
    update(dt, levelWidth) {
        this.x -= this.speed * dt;
        if (this.x + this.width < 0) this.x = levelWidth;
    }
}
