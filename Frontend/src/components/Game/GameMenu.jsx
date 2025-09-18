import React from 'react';
import './GameBoard.css'

function GameMenu({ onModeSelect }) {
  return (
    <div className="game-menu">
      <h1>Connect 4</h1>
      <div className="menu-buttons">
        <button 
          className="menu-button local-button"
          onClick={() => onModeSelect(false)}
        >
          Local Game
        </button>
        <button 
          className="menu-button online-button"
          onClick={() => onModeSelect(true)}
        >
          Online Game
        </button>
      </div>
    </div>
  );
}

export default GameMenu;