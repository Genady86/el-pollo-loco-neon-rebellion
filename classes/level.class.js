/** Enthaelt saemtliche Objekte eines Levels. */
class Level {
    /**
     * Erstellt ein Objekt der Klasse Level.
     * @param {Chicken[]} enemies - Gegner im Level
     * @param {Cloud[]} clouds - Wolken des Levels
     * @param {BackgroundObject[]} backgroundObjects - Hintergrundbilder
     * @param {Coin[]} coins - Muenzen des Levels
     * @param {Bottle[]} bottles - sammelbare Flaschen
     * @param {Obstacle[]} obstacles - Hindernisse des Levels
     * @param {Endboss} endboss - Endgegner des Levels
     * @param {Forge|null} forge - Schmiede im Level
     */
    constructor(enemies, clouds, backgroundObjects, coins, bottles, obstacles, endboss, forge = null) {
        this.enemies = enemies;
        this.clouds = clouds;
        this.backgroundObjects = backgroundObjects;
        this.coins = coins;
        this.bottles = bottles;
        this.obstacles = obstacles;
        this.endboss = endboss;
        this.forge = forge;
        this.level_end_x = 2480;
    }
}
