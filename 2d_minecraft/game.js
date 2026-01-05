// Canvas要素を取得
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// グリッドの設定
const GRID_SIZE = 10; // 10x10のグリッド
const CELL_SIZE = 40; // 各マスのサイズ（ピクセル）
const PADDING = 2; // マス間の余白

// Canvasのサイズを設定
canvas.width = GRID_SIZE * (CELL_SIZE + PADDING) + PADDING;
canvas.height = GRID_SIZE * (CELL_SIZE + PADDING) + PADDING;

// マスの状態を管理する配列（0: 黒、1: 赤、2: 青、3: 緑）
const grid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));

// 現在選択されている色（0: 黒、1: 赤、2: 青、3: 緑）
let selectedColor = 1; // デフォルトは赤

// 色コードを取得する関数
function getColorCode(colorValue) {
    switch (colorValue) {
        case 0: return '#000000'; // 黒
        case 1: return '#ff0000'; // 赤
        case 2: return '#0000ff'; // 青
        case 3: return '#00ff00'; // 緑
        default: return '#000000'; // デフォルトは黒
    }
}

// 初期描画
function drawGrid() {
    // 背景を白に
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 各マスを描画
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            const x = col * (CELL_SIZE + PADDING) + PADDING;
            const y = row * (CELL_SIZE + PADDING) + PADDING;

            // マスの色を設定
            ctx.fillStyle = getColorCode(grid[row][col]);
            ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        }
    }
}

// クリック位置からマスの座標を取得
function getCellFromClick(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const col = Math.floor(x / (CELL_SIZE + PADDING));
    const row = Math.floor(y / (CELL_SIZE + PADDING));

    // クリック位置がマスの範囲内かチェック
    const cellX = col * (CELL_SIZE + PADDING) + PADDING;
    const cellY = row * (CELL_SIZE + PADDING) + PADDING;

    if (x >= cellX && x < cellX + CELL_SIZE && 
        y >= cellY && y < cellY + CELL_SIZE &&
        row >= 0 && row < GRID_SIZE && 
        col >= 0 && col < GRID_SIZE) {
        return { row, col };
    }
    return null;
}

// クリックイベントの処理
canvas.addEventListener('click', (event) => {
    const cell = getCellFromClick(event);
    if (cell) {
        // 選択された色でマスを塗る
        grid[cell.row][cell.col] = selectedColor;
        // グリッドを再描画
        drawGrid();
    }
});

// 色選択ボタンのイベントリスナー
const colorButtons = document.querySelectorAll('.color-button');
colorButtons.forEach(button => {
    button.addEventListener('click', () => {
        // 選択状態を更新
        colorButtons.forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');
        
        // 選択された色を更新
        selectedColor = parseInt(button.getAttribute('data-color'));
    });
});

// リセットボタンのイベントリスナー
const resetButton = document.getElementById('resetButton');
resetButton.addEventListener('click', () => {
    // 全てのマスを黒（0）にリセット
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            grid[row][col] = 0;
        }
    }
    // グリッドを再描画
    drawGrid();
});

// スクリーンショットボタンのイベントリスナー
const screenshotButton = document.getElementById('screenshotButton');
screenshotButton.addEventListener('click', () => {
    // Canvasを画像データに変換
    const dataURL = canvas.toDataURL('image/png');
    
    // ダウンロード用のリンクを作成
    const link = document.createElement('a');
    link.download = `grid-screenshot-${Date.now()}.png`;
    link.href = dataURL;
    
    // リンクをクリックしてダウンロード
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

// 初期描画を実行
drawGrid();

