export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.image("placeholder", "assets/sprites/walle.png"); // Keep for safety or remove if unused
    this.load.image("player", "assets/wall-e.png");
    this.load.image("platform", "assets/sandtile.png");
  }

  create() {
    this.scene.start("MenuScene");
  }
}