/** Stores the level objects. */
class Level {
    /**
     * Creates a level.
     * @param {Chicken[]} enemies - Level enemies.
     * @param {Cloud[]} clouds - Level clouds.
     * @param {BackgroundObject[]} backgroundObjects - Background objects.
     * @param {Coin[]} coins - Collectible coins.
     * @param {Bottle[]} bottles - Collectible bottles.
     * @param {Obstacle[]} obstacles - Level obstacles.
     * @param {Endboss} endboss - The boss.
     * @param {Forge|null} forge - The forge.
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
