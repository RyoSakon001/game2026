// Canvasの設定
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Canvasサイズの設定
canvas.width = 800;
canvas.height = 600;

// 自分で設定
const ROCKET_SPEED = 10;
const BEAM_SPEED = 15;
const GAME_TIME_LIMIT = 120000;


// ロケットの設定
const rocket = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: 30,
    height: 40
};

// ビームの設定
const beams = [];
const beamWidth = 4;
const beamHeight = 20;

// 敵の設定
const enemies = [];
let lastEnemySpawnTime = 0;
const enemySpawnInterval = 2000; // 2秒ごと（ミリ秒）
const enemyLifetime = 4000; // 4秒後に消える（ミリ秒）

// スコアの設定
let score = 0;

// ゲーム状態管理
let gameState = 'waiting'; // 'waiting', 'playing', 'gameOver'
let gameStartTime = 0;
let remainingTime = GAME_TIME_LIMIT;

// キーの状態を管理
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    ' ': false
};

// スタートボタンの設定
const startButton = document.getElementById('startButton');
startButton.addEventListener('click', startGame);

// ゲーム開始
function startGame() {
    gameState = 'playing';
    score = 0;
    gameStartTime = Date.now();
    remainingTime = GAME_TIME_LIMIT;
    
    // ゲームのリセット
    beams.length = 0;
    enemies.length = 0;
    lastEnemySpawnTime = 0;
    rocket.x = canvas.width / 2;
    rocket.y = canvas.height / 2;
    
    // スタートボタンを非表示
    startButton.classList.add('hidden');
}

// キーボードイベントのリスナー
document.addEventListener('keydown', (e) => {
    // ゲーム中のみキー入力を有効にする
    if (gameState !== 'playing') {
        return;
    }
    
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
        e.preventDefault();
    }
    // スペースキーでビーム発射
    if (e.key === ' ') {
        shootBeam();
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
        e.preventDefault();
    }
});

// ロケットの描画
function drawRocket() {
    ctx.save();
    ctx.translate(rocket.x, rocket.y);
    
    // ロケット本体（三角形）
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(0, -rocket.height / 2);
    ctx.lineTo(-rocket.width / 2, rocket.height / 2);
    ctx.lineTo(rocket.width / 2, rocket.height / 2);
    ctx.closePath();
    ctx.fill();
    
    // ロケットの窓
    ctx.fillStyle = '#4ecdc4';
    ctx.beginPath();
    ctx.arc(0, -5, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // ロケットの翼
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    // 左の翼
    ctx.moveTo(-rocket.width / 2, rocket.height / 4);
    ctx.lineTo(-rocket.width / 2 - 10, rocket.height / 2);
    ctx.lineTo(-rocket.width / 2, rocket.height / 2);
    ctx.closePath();
    ctx.fill();
    // 右の翼
    ctx.beginPath();
    ctx.moveTo(rocket.width / 2, rocket.height / 4);
    ctx.lineTo(rocket.width / 2 + 10, rocket.height / 2);
    ctx.lineTo(rocket.width / 2, rocket.height / 2);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// ロケットの移動処理
function updateRocket() {
    // ゲーム中のみ移動可能
    if (gameState !== 'playing') {
        return;
    }
    
    if (keys.ArrowUp && rocket.y - rocket.height / 2 > 0) {
        rocket.y -= ROCKET_SPEED;
    }
    if (keys.ArrowDown && rocket.y + rocket.height / 2 < canvas.height) {
        rocket.y += ROCKET_SPEED;
    }
    if (keys.ArrowLeft && rocket.x - rocket.width / 2 > 0) {
        rocket.x -= ROCKET_SPEED;
    }
    if (keys.ArrowRight && rocket.x + rocket.width / 2 < canvas.width) {
        rocket.x += ROCKET_SPEED;
    }
}

// ビームの発射
function shootBeam() {
    // ゲーム中のみ発射可能
    if (gameState !== 'playing') {
        return;
    }
    
    // スコアが200点を超えたら太さを20に、そうでなければ通常の太さ
    const currentBeamWidth = score > 200 ? 20 : beamWidth;
    
    beams.push({
        x: rocket.x,
        y: rocket.y - rocket.height / 2,
        width: currentBeamWidth,
        height: beamHeight
    });
}

// 敵の生成
function spawnEnemy() {
    // ランダムなX位置（画面端を避ける）
    const x = Math.random() * (canvas.width - 80) + 40;
    
    enemies.push({
        x: x,
        y: 100,
        width: 40,
        height: 40,
        active: true,
        spawnTime: Date.now()
    });
}

// 衝突判定
function checkCollision(beam, enemy) {
    return beam.x - beam.width / 2 < enemy.x + enemy.width / 2 &&
           beam.x + beam.width / 2 > enemy.x - enemy.width / 2 &&
           beam.y < enemy.y + enemy.height / 2 &&
           beam.y + beam.height > enemy.y - enemy.height / 2;
}

// ビームの更新
function updateBeams() {
    // スコアが200点を超えたら速度を20に、そうでなければ通常の速度
    const currentBeamSpeed = score > 200 ? 20 : BEAM_SPEED;
    
    for (let i = beams.length - 1; i >= 0; i--) {
        beams[i].y -= currentBeamSpeed;
        
        // 敵との衝突判定
        for (let j = 0; j < enemies.length; j++) {
            if (enemies[j].active && checkCollision(beams[i], enemies[j])) {
                // 衝突したらビームを削除
                beams.splice(i, 1);
                // 敵を非アクティブにする
                enemies[j].active = false;
                // スコアを追加
                score += 10;
                break;
            }
        }
        
        // 画面の上端に到達したら削除
        if (beams[i] && beams[i].y + beams[i].height < 0) {
            beams.splice(i, 1);
        }
    }
}

// ビームの描画
function drawBeams() {
    // スコアが200点を超えたら青色に、そうでなければ黄色
    ctx.fillStyle = score > 200 ? '#0000ff' : '#ffff00';
    for (let i = 0; i < beams.length; i++) {
        ctx.fillRect(
            beams[i].x - beams[i].width / 2,
            beams[i].y,
            beams[i].width,
            beams[i].height
        );
    }
}

// 敵の描画
function drawEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        if (enemies[i].active) {
            ctx.save();
            ctx.translate(enemies[i].x, enemies[i].y);
            
            // 敵本体（四角形）
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(
                -enemies[i].width / 2,
                -enemies[i].height / 2,
                enemies[i].width,
                enemies[i].height
            );
            
            // 敵の目
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(-10, -5, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(10, -5, 5, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }
}

// タイマーの描画
function drawTimer() {
    if (gameState === 'playing') {
        const elapsed = Date.now() - gameStartTime;
        remainingTime = Math.max(0, GAME_TIME_LIMIT - elapsed);
        const seconds = Math.ceil(remainingTime / 1000);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`残り時間: ${seconds}秒`, 20, 30);
        
        // 時間切れチェック
        if (remainingTime <= 0) {
            gameState = 'gameOver';
            startButton.classList.remove('hidden');
            startButton.textContent = 'もう一度';
        }
    }
}

// スコアの描画
function drawScore() {
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(`スコア: ${score}`, canvas.width - 20, canvas.height - 20);
}

// GAME OVERの描画
function drawGameOver() {
    if (gameState === 'gameOver') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 64px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 50);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '32px Arial';
        ctx.fillText(`最終スコア: ${score}`, canvas.width / 2, canvas.height / 2 + 150);
    }
}

// 敵の更新
function updateEnemies() {
    // ゲーム中のみ敵を生成・更新
    if (gameState !== 'playing') {
        return;
    }
    
    const currentTime = Date.now();
    
    // 2秒ごとに敵を生成
    if (currentTime - lastEnemySpawnTime >= enemySpawnInterval) {
        spawnEnemy();
        lastEnemySpawnTime = currentTime;
    }
    
    // 4秒経過した敵を削除
    for (let i = enemies.length - 1; i >= 0; i--) {
        if (currentTime - enemies[i].spawnTime >= enemyLifetime) {
            enemies.splice(i, 1);
        }
    }
}

// ゲームループ
function gameLoop() {
    // 画面をクリア
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // ゲーム中のみ更新処理を実行
    if (gameState === 'playing') {
        // 敵の更新
        updateEnemies();
        
        // ロケットの更新
        updateRocket();
        
        // ビームの更新
        updateBeams();
    }
    
    // ビームの描画
    drawBeams();
    
    // 敵の描画
    drawEnemies();
    
    // ロケットの描画
    drawRocket();
    
    // タイマーの描画
    drawTimer();
    
    // スコアの描画
    drawScore();
    
    // GAME OVERの描画
    drawGameOver();
    
    // 次のフレームをリクエスト
    requestAnimationFrame(gameLoop);
}

// ゲームループ開始（ゲームは待機状態で開始）
gameLoop();

