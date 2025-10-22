import React, { useEffect, useRef, useState } from "react";
import "./App.css";

export default function App() {
  const [gameState, setGameState] = useState("idle"); 
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [frogPos, setFrogPos] = useState({ left: "50%", top: "50%" });
  const [showModal, setShowModal] = useState(true);
  const [highScore, setHighScore] = useState(
    Number(localStorage.getItem("frog_highscore") || 0)
  );

  const boardRef = useRef(null);
  const frogRef = useRef(null);
  const timerRef = useRef(null);
  const frogMoveRef = useRef(null);

  // Tasodifiy pozitsiya topish
  const randomPosition = () => {
    const board = boardRef.current;
    const frog = frogRef.current;
    if (!board || !frog) return { left: "50%", top: "50%" };

    const b = board.getBoundingClientRect();
    const f = frog.getBoundingClientRect();

    const padding = 8;
    const maxLeft = b.width - f.width - padding;
    const maxTop = b.height - f.height - padding;

    const leftPx = Math.floor(Math.random() * maxLeft) + padding;
    const topPx = Math.floor(Math.random() * maxTop) + padding;

    return { left: `${leftPx}px`, top: `${topPx}px` };
  };

  const moveFrog = () => setFrogPos(randomPosition());

  const clearIntervals = () => {
    clearInterval(timerRef.current);
    clearInterval(frogMoveRef.current);
  };

  // O'yinni boshlash
  const startGame = () => {
    setScore(0);
    setTimeLeft(60);
    setGameState("playing");
    setShowModal(false);
    moveFrog();
    clearIntervals();

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearIntervals();
          setGameState("ended");
          setShowModal(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    frogMoveRef.current = setInterval(() => moveFrog(), 2000);
  };

  const restartGame = () => {
    startGame();
  };

  const handleFrogClick = () => {
    if (gameState !== "playing") return;
    setScore((s) => s + 1);
    moveFrog();
    clearInterval(frogMoveRef.current);
    frogMoveRef.current = setInterval(() => moveFrog(), 2000);
  };

  useEffect(() => {
    if (gameState === "ended" && score > highScore) {
      setHighScore(score);
      localStorage.setItem("frog_highscore", score);
    }
  }, [gameState]);

  useEffect(() => {
    return () => clearIntervals();
  }, []);

  return (
    <div className="app-root">
      <div className="game-container">
        <div className="header">
          <div className="pill">Score: {score}</div>
          <div className="pill">Time: {timeLeft}s</div>
          <div className="pill">High: {highScore}</div>
        </div>

        <div className="board-wrap">
          <div className="game-board" ref={boardRef}>
            {(gameState === "playing" || gameState === "ended") && (
              <button
                className="frog"
                ref={frogRef}
                style={{ left: frogPos.left, top: frogPos.top }}
                onClick={handleFrogClick}
              >
                🐸
              </button>
            )}
          </div>
        </div>

        {showModal && (
          <div className="modal-backdrop">
            <div className="modal">
              {gameState === "idle" && (
                <>
                  <h2>Qurbaqa o'yini</h2>
                  <p>1 daqiqa ichida qurbaqani bosib ko'p ball oling!</p>
                  <button className="btn" onClick={startGame}>
                    Start
                  </button>
                </>
              )}

              {gameState === "ended" && (
                <>
                <div>
                  <img src="/public/img.png" alt="" />
                  <h2>O'yin tugadi!</h2>
                  <p>Siz to'plagan ball: <b>{score}</b></p>
                  <p>Eng yuqori ball: <b>{highScore}</b></p>
                  <button className="btn" onClick={restartGame}>
                    Qayta boshlash
                  </button>
                </div>
               
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
