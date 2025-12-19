from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware  # [1. 이 줄 추가!]
from pydantic import BaseModel
from typing import Optional, List, Dict
import uvicorn
from game_logic import QuoridorGame

app = FastAPI()

# [2. 이 부분(CORS 설정) 통째로 추가!]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 모든 곳에서의 접근을 허용 (보안상 개발 때는 * 사용)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

game_instance = QuoridorGame()

# --- 데이터 모델 ---
class MoveRequest(BaseModel):
    type: str
    x: int
    y: int
    orientation: Optional[str] = None

class CodeExecutionRequest(BaseModel):
    code: str
    board_state: Dict

# --- API 엔드포인트 ---

@app.get("/game/state")
def get_state():
    return {
        "players": game_instance.players,
        "walls": {
            "h": list(game_instance.h_walls),
            "v": list(game_instance.v_walls)
        },
        "turn": game_instance.turn,
        "walls_left": game_instance.walls_left,
        "winner": game_instance.winner
    }

@app.post("/game/reset")
def reset_game():
    global game_instance
    game_instance = QuoridorGame()
    return {"message": "Game reset"}

@app.post("/game/action")
def perform_action(req: MoveRequest):
    result = game_instance.apply_move(req.dict())
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["message"])
    return get_state()

@app.post("/ai/execute")
def execute_ai(req: CodeExecutionRequest):
    try:
        # 1. 원본 데이터 가져오기
        state = req.board_state
        current_turn = state["turn"]
        
        # 2. AI가 이해할 수 있는 포맷으로 변환 (Data Transformation)
        # 0번이 AI(Player1), 1번이 Human(Player2)
        # 현재 턴이 누구냐에 따라 my_pos와 enemy_pos를 설정해줍니다.
        my_idx = 0  # AI는 항상 Player 0 (Red)
        enemy_idx = 1
        
        ai_input = {
            "my_pos": state["players"][my_idx],
            "enemy_pos": state["players"][enemy_idx],
            "my_walls": state["walls_left"][my_idx],
            "enemy_walls": state["walls_left"][enemy_idx],
            # set이나 tuple은 JSON으로 넘어오면서 리스트가 되므로 그대로 씁니다.
            "h_walls": [{"x": w[0], "y": w[1]} for w in state["walls"]["h"]],
            "v_walls": [{"x": w[0], "y": w[1]} for w in state["walls"]["v"]]
        }

        # 3. 코드 실행 환경 설정
        local_scope = {}
        exec(req.code, local_scope)
        
        if "my_ai" not in local_scope:
            return {"error": "my_ai function not found"}
        
        # 4. 변환된 데이터(ai_input)를 AI에게 전달
        action = local_scope["my_ai"](ai_input)
        return {"action": action}

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)