import React from 'react';
import { X, Copy } from 'lucide-react';

const GuideModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white text-gray-900 w-[800px] h-[80vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* 헤더 */}
        <div className="p-4 bg-gray-100 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2">
            📘 Quoridor AI 가이드북
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* 내용 (스크롤 가능) */}
        <div className="p-6 overflow-y-auto flex-1 text-sm leading-relaxed">
          
          <section className="mb-6">
            <h3 className="text-lg font-bold text-blue-600 mb-2">1. 기본 구조</h3>
            <p className="mb-2">AI는 <code>board</code> 데이터를 받아 행동을 반환해야 합니다.</p>
            <pre className="bg-gray-800 text-green-400 p-3 rounded-lg text-xs font-mono">
{`def my_ai(board):
    # 여기에 전략을 코딩하세요
    return ["move", 4, 1]`}
            </pre>
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-bold text-blue-600 mb-2">2. 제공되는 데이터 (board)</h3>
            <ul className="list-disc pl-5 space-y-1 text-gray-700">
              <li><code>board["my_pos"]</code>: 내 위치 <code>{"{x: 4, y: 0}"}</code></li>
              <li><code>board["enemy_pos"]</code>: 적 위치 <code>{"{x: 4, y: 8}"}</code></li>
              <li><code>board["my_walls"]</code>: 내 남은 벽 개수 (정수)</li>
              <li><code>board["h_walls"]</code>: 가로벽 좌표 리스트 <code>[{`{"x":3, "y":4}`}...]</code></li>
              <li><code>board["v_walls"]</code>: 세로벽 좌표 리스트 <code>[{`{"x":5, "y":5}`}...]</code></li>
            </ul>
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-bold text-blue-600 mb-2">3. 행동 반환 (Return Actions)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-3 rounded border border-blue-200">
                <div className="font-bold mb-1">🏃 이동하기</div>
                <code className="bg-white px-1 py-0.5 rounded border">["move", x, y]</code>
                <p className="text-xs text-gray-500 mt-1">예: <code>["move", 4, 1]</code></p>
              </div>
              <div className="bg-purple-50 p-3 rounded border border-purple-200">
                <div className="font-bold mb-1">🧱 벽 설치하기</div>
                <code className="bg-white px-1 py-0.5 rounded border">["wall", x, y, "H" or "V"]</code>
                <p className="text-xs text-gray-500 mt-1">예: <code>["wall", 3, 4, "V"]</code></p>
              </div>
            </div>
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-bold text-blue-600 mb-2">⚠️ 규칙 및 팁</h3>
            <ul className="list-disc pl-5 space-y-1 text-gray-700">
              <li><strong>승리 조건:</strong> Player 1(AI)은 <code>y=8</code>, Player 2는 <code>y=0</code> 라인에 먼저 도착해야 합니다.</li>
              <li><strong>길 막기 금지:</strong> 벽으로 상대를 완전히 가두면 반칙패입니다.</li>
              <li><strong>점프 규칙:</strong> 상대와 마주치면 뛰어넘을 수 있습니다. (자동 처리됨)</li>
            </ul>
          </section>

        </div>
        
        {/* 푸터 */}
        <div className="p-4 border-t bg-gray-50 text-right">
          <button onClick={onClose} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default GuideModal;