/*
 * FILE: activities/vocabulary-data.js
 * DOES: Vocabulary banks and unlock word list.
 * CHANGE HERE: Edit vocabulary/definitions and the pool of short pause words.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// ---------------- V10 student flow and local progress ----------------
const VOCAB_BANKS = {
    A: [['Slope', 'How steep a line is'], ['Y-intercept', 'Where a graph crosses the vertical axis'], ['Input', 'The x-value'], ['Output', 'The y-value'], ['Ordered pair', 'Two numbers written as (x, y)'], ['Rise', 'Vertical change'], ['Run', 'Horizontal change'], ['Origin', 'The point (0, 0)'], ['Linear', 'Makes a straight line on a graph'], ['Rate of change', 'How much output changes for each unit of input']],
    B: [['Total', 'The amount altogether'], ['Each', 'For one item or person'], ['Per', 'For every one unit'], ['Increase', 'To become larger'], ['Decrease', 'To become smaller'], ['Starting amount', 'The quantity at the beginning'], ['Remaining', 'What is left after taking some away'], ['Constant rate', 'The same change each time'], ['Cost', 'The amount of money needed'], ['Difference', 'The result of subtraction'], ['Increasing', 'Add the amount of increase'], ['Take away', 'Subtract an amount from the starting quantity'], ['Give away', 'Subtract the quantity given away'], ['Twice as many', 'Multiply the number by 2'], ['Split equally', 'Divide into equal groups']]
};
VOCAB_BANKS.C = [...VOCAB_BANKS.A, ...VOCAB_BANKS.B];
const UNLOCK_WORDS = ['CAT', 'FUN', 'SUN', 'DOG', 'STAR', 'FISH', 'MOON', 'TREE', 'BLUE', 'BIRD'];
function lessonUnlockWord(seed) {
    return UNLOCK_WORDS[(seed >>> 0) % UNLOCK_WORDS.length]
}
