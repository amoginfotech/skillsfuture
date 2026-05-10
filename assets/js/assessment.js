// ─────────────────────────────────────────────────────────────────────────
// PASTE BLOCKING
// ─────────────────────────────────────────────────────────────────────────
let pasteCount = 0;

function showPasteToast() {
    pasteCount++;
    const t = document.getElementById('pasteToast');
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('textarea').forEach(ta => {
        ta.addEventListener('paste', e => { e.preventDefault(); showPasteToast(); });
    });
});

// ─────────────────────────────────────────────────────────────────────────
// TAB-SWITCH / FOCUS DETECTION
// ─────────────────────────────────────────────────────────────────────────
let tabSwitchCount = 0;
let assessmentStarted = false;

document.addEventListener('visibilitychange', () => {
    if (!assessmentStarted) return;
    if (document.visibilityState === 'hidden') {
        tabSwitchCount++;
        const banner = document.getElementById('cheatBanner');
        banner.style.display = 'block';
        setTimeout(() => banner.style.display = 'none', 3500);
    }
});

document.getElementById('assessmentForm')?.addEventListener('input', () => {
    assessmentStarted = true;
}, { once: true });

// ─────────────────────────────────────────────────────────────────────────
// TIMER
// ─────────────────────────────────────────────────────────────────────────
let totalSeconds = 90 * 60;
const timerEl = document.getElementById('timerDisplay');
const progressBar = document.getElementById('timerProgressBar');

const timerInterval = setInterval(() => {
    if (totalSeconds <= 0) { clearInterval(timerInterval); submitAssessment(true); return; }
    totalSeconds--;
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    const pct = (totalSeconds / (90 * 60)) * 100;
    progressBar.style.width = pct + '%';
    if (pct < 20) progressBar.style.background = 'linear-gradient(90deg,#ef4444 0%,#f97316 100%)';
    else if (pct < 40) progressBar.style.background = 'linear-gradient(90deg,var(--gold) 0%,#f97316 100%)';
}, 1000);

// Word counter Q15
document.getElementById('q15').addEventListener('input', function () {
    const words = this.value.trim().split(/\s+/).filter(w => w).length;
    document.getElementById('q15count').textContent = words + ' words';
});

// ─────────────────────────────────────────────────────────────────────────
// FALLBACK KEYWORD SCORER
// ─────────────────────────────────────────────────────────────────────────
const KEYWORDS = {
    q2:  ['system prompt','few-shot','instruction','role','context','example','completion'],
    q3:  ['json','role','instruction','summarize','format','hallucination','structured','system'],
    q6:  ['def','filter','even','%','sort','reverse','return','lambda'],
    q7:  ['api','request','openai','endpoint','http','response','json','import'],
    q8:  ['indent','return','def','indentation','syntax'],
    q9:  ['retrieval','augmented','generation','vector','embedding','context','search','database','knowledge'],
    q10: ['agent','multi-step','tool','planning','reasoning','orchestrat','autonomous','chain'],
    q11: ['rag','embedding','vector','retrieval','architecture','storage','hallucination','context','validation','chunk'],
    q13: ['planning','requirements','design','development','testing','deployment','maintenance','analysis'],
    q14: ['sprint','backlog','standup','retrospective','review','iteration','scrum','story'],
    q15: ['augment','automate','routine','creative','collaboration','productivity','tool','copilot','change','adapt']
};

function countKeywords(text, keys) { return keys.filter(k => text.toLowerCase().includes(k)).length; }
function scoreKeyword(text, keys, max, threshold) {
    return Math.round(Math.min(countKeywords(text, keys) / threshold, 1) * max);
}

// ─────────────────────────────────────────────────────────────────────────
// GEMINI AI SCORING
// ─────────────────────────────────────────────────────────────────────────
async function scoreWithGemini(apiKey, answers) {
    const prompt = `You are an expert AI training assessor for a professional AI career program.
Evaluate each answer below and return ONLY a valid JSON object — no markdown, no explanation outside JSON.

Scoring rules:
- Q2 (max 5): Explains prompt vs system prompt vs few-shot prompting clearly.
- Q3 (max 5): Writes a well-structured prompt that produces JSON, reduces hallucination, has clear instructions.
- Q5 (max 5): Correctly states output: "a 10" and "b 20" on separate lines.
- Q6 (max 10): Python function returns even numbers sorted descending. Award up to 10 based on correctness and quality.
- Q7 (max 5): Explains API concept and shows/describes Python API call correctly.
- Q8 (max 10): Identifies indentation error in def add(). Corrected code has proper indent. Award 10 if both identified and fixed.
- Q9 (max 5): Correctly explains RAG — retrieval from knowledge base + generation with context.
- Q10 (max 5): Explains AI agents and difference between single-prompt vs multi-step agentic workflow.
- Q11 (max 10): Describes architecture for AI Legal Doc Analyzer — storage, retrieval, hallucination prevention.
- Q12text (max 5): If cloud deployed, quality of description. If not deployed, 0-2 for awareness.
- Q13 (max 5): Correctly lists SDLC phases (Planning, Requirements, Design, Dev, Testing, Deployment, Maintenance).
- Q14 (max 5): Correctly explains Agile Sprint with activities.
- Q15 (max 5): Coherent 150-200 word essay on AI not replacing developers but changing how they work.

For each question, give:
- score: integer (within max for that question)
- feedback: 1-2 sentences of specific, useful feedback the candidate can learn from

Candidate Answers:
Q2: ${answers.q2}
Q3: ${answers.q3}
Q5: ${answers.q5}
Q6: ${answers.q6}
Q7: ${answers.q7}
Q8: ${answers.q8}
Q9: ${answers.q9}
Q10: ${answers.q10}
Q11: ${answers.q11}
Q12text: ${answers.q12text}
Q13: ${answers.q13}
Q14: ${answers.q14}
Q15: ${answers.q15}

Return ONLY this JSON structure:
{
  "q2":  {"score": 0, "feedback": ""},
  "q3":  {"score": 0, "feedback": ""},
  "q5":  {"score": 0, "feedback": ""},
  "q6":  {"score": 0, "feedback": ""},
  "q7":  {"score": 0, "feedback": ""},
  "q8":  {"score": 0, "feedback": ""},
  "q9":  {"score": 0, "feedback": ""},
  "q10": {"score": 0, "feedback": ""},
  "q11": {"score": 0, "feedback": ""},
  "q12text": {"score": 0, "feedback": ""},
  "q13": {"score": 0, "feedback": ""},
  "q14": {"score": 0, "feedback": ""},
  "q15": {"score": 0, "feedback": ""}
}`;

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.1, maxOutputTokens: 2048 }
            })
        }
    );
    if (!response.ok) throw new Error(`API error ${response.status}`);
    const data = await response.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleaned = raw.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '').trim();
    return JSON.parse(cleaned);
}

// ─────────────────────────────────────────────────────────────────────────
// SUBMIT
// ─────────────────────────────────────────────────────────────────────────
async function submitAssessment(autoSubmit = false) {
    const name  = document.getElementById('cName').value.trim();
    const email = document.getElementById('cEmail').value.trim();
    if (!name || !email) {
        alert('Please enter your name and email before submitting.');
        document.getElementById('cName').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }
    clearInterval(timerInterval);

    const apiKey = document.getElementById('geminiApiKey').value.trim();

    const answers = {
        q2: document.getElementById('q2').value,
        q3: document.getElementById('q3').value,
        q5: document.getElementById('q5').value,
        q6: document.getElementById('q6').value,
        q7: document.getElementById('q7').value,
        q8: document.getElementById('q8').value,
        q9: document.getElementById('q9').value,
        q10: document.getElementById('q10').value,
        q11: document.getElementById('q11').value,
        q12text: document.getElementById('q12text').value,
        q13: document.getElementById('q13').value,
        q14: document.getElementById('q14').value,
        q15: document.getElementById('q15').value
    };

    // Local scores (always computed client-side)
    let s1 = document.querySelector('input[name="q1"]:checked')?.value === 'B' ? 5 : 0;
    const q4checked = ['q4a','q4b','q4c','q4d','q4e','q4f'].filter(id => document.getElementById(id)?.checked);
    const q4none = document.getElementById('q4g')?.checked;
    s1 += q4none || q4checked.length === 0 ? 0 : q4checked.length >= 3 ? 5 : 3;

    let s2 = 0;
    const q5raw = answers.q5.toLowerCase().replace(/\s+/g, '');
    const q5local = (q5raw.includes('a10') && q5raw.includes('b20')) ? 5 : (q5raw.includes('a') && q5raw.includes('10')) ? 2 : 0;

    let s3 = 0;
    const q12cloud = ['q12a','q12b','q12c'].filter(id => document.getElementById(id)?.checked);
    const q12none  = document.getElementById('q12d')?.checked;
    const q12desc  = answers.q12text.trim();
    if (!q12none && q12cloud.length > 0 && q12desc.length > 40) s3 += 5;
    else if (!q12none && q12cloud.length > 0) s3 += 3;

    let s4 = 0;

    // AI scoring
    let aiData = null;
    const useAI = apiKey.length > 10;
    if (useAI) {
        document.getElementById('submitBtn').disabled = true;
        document.getElementById('aiLoading').style.display = 'block';
        try { aiData = await scoreWithGemini(apiKey, answers); }
        catch(err) { console.error('Gemini API error:', err); aiData = null; }
        document.getElementById('aiLoading').style.display = 'none';
    }

    if (aiData) {
        s1 += (aiData.q2?.score ?? 0) + (aiData.q3?.score ?? 0);
        s2 = (aiData.q5?.score ?? q5local) + (aiData.q6?.score ?? 0) + (aiData.q7?.score ?? 0) + (aiData.q8?.score ?? 0);
        s3 = (aiData.q9?.score ?? 0) + (aiData.q10?.score ?? 0) + (aiData.q11?.score ?? 0) +
             Math.min((q12cloud.length > 0 && !q12none ? 2 : 0) + (aiData.q12text?.score ?? 0), 5);
        s4 = (aiData.q13?.score ?? 0) + (aiData.q14?.score ?? 0) + (aiData.q15?.score ?? 0);
    } else {
        s1 += scoreKeyword(answers.q2, KEYWORDS.q2, 5, 4) + scoreKeyword(answers.q3, KEYWORDS.q3, 5, 4);
        s2 = q5local + scoreKeyword(answers.q6, KEYWORDS.q6, 10, 4) + scoreKeyword(answers.q7, KEYWORDS.q7, 5, 4) + scoreKeyword(answers.q8, KEYWORDS.q8, 10, 3);
        s3 += scoreKeyword(answers.q9, KEYWORDS.q9, 5, 4) + scoreKeyword(answers.q10, KEYWORDS.q10, 5, 4) + scoreKeyword(answers.q11, KEYWORDS.q11, 10, 5);
        s4 = scoreKeyword(answers.q13, KEYWORDS.q13, 5, 4) + scoreKeyword(answers.q14, KEYWORDS.q14, 5, 3);
        const wc = answers.q15.trim().split(/\s+/).filter(w => w).length;
        s4 += Math.min(scoreKeyword(answers.q15, KEYWORDS.q15, 4, 4) + (wc >= 150 ? 1 : 0), 5);
    }

    s1 = Math.min(s1, 20); s2 = Math.min(s2, 30); s3 = Math.min(s3, 25); s4 = Math.min(s4, 15);
    const total = s1 + s2 + s3 + s4;

    const github = document.getElementById('q5github').value.trim();
    const deploy = document.getElementById('q5deploy').value.trim();
    const hasL3Submission = github.length > 10 && deploy.length > 10;

    let level, levelClass, levelDesc;
    if (total >= 71 && hasL3Submission) {
        level = 'Level 3 – Industry Deployment Lab'; levelClass = 'badge-l3-r';
        levelDesc = 'Outstanding! You are eligible for the Level 3 interview. Our team will contact you to schedule a live technical interview.';
    } else if (total >= 71) {
        level = 'Level 2 → Eligible for L3 Interview'; levelClass = 'badge-l2-r';
        levelDesc = 'Strong score! Level 3 also requires a project submission. You qualify for Level 2 now. Re-apply for L3 with a project link.';
    } else if (total >= 41) {
        level = 'Level 2 – AI Augmented Specialist'; levelClass = 'badge-l2-r';
        levelDesc = 'Good foundation! Placed into Level 2 — specialise in AI Developer, Business Analyst, Data Associate, or QA Automation.';
    } else {
        level = 'Level 1 – AI-Ready Foundation'; levelClass = 'badge-l1-r';
        levelDesc = 'Placed into Level 1 — the perfect starting point to build strong AI foundations before specialisation.';
    }

    document.getElementById('totalScore').textContent = total;
    document.getElementById('resultsCandidateName').textContent = `Candidate: ${name}`;
    document.getElementById('resultEmail').textContent = email;
    const pb = document.getElementById('placementBadge');
    pb.className = 'placement-badge ' + levelClass;
    pb.innerHTML = `<i class="bi bi-award-fill"></i> ${level}`;
    document.getElementById('placementDesc').textContent = levelDesc;
    document.getElementById('s1score').textContent = `${s1} / 20`;
    document.getElementById('s2score').textContent = `${s2} / 30`;
    document.getElementById('s3score').textContent = `${s3} / 25`;
    document.getElementById('s4score').textContent = `${s4} / 15`;

    if (aiData) {
        const showFb = (secId, textId, msg) => {
            document.getElementById(secId).style.display = 'block';
            document.getElementById(textId).textContent = msg;
        };
        const s1msgs = [aiData.q2?.feedback, aiData.q3?.feedback].filter(Boolean).join(' | ');
        const s2msgs = [aiData.q5?.feedback, aiData.q6?.feedback, aiData.q7?.feedback, aiData.q8?.feedback].filter(Boolean).join(' | ');
        const s3msgs = [aiData.q9?.feedback, aiData.q10?.feedback, aiData.q11?.feedback, aiData.q12text?.feedback].filter(Boolean).join(' | ');
        const s4msgs = [aiData.q13?.feedback, aiData.q14?.feedback, aiData.q15?.feedback].filter(Boolean).join(' | ');
        if (s1msgs) showFb('s1fb', 's1fbText', s1msgs);
        if (s2msgs) showFb('s2fb', 's2fbText', s2msgs);
        if (s3msgs) showFb('s3fb', 's3fbText', s3msgs);
        if (s4msgs) showFb('s4fb', 's4fbText', s4msgs);
    } else {
        const s1fb = document.getElementById('s1fb');
        s1fb.style.display = 'block';
        s1fb.querySelector('#s1fbText').textContent = '(Scored by keyword analysis — add a Gemini API key for AI evaluation.)';
    }

    if (tabSwitchCount > 0) {
        const tw = document.getElementById('tabSwitchWarn');
        tw.style.display = 'block';
        tw.innerHTML = `<i class="bi bi-exclamation-triangle-fill"></i> <strong>${tabSwitchCount} tab switch(es)</strong> were detected during this assessment. This has been noted.`;
    }

    if (pasteCount > 0) {
        const tw = document.getElementById('tabSwitchWarn');
        tw.style.display = 'block';
        tw.innerHTML += (tw.innerHTML ? '<br>' : '') + `<i class="bi bi-clipboard-x-fill"></i> <strong>${pasteCount} paste attempt(s)</strong> were blocked during this assessment.`;
    }

    const l3note = document.getElementById('l3Note');
    if (total >= 71 && !hasL3Submission) {
        l3note.style.display = 'block';
        l3note.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i> Your score qualifies for Level 3, but no project was submitted. Add your GitHub and deployment links to unlock L3 eligibility.';
    } else if (hasL3Submission && total >= 71) {
        l3note.style.display = 'block';
        l3note.style.cssText += ';background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.35);color:#34d399;';
        l3note.innerHTML = '<i class="bi bi-check-circle-fill"></i> Project submission received. You are fully eligible for the Level 3 interview.';
    }

    // Send to Formspree
    const payload = {
        name: name,
        email: email,
        total_score: total,
        placement: level,
        section_scores: {
            ai_prompting: s1,
            programming: s2,
            workflow_agents: s3,
            industry_awareness: s4
        },
        tab_switches: tabSwitchCount,
        paste_attempts: pasteCount,
        github_link: github,
        deployment_link: deploy,
        ai_evaluation: aiData ? "Enabled" : "Manual/Keyword"
    };

    fetch('https://formspree.io/f/YOUR_FORMSPREE_ID', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).catch(err => console.warn('Formspree submission failed:', err));

    document.getElementById('resultsOverlay').style.display = 'block';
    document.getElementById('resultsOverlay').scrollTo(0, 0);
}
