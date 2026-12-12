import styles from './ConversationButton.module.css';
import { fetchLiveToken } from '../services/liveApi.js';
import { connectToGemini } from '../services/liveConnection.js';
import { useRef, useState } from 'react';

function ConversationButton({ isActive, onToggle}){
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const sessionRef = useRef(null);

    const clickHandle = async() => {
        try{
            setError('');
            setIsLoading(true);
            if(!isActive){
                const token = await fetchLiveToken();
                const session = await connectToGemini(token);
                sessionRef.current = session;
                console.log("Gemini session established successfully");
            }else{
                if(sessionRef.current){
                    sessionRef.current.close();
                    sessionRef.current = null;
                }
            }
            onToggle();
        }catch(error){
            setError(error.message);
            console.log(error);
        }finally{
            setIsLoading(false);
        }
    }
    return (<>
        <button disabled={isLoading}
            className={`${styles.button} ${isActive ? styles.active : styles.ready}`}
            onClick={() => clickHandle()}
        >
            {isLoading ? 'Loading...' : isActive ? 'End conversation' : 'Start a conversation'}
        </button>
        {error && <p>{error}</p>}
    </>
        
    );
}

export default ConversationButton;