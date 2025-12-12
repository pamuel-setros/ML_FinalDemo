// === Gini Impurity Animation ===
const giniSlider = document.getElementById('gini-slider');
const giniValue = document.getElementById('gini-value');
const giniImpurity = document.getElementById('gini-impurity');
const giniBars = document.getElementById('gini-bars');
let lastProportion = 0.5;

function drawGiniBars(proportion) {
    // 2 bars: class 1 (blue), class 2 (orange)
    giniBars.innerHTML = `
      <div class="bar-wrap"><div class="bar bar1" style="height:${proportion*100}%"></div><span>Class 1</span></div>
      <div class="bar-wrap"><div class="bar bar2" style="height:${(1-proportion)*100}%"></div><span>Class 2</span></div>
    `;
}

function computeGini(p) {
    return (1 - (p*p + (1-p)*(1-p)));
}

function animateGiniBar(oldP, newP) {
    let steps = 14;
    let i = 0;
    function step() {
        i++;
        let p = oldP + (newP-oldP)*(i/steps);
        drawGiniBars(p);
        giniImpurity.textContent = computeGini(p).toFixed(2);
        if (i < steps) {
            requestAnimationFrame(step);
        }
    }
    step();
}

giniSlider.addEventListener('input', function() {
    giniValue.textContent = (+this.value).toFixed(2);
    giniImpurity.textContent = computeGini(+this.value).toFixed(2);
    animateGiniBar(lastProportion, +this.value);
    lastProportion = +this.value;
});

drawGiniBars(0.5);
giniImpurity.textContent = computeGini(0.5).toFixed(2);

// === Sigmoid Interactive ===
const sigmoidCanvas = document.getElementById('sigmoid-canvas');
const sigmoidCtx = sigmoidCanvas.getContext('2d');
const sigmoidSlider = document.getElementById('sigmoid-slider');
const sigmoidX = document.getElementById('sigmoid-x');
const sigmoidY = document.getElementById('sigmoid-y');

function sigmoid(x) {
    return 1/(1+Math.exp(-x));
}

function drawSigmoid(cursorX=0) {
    sigmoidCtx.clearRect(0,0,sigmoidCanvas.width,sigmoidCanvas.height);
    // Axes
    sigmoidCtx.strokeStyle = '#aaa';
    sigmoidCtx.beginPath();
    sigmoidCtx.moveTo(20, sigmoidCanvas.height-30);
    sigmoidCtx.lineTo(20,30);
    sigmoidCtx.moveTo(20,sigmoidCanvas.height-30);
    sigmoidCtx.lineTo(sigmoidCanvas.width-10,sigmoidCanvas.height-30);
    sigmoidCtx.stroke();
    // Sigmoid curve
    sigmoidCtx.strokeStyle = '#007bff';
    sigmoidCtx.lineWidth = 2;
    sigmoidCtx.beginPath();
    for(let px=0;px<sigmoidCanvas.width;px++) {
        let xval = ((px-40)/420)*12 - 6;
        let yval = sigmoid(xval);
        let py = sigmoidCanvas.height-30 - yval*190;
        if(px===0) sigmoidCtx.moveTo(px,py);
        else sigmoidCtx.lineTo(px,py);
    }
    sigmoidCtx.stroke();
    // Cursor vertical line
    const cursorPx = 40 + ((cursorX+6)/12)*420;
    sigmoidCtx.strokeStyle = '#fc7a18';
    sigmoidCtx.lineWidth = 2;
    sigmoidCtx.beginPath();
    sigmoidCtx.moveTo(cursorPx, sigmoidCanvas.height-30);
    sigmoidCtx.lineTo(cursorPx, 30);
    sigmoidCtx.stroke();
    // Dot and value
    let yval = sigmoid(cursorX);
    let dotY = sigmoidCanvas.height-30 - yval*190;
    sigmoidCtx.beginPath();
    sigmoidCtx.arc(cursorPx, dotY, 5, 0,Math.PI*2);
    sigmoidCtx.fillStyle = '#fc7a18';
    sigmoidCtx.fill();
}

// Redraw when slider moves
sigmoidSlider.addEventListener('input', function() {
    let x = +this.value;
    sigmoidX.textContent = x.toFixed(2);
    let y = sigmoid(x);
    sigmoidY.textContent = y.toFixed(2);
    drawSigmoid(x);
});

drawSigmoid(0);

// Make canvas interactive for drag
let dragging = false;
sigmoidCanvas.addEventListener('mousedown', (e) => {
    dragging = true;
});
document.addEventListener('mouseup', () => dragging = false);
sigmoidCanvas.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    let rect = sigmoidCanvas.getBoundingClientRect();
    let px = e.clientX - rect.left;
    let x = ((px-40)/420)*12 - 6;
    x = Math.max(-6, Math.min(6, x));
    sigmoidSlider.value = x.toFixed(2);
    sigmoidX.textContent = x.toFixed(2);
    let y = sigmoid(x);
    sigmoidY.textContent = y.toFixed(2);
    drawSigmoid(x);
});

// === Regression Tree Animation ===
const regressionCanvas = document.getElementById('regression-canvas');
const regressionCtx = regressionCanvas.getContext('2d');
const splitBtn = document.getElementById('split-btn');
const splitDesc = document.getElementById('split-desc');

// Generate data points
let points = [];
for(let i=0;i<24;i++) {
    let x = Math.random()*560+20;
    let y = Math.random()*230+40;
    points.push({x, y, color: '#3387dc', cluster: null});
}
let splitStep = 0; // 0=root, 1,2=after splits
function drawRegressionTree(animPts=null, splitStage=splitStep, splitPos=280) {
    regressionCtx.clearRect(0,0,regressionCanvas.width,regressionCanvas.height);
    // Axes
    regressionCtx.strokeStyle = '#aaa';
    regressionCtx.strokeRect(20,40,560,230);
    // Draw regions (split lines)
    if(splitStage>=1) {
        regressionCtx.strokeStyle = '#faa216';
        regressionCtx.lineWidth = 2;
        regressionCtx.beginPath();
        regressionCtx.moveTo(splitPos,40); regressionCtx.lineTo(splitPos,270);
        regressionCtx.stroke();
    }
    if(splitStage>=2) {
        regressionCtx.strokeStyle = '#34be6b';
        regressionCtx.lineWidth = 2;
        regressionCtx.beginPath();
        regressionCtx.moveTo(20,150); regressionCtx.lineTo(splitPos,150);
        regressionCtx.stroke();
    }
    // Draw points
    let renderPoints = animPts || points;
    for(let pt of renderPoints) {
        regressionCtx.beginPath();
        regressionCtx.arc(pt.x, pt.y, 7, 0, 2*Math.PI);
        regressionCtx.fillStyle = pt.color;
        regressionCtx.fill();
        regressionCtx.strokeStyle = '#fff';
        regressionCtx.stroke();
    }
}

drawRegressionTree();

function animateSplit() {
    if(splitStep === 0) {
        // Animate: left vs right of vertical split
        let splitX = 280;
        let animFrames = 24;
        let startPts = points.map(pt=>({...pt}));
        let endPts = points.map(pt=>({
            ...pt,
            color: (pt.x<splitX)? '#16bea6':'#fc7a18',
            x: (pt.x<splitX)? 120+Math.random()*100 : 430+Math.random()*100,
        }));
        let cur = 0;
        function step() {
            let interPts = startPts.map((pt,i) => {
                return {
                    ...pt,
                    color: endPts[i].color,
                    x: pt.x + (endPts[i].x-pt.x)*cur/animFrames,
                }
            });
            drawRegressionTree(interPts, 1, splitX);
            if(cur++ < animFrames) requestAnimationFrame(step);
            else {
                points = endPts;
                splitStep=1;
                splitDesc.textContent = 'First split done! Press again for next split.';
            }
        }
        step();
    } else if(splitStep===1) {
        // Animate: lower vs upper of left cluster (horizontal split)
        let splitX = 280;
        let splitY = 150;
        let animFrames = 20;
        let startPts = points.map(pt=>({...pt}));
        let endPts = points.map(pt => {
            if(pt.x<splitX){ // left cluster
                return {
                    ...pt,
                    color: (pt.y<splitY)? '#ff4a8e':'#16bea6',
                    y: (pt.y<splitY)? 70+Math.random()*30 : 200+Math.random()*40
                };
            } else return pt;
        });
        let cur = 0;
        function step() {
            let interPts = startPts.map((pt,i) => {
                if (pt.x < splitX) {
                    return {
                        ...pt,
                        color: endPts[i].color,
                        y: pt.y + (endPts[i].y-pt.y)*cur/animFrames,
                    };
                } else return pt;
            });
            drawRegressionTree(interPts, 2, splitX);
            if(cur++ < animFrames) requestAnimationFrame(step);
            else {
                points = endPts;
                splitStep=2;
                splitDesc.textContent = 'Splitting done! Reload to try again.';
                splitBtn.disabled = true;
            }
        }
        step();
    }
}

splitBtn.addEventListener('click', animateSplit);

// Responsive handling on window resize is not needed for simple demo

// === END ===
