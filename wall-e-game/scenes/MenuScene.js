export default class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    const { width, height } = this.scale;

    this.add.text(width/2, height/2 - 60, "WALL‑E: JUNKYARD DESCENT", {
      fontSize: "32px",
      color: "#ffffff"
    }).setOrigin(0.5);

    const startText = this.add.text(width/2, height/2 + 20, "CLICK TO START", {
      fontSize: "24px",
      color: "#00ffcc"
    }).setOrigin(0.5).setInteractive();

    startText.on("pointerdown", () => {
      this.scene.start("IntroScene");
    });
  }
}