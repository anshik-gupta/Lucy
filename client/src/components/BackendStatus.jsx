import { useEffect, useState } from 'react';
import styles from './BackendStatus.module.css';

function BackendStatus(){
    const [status, setStatus] = useState("checking");

    useEffect(() => {
        async function checkBackend() {
            try {
                const response = await fetch('http://localhost:3000/health');

                if (!response.ok) {
                    throw new Error('Backend request failed');
                }

                setStatus('online');
            } catch (error) {
                setStatus('offline');
            }
        }

        checkBackend();
    }, []);
    return (
        <p className={styles.status}>
            {status === 'checking' && 'Checking backend...'}
            {status === 'online' && 'Backend connected'}
            {status === 'offline' && 'Backend unavailable'}
        </p>
    );
}

export default BackendStatus;