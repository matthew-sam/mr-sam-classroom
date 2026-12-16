/*
 * FILE: core/storage.js
 * DOES: Local save / restore state.
 * CHANGE HERE: Edit when changing what students keep after refresh. Future database adapter belongs near this interface.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

let activeLessonCode = '', lessonStage = 'worksheet', warmupMatches = {}, warmupSelection = null, toastTimer = null, lessonBooting = false;
function progressKey() {
    return 'mrsam-v10-progress-' + activeLessonCode
}
// Write student progress to browser storage; failures are nonfatal.
let teacherQuestionPreviewDepth=0;
function safeSave() {
    if (teacherQuestionPreviewDepth || !activeLessonCode || lessonBooting) return;
    try {
        localStorage.setItem('mrsam-v10-last-code', activeLessonCode);
        localStorage.setItem(progressKey(), JSON.stringify({ stage: lessonStage, answers: studentAnswers.map(a => ({ points: a.points, values: a.values, feedback: a.feedback, checks: a.checks || 0, correct: !!a.correct })), warmupMatches, currentQuestion, version: 10 }))
    } catch (e) {/* local storage may be blocked within a school embed */ }
}
// Load previously saved answers, attempts and current lesson stage.
function restoreLesson() {
    try {
        const d = JSON.parse(localStorage.getItem(progressKey()));
        if (!d || d.version !== 10) return false;
        lessonStage = d.stage || 'warmup';
        warmupMatches = d.warmupMatches && typeof d.warmupMatches === 'object' ? d.warmupMatches : {};
        currentQuestion = Math.min(studentProblems.length - 1, Math.max(0, Number(d.currentQuestion) || 0));
        if (Array.isArray(d.answers) && d.answers.length === studentAnswers.length) studentAnswers = d.answers.map(x => ({ points: Array.isArray(x.points) ? x.points : [], values: x.values && typeof x.values === 'object' ? x.values : {}, feedback: String(x.feedback || ''), checks: Math.max(0, Number(x.checks) || 0), correct: !!x.correct }));
        return true
    } catch (e) {
        return false
    }
}

// Presentation preferences are device-local, independent of the class code or answers.
function saveStudentViewPreferences() {
    try { localStorage.setItem('mrsam-student-view-v1', JSON.stringify({layout:studentLayout, progressCollapsed})); } catch(e) {}
}
function restoreStudentViewPreferences() {
    try {
        const p=JSON.parse(localStorage.getItem('mrsam-student-view-v1'));
        studentLayout=p?.layout==='all'?'all':'single';
        progressCollapsed=p?.progressCollapsed===true;
    } catch(e) { studentLayout='single';progressCollapsed=false; }
}
