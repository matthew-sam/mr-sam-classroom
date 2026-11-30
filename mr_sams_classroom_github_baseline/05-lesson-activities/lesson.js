/*
 * FILE: ui/lesson.js
 * DOES: Lesson stages, progress and completion.
 * CHANGE HERE: Edit warm-up→pause→worksheet transitions, attempt counting, and completion messages.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Show the appropriate warm-up, pause, practice or finish screen.
function showLessonStage() {
    for (const id of ['studentWarmup', 'studentPause', 'studentWorksheet', 'studentFinish']) $(id).hidden = true;
    if (lessonStage === 'warmup') {
        $('studentWarmup').hidden = false;
        renderWarmup()
    }
    else if (lessonStage === 'pause') {
        $('studentPause').hidden = false;
        $('unlockInput').value = '';
        $('unlockError').textContent = ''
    }
    else if (lessonStage === 'finish') {
        $('studentFinish').hidden = false;
        renderFinish()
    }
    else {
        lessonStage = 'worksheet';
        $('studentWorksheet').hidden = false;
        showQuestion(currentQuestion)
    }
}
// Count correct answers and questions that meet the attempt threshold.
function lessonCounts() {
    const good = studentAnswers.filter(x => x.correct).length;
    const tried = studentAnswers.filter(x => x.correct || (x.checks || 0) >= 2).length;
    return { good, tried, total: studentAnswers.length }
}
// Update the segmented correct and attempted progress indicators.
function refreshProgress() {
    if (!studentSettings) return;
    const { good, tried, total } = lessonCounts();
    $('correctCount').textContent = good + ' / ' + total;
    $('attemptCount').textContent = tried + ' / ' + total;
    const render = (id, pred) => {
        const root = $(id);
        root.replaceChildren();
        for (const a of studentAnswers) {
            const seg = document.createElement('span');
            if (pred(a)) seg.className = id === 'correctSegments' ? 'done' : 'attempt';
            root.append(seg)
        }
    };
    render('correctSegments', a => a.correct);
    render('attemptSegments', a => a.correct || (a.checks || 0) >= 2);
    $('submitWorksheet').disabled = tried !== total;
    $('submitHint').textContent = tried === total ? 'All questions attempted. You can submit your worksheet.' : 'Attempt each question twice, or solve it correctly, before submitting.';
}
function showToast(correct) {
    let old = document.getElementById('lessonToast');
    if (old) old.remove();
    clearTimeout(toastTimer);
    const box = document.createElement('div');
    box.className = 'lesson-toast' + (correct ? '' : ' no');
    box.id = 'lessonToast';
    box.setAttribute('role', 'status');
    box.innerHTML = correct ? '<strong>✓ Correct!</strong><span>Nice work. Keep going!</span>' : '<strong>↻ Try Again</strong><span>Adjust your work and check again.</span>';
    document.body.append(box);
    toastTimer = setTimeout(() => box.remove(), 1150)
}
// Display complete or almost-there after a worksheet submission.
function renderFinish() {
    const { good, tried, total } = lessonCounts();
    const done = good === total;
    $('finishIcon').textContent = done ? '★' : '⚑';
    $('finishTitle').textContent = done ? 'Worksheet Complete!' : 'Almost There!';
    $('finishText').textContent = done ? 'You answered every problem correctly! Show your teacher.' : 'You attempted every question. Some answers still need work. Show your teacher or return to review.';
    $('finishStats').textContent = good + ' correct · ' + tried + ' attempted · ' + total + ' questions';
    $('finishAgain').hidden = true
}
// Keep original question rendering and checks; add progress and saved state around them.
const v9ShowQuestion = showQuestion;
showQuestion = function (i) {
    v9ShowQuestion(i);
    refreshProgress();
    $('topQuestionProgress').textContent = 'Question ' + (currentQuestion + 1) + ' of ' + studentProblems.length;
    $('topPrevious').disabled = currentQuestion === 0;
    $('topNext').disabled = currentQuestion === studentProblems.length - 1;
    safeSave()
};
$('topPrevious').onclick = () => showQuestion(currentQuestion - 1);
$('topNext').onclick = () => showQuestion(currentQuestion + 1);
const v9GoStudent = goStudent;
goStudent = function (s) {
    activeLessonCode = encodeBase(s) + (s.warmupBucket === 'A' || s.warmupBucket === 'B' || s.warmupBucket === 'C' || s.warmupBucket === 'N' ? s.warmupBucket : '');
    warmupMatches = {};
    currentQuestion = 0;
    lessonBooting = true;
    v9GoStudent(s);
    studentAnswers.forEach(a => {
        a.checks = 0;
        a.correct = false
    });
    lessonStage = s.warmupBucket && s.warmupBucket !== 'N' ? 'warmup' : 'worksheet';
    restoreLesson();
    lessonBooting = false;
    showLessonStage();
    refreshProgress();
};
// A submission is one press of Check answer, including incorrect submissions.
// Correct stays correct even if the student revisits and edits their scratch work.
const v9ShowForCheck = showQuestion;
showQuestion = function (i) {
    v9ShowForCheck(i);
    const check = $('check' + currentQuestion), index = currentQuestion;
    if (check) {
        const v9Check = check.onclick;
        check.onclick = () => {
            v9Check();
            const a = studentAnswers[index];
            a.checks = (a.checks || 0) + 1;
            if (a.feedback.startsWith('Correct')) a.correct = true;
            showToast(a.feedback.startsWith('Correct'));
            refreshProgress();
            safeSave()
        };
    }
    // Record typing and graph clicks without changing the mathematical answer checks.
    const host = $('studentProblems');
    host.oninput = () => {
        safeSave()
    };
    host.onclick = e => {
        if (e.target.closest('#check' + index)) return;
        setTimeout(safeSave, 0)
    };
};
$('submitWorksheet').onclick = () => {
    const { tried, total } = lessonCounts();
    if (tried !== total) {
        refreshProgress();
        return
    }
    lessonStage = 'finish';
    safeSave();
    showLessonStage();
    window.scrollTo(0, 0)
};
$('reviewWorksheet').onclick = () => {
    lessonStage = 'worksheet';
    safeSave();
    showLessonStage()
};
$('unlockGo').onclick = () => {
    const answer = $('unlockInput').value.trim().toUpperCase();
    if (answer !== lessonUnlockWord(studentSettings.seed)) {
        $('unlockError').textContent = 'That is not the unlock word. Ask your teacher.';
        return
    }
    lessonStage = 'worksheet';
    safeSave();
    showLessonStage()
};
$('unlockInput').onkeydown = e => {
    if (e.key === 'Enter') $('unlockGo').click()
};
// Rewrap the join route to ensure the last student stage is shown after a refresh.
// Clear only the visible join field when switching codes; other assignments stay saved.
const v9Join = $('join').onclick;
$('join').onclick = () => {
    v9Join();
};

(function init() {
    const qs = new URLSearchParams(location.search), code = qs.get('code'), teacher = qs.has('teacher') || (location.protocol === 'file:' && !qs.has('student') && !code);
    if (teacher) {
        setMode('teacher');
        return
    }
    setMode('student');
    const resume = code || (() => {
        try {
            return localStorage.getItem('mrsam-v10-last-code')
        } catch (e) {
            return null
        }
    })();
    if (resume) {
        $('joinCode').value = resume;
        try {
            goStudent(decode(resume))
        } catch (e) {
            $('joinError').textContent = e.message
        }
    }
})();
