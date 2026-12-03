/** Handles small visual effects. */
class ParticleManager {
    /**
     * Creates the particle manager.
     * @param {World} world - Current game world.
     */
    constructor(world) {
        this.world = world;
    }

    /**
     * Creates up to 120 active particles.
     * @param {number} x - X position in pixels.
     * @param {number} y - Y position in pixels.
     * @param {string} color - Color of the effect.
     */
    emitParticles(x, y, color) {
        const particles = this.world.particles;
        for (let i = 0; i < 8; i++) particles.push(new Particle(x, y, color));
        if (particles.length > 120) particles.splice(0, particles.length - 120);
    }

    /**
     * Moves and removes particles.
     * @param {number} dt - Time in seconds.
     */
    updateParticles(dt) {
        const world = this.world;
        world.particles.forEach((item) => item.update(dt));
        world.particles = world.particles.filter((item) => item.opacity > 0);
    }

    /** Shows particles when Pico lands. */
    updateLanding() {
        const world = this.world;
        const above = world.character.isAboveGround();
        if (world.lastAboveGround && !above) {
            this.emitParticles(world.character.x + 40, world.character.y + 140, '#ffe087');
        }
        world.lastAboveGround = above;
    }
}
