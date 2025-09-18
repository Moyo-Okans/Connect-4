import React from "react";
import { motion } from "framer-motion";

function GamePiece({ player, isNew, onDropComplete }) {
  if (!player) return null; // no piece in this cell

  // Decide the color class based on player
  const pieceClass = player === "R" ? "red" : "yellow";

  return (
    <motion.div
      className={`piece ${pieceClass}`}
      // starting position if this is the new piece
      initial={{ y: isNew ? -200 : 0 }}
      // final resting position
      animate={{ y: 0 }}
      // spring animation for a "drop" feel
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      // when animation ends, tell parent so it can clear lastMove
      onAnimationComplete={() => {
        if (isNew && onDropComplete) onDropComplete();
      }}
    />
  );
}

export default GamePiece;
