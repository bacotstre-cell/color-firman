import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

function App() {
  // --- STATE MANAGEMENT ---
  const [targetColor, setTargetColor] = useState({ r: 0, g: 0, b: 0 });
  const [userColor, setUserColor] = useState({ r: 127, g: 127, b: 127 });
  const [hexInput, setHexInput] = useState('#7F7F7F');
  const [savedPalettes, setSavedPalettes] = useState([]);
  
  const [gameState, setGameState] = useState('idle'); 
  const [timeLeft, setTimeLeft] = useState(30);
  const [highScore, setHighScore] = useState(0);
  const [difficulty, setDifficulty] = useState('medium'); 
  const [isDarkMode, setIsDarkMode] = useState(false);

  // --- AUDIO SYNTHESIZER (Menggunakan Matematika Gelombang) ---
  const playTick = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.02, ctx.currentTime); // Volume sangat kecil
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) { console.error("Audio error", e); }
  };

  const playSuccess = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // Nada A5
      osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.1); // Nada E6 (Bel)
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) { console.error("Audio error", e); }
  };

  // --- INITIAL LOAD ---
  useEffect(() => {
    const savedScore = localStorage.getItem('colorMatchHighScore');
    if (savedScore) setHighScore(parseFloat(savedScore));

    const localPalettes = localStorage.getItem('colorMatchPalettes');
    if (localPalettes) setSavedPalettes(JSON.parse(localPalettes));

    const savedTheme = localStorage.getItem('colorMatchTheme');
    if (savedTheme === 'dark') setIsDarkMode(true);
  }, []);

  // --- THEME TOGGLE HANDLER ---
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('colorMatchTheme', newTheme ? 'dark' : 'light');
  };

  // --- TIMER LOGIC ---
  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      finishGame();
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // --- COLOR UTILS ---
  const rgbToHex = (r, g, b) => {
    return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase();
  };

  // --- ACTION HANDLERS ---
  const startGame = () => {
    setTargetColor({
      r: Math.floor(Math.random() * 256),
      g: Math.floor(Math.random() * 256),
      b: Math.floor(Math.random() * 256),
    });
    setUserColor({ r: 127, g: 127, b: 127 });
    setHexInput('#7F7F7F');
    setTimeLeft(difficulty === 'easy' ? 45 : difficulty === 'medium' ? 30 : 15);
    setGameState('playing');
  };

  const finishGame = () => {
    setGameState('result');
    const currentAccuracy = parseFloat(calculateAccuracy());
    
    // Logika Confetti & Suara
    if (currentAccuracy > highScore && currentAccuracy > 0) {
      setHighScore(currentAccuracy);
      localStorage.setItem('colorMatchHighScore', currentAccuracy);
      playSuccess();
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#ec4899', '#eab308']
      });
    } else if (currentAccuracy >= 95) {
      playSuccess(); // Putar bel untuk akurasi tinggi meskipun tidak pecah rekor
    }
  };

  const saveCurrentColor = () => {
    const newPalette = {
      id: Date.now(),
      hex: hexInput,
      rgb: `rgb(${userColor.r}, ${userColor.g}, ${userColor.b})`
    };
    const updatedPalettes = [newPalette, ...savedPalettes].slice(0, 12);
    setSavedPalettes(updatedPalettes);
    localStorage.setItem('colorMatchPalettes', JSON.stringify(updatedPalettes));
  };

  const deletePalette = (id) => {
    const updated = savedPalettes.filter(p => p.id !== id);
    setSavedPalettes(updated);
    localStorage.setItem('colorMatchPalettes', JSON.stringify(updated));
  };

  const calculateAccuracy = () => {
    const rDiff = targetColor.r - userColor.r;
    const gDiff = targetColor.g - userColor.g;
    const bDiff = targetColor.b - userColor.b;
    const distance = Math.sqrt(rDiff * rDiff + gDiff * gDiff + bDiff * bDiff);
    const maxDistance = 441.67; 
    return Math.max(0, 100 - ((distance / maxDistance) * 100)).toFixed(1);
  };

  const handleSliderChange = (color, value) => {
    if (gameState !== 'playing') return;
    playTick(); // Memainkan suara tick saat digeser
    const newUserColor = { ...userColor, [color]: parseInt(value) };
    setUserColor(newUserColor);
    setHexInput(rgbToHex(newUserColor.r, newUserColor.g, newUserColor.b));
  };

  const getSliderBackground = (colorType) => {
    const { r, g, b } = userColor;
    if (colorType === 'r') return `linear-gradient(to right, rgb(0, ${g}, ${b}), rgb(255, ${g}, ${b}))`;
    if (colorType === 'g') return `linear-gradient(to right, rgb(${r}, 0, ${b}), rgb(${r}, 255, ${b}))`;
    if (colorType === 'b') return `linear-gradient(to right, rgb(${r}, ${g}, 0), rgb(${r}, ${g}, 255))`;
  };

  return (
    <div className={`min-h-screen flex flex-col items-center py-12 px-4 font-sans transition-colors duration-700 ${isDarkMode ? 'bg-slate-950 text-slate-200' : 'bg-slate-50 text-slate-800'}`}>
      
      <button 
        onClick={toggleTheme}
        className={`fixed top-6 right-6 p-3 rounded-full shadow-lg z-50 transition-all duration-500 hover:scale-110 active:scale-95 ${isDarkMode ? 'bg-slate-800 text-amber-400 hover:bg-slate-700 shadow-black/50' : 'bg-white text-slate-600 hover:bg-slate-100 shadow-slate-200/50'}`}
      >
        {isDarkMode ? '☀️' : '🌙'}
      </button>

      <div className="text-center mb-8">
        <h1 className={`text-4xl font-black tracking-tight mb-2 transition-colors duration-700 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          Color Matcher Pro
        </h1>
        <div className="flex justify-center gap-4 text-xs font-bold uppercase tracking-widest">
          <span className="bg-amber-100 text-amber-700 px-4 py-1.5 rounded-full shadow-sm">🏆 Best: {highScore}%</span>
          <span className={`${timeLeft <= 5 && gameState === 'playing' ? 'bg-red-500 text-white animate-pulse' : (isDarkMode ? 'bg-indigo-500 text-white' : 'bg-slate-900 text-white')} px-4 py-1.5 rounded-full shadow-sm transition-all duration-300`}>
            ⏱️ {timeLeft}s
          </span>
        </div>
      </div>

      <div className={`w-full max-w-3xl p-8 rounded-[2.5rem] shadow-2xl border flex flex-col gap-8 relative overflow-hidden transition-colors duration-700 ${isDarkMode ? 'bg-slate-900 border-slate-800 shadow-black/50' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
        
        {gameState === 'idle' && (
          <div className={`absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 transition-colors duration-700 ${isDarkMode ? 'bg-slate-950/80 backdrop-blur-xl' : 'bg-white/40 backdrop-blur-xl'}`}>
            <div className={`p-8 rounded-3xl shadow-xl border text-center scale-110 transition-colors duration-700 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
              <h2 className={`text-2xl font-black mb-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Pilih Level</h2>
              <div className="flex gap-2 mb-6">
                {['easy', 'medium', 'hard'].map((lvl) => (
                  <button key={lvl} onClick={() => setDifficulty(lvl)} className={`px-4 py-2 rounded-xl capitalize font-bold transition-all ${difficulty === lvl ? 'bg-indigo-600 text-white' : (isDarkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-400 hover:bg-slate-200')}`}>{lvl}</button>
                ))}
              </div>
              <button onClick={startGame} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-lg hover:bg-indigo-500 transition-all active:scale-95">START GAME 🚀</button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className={`text-[10px] font-black uppercase tracking-[0.2em] ml-1 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Target Color</label>
            <div className={`h-44 w-full rounded-3xl shadow-inner transition-all duration-700 border ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`} style={{ backgroundColor: `rgb(${targetColor.r}, ${targetColor.g}, ${targetColor.b})` }}></div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-end px-1">
              <label className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Your Mix</label>
              <input type="text" value={hexInput} onChange={(e) => setHexInput(e.target.value.toUpperCase())} disabled={gameState !== 'playing'} className={`bg-transparent font-mono font-bold outline-none w-20 text-right ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} maxLength={7} />
            </div>
            <div className={`h-44 w-full rounded-3xl shadow-inner transition-all duration-150 border-4 ring-1 ${isDarkMode ? 'border-slate-800 ring-slate-700' : 'border-white ring-slate-100'}`} style={{ backgroundColor: `rgb(${userColor.r}, ${userColor.g}, ${userColor.b})` }}></div>
          </div>
        </div>

        <div className={`p-6 rounded-[2rem] border grid grid-cols-1 md:grid-cols-3 gap-8 items-center transition-colors duration-700 ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50/80 border-slate-100'}`}>
          <div className="md:col-span-2 space-y-5">
            {['r', 'g', 'b'].map((c) => (
              <input 
                key={c} type="range" min="0" max="255" value={userColor[c]} disabled={gameState !== 'playing'} onChange={(e) => handleSliderChange(c, e.target.value)} 
                className={`w-full h-2.5 rounded-full appearance-none cursor-pointer disabled:opacity-30 shadow-inner ${isDarkMode ? 'accent-slate-200' : 'accent-slate-900'}`} 
                style={{ background: getSliderBackground(c) }} 
              />
            ))}
          </div>
          <div className="text-center space-y-4">
            <div className="leading-tight">
              <span className={`text-[10px] font-black uppercase block mb-1 tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Accuracy</span>
              <span className={`text-5xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{calculateAccuracy()}%</span>
            </div>
            <div className="flex flex-col gap-2">
              {gameState === 'result' && <button onClick={startGame} className={`text-xs font-black uppercase tracking-widest hover:tracking-[0.2em] transition-all ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>Play Again 🔄</button>}
              <button onClick={saveCurrentColor} disabled={gameState === 'idle'} className={`py-2 px-4 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-30 ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'}`}>Save Palette ✨</button>
            </div>
          </div>
        </div>
      </div>

      {savedPalettes.length > 0 && (
        <div className="w-full max-w-3xl mt-10 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h3 className={`text-[10px] font-black uppercase tracking-[0.3em] text-center ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Saved Palettes</h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {savedPalettes.map((p) => (
              <div key={p.id} className="group relative">
                <div className={`aspect-square rounded-2xl shadow-sm border-2 ring-1 mb-2 transition-transform group-hover:scale-105 ${isDarkMode ? 'border-slate-800 ring-slate-700' : 'border-white ring-slate-100'}`} style={{ backgroundColor: p.hex }}></div>
                <div className={`text-[9px] font-mono font-bold text-center uppercase ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{p.hex}</div>
                <button onClick={() => deletePalette(p.id)} className="absolute -top-1 -right-1 bg-red-500 text-white w-5 h-5 rounded-full text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow-lg flex items-center justify-center">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer className="mt-16 flex flex-col items-center gap-2 opacity-40 hover:opacity-100 transition-opacity duration-500">
        <div className={`h-px w-12 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-300'}`}></div>
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] select-none">Crafted by Firman</p>
      </footer>

    </div>
  );
}

export default App;