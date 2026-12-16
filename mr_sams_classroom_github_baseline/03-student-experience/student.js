/*
 * FILE: ui/student.js
 * DOES: Question navigation and response routing.
 * CHANGE HERE: Edit Previous/Next, Clear, showQuestion and the basic problem card.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Both layouts render the same indexed answer objects; never copy or reset answers on a view change.
let studentLayout = 'single', progressCollapsed = false;
function renderQuestionCard(id, host, {preview=false,displayIndex=id}={}) {
    const p = studentProblems[id], a = studentAnswers[id], g = studentSettings.grid, inequalitySkill = isInequalityProblem(p.type), equationSkill = isUnit2Problem(p.type), system = p.type === 'systemGraph', graph = p.type === 'graph', plot = p.type === 'plotPairs', slope = isSlope(p), connect = p.type.startsWith('connect');
    const card = document.createElement('article');
    card.className = 'problem';
    card.dataset.questionIndex = String(id);
    card.dataset.skillId = skillInfo(p).id; // Stable ID, also useful when inspecting the page.
    card.innerHTML = graph ? '<div class="problem-head"><h3><span class="num">' + (displayIndex + 1) + '.</span>' + problemPrompt(p) + '</h3><span class="status" id="pointState' + id + '">Select point 1</span></div>' : '<div class="table-question-title"><span class="num">' + (displayIndex + 1) + '.</span> ' + (inequalitySkill?'Solve and graph.':(p.type==='oneStep'||p.type==='twoStep')?'Solve.':problemPrompt(p)) + '</div>';
    card.insertAdjacentHTML('afterbegin', '<div class="skill-id">' + skillLabel(p) + ' · Question ' + (displayIndex + 1) + '</div>');
    const target = studentSettings.ordering === 0 ? learningTargetInfo(p.learningTargetId) : null;
    if (target) {
        const heading = document.createElement('div');
        heading.className = 'student-target-heading';
        heading.textContent = target.label + ' — ' + target.title;
        card.prepend(heading);
    }
    card.innerHTML += '<div id="graph' + id + '"></div><div class="actionline"><button class="btn" id="check' + id + '">Check answer</button>' + ((graph || plot) ? '<button class="subbtn" id="undo' + id + '">Undo point</button>' : '') + '<button class="subbtn" id="clear' + id + '">Clear</button></div><div class="feedback" id="feedback' + id + '" aria-live="polite"></div>';
    const instructions = inequalitySkill ? 'Solve for x, select the inequality symbol, and graph the solution on the number line.' : equationSkill ? unit2Instructions(p) : system ? 'Plot two points for the blue line, then two for the red line. Enter the intersection or select the number of solutions.' : plot ? 'Use the table to plot four points. Click a point again to remove it.' : graph ? 'Click two points on the graph, then check your answer.' : slope && p.askMask===4 && !p.undefinedSlope ? 'Write the equation in slope-intercept form. Type / for a stacked fraction.' : slope ? 'Find the slope. You may mark points on the graph for help; only the slope answer is graded. Type / for a stacked fraction.' : p.graphTableOnly ? 'Read any three distinct points from the graph and complete the table.' : connect ? 'Convert between the table, equation, and graph. All required parts must be correct.' : 'Fill in the missing table cells, then check your answers.';
    if (studentLayout === 'all') {
        const hint = document.createElement('p');
        hint.className = 'all-question-instructions muted';
        hint.textContent = instructions;
        card.insertBefore(hint, card.querySelector('#graph' + id));
    } else $('studentInstructions').textContent = instructions;
    host.append(card);
    const select = () => { if(!preview){currentQuestion = id; safeSave();} };
    card.addEventListener('focusin', select);
    card.addEventListener('pointerdown', select);
    $('check' + id).onclick = () => {
        if(!preview)currentQuestion = id;
        const check=() => inequalitySkill ? checkInequalityStudent(id) : equationSkill ? checkUnit2Student(id) : system ? checkSystemStudent(id) : graph ? checkGraph(id) : plot ? checkPlot(id) : slope ? checkSlope(id) : connect ? checkConnection(id) : checkTable(id);
        if(preview)check();else recordQuestionCheck(id,check);
    };
    if(inequalitySkill){
        $('clear'+id).onclick=()=>{a.values={};a.points=[];a.feedback='';renderInequalityStudent(id,p);$('feedback'+id).textContent='';safeSave()};
        renderInequalityStudent(id,p);
    }
    else if(equationSkill){
        $('clear'+id).onclick=()=>{a.values={};a.points=[];a.feedback='';renderUnit2Student(id,p);$('feedback'+id).textContent='';safeSave()};
        renderUnit2Student(id,p);
    }
    else if (system) {
        $('clear'+id).onclick=()=>{a.points=[];a.values={};a.feedback='';renderSystemStudent(id,p);$('feedback'+id).textContent='';safeSave()};
        renderSystemStudent(id,p);
    }
    else if (graph) {
        $('undo' + id).onclick = () => {
            a.points.pop();
            a.feedback = '';
            drawStudentGraph(id, g)
        };
        $('clear' + id).onclick = () => {
            a.points = [];
            a.feedback = '';
            drawStudentGraph(id, g)
        };
        drawStudentGraph(id, g)
    }
    else if (plot) {
        $('undo' + id).onclick = () => {
            a.points.pop();
            a.feedback = '';
            renderPlotStudent(id, p);
            $('feedback' + id).textContent = ''
        };
        $('clear' + id).onclick = () => {
            a.points = [];
            a.feedback = '';
            renderPlotStudent(id, p);
            $('feedback' + id).textContent = ''
        };
        renderPlotStudent(id, p)
    }
    else if (connect) {
        $('clear' + id).onclick = () => {
            a.values = {};
            a.points = [];
            a.feedback = '';
            renderConnection(id, p);
            $('feedback' + id).textContent = ''
        };
        renderConnection(id, p)
    }
    else if (slope) {
        $('clear' + id).onclick = () => {
            a.values = {};
            a.points = [];
            a.feedback = '';
            renderSlopeStudent(id, p);
            $('feedback' + id).textContent = ''
        };
        renderSlopeStudent(id, p)
    }
    else {
        $('clear' + id).onclick = () => {
            a.values = {};
            a.feedback = '';
            studentTable(id, p);
            $('feedback' + id).textContent = ''
        };
        studentTable(id, p)
    }
    if (!graph) {
        const f = $('feedback' + id);
        f.textContent = a.feedback;
        f.className = 'feedback ' + (a.feedback.startsWith('Correct') ? 'good' : a.feedback ? 'bad' : '')
    }
    return card;
}
function updateStudentViewControls() {
    const all = studentLayout === 'all';
    $('studentProblems').classList.toggle('all-questions', all);
    $('studentWorksheet').classList.toggle('all-questions-layout', all);
    $('studentTopNav').hidden = all;
    $('studentNav').hidden = all;
    $('singleQuestionView').setAttribute('aria-pressed', String(!all));
    $('allQuestionsView').setAttribute('aria-pressed', String(all));
    $('lessonProgress').hidden = progressCollapsed;
    $('toggleProgress').setAttribute('aria-expanded', String(!progressCollapsed));
    $('toggleProgress').textContent = progressCollapsed ? 'Show progress' : 'Hide progress';
}
function showQuestion(i) {
    currentQuestion = Math.max(0, Math.min(studentProblems.length - 1, i));
    const id = currentQuestion, host = $('studentProblems');
    updateStudentViewControls();
    host.replaceChildren();
    if (studentLayout === 'all') {
        $('studentInstructions').textContent = 'Work on any question, in any order. Check each answer when ready.';
        for (let j = 0; j < studentProblems.length; j++) renderQuestionCard(j, host);
    } else renderQuestionCard(id, host);
    $('questionProgress').textContent = 'Question ' + (id + 1) + ' of ' + studentProblems.length;
    $('prevQuestion').disabled = id === 0;
    $('nextQuestion').disabled = id === studentProblems.length - 1;
    $('nextQuestion').textContent = id === studentProblems.length - 1 ? 'Last question' : 'Next question →';
    $('topQuestionProgress').textContent = 'Question ' + (id + 1) + ' of ' + studentProblems.length;
    $('topPrevious').disabled = id === 0;
    $('topNext').disabled = id === studentProblems.length - 1;
    refreshProgress();
    safeSave();
    window.scrollTo(0, 0)
}
function switchStudentLayout(layout) {
    if (studentLayout === layout || !studentProblems.length) return;
    studentLayout = layout;
    saveStudentViewPreferences();
    showQuestion(currentQuestion);
    if (layout === 'all') $('studentProblems').querySelector('[data-question-index="' + currentQuestion + '"]')?.scrollIntoView({block:'nearest'});
}
$('singleQuestionView').onclick = () => switchStudentLayout('single');
$('allQuestionsView').onclick = () => switchStudentLayout('all');
$('toggleProgress').onclick = () => {
    progressCollapsed = !progressCollapsed;
    updateStudentViewControls();
    saveStudentViewPreferences();
};
$('studentProblems').addEventListener('input', () => safeSave());
$('studentProblems').addEventListener('click', () => setTimeout(safeSave, 0));
$('prevQuestion').onclick = () => showQuestion(currentQuestion - 1);
$('nextQuestion').onclick = () => showQuestion(currentQuestion + 1);
function goStudent(s) {
    studentSettings = s;
    studentProblems = makeProblems(s);
    studentAnswers = studentProblems.map(() => ({ points: [], values: {}, feedback: '' }));
    $('joinScreen').hidden = true;
    $('studentWorksheet').hidden = false;
    $('studentSummary').textContent = studentProblems.length + ' questions';
    setMode('student');
    showQuestion(0)
}
// Check whether two chosen points lie on the required line.
function checkGraph(i) {
    const a = studentAnswers[i], p = studentProblems[i], g = studentSettings.grid;
    if (a.points.length !== 2) {
        a.feedback = 'Select two different points first.';
        drawStudentGraph(i, g);
        return
    }
    const [u, v] = a.points;
    a.feedback = (u[0] !== v[0] || u[1] !== v[1]) && graphPointMatches(p, u) && graphPointMatches(p, v) ? 'Correct! Great work.' : 'Not quite. Adjust your points and try again.';
    drawStudentGraph(i, g)
}
$('joinCode').addEventListener('input', () => {
    $('joinError').textContent = ''
});
$('joinCode').addEventListener('keydown', e => {
    if (e.key === 'Enter') $('join').click()
});
$('join').onclick = () => {
    try {
        $('joinError').textContent = '';
        goStudent(decode($('joinCode').value))
    } catch (e) {
        $('joinError').textContent = e.message
    }
};
$('backToJoin').onclick = () => {
    $('studentWorksheet').hidden = true;
    $('joinScreen').hidden = false;
    $('joinCode').value = ''
};
