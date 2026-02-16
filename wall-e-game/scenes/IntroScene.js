export default class IntroScene extends Phaser.Scene {
  constructor() {
    super("IntroScene");
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width / 2, 80, "Year 2805", {
      fontSize: "28px",
      color: "#ffffff"
    }).setOrigin(0.5);

    this.add.text(width / 2, 140, "WALL‑E deployed to Earth", {
      fontSize: "20px",
      color: "#aaaaaa"
    }).setOrigin(0.5);

    const player = this.physics.add.sprite(width / 2, 0, "player");
    player.setDisplaySize(35, 35);
    player.setVelocityY(100);

    this.time.delayedCall(2500, () => {
      this.scene.start("GameScene");
    });
  }
}