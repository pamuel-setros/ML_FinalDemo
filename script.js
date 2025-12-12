// ==========================================
// 1. Gini Impurity
// ==========================================
const giniSlider = document.getElementById('gini-slider');
const giniVisualizer = document.getElementById('gini-visualizer');
const giniScoreDisplay = document.getElementById('gini-score');
const btnApproveBatch = document.getElementById('btn-approve-batch');
const sigmoidSection = document.getElementById('sigmoid-section');

let giniEfficiency = 0.5; // Track for final score

function updateGini() {
    if(btnApproveBatch.innerText.includes("Approved")) return;

    const ratio = parseFloat(giniSlider.value);
    const totalItems = 15;
    const coalCount = Math.round(totalItems * ratio);
    const presentCount = totalItems - coalCount;
    
    giniVisualizer.innerHTML = '';
    for(let i=0; i<coalCount; i++) giniVisualizer.innerHTML += '🪨'; 
    for(let i=0; i<presentCount; i++) giniVisualizer.innerHTML += '🎁'; 

    const p1 = coalCount / totalItems;
    const p2 = presentCount / totalItems;
    const gini = 1 - (Math.pow(p1, 2) + Math.pow(p2, 2));
    giniEfficiency = gini;

    giniScoreDisplay.innerText = gini.toFixed(3);

    if(gini < 0.2) {
        btnApproveBatch.classList.remove('gray');
        btnApproveBatch.innerText = "✅ Approve Pure Batch";
    } else {
        btnApproveBatch.classList.add('gray');
        btnApproveBatch.innerText = "🔒 Batch Too Mixed";
    }
}

btnApproveBatch.addEventListener('click', () => {
    if(btnApproveBatch.classList.contains('gray')) return;
    giniSlider.disabled = true;
    btnApproveBatch.innerText = "Batch Approved!";
    sigmoidSection.classList.remove('locked');
    window.location.hash = "#sigmoid-section";
});

giniSlider.addEventListener('input', updateGini);
updateGini();

// ==========================================
// 2. Sigmoid (Nice-o-Meter)
// ==========================================
const sigmoidCanvas = document.getElementById('sigmoid-canvas');
const sCtx = sigmoidCanvas.getContext('2d');
const sSlider = document.getElementById('sigmoid-slider');
const probDisplay = document.getElementById('prob-value');
const btnSetScore = document.getElementById('btn-set-score');
const treeSection = document.getElementById('tree-section');

let currentProb = 0.5; 

function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

function drawSigmoid() {
    const width = sigmoidCanvas.width;
    const height = sigmoidCanvas.height;
    const inputVal = parseFloat(sSlider.value);
    
    sCtx.clearRect(0, 0, width, height);
    
    // Draw Curve
    sCtx.strokeStyle = "#f0c419"; sCtx.lineWidth = 4; sCtx.beginPath();
    for(let i = 0; i < width; i++) {
        const x = (i - width/2) / (width/12);
        const y = sigmoid(x);
        const py = height - 20 - (y * (height - 40));
        if(i===0) sCtx.moveTo(i, py); else sCtx.lineTo(i, py);
    }
    sCtx.stroke();

    // Draw Dot
    currentProb = sigmoid(inputVal);
    const px = (width/2) + (inputVal * (width/12));
    const py = height - 20 - (currentProb * (height - 40));

    sCtx.beginPath(); sCtx.arc(px, py, 8, 0, Math.PI*2);
    sCtx.fillStyle = "#d42426"; sCtx.fill();

    probDisplay.innerText = (currentProb * 100).toFixed(1) + "%";
}

btnSetScore.addEventListener('click', () => {
    sSlider.disabled = true;
    btnSetScore.classList.add('gray');
    btnSetScore.innerText = "Score Confirmed";
    treeSection.classList.remove('locked');
    window.location.hash = "#tree-section";
});

sSlider.addEventListener('input', drawSigmoid);
drawSigmoid();

// ==========================================
// 3. Christmas Tree & Verdict
// ==========================================
const tCanvas = document.getElementById('tree-canvas');
const tCtx = tCanvas.getContext('2d');
const dropBtn = document.getElementById('generate-gift-btn');
const checkBtn = document.getElementById('btn-check-list');
const giftStats = document.getElementById('current-gift-stats');
const verdictSection = document.getElementById('verdict-section');

let activeGift = null;
let animationId = null;
let giftsDropped = 0;

// Update Nodes to map to the tree shape
const nodes = {
    root: { x: 300, y: 90, text: "Weight?", color: '#d42426' },   // Top Ornament
    left: { x: 220, y: 240, text: "Sparkle?", color: '#f0c419' }, // Middle Left
    right: { x: 380, y: 240, text: "Sparkle?", color: '#f0c419' } // Middle Right
};

function generateGift() {
    giftsDropped++;
    if(giftsDropped > 0) checkBtn.disabled = false;

    let weight = Math.random() * 10; 
    let baseSparkle = currentProb * 10; 
    let randomVar = (Math.random() * 4) - 2; 
    let sparkle = Math.max(0, Math.min(10, baseSparkle + randomVar));
    
    return {
        id: Math.random(), weight: weight, sparkle: sparkle,
        x: 300, y: 20, color: '#fff'
    };
}

function drawTreeStatic() {
    tCtx.clearRect(0, 0, tCanvas.width, tCanvas.height);
    
    // 1. Draw The Christmas Tree (Triangle)
    tCtx.fillStyle = "#2e8b57"; // Green
    tCtx.beginPath();
    tCtx.moveTo(300, 50);   // Top
    tCtx.lineTo(100, 400);  // Bottom Left
    tCtx.lineTo(500, 400);  // Bottom Right
    tCtx.closePath();
    tCtx.fill();

    // 2. Draw Tinsel / Paths (White Lines)
    tCtx.strokeStyle = "rgba(255,255,255,0.7)"; tCtx.lineWidth = 3;
    // Root to Left/Right
    tCtx.beginPath(); tCtx.moveTo(300, 90); tCtx.lineTo(220, 240); tCtx.stroke();
    tCtx.beginPath(); tCtx.moveTo(300, 90); tCtx.lineTo(380, 240); tCtx.stroke();
    // Left to Bins
    tCtx.beginPath(); tCtx.moveTo(220, 240); tCtx.lineTo(130, 400); tCtx.stroke();
    tCtx.beginPath(); tCtx.moveTo(220, 240); tCtx.lineTo(240, 400); tCtx.stroke();
    // Right to Bins
    tCtx.beginPath(); tCtx.moveTo(380, 240); tCtx.lineTo(360, 400); tCtx.stroke();
    tCtx.beginPath(); tCtx.moveTo(380, 240); tCtx.lineTo(470, 400); tCtx.stroke();

    // 3. Draw Ornaments (Nodes)
    drawOrnament(nodes.root);
    drawOrnament(nodes.left);
    drawOrnament(nodes.right);
}

function drawOrnament(node) {
    // Draw ball
    tCtx.fillStyle = node.color;
    tCtx.beginPath(); tCtx.arc(node.x, node.y, 25, 0, Math.PI*2); tCtx.fill();
    // Shine
    tCtx.fillStyle = "rgba(255,255,255,0.4)";
    tCtx.beginPath(); tCtx.arc(node.x - 8, node.y - 8, 8, 0, Math.PI*2); tCtx.fill();
    // Text
    tCtx.fillStyle = "#fff"; tCtx.textAlign = "center"; tCtx.font = "bold 14px Nunito";
    tCtx.fillText(node.text, node.x, node.y + 5);
}

function animateGift() {
    drawTreeStatic();
    if(!activeGift) return;

    // Draw Gift
    tCtx.fillStyle = activeGift.color;
    tCtx.beginPath(); tCtx.arc(activeGift.x, activeGift.y, 10, 0, Math.PI*2); tCtx.fill();
    tCtx.strokeStyle = "#000"; tCtx.stroke();

    // Movement Logic
    let targetX, targetY;
    const speed = 6;

    if(activeGift.y < 90) { targetX = 300; targetY = 90; } 
    else if (activeGift.y < 240) {
        targetY = 240;
        targetX = (activeGift.weight > 5) ? 380 : 220; // Right(Heavy) or Left(Light)
    }
    else if (activeGift.y < 400) {
        targetY = 400;
        // Left Branch Logic
        if(Math.abs(activeGift.x - 220) < 10 || (activeGift.x < 300 && activeGift.x > 180)) {
            targetX = (activeGift.sparkle < 5) ? 130 : 240;
        } 
        // Right Branch Logic
        else {
            targetX = (activeGift.sparkle < 3) ? 360 : 470;
        }
    } else {
        finishAnimation(); return;
    }

    // Move
    if(activeGift.x < targetX) activeGift.x += speed;
    if(activeGift.x > targetX) activeGift.x -= speed;
    activeGift.y += speed;

    animationId = requestAnimationFrame(animateGift);
}

function finishAnimation() {
    cancelAnimationFrame(animationId);
    document.querySelectorAll('.bin').forEach(b => b.classList.remove('active'));
    
    // Determine bin
    if(activeGift.x < 180) incrementBin('coal');
    else if(activeGift.x < 300) incrementBin('toys'); 
    else if(activeGift.x < 420) incrementBin('toys'); 
    else incrementBin('tech'); 
    
    activeGift = null;
    dropBtn.disabled = false;
}

function incrementBin(type) {
    const el = document.getElementById(`count-${type}`);
    const bin = document.getElementById(`bin-${type}`);
    el.innerText = parseInt(el.innerText) + 1;
    bin.classList.add('active');
    setTimeout(() => bin.classList.remove('active'), 500);
}

// === VERDICT LOGIC ===
checkBtn.addEventListener('click', () => {
    verdictSection.classList.remove('locked');
    window.location.hash = "#verdict-section";
    
    const vIcon = document.getElementById('verdict-icon');
    const vTitle = document.getElementById('verdict-title');
    const vText = document.getElementById('verdict-text');

    // Decide fate based on Sigmoid Probability
    if(currentProb > 0.7) {
        vIcon.innerText = "🎅";
        vTitle.innerText = "THE NICE LIST!";
        vTitle.style.color = "#2e8b57";
        vText.innerText = `You set the probability to ${(currentProb*100).toFixed(0)}%. Your high belief in Christmas spirit resulted in premium gifts!`;
    } else if (currentProb < 0.3) {
        vIcon.innerText = "👹";
        vTitle.innerText = "THE NAUGHTY LIST!";
        vTitle.style.color = "#d42426";
        vText.innerText = `You set the probability to ${(currentProb*100).toFixed(0)}%. Krampus is coming for you. Too much coal!`;
    } else {
        vIcon.innerText = "😐";
        vTitle.innerText = "ON THE FENCE...";
        vTitle.style.color = "#f0c419";
        vText.innerText = `You set the probability to ${(currentProb*100).toFixed(0)}%. You are safe for now, but try harder next year!`;
    }
});

dropBtn.addEventListener('click', () => {
    if(activeGift) return;
    activeGift = generateGift(); 
    
    // Color coding
    if(activeGift.sparkle < 3) activeGift.color = '#444'; // Coal
    else if(activeGift.sparkle > 8) activeGift.color = '#f0c419'; // Gold
    else activeGift.color = '#d42426'; // Red

    giftStats.innerHTML = `Weight: <b>${activeGift.weight.toFixed(1)}</b> | Sparkle: <b>${activeGift.sparkle.toFixed(1)}</b>`;
    dropBtn.disabled = true;
    animateGift();
});

drawTreeStatic();