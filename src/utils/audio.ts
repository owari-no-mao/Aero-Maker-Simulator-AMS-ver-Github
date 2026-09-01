// Web Audio APIによるレトロゲーム風ピコピコ音響システム (Chiptune Sound FX & Ambient)
// 音量を耳に優しく控えめ（ソフト＆マイルド）にチューニング

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;
  private volume: number = 0.3; // 控えめな初期音量 (30%)
  private bgmPlaying: boolean = false;
  private bgmTimer: any = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleSound(): boolean {
    this.soundEnabled = !this.soundEnabled;
    if (!this.soundEnabled) {
      this.stopBgm();
    }
    return this.soundEnabled;
  }

  public isEnabled(): boolean {
    return this.soundEnabled;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  public getVolume(): number {
    return this.volume;
  }

  public cycleVolume(): number {
    if (this.volume === 0 || !this.soundEnabled) {
      this.soundEnabled = true;
      this.volume = 0.2; // 小
    } else if (this.volume <= 0.25) {
      this.volume = 0.5; // 中
    } else if (this.volume <= 0.6) {
      this.volume = 1.0; // 大
    } else {
      this.volume = 0; // ミュート
      this.soundEnabled = false;
      this.stopBgm();
    }
    return this.volume;
  }

  // 1. レトロな決定・クリック音 (ソフトなポコッという音)
  public playClick() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine'; // 三角波・サイン波で耳に優しい音に
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(700, this.ctx.currentTime + 0.04);

      const targetGain = 0.05 * this.volume;
      gain.gain.setValueAtTime(targetGain, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch (e) {}
  }

  // 2. 電球ピコーン！ひらめき音 (優しいチロリン音)
  public playIdea() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880.00, now + 0.06); // A5
      osc.frequency.setValueAtTime(1174.66, now + 0.12); // D6

      const targetGain = 0.06 * this.volume;
      gain.gain.setValueAtTime(targetGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {}
  }

  // 3. お金チャリン音 (ソフトなベル)
  public playCoin() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.06); // E6

      const targetGain = 0.05 * this.volume;
      gain.gain.setValueAtTime(targetGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch (e) {}
  }

  // 4. オーラ・情熱炎発動音 (優しい上昇音)
  public playAura() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.2);

      const targetGain = 0.05 * this.volume;
      gain.gain.setValueAtTime(targetGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {}
  }

  // 5. バグ発生音 (控えめなトーン)
  public playBug() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.setValueAtTime(200, now + 0.06);

      const targetGain = 0.04 * this.volume;
      gain.gain.setValueAtTime(targetGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
    } catch (e) {}
  }

  // 6. デバッグ完了・バグ退治 (爽快な小さなポイン)
  public playFixBug() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(780, now + 0.04);

      const targetGain = 0.04 * this.volume;
      gain.gain.setValueAtTime(targetGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {}
  }

  // 7. ファンファーレ・完成＆殿堂入り (明るいソフト和音)
  public playFanfare() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const notes = [
        { f: 523.25, d: 0.1 }, // C5
        { f: 659.25, d: 0.1 }, // E5
        { f: 783.99, d: 0.1 }, // G5
        { f: 1046.5, d: 0.35 }, // C6
      ];

      let t = this.ctx.currentTime;
      notes.forEach((n) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, t);

        const targetGain = 0.06 * this.volume;
        gain.gain.setValueAtTime(targetGain, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + n.d);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(t);
        osc.stop(t + n.d);
        t += n.d * 0.85;
      });
    } catch (e) {}
  }

  // 8. レベルアップ・達成 (心地よいチャイム)
  public playLevelUp() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      let t = this.ctx.currentTime;
      notes.forEach((f) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);

        const targetGain = 0.05 * this.volume;
        gain.gain.setValueAtTime(targetGain, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(t);
        osc.stop(t + 0.1);
        t += 0.06;
      });
    } catch (e) {}
  }

  // 9. BGM トグル (穏やかなアンビエント調メロディ)
  public toggleBgm(): boolean {
    if (this.bgmPlaying) {
      this.stopBgm();
      return false;
    } else {
      this.startBgm();
      return true;
    }
  }

  public isBgmPlaying(): boolean {
    return this.bgmPlaying;
  }

  private startBgm() {
    if (!this.soundEnabled || this.volume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    this.stopBgm();
    this.bgmPlaying = true;

    // 穏やかで耳障りにならないアンビエントメロディ
    const melody = [
      { f: 261.63, d: 0.4 }, // C4
      { f: 329.63, d: 0.4 }, // E4
      { f: 392.00, d: 0.4 }, // G4
      { f: 440.00, d: 0.4 }, // A4
      { f: 392.00, d: 0.4 }, // G4
      { f: 329.63, d: 0.4 }, // E4
      { f: 293.66, d: 0.6 }, // D4
      
      { f: 246.94, d: 0.4 }, // B3
      { f: 293.66, d: 0.4 }, // D4
      { f: 329.63, d: 0.4 }, // E4
      { f: 392.00, d: 0.6 }, // G4
      { f: 261.63, d: 0.6 }, // C4
    ];

    let noteIdx = 0;
    const playNext = () => {
      if (!this.bgmPlaying || !this.ctx) return;
      
      const item = melody[noteIdx];
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine'; // まろやかなサイン波
      osc.frequency.setValueAtTime(item.f, now);

      const targetGain = 0.018 * this.volume; // 極めて静かで心地よい音量
      gain.gain.setValueAtTime(targetGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + item.d * 0.9);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + item.d * 0.9);

      noteIdx = (noteIdx + 1) % melody.length;
      this.bgmTimer = setTimeout(playNext, item.d * 1000);
    };

    playNext();
  }

  private stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const retroSound = new RetroSoundEngine();
