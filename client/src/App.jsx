import { useState } from 'react';
import styles from './App.module.css';

import Header from './components/Header.jsx';
import StatusIndicator from './components/StatusIndicator.jsx';
import ConversationButton from './components/ConversationButton.jsx';
import BackendStatus from './components/BackendStatus.jsx';

function App() {
  const [isActive, setIsActive] = useState(false);

  const onClickHandle = ()=>{
    setIsActive((prev)=>!prev);
  }

  return (
    <main className={styles.container}>
      <Header></Header>
      <StatusIndicator isActive={isActive}></StatusIndicator>
      <ConversationButton isActive={isActive} onToggle={onClickHandle}></ConversationButton>
      <BackendStatus></BackendStatus>
    </main>
  );
}

export default App;
