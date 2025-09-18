import { useState } from 'react'
import Gameboard from './components/Game/Gameboard'
import GameMenu from './components/Game/GameMenu'

function App() {
  const [showMenu, setShowMenu] = useState(true);
  const [isOnline, setIsOnline] = useState(false);

  const handleModeSelect = (onlineMode) => {
  console.log('Mode selected:', onlineMode);
  setIsOnline(onlineMode);
  setShowMenu(false);
};

  const backToMenu = () => {
    setShowMenu(true); // Show menu again
  };
  return (
    <>
      {showMenu ? (
        <GameMenu onModeSelect={handleModeSelect} />
      ) : (
        <Gameboard isOnline={isOnline} onBackToMenu={backToMenu} />
      )}
    </>
  )
}

export default App
