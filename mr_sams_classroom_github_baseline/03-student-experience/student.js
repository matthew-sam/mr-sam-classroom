/*
 * FILE: ui/student.js
 * DOES: Question navigation and response routing.
 * CHANGE HERE: Edit Previous/Next, Clear, showQuestion and the basic problem card.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Show one practice question, navigation and answer controls.
function showQuestion(i) {
    currentQuestion = Math.max(0, Math.min(studentProblems.length - 1, i));
    const p = studentProblems[currentQuestion], a = studentAnswers[currentQuestion], g = studentSettings.grid, graph = p.type === 'graph', plot = p.type === 'plotPairs', slope = isSlope(p), connect = p.type.startsWith('connect'), id = currentQuestion;
    const card = document.createElement('article');
    card.className = 'problem';
    card.dataset.skillId = skillInfo(p).id; // Stable ID, also useful when inspecting the page.
    card.innerHTML = graph ? '<div class="problem-head"><h3><span class="num">' + (id + 1) + '.</span>' + problemPrompt(p) + '</h3><span class="status" id="pointState' + id + '">Select point 1</span></div>' : '<div class="table-question-title"><span class="num">' + (id + 1) + '.</span> ' + problemPrompt(p) + '</div>';
    card.insertAdjacentHTML('afterbegin', '<div class="skill-id">' + skillLabel(p) + ' · Question ' + (id + 1) + '</div>');
    const target = studentSettings.ordering === 0 ? learningTargetInfo(p.learningTargetId) : null;
    if (target) {
        const heading = document.createElement('div');
        heading.className = 'student-target-heading';
        heading.textContent = target.label + ' — ' + target.title;
        card.prepend(heading);
    }
    card.innerHTML += '<div id="graph' + id + '"></div><div class="actionline"><button class="btn" id="check' + id + '">Check answer</button>' + ((graph || plot) ? '<button class="subbtn" id="undo' + id + '">Undo point</button>' : '') + '<button class="subbtn" id="clear' + id + '">Clear</button></div><div class="feedback" id="feedback' + id + '" aria-live="polite"></div>';
    $('studentProblems').replaceChildren(card);
    $('studentInstructions').textContent = plot ? 'Use the table to plot four points. Click a point again to remove it.' : graph ? 'Click two points on the graph, then check your answer.' : slope ? 'Find the slope. You may mark points on the graph for help; only the slope answer is graded. Type / for a stacked fraction.' : connect ? 'Convert between the table, equation, and graph. All required parts must be correct.' : 'Fill in the missing table cells, then check your answers.';
    $('check' + id).onclick = () => graph ? checkGraph(id) : plot ? checkPlot(id) : slope ? checkSlope(id) : connect ? checkConnection(id) : checkTable(id);
    if (graph) {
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
    $('questionProgress').textContent = 'Question ' + (id + 1) + ' of ' + studentProblems.length;
    $('prevQuestion').disabled = id === 0;
    $('nextQuestion').disabled = id === studentProblems.length - 1;
    $('nextQuestion').textContent = id === studentProblems.length - 1 ? 'Last question' : 'Next question →';
    window.scrollTo(0, 0)
}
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
