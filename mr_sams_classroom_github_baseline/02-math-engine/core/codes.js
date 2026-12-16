/*
 * FILE: core/codes.js
 * DOES: Class-code encoding and validation.
 * CHANGE HERE: Edit when a NEW setting must travel in the class code. Maintain old decoding paths to preserve assignments.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function checksum(a) {
    let c = 0x5B;
    for (const v of a) c = ((c * 33) ^ v) & 255;
    return c
}
function bytesToCode(a) {
    let bits = 0, value = 0, out = '';
    for (const byte of a) {
        value = (value << 8) | byte;
        bits += 8;
        while (bits >= 5) {
            bits -= 5;
            out += ALPHABET[(value >>> bits) & 31]
        }
    }
    if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
    return out
}
function codeToBytes(raw, replacementSuffix = false) {
    const code = raw.toUpperCase().replace(/[\s-]/g, '');
    if (!replacementSuffix && ![16, 24, 40, 52, 55, 64, 90].includes(code.length)) throw Error('Enter a complete supported lesson code.');
    let a = [], bits = 0, value = 0;
    for (const c of code) {
        const k = ALPHABET.indexOf(c);
        if (k < 0) throw Error('Invalid character in class code.');
        value = (value << 5) | k;
        bits += 5;
        if (bits >= 8) {
            bits -= 8;
            a.push((value >>> bits) & 255)
        }
    }
    return { a, code }
}
function decodeBase(raw) {
    const { a, code } = codeToBytes(raw);
    let s;
    if (code.length === 16) {
        if (a.length !== 10 || checksum(a.slice(0, 9)) !== a[9] || a[0] !== 1) throw Error('Incorrect or unsupported code.');
        s = { version: 3,
            graphCount: a[1],
            extendCount: 0,
            outputsCount: 0,
            mask: a[2],
            intercepts: a[3],
            grid: a[4],
            tableMode: 0,
            ordering: 0,
            seed: ((a[5] << 24) | (a[6] << 16) | (a[7] << 8) | a[8]) >>> 0 }
    }
    else if (code.length === 24) {
        if (a.length !== 15 || a[0] !== 2 || checksum(a.slice(0, 14)) !== a[14]) throw Error('Incorrect or unsupported code.');
        s = { version: 3,
            graphCount: a[1],
            extendCount: a[2],
            outputsCount: a[3],
            mask: a[4],
            intercepts: a[5],
            grid: a[6],
            tableMode: a[7],
            ordering: a[8],
            seed: ((a[9] << 24) | (a[10] << 16) | (a[11] << 8) | a[12]) >>> 0 }
    }
    else if (code.length === 40) {
        if (a.length !== 25 || a[0] !== 4 || checksum(a.slice(0, 24)) !== a[24]) throw Error('Incorrect or unsupported code.');
        s = { version: 4,
            graphCount: a[1],
            extendCount: a[2],
            outputsCount: a[3],
            mask: a[4],
            intercepts: a[5],
            grid: a[6],
            ordering: a[7],
            extendLayout: a[8],
            outputsLayout: a[9],
            extendRateMin: a[10] - 10,
            extendRateMax: a[11] - 10,
            extendBMin: a[12] - 10,
            extendBMax: a[13] - 10,
            outputsRateMin: a[14] - 10,
            outputsRateMax: a[15] - 10,
            outputsBMin: a[16] - 10,
            outputsBMax: a[17] - 10,
            outputsXMode: a[18],
            formMask: a[19],
            seed: ((a[20] << 24) | (a[21] << 16) | (a[22] << 8) | a[23]) >>> 0 }
    }
    if (code.length === 52 || code.length === 55 || code.length === 64 || code.length === 90) {
        if ((code.length === 52 && (a.length !== 32 || a[0] !== 5 || checksum(a.slice(0, 31)) !== a[31])) || (code.length === 55 && (a.length !== 34 || a[0] !== 6 || checksum(a.slice(0, 33)) !== a[33])) || (code.length === 64 && (a.length !== 40 || a[0] !== 7 || checksum(a.slice(0, 39)) !== a[39])) || (code.length === 90 && (a.length !== 56 || a[0] !== 8 || checksum(a.slice(0,55)) !== a[55]))) throw Error('Incorrect or unsupported class code.');

        s = { version: code.length === 90 ? 8 : code.length === 64 ? 7 : code.length === 55 ? 6 : 5,
            graphCount: a[1],
            extendCount: a[2],
            outputsCount: a[3],
            mask: a[4],
            intercepts: a[5],
            grid: a[6],
            ordering: a[7],
            extendLayout: a[8],
            outputsLayout: a[9],
            extendRateMin: a[10] - 10,
            extendRateMax: a[11] - 10,
            extendBMin: a[12] - 10,
            extendBMax: a[13] - 10,
            outputsRateMin: a[14] - 10,
            outputsRateMax: a[15] - 10,
            outputsBMin: a[16] - 10,
            outputsBMax: a[17] - 10,
            outputsXMode: a[18],
            formMask: a[19],
            seed: ((a[20] << 24) | (a[21] << 16) | (a[22] << 8) | a[23]) >>> 0,
            slopeTableCount: a[24],
            slopePointsCount: a[25],
            slopeGraphCount: a[26],
            slopeMask: a[27],
            slopeTableLayout: a[28],
            twoPointAid: a[29] === 1,
            slopeUndefined: code.length >= 55 && a[30] === 1,
            plotCount: code.length >= 55 ? a[31] : 0,
            plotLayout: code.length >= 55 ? a[32] : 0,
            connectTableCount: code.length >= 64 ? a[33] : 0,
            connectGraphCount: code.length >= 64 ? a[34] : 0,
            connectEquationCount: code.length >= 64 ? a[35] : 0,
            connectLayout: code.length >= 64 ? a[36] : 0,
            askMask: code.length >= 64 ? a[37] : 1,
            graphDirection: code.length >= 64 ? a[38] : 0 };
    }
    if (code.length === 90) {
        const names = ['extendSlopeMask','extendBMask','outputsSlopeMask','outputsBMask',
          'outputsXMask','graphBMask','graphDirectionMask','plotLayoutMask',
          'slopeTableMask','slopePointsMask','slopeGraphMask',
          'slopeTableAsk','slopePointsAsk','slopeGraphAsk'];
        names.forEach((name,i)=>s[name]=a[39+i]);
        s.connectZeroCenter = a[53] === 1;
        s.reservedV13 = a[54];
    }
    validate(s);
    makeProblems(s);
    return s;
}
// Reject incompatible settings or unsupported code values.
function validate(s) {
    if(s.version===9)return validateTargetSettings(s);
    const counts = [s.graphCount, s.extendCount, s.outputsCount, ...(s.version >= 5 ? [s.slopeTableCount, s.slopePointsCount, s.slopeGraphCount] : []), ...(s.version >= 6 ? [s.plotCount] : []), ...(s.version >= 7 ? [s.connectTableCount, s.connectGraphCount, s.connectEquationCount] : [])];
    if (counts.some(x => !Number.isInteger(x) || x < 0 || x > 40) || counts.reduce((a, b) => a + b, 0) < 1 || counts.reduce((a, b) => a + b, 0) > 40) throw Error('Choose 1–40 questions total.');
    const verticalOutputs = s.version === 8 && (s.outputsSlopeMask & 64) && (s.outputsSlopeMask & 16);
    const explicitGraph = s.version === 8 && !!(s.mask & 64);
    if (!Number.isInteger(s.mask) || s.mask < 0 || (explicitGraph ? (s.mask & ~127) !== 0 : s.mask > 15) || s.graphCount > 0 && s.mask === 0 || s.intercepts < 0 || s.intercepts > 3 || ![5, 10].includes(s.grid) || ![0, 1].includes(s.ordering)) throw Error('Invalid worksheet settings.');
    if (s.version >= 4) {
        for (const id of ['extendRateMin', 'extendRateMax', 'extendBMin', 'extendBMax', 'outputsRateMin', 'outputsRateMax', 'outputsBMin', 'outputsBMax']) if (!Number.isInteger(s[id]) || s[id] < -10 || s[id] > 10) throw Error('Slope and intercept values must be whole numbers from −10 to 10.');
        if (s.extendRateMin > s.extendRateMax || s.extendBMin > s.extendBMax || s.outputsRateMin > s.outputsRateMax || s.outputsBMin > s.outputsBMax) throw Error('Minimum must not exceed maximum.');
        if (![0, 1, 2].includes(s.extendLayout) || ![0, 1, 2].includes(s.outputsLayout) || ![0, 1].includes(s.outputsXMode) || s.formMask < 0 || s.formMask > 7 || s.outputsCount > 0 && s.formMask === 0 && !verticalOutputs) throw Error('Choose at least one equation form and valid layout settings.');
    }
    if (s.version >= 5 && (!Number.isInteger(s.slopeMask) || s.slopeMask < 0 || s.slopeMask > 15 || ((s.slopeTableCount + s.slopePointsCount + s.slopeGraphCount) > 0 && s.slopeMask === 0 && !s.slopeUndefined) || ![0, 1, 2].includes(s.slopeTableLayout) || typeof s.twoPointAid !== 'boolean')) throw Error('Invalid slope practice settings.');
    if (s.version >= 6 && (![0, 1, 2].includes(s.plotLayout) || typeof s.slopeUndefined !== 'boolean')) throw Error('Invalid graph-the-table settings.');
    if (s.version >= 7 && (![0, 1, 2].includes(s.connectLayout) || ![0, 1, 2].includes(s.graphDirection) || s.askMask < 1 || s.askMask > 7)) throw Error('Choose valid connection settings and at least one slope response.');
    if (s.version === 8) {
        const req=['extendSlopeMask','extendBMask','outputsSlopeMask','outputsBMask','outputsXMask',
          'graphBMask','graphDirectionMask','plotLayoutMask','slopeTableMask','slopePointsMask',
          'slopeGraphMask','slopeTableAsk','slopePointsAsk','slopeGraphAsk'];
        const slopeNames = ['extendSlopeMask','outputsSlopeMask','slopeTableMask','slopePointsMask','slopeGraphMask'];
        for (const name of req) {
            const value = s[name];
            const explicit = slopeNames.includes(name) && !!(value & 64);
            const permitted = name === 'outputsSlopeMask' ? 255 : 127;
            if (!Number.isInteger(value) || value < 0 || (explicit ? (value & ~permitted) !== 0 : value > 31))
                throw Error('Invalid checkbox settings: '+name);
        }
        const slopeCounts = [['graphCount','mask'],['extendCount','extendSlopeMask'],['outputsCount','outputsSlopeMask'],
            ['slopeTableCount','slopeTableMask'],['slopePointsCount','slopePointsMask'],['slopeGraphCount','slopeGraphMask']];
        for (const [count, name] of slopeCounts) {
            const mask = s[name];
            if (s[count] > 0 && (mask & 64) && !allowedSlopes(mask).length && !(mask & 16))
                throw Error('Choose a slope sign and whole numbers or fractions, or select zero or undefined where supported, for ' + name + '.');
        }
        const required=[['extendCount','extendSlopeMask'],['extendCount','extendBMask'],
            ['outputsCount','outputsSlopeMask'],['outputsCount','outputsBMask'],['outputsCount','outputsXMask'],
            ['graphCount','graphBMask'],['graphCount','graphDirectionMask'],['plotCount','plotLayoutMask'],
            ['slopeTableCount','slopeTableMask'],['slopePointsCount','slopePointsMask'],['slopeGraphCount','slopeGraphMask'],
            ['slopeTableCount','slopeTableAsk'],['slopePointsCount','slopePointsAsk'],['slopeGraphCount','slopeGraphAsk']];
        for (const [count,setting] of required) if(s[count]>0 && s[setting]===0 &&
            !(count === 'graphCount' && explicitGraph && (s.mask & 16)) &&
            !(count === 'outputsCount' && verticalOutputs && ['outputsBMask','outputsXMask'].includes(setting)))
            throw Error('Select at least one option in '+setting.replace(/([A-Z])/g,' $1').toLowerCase()+'.');
        if (typeof s.connectZeroCenter !== 'boolean') throw Error('Invalid center-zero setting.');
    }
    else if (s.version < 4 && ![0, 1].includes(s.tableMode)) throw Error('Invalid table difficulty.')
}
function encodeBase(s) {
    const a = [s.version === 8 ? 8 : s.version === 7 ? 7 : s.version === 6 ? 6 : s.version === 5 ? 5 : 4, s.graphCount, s.extendCount, s.outputsCount, s.mask, s.intercepts, s.grid, s.ordering, s.extendLayout, s.outputsLayout, s.extendRateMin + 10, s.extendRateMax + 10, s.extendBMin + 10, s.extendBMax + 10, s.outputsRateMin + 10, s.outputsRateMax + 10, s.outputsBMin + 10, s.outputsBMax + 10, s.outputsXMode, s.formMask, (s.seed >>> 24) & 255, (s.seed >>> 16) & 255, (s.seed >>> 8) & 255, s.seed & 255];
    if (s.version >= 5) a.push(s.slopeTableCount, s.slopePointsCount, s.slopeGraphCount, s.slopeMask, s.slopeTableLayout, s.twoPointAid ? 1 : 0, s.version >= 6 && s.slopeUndefined ? 1 : 0);
    if (s.version >= 6) a.push(s.plotCount, s.plotLayout);
    if (s.version >= 7) a.push(s.connectTableCount, s.connectGraphCount, s.connectEquationCount, s.connectLayout, s.askMask, s.graphDirection);
    if (s.version === 8) {
        for(const name of ['extendSlopeMask','extendBMask','outputsSlopeMask','outputsBMask',
          'outputsXMask','graphBMask','graphDirectionMask','plotLayoutMask','slopeTableMask',
          'slopePointsMask','slopeGraphMask','slopeTableAsk','slopePointsAsk','slopeGraphAsk']) a.push(s[name]);
        a.push(s.connectZeroCenter ? 1 : 0, 0);
    }
    a.push(checksum(a));
    return bytesToCode(a)
}

// V10 uses the full V9 mathematical code plus one character for the vocabulary bank.
// Older V9 codes remain supported (they open directly into practice).
// Create a portable lesson code containing the worksheet settings and vocabulary bank.
function encode(s) {
    if(s.version===9)return encodeTarget(s);
    const base=encodeBase(s)+(s.warmupBucket || 'C');
    const entries=Object.entries(s.questionOverrides || {}).sort((a,b)=>Number(a[0])-Number(b[0]));
    if(!entries.length)return base;
    if(s.version!==8||entries.length>40)throw Error('Invalid question replacements.');
    const bytes=[];
    for(const [slot,candidate] of entries){
        const i=Number(slot);
        if(!Number.isInteger(i)||i<0||i>=40||!Number.isInteger(candidate)||candidate<0||candidate>0xffffff)throw Error('Invalid question replacement.');
        bytes.push(i,(candidate>>>16)&255,(candidate>>>8)&255,candidate&255);
    }
    bytes.push(checksum(bytes));
    return base+'R'+bytesToCode(bytes);
}
// Read a lesson code, validate its settings, and select the vocabulary bank.
function decode(raw) {
    const clean = String(raw).trim().toUpperCase().replace(/[\s-]/g, '');
    if(clean.startsWith('LT'))return decodeTarget(clean.slice(2));
    // A replacement suffix follows the unchanged 91-character lesson code.
    if(clean.length>91 && clean[91]==='R'){
        const suffix=clean.slice(92);
        if(suffix.length<8||suffix.length>258)throw Error('Invalid question replacement code.');
        const {a}=codeToBytes(suffix,true);
        if(a.length<5||a.length>161||(a.length-1)%4||checksum(a.slice(0,-1))!==a[a.length-1]||bytesToCode(a)!==suffix)
            throw Error('Invalid question replacement code.');
        const s=decode(clean.slice(0,91)), overrides={};
        for(let i=0;i<a.length-1;i+=4){
            const slot=a[i], candidate=(a[i+1]<<16)|(a[i+2]<<8)|a[i+3];
            if(slot>=40||Object.hasOwn(overrides,slot))throw Error('Invalid question replacement code.');
            overrides[slot]=candidate;
        }
        s.questionOverrides=overrides;
        makeProblems(s);
        return s;
    }
    if (clean.length === 65 || clean.length === 91) {
        const bank = clean.slice(-1);
        if (!['A', 'B', 'C', 'N'].includes(bank)) throw Error('Invalid warm-up type in lesson code.');
        const s = decodeBase(clean.slice(0, -1));
        s.warmupBucket = bank;
        return s;
    }
    const s = decodeBase(clean);
    s.warmupBucket = 'N';
    return s
}

function encodeTarget(s){
 validateTargetSettings(s);
 const extended=!!s.mastery || !!s.questionOrder;
 const configured=s.activities.some(a=>activityType(a.id)==='systemGraph'&&a.options.length);
 const unit2Configured=s.activities.some(a=>isUnit2Problem(activityType(a.id))&&a.options.length>unit2LegacyLength(activityType(a.id)));
 const edited=Object.keys(s.questionEdits||{}).length>0;
 const b=[edited?6:unit2Configured?5:configured?4:s.skillOrder?3:extended?2:1,s.seed>>>24,(s.seed>>>16)&255,(s.seed>>>8)&255,s.seed&255,s.grid,s.ordering,'ABCN'.indexOf(s.warmupBucket),s.activities.length];
 for(const a of s.activities){b.push(TARGET_ACTIVITIES.findIndex(x=>x[0]===a.id),a.count);if((configured||unit2Configured||edited)&&activityType(a.id)==='systemGraph'||(unit2Configured||edited)&&isUnit2Problem(activityType(a.id)))b.push(a.options.length);b.push(...a.options);}
 const entries=Object.entries(s.questionOverrides||{});
 b.push(entries.length);
 for(const [slot,c] of entries){if(!Number.isInteger(+slot)||+slot<0||+slot>=40||!Number.isInteger(c)||c<0||c>0xffffff)throw Error('Invalid replacement.');b.push(+slot,c>>>16,(c>>>8)&255,c&255)}
 if(configured||unit2Configured||edited)b.push(s.skillOrder?1:0);
 if(extended||s.skillOrder||configured||unit2Configured||edited){b.push(s.mastery?1:0);const order=s.questionOrder||[];b.push(order.length,...order);}
 if(edited){const edits=Object.entries(s.questionEdits);b.push(edits.length);for(const [slot,e] of edits){b.push(+slot,e.options.length,...e.options,e.candidate>>>16,(e.candidate>>>8)&255,e.candidate&255)}}
 b.push(checksum(b));return 'LT'+bytesToCode(b);
}
function decodeTarget(raw){
 if(raw.length>1400)throw Error('Invalid learning target code.');
 const {a}=codeToBytes(raw,true);
 if(a.length<11||![1,2,3,4,5,6].includes(a[0])||checksum(a.slice(0,-1))!==a.at(-1)||bytesToCode(a)!==raw)throw Error('Invalid learning target code.');
 const s={version:9,seed:((a[1]<<24)|(a[2]<<16)|(a[3]<<8)|a[4])>>>0,grid:a[5],ordering:a[6],warmupBucket:'ABCN'[a[7]],activities:[]};
 let i=9;
 for(let j=0;j<a[8];j++){const entry=TARGET_ACTIVITIES[a[i++]],count=a[i++];if(!entry)throw Error('Invalid activity.');const n=entry[1]==='systemGraph'?(a[0]>=4?a[i++]:0):isUnit2Problem(entry[1])?(a[0]>=5?a[i++]:unit2LegacyLength(entry[1])):TARGET_FIELDS[entry[1]].length;if(isUnit2Problem(entry[1])&&![unit2LegacyLength(entry[1]),unit2LegacyLength(entry[1])+1].includes(n))throw Error('Invalid Unit 2 settings.');if(entry[1]==='systemGraph'&&![0,3,4].includes(n))throw Error('Invalid systems settings.');s.activities.push({id:entry[0],count,options:a.slice(i,i+n)});i+=n}
 const n=a[i++];if(n>40||i+n*4>a.length-1)throw Error('Invalid learning target replacements.');
 if(n)s.questionOverrides={};
 for(let j=0;j<n;j++){const slot=a[i++],c=(a[i++]<<16)|(a[i++]<<8)|a[i++];if(slot>=40||Object.hasOwn(s.questionOverrides,slot))throw Error('Invalid replacement.');s.questionOverrides[slot]=c}
 if(a[0]===3)s.skillOrder=true;
 if(a[0]>=4){const flag=a[i++];if(![0,1].includes(flag))throw Error('Invalid skill ordering flag.');if(flag)s.skillOrder=true;}
 if(a[0]>=2){const flag=a[i++],len=a[i++];if(![0,1].includes(flag)||!Number.isInteger(len)||(a[0]===6?i+len>a.length-2:i+len!==a.length-1))throw Error('Invalid custom order.');if(flag)s.mastery=true;if(len)s.questionOrder=a.slice(i,i+len);i+=len;}
 if(a[0]===6){const n=a[i++];if(!Number.isInteger(n)||n<1||n>40)throw Error('Invalid question edits.');s.questionEdits={};for(let j=0;j<n;j++){const slot=a[i++],len=a[i++];if(!Number.isInteger(slot)||slot>=40||!Number.isInteger(len)||len>8||i+len+3>a.length-1||Object.hasOwn(s.questionEdits,slot))throw Error('Invalid question edit.');const options=a.slice(i,i+len);i+=len;const candidate=(a[i++]<<16)|(a[i++]<<8)|a[i++];s.questionEdits[slot]={options,candidate};}}
 if(i!==a.length-1)throw Error('Invalid learning target code length.');
 validate(s);makeProblems(s);return s;
}
