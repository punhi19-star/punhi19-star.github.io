/**
 * AstroAcademy - Main Application Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. STARFIELD BACKGROUND RENDERER
  initStarfield();

  // 2. NAVIGATION HANDLER (ROUTING)
  initNavigation();

  // 3. COPY CODE SNIPPETS
  initCodeCopy();

  // 4. QUIZ ORCHESTRATION ENGINE
  initQuizFlow();
});

// Twinkling Starfield particle system
function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  const stars = [];
  const starCount = 180;
  const colors = ['#ffffff', '#00f2fe', '#a770ef', '#ff9ff3', '#ffeaa7'];

  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      twinkleSpeed: 0.005 + Math.random() * 0.02,
      alpha: Math.random(),
      direction: Math.random() > 0.5 ? 1 : -1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    stars.forEach(star => {
      // Twinkle alpha variation
      star.alpha += star.twinkleSpeed * star.direction;
      if (star.alpha >= 1) {
        star.alpha = 1;
        star.direction = -1;
      } else if (star.alpha <= 0.1) {
        star.alpha = 0.1;
        star.direction = 1;
      }

      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = star.color;
      ctx.globalAlpha = star.alpha;
      ctx.fill();
    });

    ctx.globalAlpha = 1.0;
    requestAnimationFrame(draw);
  }

  draw();

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });
}

// Sidebar Navigation
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.content-section');

  // Active instance variables for simulations to avoid recalculating when hidden
  let celestialSim = null;
  let orbitSim = null;
  let hrSim = null;
  let redshiftSim = null;
  let gravityPlaygroundInstance = null;

  function handleNavigation(targetId) {
    sections.forEach(sec => {
      if (sec.id === targetId) {
        sec.classList.add('active');
      } else {
        sec.classList.remove('active');
      }
    });

    navItems.forEach(item => {
      if (item.getAttribute('data-target') === targetId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Trigger lazy loading of simulations
    if (targetId === 'module-1' && !celestialSim) {
      celestialSim = window.AstroSims.initCelestial('celestial-canvas');
    } else if (targetId === 'module-2' && !orbitSim) {
      orbitSim = window.AstroSims.initOrbit('orbit-canvas');
    } else if (targetId === 'module-3' && !hrSim) {
      hrSim = window.AstroSims.initHR('hr-canvas');
    } else if (targetId === 'module-4' && !redshiftSim) {
      redshiftSim = window.AstroSims.initRedshift('redshift-canvas');
    } else if (targetId === 'gravity-playground' && !gravityPlaygroundInstance) {
      gravityPlaygroundInstance = window.AstroSims.initGravity('gravity-playground-box');
    }
  }

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('data-target');
      handleNavigation(targetId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Default initial load
  handleNavigation('home');
}

// Copy Code snippets helper
function initCodeCopy() {
  const copyButtons = document.querySelectorAll('.btn-copy');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const codeBlock = document.getElementById(targetId);
      if (codeBlock) {
        navigator.clipboard.writeText(codeBlock.innerText).then(() => {
          btn.innerHTML = '<i class="fas fa-check"></i> คัดลอกแล้ว';
          btn.style.color = '#00ff87';
          setTimeout(() => {
            btn.innerHTML = '<i class="far fa-copy"></i> คัดลอก';
            btn.style.color = '';
          }, 2000);
        });
      }
    });
  });
}

// Orchestrator for Bloom's Taxonomy Quiz Wizard
function initQuizFlow() {
  const quizProgress = document.getElementById('quiz-progress');
  const questionBox = document.getElementById('question-box');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const resultsBox = document.getElementById('results-box');
  
  let currentIdx = 0;
  let userScores = {}; // Tracks scores for each level
  let selectedAnswers = {}; // Multiple choice selections

  const totalQuestions = window.QuizEngine.questions.length;

  function renderQuestion() {
    if (currentIdx >= totalQuestions) {
      showResults();
      return;
    }

    resultsBox.style.display = 'none';
    questionBox.style.display = 'block';

    const q = window.QuizEngine.questions[currentIdx];
    
    // Set Progress Bar
    const progressPct = ((currentIdx) / totalQuestions) * 100;
    quizProgress.style.width = `${progressPct}%`;

    // Render header details
    questionBox.innerHTML = `
      <div class="quiz-level-indicator">
        <span class="badge ${q.badgeClass}">Level ${q.level}: ${q.levelName}</span>
      </div>
      <div class="quiz-question-text">${q.question}</div>
      <div id="quiz-content-area"></div>
      <div id="quiz-feedback-box" class="quiz-explanation"></div>
    `;

    const contentArea = document.getElementById('quiz-content-area');

    if (q.type === 'essay') {
      // Essay type question
      contentArea.innerHTML = `
        <div style="margin-bottom: 1.25rem;">
          <textarea id="essay-answer" class="editor-textarea" style="width: 100%; height: 120px; border-radius: 12px; border: 1px solid var(--border-glass); background: rgba(0,0,0,0.25); padding: 1rem; color: #fff; font-family: var(--font-body);" placeholder="พิมพ์คำตอบเชิงวิเคราะห์ของคุณที่นี่..."></textarea>
        </div>
        <button id="btn-submit-essay" class="btn-control btn-primary" style="margin-top: 1rem;"><i class="fas fa-paper-plane"></i> ส่งคำตอบวิเคราะห์</button>
      `;

      const txtArea = document.getElementById('essay-answer');
      const submitBtn = document.getElementById('btn-submit-essay');

      if (selectedAnswers[currentIdx]) {
        txtArea.value = selectedAnswers[currentIdx];
        submitBtn.disabled = true;
        showEssayFeedback(selectedAnswers[currentIdx], q);
      }

      submitBtn.addEventListener('click', () => {
        const val = txtArea.value.trim();
        if (!val) {
          alert("กรุณากรอกคำตอบก่อนส่ง");
          return;
        }
        selectedAnswers[currentIdx] = val;
        submitBtn.disabled = true;
        showEssayFeedback(val, q);
      });

    } else if (q.type === 'code') {
      // Coding question (Level 6 Creating)
      contentArea.innerHTML = `
        <div class="playground-container">
          <div class="editor-card">
            <div class="editor-header">
              <span class="editor-title"><i class="fas fa-code"></i> editor.js</span>
              <button id="btn-run-code" class="btn-control btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;"><i class="fas fa-play"></i> รันโค้ด</button>
            </div>
            <textarea id="code-editor" class="editor-textarea" spellcheck="false">${selectedAnswers[currentIdx] || q.defaultCode}</textarea>
          </div>
          <div class="preview-card">
            <div class="preview-header">Gravity Simulation Output (ผลการคำนวณและจำลองแรงโน้มถ่วง)</div>
            <div class="preview-body">
              <div>
                <label style="font-size: 0.85rem; color: var(--text-secondary);">น้ำหนักของคุณบนโลก (kg):</label>
                <input type="number" id="test-weight" class="editor-textarea" style="width: 100%; height: 40px; border-radius: 8px; border: 1px solid var(--border-glass); background: rgba(0,0,0,0.2); padding: 0.5rem; margin-top: 0.25rem; color: #fff;" value="65">
              </div>
              <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                <button class="btn-control test-planet-btn btn-primary" data-g="1.62" data-name="ดวงจันทร์"><i class="fas fa-moon"></i> ดวงจันทร์</button>
                <button class="btn-control test-planet-btn" data-g="3.71" data-name="ดาวอังคาร"><i class="fas fa-globe-asia"></i> ดาวอังคาร</button>
                <button class="btn-control test-planet-btn" data-g="24.79" data-name="ดาวพฤหัสบดี"><i class="fas fa-sun"></i> ดาวพฤหัสบดี</button>
              </div>
              
              <div id="test-output-panel" style="background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-glass); font-family: var(--font-mono); font-size: 0.85rem; min-height: 80px; color: var(--text-secondary);">
                คลิกปุ่ม "รันโค้ด" เพื่อประเมินผลลัพธ์
              </div>
              
              <div class="gravity-stage" style="height: 120px;">
                <div id="test-gravity-ball" class="gravity-ball" style="top: 10px;"></div>
                <div class="planet-ground"></div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Setup actions inside code environment
      const editor = document.getElementById('code-editor');
      const runBtn = document.getElementById('btn-run-code');
      const outputPanel = document.getElementById('test-output-panel');
      const testWeightInput = document.getElementById('test-weight');
      const planetBtns = document.querySelectorAll('.test-planet-btn');
      const testBall = document.getElementById('test-gravity-ball');

      let activeGravity = 1.62;
      let activePlanetName = "ดวงจันทร์";
      let isBallFalling = false;
      let ballY = 10;
      let ballVy = 0;
      let ballGAcc = 0.05;

      planetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          planetBtns.forEach(b => b.classList.remove('btn-primary'));
          btn.classList.add('btn-primary');
          activeGravity = parseFloat(btn.getAttribute('data-g'));
          activePlanetName = btn.getAttribute('data-name');
          resetBallFall();
        });
      });

      function resetBallFall() {
        ballY = 10;
        ballVy = 0;
        ballGAcc = (activeGravity / 9.81) * 0.12;
        isBallFalling = true;
      }

      // Physics ticking loop inside code simulator preview
      function tickBall() {
        if (isBallFalling) {
          ballVy += ballGAcc;
          ballY += ballVy;
          if (ballY >= 95) {
            ballY = 95;
            ballVy = 0;
            isBallFalling = false;
          }
          if (testBall) testBall.style.top = `${ballY}px`;
        }
        requestAnimationFrame(tickBall);
      }
      tickBall();

      runBtn.addEventListener('click', () => {
        const codeText = editor.value;
        selectedAnswers[currentIdx] = codeText;
        const testWeight = parseFloat(testWeightInput.value) || 0;
        
        const evalRes = window.QuizEngine.evaluateCode(codeText, testWeight, activeGravity);

        if (evalRes.success) {
          outputPanel.innerHTML = `
            <span style="color: var(--color-green); font-weight: bold;"><i class="fas fa-check-circle"></i> ผ่านการทดสอบ!</span><br>
            น้ำหนักคำนวณได้บน ${activePlanetName}: <span class="highlight-text">${evalRes.value.toFixed(2)} kg</span><br>
            แรงโน้มถ่วงดาว: ${activeGravity} m/s²
          `;
          userScores[6] = 100;
          resetBallFall();
        } else {
          outputPanel.innerHTML = `
            <span style="color: var(--color-red); font-weight: bold;"><i class="fas fa-times-circle"></i> ผิดพลาด:</span><br>
            ${evalRes.error}
          `;
          userScores[6] = 0;
        }
        
        // Show explanation
        const feedback = document.getElementById('quiz-feedback-box');
        feedback.innerHTML = `<strong>คำอธิบายเฉลย:</strong> ${q.explanation}`;
        feedback.style.display = 'block';
        feedback.className = "quiz-explanation";
      });

    } else {
      // Multiple choice questions (Level 1, 2, 3, 5)
      contentArea.innerHTML = `<div class="quiz-options"></div>`;
      const optionsContainer = contentArea.querySelector('.quiz-options');

      q.options.forEach((opt, oIdx) => {
        const optionEl = document.createElement('div');
        optionEl.className = 'quiz-option';
        if (selectedAnswers[currentIdx] === oIdx) {
          optionEl.classList.add('selected');
        }

        const letter = String.fromCharCode(65 + oIdx); // A, B, C...
        optionEl.innerHTML = `
          <div class="quiz-option-letter">${letter}</div>
          <div>${opt.text}</div>
        `;

        optionEl.addEventListener('click', () => {
          // If already answered, lock choices
          if (selectedAnswers[currentIdx] !== undefined) return;

          selectedAnswers[currentIdx] = oIdx;
          
          // Add styling
          document.querySelectorAll('.quiz-option').forEach(el => el.classList.remove('selected'));
          optionEl.classList.add('selected');

          // Evaluate
          const isCorrect = opt.isCorrect;
          userScores[q.level] = isCorrect ? 100 : 0;

          // Show feedback
          const feedback = document.getElementById('quiz-feedback-box');
          feedback.innerHTML = isCorrect
            ? `<strong>ถูกต้อง! <i class="fas fa-check"></i></strong> ${q.explanation}`
            : `<strong>คำตอบที่ถูกต้องไม่ใช่ตัวเลือกนี้ <i class="fas fa-times"></i></strong> ${q.explanation}`;
          feedback.style.display = 'block';
          feedback.className = isCorrect ? "quiz-explanation" : "quiz-explanation incorrect";
        });

        optionsContainer.appendChild(optionEl);
      });

      // If already answered, show explanations directly
      if (selectedAnswers[currentIdx] !== undefined) {
        const chosenIdx = selectedAnswers[currentIdx];
        const correct = q.options[chosenIdx].isCorrect;
        const feedback = document.getElementById('quiz-feedback-box');
        feedback.innerHTML = correct
          ? `<strong>ถูกต้อง! <i class="fas fa-check"></i></strong> ${q.explanation}`
          : `<strong>คำตอบที่ถูกต้องไม่ใช่ตัวเลือกนี้ <i class="fas fa-times"></i></strong> ${q.explanation}`;
        feedback.style.display = 'block';
        feedback.className = correct ? "quiz-explanation" : "quiz-explanation incorrect";
      }
    }

    // Toggle navigation button visibility
    btnPrev.disabled = currentIdx === 0;
    btnNext.innerHTML = currentIdx === totalQuestions - 1 
      ? '<i class="fas fa-flag-checkered"></i> เสร็จสิ้นแบบทดสอบ' 
      : 'ข้อถัดไป <i class="fas fa-arrow-right"></i>';
  }

  function showEssayFeedback(answerText, questionObj) {
    const feedback = document.getElementById('quiz-feedback-box');
    const result = window.QuizEngine.analyzeEssay(answerText, questionObj.keywords);
    
    userScores[4] = result.score;

    feedback.innerHTML = `
      <div style="margin-bottom: 0.75rem;">
        <strong>ผลการตรวจวิเคราะห์คำตอบด้วยคีย์เวิร์ดดาราศาสตร์:</strong> ${result.score}%<br>
        <span style="color: var(--color-green);">คีย์เวิร์ดที่พบ: [${result.matched.join(', ')}]</span><br>
        <span style="color: var(--color-pink);">คีย์เวิร์ดที่ไม่พบ: [${result.missing.join(', ')}]</span>
      </div>
      <div style="margin-top: 0.5rem; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 0.5rem;">
        <strong>แนวคิดของนักดาราศาสตร์ (Expert Model Answer):</strong><br>
        <p style="font-size: 0.92rem; color: #fff; line-height: 1.5; margin-top: 0.25rem;">${questionObj.expertAnswer}</p>
      </div>
      <div style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-secondary);">
        <strong>คำอธิบายเชิงลึก:</strong> ${questionObj.explanation}
      </div>
    `;
    feedback.style.display = 'block';
    feedback.className = "quiz-explanation";
  }

  function showResults() {
    questionBox.style.display = 'none';
    resultsBox.style.display = 'block';
    quizProgress.style.width = `100%`;

    // Compute average score across Bloom's levels
    let sum = 0;
    let count = 0;
    for (let lvl = 1; lvl <= 6; lvl++) {
      if (userScores[lvl] !== undefined) {
        sum += userScores[lvl];
        count++;
      }
    }
    const avgScore = count > 0 ? Math.round(sum / count) : 0;

    let evalHeader = "นักเรียนทำคะแนนได้ดีเยี่ยม!";
    if (avgScore < 50) {
      evalHeader = "ต้องการทบทวนบทเรียนเพิ่มเติม!";
    } else if (avgScore < 80) {
      evalHeader = "ทำคะแนนได้อยู่ในเกณฑ์ดีมาก!";
    }

    resultsBox.innerHTML = `
      <div class="card results-card">
        <h2><i class="fas fa-award"></i> สรุปประเมินผลสัมฤทธิ์ทางการเรียน</h2>
        <div class="results-score-circle">${avgScore}%</div>
        <p style="font-size: 1.25rem; font-weight: 600; color: #fff;">${evalHeader}</p>
        <p style="max-width: 600px; margin: 0 auto; text-align: center;">นี่คือรายงานระดับผลสัมฤทธิ์ตามกรอบอนุกรมวิธานของบลูม (Bloom's Taxonomy) ในเนื้อหารายวิชาดาราศาสตร์ขั้นสูง:</p>
        
        <div style="width: 100%; max-width: 600px; text-align: left; margin: 1.5rem 0; display: flex; flex-direction: column; gap: 0.75rem;">
          ${renderScoreRow(1, "Remembering (จำ)", userScores[1])}
          ${renderScoreRow(2, "Understanding (เข้าใจ)", userScores[2])}
          ${renderScoreRow(3, "Applying (ประยุกต์ใช้)", userScores[3])}
          ${renderScoreRow(4, "Analyzing (วิเคราะห์)", userScores[4])}
          ${renderScoreRow(5, "Evaluating (ประเมินค่า)", userScores[5])}
          ${renderScoreRow(6, "Creating (สร้างสรรค์)", userScores[6])}
        </div>

        <button id="btn-restart-quiz" class="btn-control btn-primary"><i class="fas fa-redo"></i> ทำแบบทดสอบอีกครั้ง</button>
      </div>
    `;

    document.getElementById('btn-restart-quiz').addEventListener('click', () => {
      currentIdx = 0;
      userScores = {};
      selectedAnswers = {};
      renderQuestion();
    });
  }

  function renderScoreRow(lvl, name, score) {
    const s = score !== undefined ? score : 0;
    const barColor = s >= 80 ? 'var(--color-green)' : (s >= 50 ? 'var(--color-yellow)' : 'var(--color-red)');
    return `
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.25rem; font-family: var(--font-title); font-weight: 500;">
          <span>Level ${lvl}: ${name}</span>
          <span style="color: ${barColor}; font-weight: bold;">${s}%</span>
        </div>
        <div style="height: 6px; width: 100%; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden;">
          <div style="height: 100%; width: ${s}%; background: ${barColor};"></div>
        </div>
      </div>
    `;
  }

  // Bind Actions for Next & Prev Buttons
  btnPrev.addEventListener('click', () => {
    if (currentIdx > 0) {
      currentIdx--;
      renderQuestion();
    }
  });

  btnNext.addEventListener('click', () => {
    if (currentIdx < totalQuestions - 1) {
      currentIdx++;
      renderQuestion();
    } else {
      showResults();
    }
  });

  // Start initialization
  renderQuestion();
}
