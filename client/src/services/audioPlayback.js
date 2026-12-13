export function createAudioPlayer() {
    const audioContext = new AudioContext({
        sampleRate: 24000,
    });

    let nextStartTime = 0;

    function playAudio(base64Audio) {
        // Decode Base64 into binary data
        const binary = atob(base64Audio);

        // Convert binary data into PCM16 samples
        const samples = new Int16Array(binary.length / 2);
        const view = new DataView(
            Uint8Array.from(binary, char => char.charCodeAt(0)).buffer
        );

        for (let i = 0; i < samples.length; i++) {
            samples[i] = view.getInt16(i * 2, true);
        }

        // Convert PCM16 samples into Float32 samples
        const floatSamples = new Float32Array(samples.length);

        for (let i = 0; i < samples.length; i++) {
            floatSamples[i] = samples[i] / 32768;
        }

        // Create audio buffer
        const audioBuffer = audioContext.createBuffer(
            1,
            floatSamples.length,
            24000
        );

        audioBuffer.copyToChannel(floatSamples, 0);

        // Schedule playback
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);

        nextStartTime = Math.max(
            audioContext.currentTime,
            nextStartTime
        );

        source.start(nextStartTime);

        nextStartTime += audioBuffer.duration;
    }

    return {
        playAudio,
        audioContext,
    };
}