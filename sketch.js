
// ==============================
// 1. FIREBASE 설정
// ==============================

const firebaseConfig = {
  apiKey: "AIzaSyCC2GW3-B3rFHX5_jIQS5Xc6DjPlzb3GSE",
  authDomain: "fireworks-66a09.firebaseapp.com",
  databaseURL: "https://fireworks-66a09-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "fireworks-66a09",
  storageBucket: "fireworks-66a09.firebasestorage.app",
  messagingSenderId: "563320399819",
  appId: "1:563320399819:web:9b30e20326994be2e1f84e"
};

firebase.initializeApp(firebaseConfig);

const db = firebase.database();


// ==============================
// 2. WEBSOCKET 설정
// ==============================

const WS_URL = "ws://127.0.0.1:9980";

let socket;
let isConnected = false;


// ==============================
// 3. 색상 설정
// ==============================

let currentColor = 0;

const colors = [
  { name: "SKY BLUE", hex: "#75DFFF" },
  { name: "PURPLE", hex: "#A78BFA" },
  { name: "PINK", hex: "#FF83C8" },
  { name: "YELLOW", hex: "#FFE18A" },
  { name: "GREEN", hex: "#83E0B0" }
];

let buttonPositions = [];


// ==============================
// 4. SETUP
// ==============================

function setup() {
  createCanvas(windowWidth, windowHeight);

  angleMode(DEGREES);
  textAlign(CENTER, CENTER);

  calculateButtons();
  connectWebSocket();
}


// ==============================
// 5. WEBSOCKET 연결
// ==============================

function connectWebSocket() {
  socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    isConnected = true;

    console.log("WebSocket Connected");

    sendColor();
  };

  socket.onclose = () => {
    isConnected = false;

    console.log("WebSocket Disconnected");

    setTimeout(() => {
      if (!isConnected) {
        connectWebSocket();
      }
    }, 1000);
  };

  socket.onerror = (error) => {
    console.log("WebSocket Error:", error);
  };
}


// ==============================
// 6. 색상 데이터 전송
// ==============================

function sendColor() {

  let c = color(colors[currentColor].hex);

  let data = {
    type: "color",
    hex: colors[currentColor].hex,
    r: Math.round(red(c)),
    g: Math.round(green(c)),
    b: Math.round(blue(c)),
    index: currentColor
  };

  // WebSocket 전송
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(data));
    console.log("Color Sent:", data);
  }

  // Firebase 저장
  db.ref("color").set(data).catch((error) => {
    console.log("Firebase Error:", error);
  });
}


// ==============================
// 7. 버튼 위치 계산
// ==============================

function calculateButtons() {

  buttonPositions = [];

  let cx = width / 2;
  let cy = height / 2;

  for (let i = 0; i < colors.length; i++) {

    let angle = i * (360 / colors.length) - 90;

    buttonPositions.push({
      x: cx + cos(angle) * 145,
      y: cy + sin(angle) * 145
    });

  }
}


// ==============================
// 8. DRAW
// ==============================

function draw() {

  background(5, 7, 12);

  let cx = width / 2;
  let cy = height / 2;

  drawBackground();
  drawMainCircle(cx, cy);
  drawColorButtons();

  // 제목
  noStroke();

  fill(255);
  textSize(18);
  textStyle(BOLD);

  text("PARTICLE COLOR CONTROL", cx, cy + 235);

  textStyle(NORMAL);

  fill(150);
  textSize(11);

  text("SELECT YOUR COLOR", cx, cy + 258);

  // 현재 색상
  fill(colors[currentColor].hex);
  textSize(14);

  text(colors[currentColor].name, cx, cy + 285);

  // 연결 상태
  fill(isConnected ? "#83E0B0" : "#FF6666");

  textSize(11);

  text(
    isConnected ? "● CONNECTED" : "● DISCONNECTED",
    cx,
    height - 30
  );

}


// ==============================
// 9. 배경
// ==============================

function drawBackground() {

  noStroke();

  for (let i = 0; i < 80; i++) {

    let x = (i * 137.5) % width;
    let y = (i * 89.3) % height;

    fill(100, 160, 200, 35);

    circle(x, y, 2);

  }

}


// ==============================
// 10. 중앙 컨트롤러
// ==============================

function drawMainCircle(cx, cy) {

  let selected = color(colors[currentColor].hex);

  noStroke();

  // 빛 효과
  for (let i = 6; i >= 1; i--) {

    fill(
      red(selected),
      green(selected),
      blue(selected),
      8
    );

    circle(cx, cy, 100 + i * 35);

  }

  // 바깥 원
  noFill();

  stroke(selected);
  strokeWeight(1.5);

  circle(cx, cy, 165);

  // 안쪽 원
  stroke(255, 70);
  strokeWeight(1);

  circle(cx, cy, 125);

  // 중앙 버튼
  noStroke();

  fill(selected);

  circle(cx, cy, 85);

  fill(10);

  textStyle(BOLD);
  textSize(12);

  text("CHANGE", cx, cy - 7);
  text("COLOR", cx, cy + 9);

  textStyle(NORMAL);

}


// ==============================
// 11. 주변 색상 버튼
// ==============================

function drawColorButtons() {

  for (let i = 0; i < colors.length; i++) {

    let pos = buttonPositions[i];

    let selected = i === currentColor;

    if (selected) {

      noStroke();

      fill(255, 255, 255, 35);

      circle(pos.x, pos.y, 43);

    }

    fill(colors[i].hex);

    if (selected) {

      stroke(255);
      strokeWeight(2);

    } else {

      stroke(255, 70);
      strokeWeight(1);

    }

    circle(
      pos.x,
      pos.y,
      selected ? 25 : 19
    );

  }

}


// ==============================
// 12. 색상 변경
// ==============================

function selectColor(index) {

  if (index < 0 || index >= colors.length) return;

  currentColor = index;

  sendColor();

}


// ==============================
// 13. 마우스 클릭
// ==============================

function mousePressed() {

  let cx = width / 2;
  let cy = height / 2;

  // 중앙 버튼
  if (dist(mouseX, mouseY, cx, cy) < 55) {

    selectColor((currentColor + 1) % colors.length);

    return false;

  }

  // 주변 색상 버튼
  for (let i = 0; i < buttonPositions.length; i++) {

    let pos = buttonPositions[i];

    if (dist(mouseX, mouseY, pos.x, pos.y) < 25) {

      selectColor(i);

      break;

    }

  }

  return false;

}


// ==============================
// 14. 터치
// ==============================

function touchStarted() {

  mousePressed();

  return false;

}


// ==============================
// 15. 화면 크기 변경
// ==============================

function windowResized() {

  resizeCanvas(windowWidth, windowHeight);

  calculateButtons();

}
