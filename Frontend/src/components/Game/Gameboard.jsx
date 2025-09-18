import React, { useState, useRef, useEffect } from "react";
import io from "socket.io-client";
import {
  createBoard,
  dropPiece,
  checkWin,
  player1,
  player2,
} from "../../utils/gameLogic";
import "./Gameboard.css";
import GamePiece from "./GamePiece";
import Navbar from "../Navbar";

function Gameboard({ isOnline, onBackToMenu }) {
  const [board, setBoard] = useState(createBoard());
  const [currentPlayer, setCurrentPlayer] = useState(player1);
  const [scores, setScores] = useState({
    [player1]: 0,
    [player2]: 0,
    draws: 0,
  });
  const [lastMove, setLastMove] = useState(null);
  const [winner, setWinner] = useState(null);
  const [playerRole, setPlayerRole] = useState(null);
  const [isWaitingForRestart, setIsWaitingForRestart] = useState(false); // Track restart state

  const socketRef = useRef(null);

  // Socket setup
  useEffect(() => {
    if (isOnline) {
      socketRef.current = io("http://localhost:3000");

      socketRef.current.on("connect", () => {
        console.log("Connected! Looking for a game...");
        socketRef.current.emit("join-game");
      });

      socketRef.current.on("waiting-for-player", () => {
        console.log("Waiting for another player...");
      });

      socketRef.current.on("game-started", (gameData) => {
        console.log("Game started:", gameData);
        setBoard(gameData.board);
        setCurrentPlayer(gameData.currentPlayer);
        setPlayerRole(gameData.role);
        setWinner(null); // Ensure modal is closed
        setLastMove(null);
        setIsWaitingForRestart(false);
      });

      socketRef.current.on("move-result", (data) => {
        if (data.success) {
          setBoard(data.newBoard);
          setCurrentPlayer(data.nextPlayer);
        } else {
          console.log("Move failed:", data.reason);
        }
      });

      socketRef.current.on("game-over", (data) => {
        console.log("Game over:", data);
        setWinner(data.winner);
        setScores((prev) => ({
          ...prev,
          [data.winner]: prev[data.winner] + 1,
        }));
        setBoard(data.newBoard);
        setIsWaitingForRestart(false);
      });

      socketRef.current.on("game-restarted", (data) => {
        console.log("Game restarted received:", data);
        // Immediately reset everything
        setWinner(null);
        setBoard(data.board);
        setCurrentPlayer(data.currentPlayer);
        setLastMove(null);
        setIsWaitingForRestart(false);
      });

      socketRef.current.on("player-role", (data) => {
        console.log("Player role received:", data);
        setPlayerRole(data.role);
      });

      socketRef.current.on("restart-failed", (data) => {
        console.log("Restart failed:", data);
        setIsWaitingForRestart(false);
        alert(`Restart failed: ${data.reason}`);
      });

      socketRef.current.on("player-disconnected", () => {
        alert("Other player disconnected!");
        // Optionally redirect back to menu or show reconnection UI
      });

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
        }
      };
    }
  }, [isOnline]);

  // Handle click
  const handleClick = (colIndex) => {
    if (isOnline) {
      if (!socketRef.current) {
        console.warn("Socket not connected yet!");
        return;
      }

      if (winner || isWaitingForRestart) return; // Don't allow moves during restart
      if (currentPlayer !== playerRole) return; // Not your turn

      socketRef.current.emit("make-move", {
        column: colIndex,
        player: currentPlayer,
      });
    } else {
      // Local game logic
      if (winner) return;

      const result = dropPiece(board, colIndex, currentPlayer);

      if (result && result.success) {
        setBoard(result.newBoard);
        setLastMove({ row: result.row, col: result.col });

        const winCheck = checkWin(result.newBoard, currentPlayer);
        if (winCheck) {
          setWinner(currentPlayer);
          setScores((prev) => ({
            ...prev,
            [currentPlayer]: prev[currentPlayer] + 1,
          }));
          return;
        }

        setCurrentPlayer((p) => (p === player1 ? player2 : player1));
      } else if (result && !result.success) {
        alert(result.reason);
      }
    }
  };

  // Reset board but keep scores
  const resetBoard = () => {
    if (isOnline) {
      if (socketRef.current && !isWaitingForRestart) {
        console.log("Requesting restart...");
        setIsWaitingForRestart(true);
        
        // Add timeout to reset waiting state if no response
        setTimeout(() => {
          if (isWaitingForRestart) {
            console.log("Restart timeout - resetting waiting state");
            setIsWaitingForRestart(false);
            alert("Restart took too long. Please try again.");
          }
        }, 5000); // 5 second timeout
        
        socketRef.current.emit("request_restart");
      }
    } else {
      // Local reset
      setBoard(createBoard());
      setCurrentPlayer(player1);
      setLastMove(null);
      setWinner(null);
    }
  };

  // Complete reset (clear scores too)
  const fullRestart = () => {
    if (isOnline) {
      // For online games, just reset the board but keep scores locally
      resetBoard();
      // Reset scores locally
      setScores({
        [player1]: 0,
        [player2]: 0,
        draws: 0,
      });
    } else {
      setBoard(createBoard());
      setCurrentPlayer(player1);
      setLastMove(null);
      setWinner(null);
      setScores({
        [player1]: 0,
        [player2]: 0,
        draws: 0,
      });
    }
  };

  return (
    <div className="container">
      {/* Navbar */}
      <Navbar restartGame={fullRestart} onBackToMenu={onBackToMenu} />

      {/* Scoreboard */}
      <div className="players">
        <div className="player1">
          <h4>🔴</h4>
          <p>{scores[player1]}</p>
        </div>
        <div className="player2">
          <h4>🟡</h4>
          <p>{scores[player2]}</p>
        </div>
      </div>

      {/* Game Board */}
      <div className="gameBoard">
        {board.map((row, rowIndex) => (
          <div className="row" key={rowIndex}>
            {row.map((cell, colIndex) => (
              <div
                className="cell"
                key={colIndex}
                onClick={() => handleClick(colIndex)}
              >
                <GamePiece
                  player={cell}
                  isNew={
                    lastMove &&
                    lastMove.row === rowIndex &&
                    lastMove.col === colIndex
                  }
                  onDropComplete={() => setLastMove(null)}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Winner Popup Modal */}
      {winner && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>🎉 Player {winner === player1 ? "🔴" : "🟡"} Wins!</h2>
            <button 
              onClick={resetBoard} 
              disabled={isWaitingForRestart}
            >
              {isWaitingForRestart ? "Restarting..." : "Play Again"}
            </button>
          </div>
        </div>
      )}

      {/* Show waiting state for online games */}
      {isOnline && !playerRole && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Waiting for another player...</h2>
          </div>
        </div>
      )}
    </div>
  );
}

export default Gameboard;