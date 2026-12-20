
const spriteImages = {
	ship_1_s: new Image(),
	ship_2_s: new Image(),
	ship_3_s: new Image(),
	ship_4_s: new Image(),

	ship_top_s: new Image(),
	ship_mid_s: new Image(),
	ship_end_s: new Image(),
	ship_unk_s: new Image(),

	ship_1: new Image(),
	ship_top: new Image(),
	ship_mid: new Image(),
	ship_end: new Image(),
};

const inventorySprites = {
	scout: spriteImages.ship_1_s,
	cruiser: spriteImages.ship_2_s,
	frigate: spriteImages.ship_3_s,
	battleship: spriteImages.ship_4_s,
};

function loadSprite(image, src) {
	image.onload = () => {
		const board = document.getElementById("board");

		if (puzzle && board) {
			renderBoard();
		}
	};

	image.onerror = () => {
		console.error(`Failed to load sprite: ${src}`);
	};

	image.src = src;
}

loadSprite(spriteImages.ship_1_s, "assets/sprites/microbes/ship/ship_1_s.png");

loadSprite(spriteImages.ship_2_s, "assets/sprites/microbes/ship/ship_2_s.png");

loadSprite(spriteImages.ship_3_s, "assets/sprites/microbes/ship/ship_3_s.png");

loadSprite(spriteImages.ship_4_s, "assets/sprites/microbes/ship/ship_4_s.png");

loadSprite(
	spriteImages.ship_top_s,
	"assets/sprites/microbes/ship/ship_top_s.png"
);

loadSprite(
	spriteImages.ship_mid_s,
	"assets/sprites/microbes/ship/ship_mid_s.png"
);

loadSprite(
	spriteImages.ship_end_s,
	"assets/sprites/microbes/ship/ship_end_s.png"
);

loadSprite(
	spriteImages.ship_unk_s,
	"assets/sprites/microbes/ship/ship_unk_s.png"
);

loadSprite(spriteImages.ship_1, "assets/sprites/microbes/ship/ship_1.png");

loadSprite(spriteImages.ship_top, "assets/sprites/microbes/ship/ship_top.png");

loadSprite(spriteImages.ship_mid, "assets/sprites/microbes/ship/ship_mid.png");

loadSprite(spriteImages.ship_end, "assets/sprites/microbes/ship/ship_end.png");

function renderBoard() {
	const inventoryRowHeight = 45;
	const inventoryPadding = 10;
	const inventoryColumns = 2;
	const clueSize = 40;

	const inventoryRows = Math.ceil(puzzle.inventory.length / inventoryColumns);

	const inventoryHeight =
		inventoryPadding * 2 + inventoryRows * inventoryRowHeight;

	const availableWidth = window.innerWidth;

	const cellSize = Math.floor((availableWidth - clueSize) / puzzle.width);

	// Canvas setup
	const board = document.getElementById("board");

	board.innerHTML = "";

	const canvas = document.createElement("canvas");

	canvas.id = "gameCanvas";
	canvas.style.touchAction = "none";

	canvas.height = inventoryHeight + clueSize + puzzle.height * cellSize;

	canvas.width = clueSize + puzzle.width * cellSize;

	board.appendChild(canvas);

	const ctx = canvas.getContext("2d");

	// Clear canvas
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	// Draw inventory
	drawInventory(ctx, inventoryHeight);

	// Board geometry
	const boardTop = inventoryHeight;
	const boardBottom = boardTop + clueSize + puzzle.height * cellSize;

	const gridX = clueSize;
	const gridY = boardTop + clueSize;
	const gridWidth = puzzle.width * cellSize;
	const gridHeight = puzzle.height * cellSize;

	// Draw dark clue gutters
	ctx.fillStyle = "#1f2937";

	// Left row-clue gutter
	ctx.fillRect(0, boardTop, clueSize, boardBottom - boardTop);

	// Top column-clue gutter
	ctx.fillRect(
		clueSize,
		boardTop,
		canvas.width - clueSize,
		clueSize
	);

	// Clip tiles and grid lines to the rounded grid shape
	ctx.save();

	ctx.beginPath();
	ctx.roundRect(gridX, gridY, gridWidth, gridHeight, 8);
	ctx.clip();

	// Draw player tiles
	for (let row = 0; row < puzzle.height; row++) {
		for (let col = 0; col < puzzle.width; col++) {
			const tile = getTile(row, col);

			const x = gridX + col * cellSize;
			const y = gridY + row * cellSize;

			drawTile(ctx, tile, x, y, cellSize, row, col);
		}
	}

	// Draw validation X overlays
	const invalidCells = getInvalidCells();

	for (const key of invalidCells) {
		const [row, col] = key.split(",").map(Number);

		const x = gridX + col * cellSize;
		const y = gridY + row * cellSize;

		drawInvalidX(ctx, x, y, cellSize);
	}

	// Draw grid on top of tiles
	ctx.strokeStyle = "#000000";
	ctx.lineWidth = 1;

	// Horizontal lines
	for (let row = 0; row <= puzzle.height; row++) {
		const y = gridY + row * cellSize;

		ctx.beginPath();
		ctx.moveTo(gridX, y);
		ctx.lineTo(gridX + gridWidth, y);
		ctx.stroke();
	}

	// Vertical lines
	for (let col = 0; col <= puzzle.width; col++) {
		const x = gridX + col * cellSize;

		ctx.beginPath();
		ctx.moveTo(x, gridY);
		ctx.lineTo(x, gridY + gridHeight);
		ctx.stroke();
	}

	ctx.restore();

	// Yellow rounded border around the grid only
	ctx.strokeStyle = "#facc15";
	ctx.lineWidth = 3;

	ctx.beginPath();
	ctx.roundRect(
		gridX + 1.5,
		gridY + 1.5,
		gridWidth - 3,
		gridHeight - 3,
		8
	);
	ctx.stroke();

	// Draw clues
	ctx.fillStyle = "#ffffff";

	ctx.font = `${Math.floor(cellSize * 0.45)}px sans-serif`;

	ctx.textAlign = "center";
	ctx.textBaseline = "middle";

	// Row clues
	for (let row = 0; row < puzzle.height; row++) {
		const y = gridY + row * cellSize + cellSize / 2;

		ctx.fillText(puzzle.rowClues[row], clueSize / 2, y);
	}

	// Column clues
	for (let col = 0; col < puzzle.width; col++) {
		const x = gridX + col * cellSize + cellSize / 2;
		const y = boardTop + clueSize / 2;

		ctx.fillText(puzzle.colClues[col], x, y);
	}

	setupInput(canvas, inventoryHeight);
}

function drawInventory(ctx, inventoryHeight) {
	const inset = 8;
	const panelX = inset;
	const panelY = 4;
	const panelWidth = ctx.canvas.width - inset * 2;
	const columnWidth = panelWidth / 2;

	for (let i = 0; i < puzzle.inventory.length; i++) {
		const item = puzzle.inventory[i];

		const column = i % 2;
		const row = Math.floor(i / 2);

		const x = panelX + column * columnWidth;
		const y = 10 + row * 45;

		drawInventoryItem(ctx, item, x, y, columnWidth, i);
	}

	// Yellow rounded inventory border
	ctx.strokeStyle = "#facc15";
	ctx.lineWidth = 3;

	ctx.beginPath();
	ctx.roundRect(
		panelX + 1.5,
		panelY + 1.5,
		panelWidth - 3,
		inventoryHeight - panelY - 5,
		8
	);
	ctx.stroke();
}

function drawInventoryItem(ctx, item, x, y, width, index) {
	const state = inventoryState[index];

	const sprite = inventorySprites[item.entity];

	if (!sprite) {
		console.warn(`No inventory sprite found for ${item.entity}`);
		return;
	}

	const spriteHeight = 30;

	const spriteWidth =
		sprite.naturalWidth > 0
			? sprite.naturalWidth * (spriteHeight / sprite.naturalHeight)
			: spriteHeight;

	const spriteX = x + 10;
	const spriteY = y + (45 - spriteHeight) / 2;

	// Draw the gray silhouette
	if (sprite.complete && sprite.naturalWidth > 0) {
		ctx.drawImage(sprite, spriteX, spriteY, spriteWidth, spriteHeight);
	}

	// Red X if too many ships of this type have been recognized.
	if (isInventoryItemOverLimit(item)) {
		drawInvalidX(ctx, spriteX, spriteY, spriteHeight);
	}

	// Checkboxes appear immediately after the silhouette.
	const checkStartX = spriteX + spriteWidth + 12;

	for (let i = 0; i < item.count; i++) {
		const checked = i < state.completed;

		const checkX = checkStartX + i * 28;

		drawInventoryCheck(ctx, checkX, y + 20, checked);
	}
}

function isInventoryItemOverLimit(item) {
	const count = recognizedShips.filter(
		(ship) => ship.entity === item.entity
	).length;

	return count > item.count;
}

function drawInventoryCheck(ctx, x, y, checked) {
	const size = 18;

	ctx.strokeStyle = "#000000";
	ctx.lineWidth = 2;

	ctx.strokeRect(x - size / 2, y - size / 2, size, size);

	if (checked) {
		ctx.beginPath();

		ctx.moveTo(x - 5, y);
		ctx.lineTo(x - 1, y + 4);
		ctx.lineTo(x + 6, y - 5);

		ctx.stroke();
	}
}
