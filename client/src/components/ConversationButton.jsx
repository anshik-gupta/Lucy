import styles from './ConversationButton.module.css';
import { useRef, useState } from 'react';

import { fetchLiveToken } from '../services/liveApi.js';
import { connectToGemini } from '../services/liveConnection.js';
import { getMicrophoneStream, createAudioContext, createAudioProcessor } from '../services/audioService.js';
import { createAudioPlayer } from '../services/audioPlayback.js';

function ConversationButton({ isActive, onToggle}){
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const sessionRef = useRef(null);
    const streamRef = useRef(null);
    const audioContextRef = useRef(null);
    const sourceRef = useRef(null);
    const processorRef = useRef(null);
    const muteRef = useRef(null);
    const audioPlayerRef = useRef(null);

    const handleAudioChunk = (base64Audio) => {
        const session = sessionRef.current;

        if (!session) return;

        try {
            session.sendRealtimeInput({
                audio: {
                    data: base64Audio,
                    mimeType: 'audio/pcm;rate=16000',
                },
            });
        } catch (error) {
            console.error('Audio sending error:', error);
        }
    };

    const cleanUp = async () => {
        // 1. Close Gemini session
        if (sessionRef.current) {
            sessionRef.current.close();
            sessionRef.current = null;
        }

        // 2. Disconnect processor
        if (processorRef.current) {
            processorRef.current.port.onmessage = null;
            processorRef.current.disconnect();
            processorRef.current = null;
        }

        // 3. Disconnect mute node
        if (muteRef.current) {
            muteRef.current.disconnect();
            muteRef.current = null;
        }

        // 4. Disconnect source
        if (sourceRef.current) {
            sourceRef.current.disconnect();
            sourceRef.current = null;
        }

        // 5. Stop microphone
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        // 6. Close microphone AudioContext
        if (audioContextRef.current &&
            audioContextRef.current.state !== 'closed') {
            await audioContextRef.current.close();
        }
        audioContextRef.current = null;

        // 7. Close playback AudioContext
        if (audioPlayerRef.current) {
            await audioPlayerRef.current.audioContext.close();
            audioPlayerRef.current = null;
        }
    }

    const clickHandle = async() => {
        try{
            setError('');
            setIsLoading(true);
            if(!isActive){
                audioPlayerRef.current = createAudioPlayer();
                await audioPlayerRef.current.audioContext.resume();

                streamRef.current = await getMicrophoneStream();
                const { audioContext, source } = createAudioContext(streamRef.current);
                audioContextRef.current = audioContext;
                sourceRef.current = source;

                const { processorNode, muteNode } = await createAudioProcessor(audioContextRef.current, sourceRef.current, handleAudioChunk);
                processorRef.current = processorNode;
                muteRef.current = muteNode;
                console.log(audioContext.sampleRate);
                
                const token = await fetchLiveToken();
                const session = await connectToGemini(
                    token,
                    audioPlayerRef.current.playAudio
                );
                sessionRef.current = session;

                console.log("Gemini session established successfully");
                
                onToggle();

            }else{
                await cleanUp();
                onToggle();
            }

        } catch (error) {
            setError(error.message);
            console.error(error);

            await cleanUp();

        } finally{
            setIsLoading(false);
        }
    }
    return (<>
        <button disabled={isLoading}
            className={`${styles.button} ${isActive ? styles.active : styles.ready}`}
            onClick={clickHandle}
        >
            {isLoading ? 'Loading...' : isActive ? 'End conversation' : 'Start a conversation'}
        </button>
        {error && <p>{error}</p>}
    </>
        
    );
}

export default ConversationButton;