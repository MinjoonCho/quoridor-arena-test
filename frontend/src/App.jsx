import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import BoardCanvas from './components/BoardCanvas'; // 캔버스 컴포넌트 분리 가정

const API_URL = "http://localhost:8000";

function App() {
  const [code, setCode] = useState(defaultCode);
  const [gameState, setGameState] = useState(null);
  const [logs, setLogs] = useState([]);

  // 초기 상태 로드
  useEffect(() => {
    fetchState();
  }, []);

  const fetchState = async () => {
    const res = await axios.get(`${API_URL}/game/state`);
    setGameState(res.data);
  };

  const handleReset = async () => {
    await axios.post(`${API_URL}/game/reset`);
    fetchState();
    setLogs(prev => [...prev, "--- Game Reset ---"]);
  };

  // AI 실행 (Player 1)
  const runAI = async () => {
    try {
      // 1. 서버에 코드와 현재 상태를 보내서 AI 행동 결정
      const res = await axios.post(`${API_URL}/ai/execute`, {
        code: code,
        board_state: gameState // 실제로는 포맷 맞춰야 함
      });
      
      const action = res.data.action;
      if(res.data.error) {
        setLogs(prev => [...prev, `Error: ${res.data.error}`]);
        return;
      }

      // 2. 결정된 행동 수행
      setLogs(prev => [...prev, `AI Action: ${JSON.stringify(action)}`]);
      const moveRes = await axios.post(`${API_URL}/game/action`, {
        type: action[0],
        x: action[1],
        y: action[2],
        orientation: action[3] || null
      });
      
      setGameState(moveRes.data);

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Error");
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* 왼쪽: 코드 에디터 */}
      <div className="w-1/2 flex flex-col border-r border-gray-700">
        <div className="p-4 bg-gray-800 font-bold flex justify-between">
          <span>Python AI Editor</span>
          <button onClick={runAI} className="bg-blue-600 px-4 py-1 rounded hover:bg-blue-500">
            Run AI Code
          </button>
        </div>
        <Editor
          height="70vh"
          defaultLanguage="python"
          defaultValue={defaultCode}
          theme="vs-dark"
          onChange={(value) => setCode(value)}
          options={{ minimap: { enabled: false }, fontSize: 14 }}
        />
        {/* 하단 콘솔/로그 */}
        <div className="flex-1 bg-black p-4 overflow-auto font-mono text-sm text-green-400">
          {logs.map((log, i) => <div key={i}>{log}</div>)}
        </div>
      </div>

      {/* 오른쪽: 게임 보드 */}
      <div className="w-1/2 flex flex-col items-center justify-center bg-gray-100 text-black">
        <h1 className="text-2xl font-bold mb-4">Quoridor Arena</h1>
        {gameState && (
          <BoardCanvas 
            gameState={gameState} 
            onHumanAction={async (action) => {
               // Player 2(사람)의 행동 처리
               try {
                 const res = await axios.post(`${API_URL}/game/action`, action);
                 setGameState(res.data);
               } catch(e) { alert(e.response.data.detail); }
            }}
          />
        )}
        <div className="mt-4 flex gap-4">
          <button onClick={handleReset} className="px-4 py-2 bg-red-500 text-white rounded">
            Reset Game
          </button>
          <div className="text-lg font-bold">
            Turn: {gameState?.turn === 0 ? "AI (Red)" : "Human (Blue)"}
          </div>
        </div>
      </div>
    </div>
  );
}

const defaultCode = `def my_ai(board):
    mx = board["my_pos"]["x"]
    my = board["my_pos"]["y"]
    return ["move", mx, my + 1]
`;

export default App;