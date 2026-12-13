class AudioCaptureProcessor extends AudioWorkletProcessor {
    process(inputs) {
        const input = inputs[0];

        if (input && input[0]) {
            const audioSamples = input[0];

            this.port.postMessage(audioSamples);
        }

        return true;
    }
}

registerProcessor('audio-capture-processor', AudioCaptureProcessor);