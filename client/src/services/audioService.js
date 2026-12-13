export async function getMicrophoneStream() {
    const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
    });

    return stream;
}

export function createAudioContext(stream) {
    const audioContext = new AudioContext({
        sampleRate: 16000,
    });

    const source = audioContext.createMediaStreamSource(stream);

    console.log('Audio sample rate:', audioContext.sampleRate);

    return {
        audioContext,
        source,
    };
}


export async function createAudioProcessor(audioContext, source, onAudioChunk) {
    await audioContext.audioWorklet.addModule('/audio-processor.js');

    const processorNode = new AudioWorkletNode(
        audioContext,
        'audio-capture-processor',
        {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            outputChannelCount: [1],
        }
    );

    const muteNode = audioContext.createGain();
    muteNode.gain.value = 0;

    let audioBuffer = [];

    processorNode.port.onmessage = (event) => {
        const pcm16Array = convertFloat32ToPCM16(event.data);

        audioBuffer.push(...pcm16Array);

        while (audioBuffer.length >= 1600) {
            const audioChunk = new Int16Array(
                audioBuffer.splice(0, 1600)
            );

            const base64Audio = convertPCM16ToBase64(audioChunk);
            if (typeof onAudioChunk === 'function') {
                onAudioChunk(base64Audio);
            }
        }
    };

    source.connect(processorNode);
    processorNode.connect(muteNode);
    muteNode.connect(audioContext.destination);

    return {
        processorNode,
        muteNode,
    };
}

export function convertFloat32ToPCM16(float32Array) {
    const pcm16Array = new Int16Array(float32Array.length);

    for (let i = 0; i < float32Array.length; i++) {
        const sample = Math.max(-1, Math.min(1, float32Array[i]));

        pcm16Array[i] = sample < 0 ? sample * 32768 : sample * 32767;
    }

    return pcm16Array;
}

export function convertPCM16ToBase64(pcm16Array) {
    const bytes = new Uint8Array(pcm16Array.length * 2);
    const view = new DataView(bytes.buffer);

    for (let i = 0; i < pcm16Array.length; i++) {
        view.setInt16(i * 2, pcm16Array[i], true);
    }

    let binary = '';

    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}