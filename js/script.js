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
const ownershipButton =
  document.getElementById("ownershipButton");
const considerationButton =
  document.getElementById("considerationButton");

// ========================================
// URL情報
// ========================================
const APPSHEET_URL =
  "https://www.appsheet.com/start/365bc78e-b5a9-46f5-bba3-b49bf63a9a2e";
document
  .getElementById("back-to-app")
  .addEventListener("click", () => {

    window.location.href = APPSHEET_URL;
  });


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
// Books登録
// ========================================

async function registerBook() {
  const isbn = normalizeIsbn(isbnInput.value);

  if (!isIsbn13(isbn)) {
    status.textContent =
      "978または979で始まる13桁のISBNを入力してください。";
    return;
  }

  registerButton.disabled = true;
  status.textContent = "Booksへ登録しています…";

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({ isbn })
    });

    if (!response.ok) {
      throw new Error(`通信エラー：${response.status}`);
    }

    const result = await response.json();

    if (!result.ok) {
      throw new Error(
        result.message || "登録に失敗しました。"
      );
    }

    status.textContent = result.message;

  } catch (error) {
    console.error(error);

    status.textContent =
      `登録に失敗しました：${error.message}`;

  } finally {
    registerButton.disabled = false;
  }
}

// ========================================
// 所蔵本登録
// ========================================

async function registerOwnership() {
  const isbn = normalizeIsbn(isbnInput.value);

  if (!isIsbn13(isbn)) {
    status.textContent =
      "978または979で始まる13桁のISBNを入力してください。";
    return;
  }

  ownershipButton.disabled = true;
  registerButton.disabled = true;

  status.textContent =
    "所蔵本として登録しています…";

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        isbn,
        destination: "ownership"
      })
    });

    if (!response.ok) {
      throw new Error(`通信エラー：${response.status}`);
    }

    const result = await response.json();

    if (!result.ok) {
      throw new Error(
        result.message || "所蔵登録に失敗しました。"
      );
    }

    status.textContent = result.message;

  } catch (error) {
    console.error(error);

    status.textContent =
      `登録に失敗しました：${error.message}`;

  } finally {
    ownershipButton.disabled = false;
    registerButton.disabled = false;
  }
}

// ========================================
// 購入候補登録
// ========================================

async function registerConsideration() {
  const isbn = normalizeIsbn(isbnInput.value);

  if (!isIsbn13(isbn)) {
    status.textContent =
      "978または979で始まる13桁のISBNを入力してください。";
    return;
  }

  ownershipButton.disabled = true;
  registerButton.disabled = true;

  status.textContent =
    "購入候補として登録しています…";

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        isbn,
        destination: "consideration"
      })
    });

    if (!response.ok) {
      throw new Error(`通信エラー：${response.status}`);
    }

    const result = await response.json();

    if (!result.ok) {
      throw new Error(
        result.message || "購入候補の登録に失敗しました。"
      );
    }

    status.textContent = result.message;

  } catch (error) {
    console.error(error);

    status.textContent =
      `登録に失敗しました：${error.message}`;

  } finally {
    considerationButton.disabled = false;
    ownershipButton.disabled = false;
    registerButton.disabled = false;
  }
}

// ========================================
// イベント登録
// ========================================

startButton.addEventListener("click", startScanner);
stopButton.addEventListener("click", stopScanner);

registerButton.addEventListener("click", registerBook);

ownershipButton.addEventListener("click", registerOwnership);

considerationButton.addEventListener("click",registerConsideration);

window.addEventListener("pagehide", stopScanner);


// ========================================
// 外部接続設定
// ========================================

const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbz92jbA8Fphh4NEmNoOnYPtNe0AulYHbfKyemKDG2rxlTQFxwyvZ3iM6tfTfoPEKgY/exec";

// ========================================
// Books登録
// ========================================
