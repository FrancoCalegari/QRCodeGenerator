const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const urlInput = document.getElementById("urlInput");
const logoInput = document.getElementById("logoInput");
const colorInput = document.getElementById("colorInput");
const bgColorInput = document.getElementById("bgColorInput");
const shapeInput = document.getElementById("shapeInput");
const qrContainer = document.getElementById("qrContainer");
const canvas = document.getElementById("qrCanvas");
const ctx = canvas.getContext("2d");

generateBtn.addEventListener("click", async () => {
	const url = urlInput.value.trim();
	const logoFile = logoInput.files[0];
	const color = colorInput.value;
	const bgColor = bgColorInput.value;
	const shape = shapeInput.value; // 'square' or 'circle'

	if (!url) {
		alert("Please enter a URL");
		return;
	}

	try {
		// Create QR Data (Modules)
		const qrData = QRCode.create(url, {
			errorCorrectionLevel: "H",
			width: 300, // This width isn't directly used by create(), but good for reference
		});

		const modules = qrData.modules;
		// Determine module count and size
		const size = modules.size;
		const data = modules.data;

		const canvasSize = 300;
		const margin = 20; // Margin in pixels
		const usableSize = canvasSize - margin * 2;
		const moduleSize = usableSize / size;

		// Resize canvas
		canvas.width = canvasSize;
		canvas.height = canvasSize;

		// Draw Background
		ctx.fillStyle = bgColor;
		ctx.fillRect(0, 0, canvasSize, canvasSize);

		// Draw Modules
		ctx.fillStyle = color;

		for (let r = 0; r < size; r++) {
			for (let c = 0; c < size; c++) {
				if (modules.get(r, c)) {
					const x = margin + c * moduleSize;
					const y = margin + r * moduleSize;

					if (shape === "circle") {
						ctx.beginPath();
						const radius = moduleSize / 2;
						// Draw circle centered in the module slot
						ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
						ctx.fill();
					} else {
						// Square (can add slight rounding if desired, but sticking to classic for now)
						ctx.fillRect(x, y, moduleSize, moduleSize);
					}
				}
			}
		}

		// Function to draw logo
		const drawLogo = (src) => {
			const img = new Image();
			// img.crossOrigin = "Anonymous"; // Removed for static file:// compatibility
			img.onload = function () {
				const logoSize = canvasSize * 0.22; // Slightly larger logo
				const x = (canvasSize - logoSize) / 2;
				const y = (canvasSize - logoSize) / 2;

				// Draw background for logo to clear any dots behind it
				// We use the QR background color for the space around the logo
				// But specifically the user asked for a "white center".
				// However, with custom BG, maybe they want the BG color?
				// Let's stick to the previous request: White or BG color?
				// The previous request said "centro en blanco" (white center).
				// But if the user selects a dark BG, a white square might look odd unless intentional.
				// I will use White as explicitly requested before, or maybe make it smart?
				// Let's stick to White as per "centro en blanco".

				ctx.fillStyle = "#FFFFFF";
				// If the user wants the logo background to match the QR background,
				// they can just set the image transparency?
				// But the request was specific about "space in white".

				// Draw a slightly larger white box (border effect)
				// ctx.fillRect(x - 5, y - 5, logoSize + 10, logoSize + 10);

				ctx.fillRect(x, y, logoSize, logoSize);

				// Draw logo
				ctx.drawImage(img, x, y, logoSize, logoSize);

				qrContainer.classList.add("visible");
				downloadBtn.style.display = "block";
			};
			img.onerror = function () {
				console.warn("Could not load logo: " + src);
				qrContainer.classList.add("visible");
				downloadBtn.style.display = "block";
			};
			img.src = src;
		};

		// Determine source
		if (logoFile) {
			const reader = new FileReader();
			reader.onload = function (e) {
				drawLogo(e.target.result);
			};
			reader.readAsDataURL(logoFile);
		} else {
			// Use default logo
			// Check if using file protocol or server.
			// Since we are running on node server, relative path works.
			drawLogo("assets/img/logo.png");
		}
	} catch (err) {
		console.error(err);
		alert("Error generating QR code");
	}
});

downloadBtn.addEventListener("click", () => {
	const link = document.createElement("a");
	link.download = "spider-web-qr.png";
	link.href = canvas.toDataURL("image/png");
	link.click();
});
