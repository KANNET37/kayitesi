import React, { useState, useEffect, useCallback } from 'react';
import { Direction, Coords } from './types';
import { BOARD_SIZE, INITIAL_SNAKE, INITIAL_FOOD, INITIAL_SPEED_MS, MIN_SPEED_MS, SPEED_INCREMENT, SCALE } from './constants';
import { ArrowUpIcon, ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon } from './components/icons';

const App: React.FC = () => {
  const [snake, setSnake] = useState<Coords[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Coords>(INITIAL_FOOD);
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const [speed, setSpeed] = useState<number>(INITIAL_SPEED_MS);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const generateFood = useCallback((): Coords => {
    while (true) {
      const newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE),
      };
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        return newFood;
      }
    }
  }, [snake]);

  const startGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood(generateFood());
    setDirection(Direction.RIGHT);
    setSpeed(INITIAL_SPEED_MS);
    setScore(0);
    setIsGameOver(false);
    setIsRunning(true);
  }, [generateFood]);

  const handleDirectionChange = useCallback((newDirection: Direction) => {
    if (!isRunning) return;
    const isOpposite = (dir1: Direction, dir2: Direction) =>
      (dir1 === Direction.UP && dir2 === Direction.DOWN) ||
      (dir1 === Direction.DOWN && dir2 === Direction.UP) ||
      (dir1 === Direction.LEFT && dir2 === Direction.RIGHT) ||
      (dir1 === Direction.RIGHT && dir2 === Direction.LEFT);

    if (!isOpposite(direction, newDirection)) {
      setDirection(newDirection);
    }
  }, [direction, isRunning]);

  const gameLoop = useCallback(() => {
    if (!isRunning || isGameOver) return;

    const newSnake = [...snake];
    const head = { ...newSnake[0] };

    switch (direction) {
      case Direction.UP: head.y -= 1; break;
      case Direction.DOWN: head.y += 1; break;
      case Direction.LEFT: head.x -= 1; break;
      case Direction.RIGHT: head.x += 1; break;
    }
    
    // Wall collision
    if (head.x < 0 || head.x >= BOARD_SIZE || head.y < 0 || head.y >= BOARD_SIZE) {
      setIsGameOver(true);
      setIsRunning(false);
      return;
    }

    // Self collision
    for (let i = 1; i < newSnake.length; i++) {
      if (head.x === newSnake[i].x && head.y === newSnake[i].y) {
        setIsGameOver(true);
        setIsRunning(false);
        return;
      }
    }

    newSnake.unshift(head);
    
    // Food collision
    if (head.x === food.x && head.y === food.y) {
      setScore(prev => prev + 1);
      setFood(generateFood());
      setSpeed(prev => Math.max(MIN_SPEED_MS, prev - SPEED_INCREMENT));
    } else {
      newSnake.pop();
    }
    
    setSnake(newSnake);
  }, [snake, direction, food, isGameOver, isRunning, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault(); // Prevent spacebar from scrolling page
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          handleDirectionChange(Direction.UP);
          break;
        case 'ArrowDown':
        case 's':
          handleDirectionChange(Direction.DOWN);
          break;
        case 'ArrowLeft':
        case 'a':
          handleDirectionChange(Direction.LEFT);
          break;
        case 'ArrowRight':
        case 'd':
          handleDirectionChange(Direction.RIGHT);
          break;
        case ' ': // Spacebar to start/restart
          if (!isRunning || isGameOver) {
            startGame();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDirectionChange, isRunning, isGameOver, startGame]);

  useEffect(() => {
    if (isRunning && !isGameOver) {
      const interval = setInterval(gameLoop, speed);
      return () => clearInterval(interval);
    }
  }, [gameLoop, speed, isRunning, isGameOver]);

  const boardWidth = BOARD_SIZE * SCALE;
  const boardHeight = BOARD_SIZE * SCALE;

  return (
    <div className="text-white min-h-screen flex flex-col items-center justify-center p-4 font-mono select-none">
      <div className="w-full max-w-sm md:max-w-md lg:max-w-lg flex flex-col items-center">
        <header className="flex justify-between items-center mb-4 w-full" style={{ width: `${boardWidth}px` }}>
          <h1 className="text-xl md:text-2xl font-bold text-cyan-400" style={{ textShadow: '0 0 3px #22d3ee, 0 0 10px #22d3ee' }}>
            NEON SNAKE
          </h1>
          <div className="text-xl md:text-2xl font-bold text-yellow-400" style={{ textShadow: '0 0 3px #facc15, 0 0 10px #facc15' }}>
            SCORE: {score}
          </div>
        </header>

        <main 
          className="grid-background border-2 border-purple-500/50 shadow-lg relative rounded-md"
          style={{ width: `${boardWidth}px`, height: `${boardHeight}px`, boxShadow: '0 0 20px 2px #a855f7' }}
        >
          {snake.map((segment, index) => (
            <div
              key={index}
              className={`absolute ${index === 0 ? 'bg-cyan-300 z-10' : 'bg-cyan-500'} rounded-sm`}
              style={{
                left: `${segment.x * SCALE}px`,
                top: `${segment.y * SCALE}px`,
                width: `${SCALE}px`,
                height: `${SCALE}px`,
                boxShadow: index === 0 ? '0 0 10px #22d3ee' : 'none',
              }}
            />
          ))}
          <div
            className="absolute bg-fuchsia-500 rounded-full animate-pulse"
            style={{
              left: `${food.x * SCALE}px`,
              top: `${food.y * SCALE}px`,
              width: `${SCALE}px`,
              height: `${SCALE}px`,
              boxShadow: '0 0 12px #d946ef, 0 0 20px #d946ef'
            }}
          />
          {(!isRunning || isGameOver) && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-center rounded-md">
              {isGameOver ? (
                <>
                  <h2 className="text-5xl font-bold text-red-500 mb-4" style={{ textShadow: '0 0 5px #ef4444, 0 0 15px #ef4444' }}>GAME OVER</h2>
                  <p className="text-xl mb-6 text-slate-300">Your Score: <span className="text-yellow-400 font-bold">{score}</span></p>
                  <button onClick={startGame} className="bg-transparent border-2 border-cyan-400 text-cyan-400 py-2 px-8 rounded-md text-lg font-bold tracking-widest hover:bg-cyan-400 hover:text-slate-950 hover:shadow-[0_0_15px_theme(colors.cyan.400)] transition-all duration-300 ease-in-out" style={{ textShadow: '0 0 3px currentColor' }}>
                    RESTART
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-5xl font-bold text-cyan-400 mb-8" style={{ textShadow: '0 0 5px #06b6d4, 0 0 15px #06b6d4' }}>READY?</h2>
                  <button onClick={startGame} className="bg-transparent border-2 border-cyan-400 text-cyan-400 py-2 px-8 rounded-md text-lg font-bold tracking-widest hover:bg-cyan-400 hover:text-slate-950 hover:shadow-[0_0_15px_theme(colors.cyan.400)] transition-all duration-300 ease-in-out animate-pulse" style={{ textShadow: '0 0 3px currentColor' }}>
                    START GAME
                  </button>
                </>
              )}
            </div>
          )}
        </main>
        
        <footer className="mt-8 w-full flex justify-center items-center lg:hidden">
            <div className="grid grid-cols-3 grid-rows-3 gap-2 w-48 h-48">
                <div className="col-start-2 row-start-1">
                    <button onClick={() => handleDirectionChange(Direction.UP)} className="bg-slate-900/80 border border-purple-500/50 text-purple-400 rounded-lg w-full h-full flex justify-center items-center active:bg-purple-500/20 transition-colors">
                        <ArrowUpIcon className="w-8 h-8"/>
                    </button>
                </div>
                <div className="col-start-1 row-start-2">
                    <button onClick={() => handleDirectionChange(Direction.LEFT)} className="bg-slate-900/80 border border-purple-500/50 text-purple-400 rounded-lg w-full h-full flex justify-center items-center active:bg-purple-500/20 transition-colors">
                        <ArrowLeftIcon className="w-8 h-8"/>
                    </button>
                </div>
                <div className="col-start-3 row-start-2">
                    <button onClick={() => handleDirectionChange(Direction.RIGHT)} className="bg-slate-900/80 border border-purple-500/50 text-purple-400 rounded-lg w-full h-full flex justify-center items-center active:bg-purple-500/20 transition-colors">
                        <ArrowRightIcon className="w-8 h-8"/>
                    </button>
                </div>
                <div className="col-start-2 row-start-3">
                    <button onClick={() => handleDirectionChange(Direction.DOWN)} className="bg-slate-900/80 border border-purple-500/50 text-purple-400 rounded-lg w-full h-full flex justify-center items-center active:bg-purple-500/20 transition-colors">
                        <ArrowDownIcon className="w-8 h-8"/>
                    </button>
                </div>
            </div>
        </footer>
        <p className="text-center text-slate-500 text-xs mt-4 hidden lg:block">Use Arrow Keys or WASD to move. Space to start.</p>
      </div>
    </div>
  );
};

export default App;
