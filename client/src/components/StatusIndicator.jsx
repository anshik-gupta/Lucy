import styles from './StatusIndicator.module.css';

function StatusIndicator({ isActive }){
    return (
        <p className={styles.indicator}>
            <span className={`${styles.statusDot} ${isActive ? styles.activeDot : styles.readyDot}`} />
            {isActive ? 'Conversation Active' : 'Lucy is Ready'}
        </p>
    );
}
export default StatusIndicator;