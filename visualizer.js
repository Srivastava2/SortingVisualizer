let array = []; 
let bars = []; 
let speed = 50; 

const algorithmInfo = { 
    bubble: { name: 'Bubble Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }, 
    selection: { name: 'Selection Sort', best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }, 
    insertion: { name: 'Insertion Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }, 
    quick: { name: 'Quick Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' }, 
    merge: { name: 'Merge Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' } 
}; 

const barsContainer = document.getElementById('bars-container'); 

function getDelay() { 
    return Math.max(10, 1000 - (speed * 9.9)); 
} 

function sleep(ms) { 
    return new Promise(r => setTimeout(r, ms)); 
} 

function renderArray() { 
    barsContainer.innerHTML = ''; 
    bars = []; 
    array.forEach((v, i) => { 
        const bar = document.createElement('div'); 
        bar.className = 'bar'; 
        bar.style.height = v + '%'; 
        
        // add label 
        const label = document.createElement('span'); 
        label.className = 'bar-label'; 
        label.textContent = v; 
        bar.appendChild(label); 
        
        const widthPercent = Math.max(0.5, 100 / array.length); 
        bar.style.flex = `0 0 ${widthPercent}%`; 
        
        barsContainer.appendChild(bar); 
        bars.push(bar); 
    }); 
} 

// Set a bar's height and update its label 
function setBar(idx, value) { 
    if (!bars[idx]) return; 
    bars[idx].style.height = value + '%'; 
    const lbl = bars[idx].querySelector('.bar-label'); 
    if (lbl) lbl.textContent = value; 
} 

async function compare(i,j) { 
    bars[i].classList.add('compare'); 
    bars[j].classList.add('compare'); 
    await sleep(getDelay()); 
    bars[i].classList.remove('compare'); 
    bars[j].classList.remove('compare'); 
} 

async function swap(i,j) { 
    bars[i].classList.add('swap'); 
    bars[j].classList.add('swap'); 
    let t = array[i]; 
    array[i] = array[j]; 
    array[j] = t; 
    setBar(i, array[i]); 
    setBar(j, array[j]); 
    await sleep(getDelay()); 
    bars[i].classList.remove('swap'); 
    bars[j].classList.remove('swap'); 
} 

function markSorted(i){ 
    bars[i].classList.add('sorted'); 
} 

async function bubbleSort() { 
    const n = array.length; 
    for(let i=0; i<n-1; i++){ 
        for(let j=0; j<n-i-1; j++){ 
            await compare(j,j+1); 
            if(array[j] > array[j+1]) await swap(j,j+1); 
        } 
        markSorted(n-i-1);
    } 
    if(n>0) markSorted(0); 
} 

async function selectionSort(){ 
    const n = array.length; 
    for(let i=0; i<n-1; i++){ 
        let min = i; 
        for(let j=i+1; j<n; j++){ 
            await compare(min,j); 
            if(array[j] < array[min]) min = j; 
        } 
        if(min !== i) await swap(i,min); 
        markSorted(i);
    } 
    if(n>0) markSorted(n-1); 
} 

async function insertionSort() { 
    const n = array.length; 
    if(n === 0) return; 
    markSorted(0); 
    for(let i=1; i<n; i++){ 
        let key = array[i], j = i-1; 
        bars[i].classList.add('compare'); 
        await sleep(getDelay()); 
        
        while(j >= 0){ 
            await compare(j,j+1); 
            if(array[j] > key){ 
                array[j+1] = array[j]; 
                bars[j+1].style.height = array[j+1] + '%'; 
                bars[j].classList.add('swap'); 
                await sleep(getDelay()); 
                bars[j].classList.remove('swap'); 
                j--; 
            } else {
                break; 
            }
        } 
        
        bars[i].classList.remove('compare'); 
        array[j+1] = key; 
        bars[j+1].style.height = key + '%'; 
        for(let k=0; k<=i; k++) markSorted(k); 
    } 
} 

async function quickSort(s=0, e=array.length-1){ 
    if(s < e){ 
        let p = await partition(s,e); 
        markSorted(p); 
        await quickSort(s, p-1); 
        await quickSort(p+1, e);
    } else if(s === e) {
        markSorted(s); 
    }
} 

async function partition(s,e){ 
    let pivot = array[e]; 
    bars[e].classList.add('pivot'); 
    let i = s-1; 
    for(let j=s; j<e; j++){ 
        await compare(j,e); 
        if(array[j] <= pivot){ 
            i++; 
            if(i !== j) await swap(i,j); 
        } 
    } 
    await swap(i+1, e); 
    bars[e].classList.remove('pivot'); 
    return i+1; 
} 

async function mergeSort(s=0, e=array.length-1){ 
    if(s < e){ 
        let m = Math.floor((s+e)/2); 
        await mergeSort(s,m); 
        await mergeSort(m+1,e); 
        await merge(s,m,e);
    } 
    if(e-s <= 1){ 
        for(let i=s; i<=e; i++) markSorted(i); 
    } 
} 

async function merge(s,m,e){ 
    let n1 = m-s+1, n2 = e-m; 
    let left = new Array(n1), right = new Array(n2); 
    
    for(let i=0; i<n1; i++) left[i] = array[s+i]; 
    for(let j=0; j<n2; j++) right[j] = array[m+1+j]; 
    
    let i=0, j=0, k=s; 
    
    while(i<n1 && j<n2){ 
        bars[s+i].classList.add('compare'); 
        bars[m+1+j].classList.add('compare'); 
        await sleep(getDelay()); 
        
        if(left[i] <= right[j]){ 
            array[k] = left[i]; 
            bars[k].style.height = left[i] + '%'; 
            bars[k].classList.add('swap'); 
            i++; 
        } else { 
            array[k] = right[j]; 
            bars[k].style.height = right[j] + '%'; 
            bars[k].classList.add('swap'); 
            j++; 
        } 
        
        await sleep(getDelay()); 
        bars[k].classList.remove('swap'); 
        bars[s+i-1]?.classList.remove('compare'); 
        bars[m+1+j-1]?.classList.remove('compare'); 
        k++; 
    } 
    
    while(i<n1){ 
        array[k] = left[i]; 
        bars[k].style.height = left[i] + '%'; 
        bars[k].classList.add('swap'); 
        await sleep(getDelay()); 
        bars[k].classList.remove('swap'); 
        i++; 
        k++; 
    } 
    
    while(j<n2){ 
        array[k] = right[j]; 
        bars[k].style.height = right[j] + '%'; 
        bars[k].classList.add('swap'); 
        await sleep(getDelay()); 
        bars[k].classList.remove('swap'); 
        j++; 
        k++; 
    } 
    
    for(let x=s; x<=e; x++) markSorted(x); 
} 

async function startSorting(algorithm){ 
    switch(algorithm){ 
        case 'bubble': await bubbleSort(); break; 
        case 'selection': await selectionSort(); break; 
        case 'insertion': await insertionSort(); break; 
        case 'quick': await quickSort(); break; 
        case 'merge': await mergeSort(); break; 
        default: console.error('Unknown algorithm'); 
    } 
} 

function populateInfo(alg){ 
    const info = algorithmInfo[alg] || algorithmInfo.bubble; 
    document.getElementById('algo-name').textContent = info.name; 
    document.getElementById('time-best').textContent = info.best; 
    
    // Fixed typo from your original code 'timeavg' -> 'time-avg'
    const timeAvg = document.getElementById('time-avg');
    if (timeAvg) timeAvg.textContent = info.average; 
    
    document.getElementById('time-worst').textContent = info.worst; 
    document.getElementById('space-comp').textContent = info.space; 
} 

// Helper to start using a config object 
async function startFromConfig(cfg) { 
    array = []; 
    const alg = cfg?.algorithm || 'bubble'; 
    speed = cfg?.speed || 50; 
    populateInfo(alg); 
    
    const input = cfg?.arrayInput?.trim(); 
    if (input) { 
        const parts = input.split(',').map(s=>s.trim()).filter(Boolean); 
        for(const p of parts){ 
            const n = Number(p); 
            if(!Number.isFinite(n) || Number.isNaN(n)){ 
                alert('Invalid input in config'); 
                return; 
            } 
            array.push(Math.max(5, Math.min(100, Math.round(n)))); 
        } 
    } else { 
        for(let i=0; i<50; i++) array.push(Math.floor(Math.random()*95)+5); 
    } 
    
    renderArray(); 
    await sleep(50); 
    await startSorting(alg); 
} 

// On load: try to read last config from localStorage (fallback) 
window.addEventListener('load', async () => { 
    let cfg = null; 
    try { 
        cfg = JSON.parse(localStorage.getItem('sortingConfig') || 'null'); 
    } catch(e) { 
        cfg = null; 
    } 
    if (cfg) startFromConfig(cfg); 
}); 

// Listen for messages from controller page and start when received 
window.addEventListener('message', (event) => { 
    const data = event.data || {}; 
    console.log('visualizer: received message', data, 'from', event.origin); 
    
    const statusEl = document.getElementById('status'); 
    if (statusEl) statusEl.textContent = 'Message received. Preparing visualizer...'; 
    
    if (data && data.type === 'start' && data.config) { 
        try { 
            startFromConfig(data.config); 
        } catch (err) { 
            console.error('visualizer: failed to start from config', err); 
            if (statusEl) statusEl.textContent = 'Error starting visualizer (see console).'; 
        } 
    } 
});