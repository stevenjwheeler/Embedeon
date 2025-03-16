declare module 'player.js' {
    export class Player {
      constructor(element: HTMLIFrameElement | string);
      on(event: string, callback: (data?: unknown) => void): void;
      play(): void;
      pause(): void;
      getDuration(callback: (duration: number) => void): void;
      mute(): void;
      unmute(): void;
      supports(type: 'method' | 'event', name: string): boolean;
    }
  
    export class HTML5Adapter {
      constructor(element: HTMLVideoElement);
      on(event: string, callback: (data?: unknown) => void): void;
      play(): void;
      pause(): void;
      getDuration(callback: (duration: number) => void): void;
      mute(): void;
      unmute(): void;
      supports(type: 'method' | 'event', name: string): boolean;
      ready(): void;
    }
  }