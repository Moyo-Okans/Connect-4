import React, { useState } from "react";

function Navbar({ restartGame, onBackToMenu }) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="navbar">
      <div className="logo">
        <h2>CONNECT 4</h2>
      </div>

      <div className="menu-wrapper">
        <button
          className="menu-toggle"
          onClick={() => setShowMenu((prev) => !prev)}
        >
          ☰
        </button>

        {showMenu && (
          <div className="dropdown-menu">
            <button onClick={restartGame}>Restart Game</button>
            <button onClick={onBackToMenu}>Back to Menu</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Navbar;
