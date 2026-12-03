const RESOURCE_VERSION = '20261203-2';

/**
 * Adds the current version to a local asset URL.
 * @param {string} path - Asset path.
 * @returns {string} Versioned URL.
 */
function versionedResource(path) {
    return path + '?v=' + RESOURCE_VERSION;
}

/** The base class for game objects. */
class MovableObject {
    x = 120;
    y = 250;
    width = 100;
    height = 150;
    img = null;
    imageCache = {};
    currentImage = 0;
    offsetTop = 0;
    offsetBottom = 0;
    offsetLeft = 0;
    offsetRight = 0;
    isRemoved = false;

    /**
     * Loads one image.
     * @param {string} path - Image or sound path.
     */
    loadImage(path) {
        this.img = new Image();
        this.img.src = versionedResource(path);
    }

    /**
     * Loads the animation images.
     * @param {string[]} paths - Image paths.
     */
    loadImages(paths) {
        paths.forEach((path) => {
            const image = new Image();
            image.src = versionedResource(path);
            this.imageCache[path] = image;
        });
    }

    /**
     * Shows the next animation frame.
     * @param {string[]} images - Animation image paths.
     */
    playAnimation(images) {
        if (!images.length) return;
        const path = images[this.currentImage % images.length];
        this.img = this.imageCache[path];
        this.currentImage++;
    }

    /** Returns the hitbox. */
    hitbox() {
        return {
            left: this.x + this.offsetLeft,
            right: this.x + this.width - this.offsetRight,
            top: this.y + this.offsetTop,
            bottom: this.y + this.height - this.offsetBottom,
        };
    }

    /**
     * Checks if two objects collide.
     * @param {MovableObject} other - The other object.
     * @returns {boolean} True if the objects collide.
     */
    isColliding(other) {
        const a = this.hitbox();
        const b = other.hitbox();
        return a.left < b.right && a.right > b.left &&
            a.top < b.bottom && a.bottom > b.top;
    }
}
