/* One reusable media element per page: no AudioContext to rebuild on navigation.
   Playback permission is separate from the user's saved sound preference. */
(() => {
  'use strict';
  window.SiteAudio = class {
    constructor({loop = false, change = () => {}} = {}) {
      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.audio.loop = loop;
      this.audio.playsInline = true;
      this.change = change;
      this.ready = false;
      this.pending = null;
      this.url = '';
      this.revision = 0;
      this.audio.addEventListener('error', () => {
        if (!this.pending && this.audio.error) {
          this.ready = false;
          this.change();
        }
      });
    }
    get playing() { return !this.audio.paused && !this.audio.ended; }
    play(url, {restart = true, retry = false} = {}) {
      if (!restart && !retry && url === this.url) {
        if (this.pending) return this.pending;
        if (this.playing) return Promise.resolve(true);
      }
      const ticket = ++this.revision;
      if (this.url !== url) {
        this.url = url;
        this.audio.src = url;
      } else if (restart) {
        try { this.audio.currentTime = 0; } catch {}
      }
      const finish = ok => {
        if (ticket === this.revision) {
          this.pending = null;
          this.ready = ok;
          this.change();
        }
        return ok && ticket === this.revision;
      };
      // Call play directly in the user event, not after a fetch or timer.
      try {
        this.pending = Promise.resolve(this.audio.play()).then(
          () => finish(true), () => finish(false)
        );
        return this.pending;
      } catch {
        finish(false);
        return Promise.resolve(false);
      }
    }
    pause({forget = false} = {}) {
      ++this.revision;
      this.pending = null;
      this.audio.pause();
      if (forget) this.ready = false;
      this.change();
    }
  };
})();
