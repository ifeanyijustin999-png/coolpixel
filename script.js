const root = document.documentElement;
const hue = getComputedStyle(root).getPropertyValue("--hue");

const toolOptions = document.querySelectorAll(".tool-option");
const toolIndicator = document.querySelector(".tool-switch-indicator");

const colorPicker = document.querySelector(".color-picker");
const palette = document.getElementById("color-picker-palette");

const slider = document.querySelector(".hue-slider");
const marker = document.querySelector(".marker");

const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

const copyIcon = document.querySelector(".icon");

const rgbButton = document.getElementById("code-in-rgb");
const hexButton = document.getElementById("code-in-hex");
const hslButton = document.getElementById("code-in-hsl");

const colorCodeType = document.querySelector(".color-code-type");
const colorCode = document.querySelector(".color-picker-code")
const dropdown = document.querySelector(".color-code-dropdown");

//eyedropper

const eyedropperColorPreview = document.querySelector(".eyedropper-color-preview");
const eyedropperCode = document.querySelector(".eyedropper-code");

const eyedropper = document.querySelector(".eyedropper");
const imageUpload = document.querySelector(".image-upload");
const addImageButton = document.querySelector(".add-image-button");
const imageInput = document.querySelector("#image-input");

const imageCanvas = document.querySelector("#image-canvas");
const imageCtx = imageCanvas.getContext("2d");

const imageMarker = document.querySelector(".image-marker");

const removeImageButton = document.querySelector(".remove-image-button");
const eyedropperCopyButton = document.querySelector(".eyedropper-copy-button");

let selectedtool = "picker";
let dropdownOpen = false;
let selectedFormat = "hsl";

let imageURL = null;

toolOptions.forEach((option, index) => {

    option.addEventListener("click", () => {

        toolOptions.forEach(button => {
            button.classList.remove("active");
        });

        option.classList.add("active");
        toolIndicator.style.transform = `translateX(${index * 100}%)`;

        selectedtool = option.dataset.tool;

        colorPicker.classList.toggle("active", selectedtool === "picker");
        eyedropper.classList.toggle("active", selectedtool === "eyedropper");

        renderActiveCodeDisplay();
    });
});

const selectedColor = {
    hue: 240,
    saturation: 100,
    lightness: 50,

    red: 0,
    green: 0,
    blue: 255,

    hex: "#0000ff",

    x: canvas.width - 1,
    y: 0
};

const imageCanvasSelectedColor = {
    red: 0,
    green: 0,
    blue: 0,

    hue: 0,
    saturation: 0,
    lightness: 0,

    hex: "#000000",

    x: 0,
    y: 0
}

let dragging = false;
let imageDragging = false;

document.addEventListener("DOMContentLoaded", () => {
    drawPaletteCanvas();
    updateCodeDisplayInHSL();
})

slider.addEventListener("input", event => {
    const newHueValue = event.target.value;
    root.style.setProperty("--hue", newHueValue);

    selectedColor.hue = newHueValue;

    drawPaletteCanvas();
    getPaletteValue(selectedColor.x, selectedColor.y);
});

function drawPaletteCanvas() {
    const hue = getComputedStyle(root).getPropertyValue("--hue");
    const hueColor = `hsl(${hue}, 100%, 50%)`;

    const gradient1 = ctx.createLinearGradient(0, 0.5, 0, canvas.height - 0.5);
    gradient1.addColorStop(0, "transparent");
    gradient1.addColorStop(1, "black");

    const gradient2 = ctx.createLinearGradient(0.5, 0, canvas.width - 0.5, 0);
    gradient2.addColorStop(0, "white");
    gradient2.addColorStop(1, hueColor);

    ctx.fillStyle = gradient2;
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = gradient1;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

palette.addEventListener("pointerdown", event => {
    dragging = true;

    palette.setPointerCapture(event.pointerId);
    calculatePaletteLocation(event);
});

palette.addEventListener("pointermove", event => {
    if (!dragging) return;

    calculatePaletteLocation(event);
});

function calculatePaletteLocation(event) {
    const rect = palette.getBoundingClientRect();

    let localX = event.clientX - rect.left;
    let localY = event.clientY - rect.top;

    localX = Math.max(0, Math.min(localX, rect.width - 1));
    localY = Math.max(0, Math.min(localY, rect.height - 1));

    let x = Math.floor(localX * canvas.width / rect.width);
    let y = Math.floor(localY * canvas.height / rect.height);

    selectedColor.x = x;
    selectedColor.y = y;

    marker.style.display = "block";
    marker.style.left = `${localX - 10}px`;
    marker.style.top = `${localY - 10}px`;

    getPaletteValue(x, y);
}

palette.addEventListener("pointerup", event => {
    dragging = false;
    palette.releasePointerCapture(event.pointerId);
});

function getPaletteValue(x, y) {
    let imageData = ctx.getImageData(x, y, 1, 1);
    let data = imageData.data;

    calculateValue(data)
}

function calculateValue(data) {
    let [r, g, b, a] = data;

    selectedColor.red = r;
    selectedColor.green = g;
    selectedColor.blue = b;

    r = r / 255;
    g = g / 255;
    b = b / 255;
    a = a / 255;

    let Cmax = Math.max(r, g, b);
    let Cmin = Math.min(r, g, b);

    let lightness = (Cmax + Cmin) / 2;

    let saturation;

    if ((Cmax - Cmin) === 0) {
        saturation = 0;
    } else {
        saturation =
            (Cmax - Cmin) /
            (1 - Math.abs((2 * lightness) - 1));
    }

    saturation = saturation * 100;
    lightness = lightness * 100;

    root.style.setProperty("--saturation", `${saturation}%`);
    root.style.setProperty("--lightness", `${lightness}%`);

    selectedColor.saturation = saturation;
    selectedColor.lightness = lightness;

    renderActiveCodeDisplay();
}


function updateCodeDisplayInHSL() {
    selectedFormat = "hsl";
    renderActiveCodeDisplay();
}

function updateCodeDisplayInRGB() {
    selectedFormat = "rgb";
    renderActiveCodeDisplay();
}

function updateCodeDisplayInHEX() {
    selectedFormat = "hex";
    renderActiveCodeDisplay();
}

hslButton.addEventListener("click", () => {
    updateCodeDisplayInHSL();
    closeDropdown();
});

rgbButton.addEventListener("click", () => {
    updateCodeDisplayInRGB();
    closeDropdown();
});

hexButton.addEventListener("click", () => {
    updateCodeDisplayInHEX();
    closeDropdown();
});

function getFormattedColor(color) {
    if (selectedFormat === "rgb") {
        return `rgb(${color.red}, ${color.green}, ${color.blue})`;
    }

    if (selectedFormat === "hex") {
        color.hex = "#" + [color.red, color.green, color.blue]
            .map(value => value.toString(16).padStart(2, "0"))
            .join("");

        return color.hex;
    }

    return `hsl(${Math.round(color.hue)}, ${Math.round(color.saturation)}%, ${Math.round(color.lightness)}%)`;
}

function renderActiveCodeDisplay() {
    colorCodeType.textContent = selectedFormat.toUpperCase();

    if (selectedtool === "eyedropper") {
        eyedropperCode.textContent = getFormattedColor(imageCanvasSelectedColor);
    } else {
        colorCode.textContent = getFormattedColor(selectedColor);
    }
}


function openDropdown() {
    dropdown.classList.add("active");
    dropdownOpen = true;
}

function closeDropdown() {
    dropdown.classList.remove("active");
    dropdownOpen = false;
}

dropdown.addEventListener("mouseenter", () => {
    if (window.matchMedia("(hover: hover)").matches) {
        openDropdown();
    }
});

dropdown.addEventListener("mouseleave", () => {
    if (window.matchMedia("(hover: hover)").matches) {
        closeDropdown();
    }
});

dropdown.addEventListener("click", event => {
    if (event.target.closest(".code-options")) return;

    event.stopPropagation();

    if (dropdownOpen) {
        closeDropdown();
    } else {
        openDropdown();
    }
});

document.addEventListener("click", event => {
    if (!dropdown.contains(event.target)) {
        closeDropdown();
    }
});

copyIcon.addEventListener("click", copyCodeValue);

function copyCodeValue() {
    if (copyIcon.innerHTML === '<span class="material-symbols-outlined">check</span>') return;

    navigator.clipboard.writeText(colorCode.textContent)
        .then(() => {
            copyIcon.innerHTML = '<span class="material-symbols-outlined">check</span>';

            setTimeout(() => {
                copyIcon.innerHTML = '<span class="material-symbols-outlined">content_copy</span>'
            }, 1500)
        })
        .catch(error => {
            console.error("Failed to copy text: ", error);
        });
}

// Eyedropper

addImageButton.addEventListener("click", () => {
    imageInput.click();
});

imageInput.addEventListener("change", () => {
    const selectedImage = imageInput.files[0];

    if (!selectedImage) return;

    const image = new Image();

    if (imageURL) {
        URL.revokeObjectURL(imageURL);
    }

    imageURL = URL.createObjectURL(selectedImage);
    image.src = imageURL;

    image.onload = () => {
        imageCanvas.width = image.width;
        imageCanvas.height = image.height;

        imageCtx.drawImage(image, 0, 0);

        imageUpload.classList.add("has-image");
    };
});

removeImageButton.addEventListener("click", () => {
    imageCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);

    imageUpload.classList.remove("has-image");

    imageInput.value = "";
    URL.revokeObjectURL(imageURL);
    imageURL = null;

    imageMarker.style.display = "none";
});

imageCanvas.addEventListener("pointerdown", event => {
    if (!imageCanvas.width || !imageCanvas.height) return;

    imageDragging = true;

    imageCanvas.setPointerCapture(event.pointerId);

    getImageLocation(event);
});

imageCanvas.addEventListener("pointermove", event => {
    if (!imageDragging) return;

    getImageLocation(event);
});

imageCanvas.addEventListener("pointerup", event => {
    imageDragging = false;

    if (imageCanvas.hasPointerCapture(event.pointerId)) {
        imageCanvas.releasePointerCapture(event.pointerId);
    }
});

imageCanvas.addEventListener("pointercancel", event => {
    imageDragging = false;

    if (imageCanvas.hasPointerCapture(event.pointerId)) {
        imageCanvas.releasePointerCapture(event.pointerId);
    }
});

function getImageLocation(event) {
    const rect = imageCanvas.getBoundingClientRect();
    const wrapperRect = imageCanvas.parentElement.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    let localX = event.clientX - rect.left;
    let localY = event.clientY - rect.top;

    localX = Math.max(0, Math.min(localX, rect.width));
    localY = Math.max(0, Math.min(localY, rect.height));

    const x = Math.min(
        imageCanvas.width - 1,
        Math.floor(localX * imageCanvas.width / rect.width)
    );

    const y = Math.min(
        imageCanvas.height - 1,
        Math.floor(localY * imageCanvas.height / rect.height)
    );

    imageCanvasSelectedColor.x = x;
    imageCanvasSelectedColor.y = y;

    imageMarker.style.display = "block";

    imageMarker.style.left =
        `${rect.left - wrapperRect.left + localX}px`;

    imageMarker.style.top =
        `${rect.top - wrapperRect.top + localY}px`;

    getImageValue(x, y);
}
function getImageValue(x, y) {
    const pixel = imageCtx.getImageData(x, y, 1, 1).data;

    const [r, g, b] = pixel;

    imageCanvasSelectedColor.red = r;
    imageCanvasSelectedColor.green = g;
    imageCanvasSelectedColor.blue = b;

    imageCanvasSelectedColor.hex = "#" + [r, g, b]
        .map(value => value.toString(16).padStart(2, "0"))
        .join("");

    calculateImageHSL(r, g, b);

    eyedropperColorPreview.style.backgroundColor =
        imageCanvasSelectedColor.hex;

    renderActiveCodeDisplay();
}

function calculateImageHSL(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let hue = 0;
    let saturation = 0;

    const lightness = (max + min) / 2;

    if (delta !== 0) {
        saturation = delta / (1 - Math.abs(2 * lightness - 1));

        if (max === r) {
            hue = 60 * (((g - b) / delta) % 6);
        } else if (max === g) {
            hue = 60 * ((b - r) / delta + 2);
        } else {
            hue = 60 * ((r - g) / delta + 4);
        }
    }

    if (hue < 0) {
        hue += 360;
    }

    imageCanvasSelectedColor.hue = hue;
    imageCanvasSelectedColor.saturation = saturation * 100;
    imageCanvasSelectedColor.lightness = lightness * 100;
}

eyedropperCopyButton.addEventListener("click", imageCopyCodeValue)

function imageCopyCodeValue (){

    if (eyedropperCopyButton.innerHTML === '<span class="material-symbols-outlined">check</span>') return;

    navigator.clipboard.writeText(eyedropperCode.textContent)
        .then(() => {
            eyedropperCopyButton.innerHTML = '<span class="material-symbols-outlined">check</span>';

            setTimeout(() => {
                eyedropperCopyButton.innerHTML = '<span class="material-symbols-outlined">content_copy</span>'
            }, 1500)
        })
        .catch(error => {
            console.error("Failed to copy text: ", error);
        });

}
