// ========================================
// 画面要素
// ========================================

const preview = document.getElementById("preview");
const isbnInput = document.getElementById("isbn");
const status = document.getElementById("status");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const registerButton =
  document.getElementById("registerButton");


// ========================================
// 状態管理
// ========================================

let controls = null;
let lastValue = "";


// ========================================
// ISBN処理
// ========================================

function normalizeIsbn(value) {
  return String(value || "").replace(/\D/g, "");
}

function isIsbn13(value) {
  return (
    value.length === 13 &&
    (value.startsWith("978") || value.startsWith("979"))
  );
}


// ========================================
// カメラ・バーコード読み取り
// ========================================

async function startScanner() {
  startButton.disabled = true;
  status.textContent = "カメラを起動しています…";

  try {
    const reader = new ZXingBrowser.BrowserMultiFormatReader();

    const devices =
      await ZXingBrowser.BrowserCodeReader.listVideoInputDevices();

    if (devices.length === 0) {
      throw new Error("利用できるカメラがありません。");
    }

    const rearCamera =
      devices.find(device =>
        /back|rear|environment|背面/i.test(device.label)
      ) || devices[devices.length - 1];

    controls = await reader.decodeFromVideoDevice(
      rearCamera.deviceId,
      preview,
      handleScanResult
    );

    stopButton.disabled = false;
    status.textContent =
      "バーコード全体が画面中央に入るように映してください。";

  } catch (error) {
    console.error(error);

    status.textContent =
      "カメラを起動できませんでした。ブラウザのカメラ許可を確認してください。";

    startButton.disabled = false;
  }
}

function handleScanResult(result) {
  if (!result) {
    return;
  }

  const value = normalizeIsbn(result.getText());

  if (value === lastValue) {
    return;
  }

  lastValue = value;

  if (!isIsbn13(value)) {
    status.textContent =
      `ISBNではないコードを読み取りました：${value}`;
    return;
  }

  isbnInput.value = value;
  status.textContent = `ISBNを読み取りました：${value}`;

  stopScanner();
}

function stopScanner() {
  if (controls) {
    controls.stop();
    controls = null;
  }

  stopButton.disabled = true;
  startButton.disabled = false;
}


// ========================================
// イベント登録
// ========================================

startButton.addEventListener("click", startScanner);
stopButton.addEventListener("click", stopScanner);

window.addEventListener("pagehide", stopScanner);

// ========================================
// Books登録
// ========================================
