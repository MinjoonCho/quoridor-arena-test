import React, { useRef, useEffect, useState } from 'react';

const BOARD_SIZE = 9;
const CELL_SIZE = 50; // 칸 크기
const WALL_THICK = 10;
const CANVAS_SIZE = BOARD_SIZE * CELL_SIZE;

const BoardCanvas = ({ gameState, onHumanAction }) => {
    const canvasRef = useRef(null);
    
    // UI 상태 (이동 모드인지, 벽 설치 모드인지)
    const [mode, setMode] = useState("move"); // "move" | "wall"
    const [orientation, setOrientation] = useState("H"); // "H" | "V"
    const [preview, setPreview] = useState(null); // 마우스 오버 시 미리보기

    // 그리기 함수
    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        // 1. 초기화
        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        // 2. 격자 그리기
        ctx.strokeStyle = "#e5e7eb"; // Tailwind gray-200
        ctx.lineWidth = 1;
        for (let i = 0; i <= BOARD_SIZE; i++) {
            // 세로선
            ctx.beginPath();
            ctx.moveTo(i * CELL_SIZE, 0);
            ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
            ctx.stroke();
            // 가로선
            ctx.beginPath();
            ctx.moveTo(0, i * CELL_SIZE);
            ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
            ctx.stroke();
        }

        // 3. 벽 그리기 (서버에서 받은 데이터)
        ctx.fillStyle = "#8e44ad"; // 보라색
        gameState.walls.h.forEach(([x, y]) => {
            ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE - WALL_THICK/2, CELL_SIZE * 2, WALL_THICK);
        });
        gameState.walls.v.forEach(([x, y]) => {
            ctx.fillRect(x * CELL_SIZE - WALL_THICK/2, y * CELL_SIZE, WALL_THICK, CELL_SIZE * 2);
        });

        // 4. 플레이어 그리기
        // Player 1 (AI) - Red
        drawPlayer(ctx, gameState.players[0].x, gameState.players[0].y, "#ef4444");
        // Player 2 (Human) - Blue
        drawPlayer(ctx, gameState.players[1].x, gameState.players[1].y, "#3b82f6");

        // 5. 프리뷰 (마우스 오버)
        if (gameState.turn === 1 && preview) { // 사람 턴일 때만
            ctx.globalAlpha = 0.5;
            if (preview.type === "move") {
                drawPlayer(ctx, preview.x, preview.y, "#3b82f6");
            } else if (preview.type === "wall") {
                ctx.fillStyle = "#8e44ad";
                if (preview.orientation === "H") {
                    ctx.fillRect(preview.x * CELL_SIZE, preview.y * CELL_SIZE - WALL_THICK/2, CELL_SIZE * 2, WALL_THICK);
                } else {
                    ctx.fillRect(preview.x * CELL_SIZE - WALL_THICK/2, preview.y * CELL_SIZE, WALL_THICK, CELL_SIZE * 2);
                }
            }
            ctx.globalAlpha = 1.0;
        }
    };

    const drawPlayer = (ctx, x, y, color) => {
        const cx = x * CELL_SIZE + CELL_SIZE / 2;
        const cy = y * CELL_SIZE + CELL_SIZE / 2;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, CELL_SIZE * 0.3, 0, Math.PI * 2);
        ctx.fill();
    };

    // 상태가 변할 때마다 다시 그리기
    useEffect(() => {
        draw();
    }, [gameState, preview, mode, orientation]);


    // --- 이벤트 핸들러 ---

    const handleMouseMove = (e) => {
        if (gameState.turn !== 1) return; // 내 턴 아니면 무시

        const rect = canvasRef.current.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        // 좌표 계산
        const x_cell = Math.floor(mx / CELL_SIZE);
        const y_cell = Math.floor(my / CELL_SIZE);
        
        // 범위 체크
        if (x_cell < 0 || x_cell >= BOARD_SIZE || y_cell < 0 || y_cell >= BOARD_SIZE) {
            setPreview(null);
            return;
        }

        if (mode === "move") {
            setPreview({ type: "move", x: x_cell, y: y_cell });
        } else {
            // 벽 좌표 계산 (조금 더 정교하게 - 선 근처인지 확인)
            const rx = Math.round(mx / CELL_SIZE);
            const ry = Math.round(my / CELL_SIZE);
            
            // 벽은 0~7 좌표만 유효
            if (orientation === "H") {
                 // 가로벽: y축 선 근처여야 함
                 if (Math.abs(my - y_cell * CELL_SIZE) < 15) { 
                     // 위쪽 라인 근처면 y_cell, 아니면 무시 (간단화)
                     setPreview({ type: "wall", x: x_cell, y: y_cell, orientation: "H" });
                 } else {
                     setPreview({ type: "wall", x: x_cell, y: y_cell + 1, orientation: "H" }); // 아래쪽 라인
                 }
            } else {
                setPreview({ type: "wall", x: x_cell + 1, y: y_cell, orientation: "V" }); // 오른쪽 라인
            }
        }
    };

    const handleClick = () => {
        if (gameState.turn !== 1 || !preview) return;

        // 부모 컴포넌트(App.jsx)로 행동 전송
        onHumanAction(preview);
        setPreview(null);
    };

    return (
        <div className="flex flex-col items-center gap-4">
            {/* 컨트롤 패널 */}
            <div className="flex gap-2 bg-white p-2 rounded shadow">
                <button 
                    onClick={() => setMode("move")}
                    className={`px-3 py-1 rounded ${mode === "move" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
                >
                    이동 (Move)
                </button>
                <div className="w-px bg-gray-300 mx-1"></div>
                <button 
                    onClick={() => { setMode("wall"); setOrientation("H"); }}
                    className={`px-3 py-1 rounded ${mode === "wall" && orientation === "H" ? "bg-purple-500 text-white" : "bg-gray-200"}`}
                >
                    가로벽 (H)
                </button>
                <button 
                    onClick={() => { setMode("wall"); setOrientation("V"); }}
                    className={`px-3 py-1 rounded ${mode === "wall" && orientation === "V" ? "bg-purple-500 text-white" : "bg-gray-200"}`}
                >
                    세로벽 (V)
                </button>
            </div>

            <div className="text-sm text-gray-500">
                남은 벽: 나 {gameState.walls_left[1]}개 / AI {gameState.walls_left[0]}개
            </div>

            {/* 캔버스 */}
            <canvas 
                ref={canvasRef}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                className="bg-white rounded shadow-lg cursor-pointer border border-gray-300"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setPreview(null)}
                onClick={handleClick}
            />
        </div>
    );
};

export default BoardCanvas;