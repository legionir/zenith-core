export class ZenMedia {
  private static activeRecorder: MediaRecorder | null = null;
  private static recordedChunks: Blob[] = [];
  private static activeAudioStream: MediaStream | null = null;

  static async openCamera(video: HTMLVideoElement, facingMode: 'user' | 'environment' = 'environment'): Promise<MediaStream> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      throw new Error('Media Devices API is not supported in this environment');
    }

    const constraints: MediaStreamConstraints = {
      video: { facingMode },
      audio: false
    };

    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = stream;
    video.setAttribute('playsinline', 'true');
    try {
      await video.play();
    } catch (err) {
      console.warn('[ZenMedia] Video autoplay was prevented, waiting for user click:', err);
    }
    return stream;
  }

  static takePhoto(video: HTMLVideoElement): string {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context for image capture');
    }
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg');
  }

  static stopStream(stream: MediaStream | null): void {
    if (!stream) return;
    stream.getTracks().forEach(track => track.stop());
  }

  static async startRecording(options: { quality?: 'low' | 'high'; format?: 'wav' | 'webm' } = {}): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      throw new Error('Media Devices API is not supported in this environment');
    }

    this.recordedChunks = [];
    
    if (this.activeRecorder && this.activeRecorder.state !== 'inactive') {
      try {
        this.activeRecorder.stop();
      } catch {
        // ignore
      }
    }
    if (this.activeAudioStream) {
      this.stopStream(this.activeAudioStream);
    }

    const constraints: MediaStreamConstraints = {
      audio: {
        sampleRate: options.quality === 'high' ? 48000 : 16000,
        channelCount: options.quality === 'high' ? 2 : 1,
        echoCancellation: true,
        noiseSuppression: true,
      },
      video: false
    };

    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    this.activeAudioStream = stream;

    const mimeType = options.format === 'wav' ? 'audio/webm' : 'audio/webm';
    
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    recorder.start(250);
    this.activeRecorder = recorder;
  }

  static stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const recorder = this.activeRecorder;
      if (!recorder || recorder.state === 'inactive') {
        reject(new Error('No active audio recording found to stop.'));
        return;
      }

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(this.recordedChunks, { type: mimeType });
        
        if (this.activeAudioStream) {
          this.stopStream(this.activeAudioStream);
          this.activeAudioStream = null;
        }
        
        this.activeRecorder = null;
        resolve(blob);
      };

      try {
        recorder.stop();
      } catch (err) {
        reject(err);
      }
    });
  }
}
