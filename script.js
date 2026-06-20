/* * Sorting Algorithm Visualizer
 * * This script handles the visualization of various sorting algorithms.
 * Created as a learning project to understand how sorting works step-by-step.
 */ 

// Global variables
let array = []; // The array to be sorted
let bars = [];  // DOM elements representing array elements
let isSorting = false; // Flag to prevent multiple sorts at once
let stopSorting = false; // Flag to stop sorting (if we add that feature later)

// Configuration
const barsContainer = document.getElementById('bars-container');
const arrayInput = document.getElementById('array-input');
const speedSlider = document.getElementById('speed-slider');
const algorithmSelect = document.getElementById('algorithm-select');
const generateBtn = document.getElementById('generate-btn');
const sortBtn = document.getElementById('sort-btn');
const speedValue = document.getElementById('speed-value');

// Algorithm information database
const algorithmInfo = {
    bubble: {
        name: "Bubble Sort",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)",
        description: "Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted. It gets its name because smaller elements 'bubble' to the top."
    },
    selection: {
        name: "Selection Sort",
        best: "O(n²)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)",
        description: "Divides the array into a sorted and unsorted region. It repeatedly selects the smallest element from the unsorted region and moves it to the end of the sorted region."
    },
    insertion: {
        name: "Insertion Sort",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)",
        description: "Builds the final sorted array one item at a time. It takes each element from the input and finds the location it belongs within the sorted list, shifting elements as needed."
    },
    quick: {
        name: "Quick Sort",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n²)",
        space: "O(log n)",
        description: "Uses a divide-and-conquer strategy. It picks an element as a 'pivot' and partitions the array so elements smaller than pivot are on the left and larger on the right. The process is repeated recursively."
    },
    merge: {
        name: "Merge Sort",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n log n)",
        space: "O(n)",
        description: "Divides the array into two halves, recursively sorts them, and then merges the two sorted halves. It guarantees O(n log n) performance but requires extra space."
    }
};

// Initialize the visualizer
function init() {
    generateArray();
    updateAlgorithmInfo();
}

// Generate a new random array
function generateArray() {
    // If currently sorting, don't allow new array generation
    if (isSorting) return;
    const input = arrayInput?.value?.trim();
    array = [];
    
    if (input) {
        // Parse comma-separated values from user input
        const parts = input.split(',').map(s => s.trim()).filter(Boolean);
        for (let p of parts) {
            const num = Number(p);
            if (!Number.isFinite(num) || Number.isNaN(num)) {
                alert('Invalid input: please enter comma-separated numbers.');
                return;
            }
            // Clamp and normalize values to reasonable visualization range (5-100)
            const clamped = Math.max(5, Math.min(100, Math.round(num)));
            array.push(clamped);
        }
    } else {
        // Fallback: generate a random array of default size 50
        const size = 50;
        for (let i = 0; i < size; i++) {
            array.push(Math.floor(Math.random() * 95) + 5);
        }
    }
    renderArray();
}

// Render the array as bars
function renderArray() {
    barsContainer.innerHTML = '';
    bars = [];
    const countLabel = document.getElementById('array-count');
    if (countLabel) countLabel.textContent = array.length;
    
    array.forEach((value, index) => {
        const bar = document.createElement('div');
        bar.classList.add('bar');
        bar.style.height = `${value}%`;
        // Set explicit width so number of visible bars matches array length
        const widthPercent = Math.max(0.5, 100 / array.length);
        bar.style.flex = `0 0 ${widthPercent}%`;
        // value label shown above the bar
        const label = document.createElement('span');
        label.classList.add('bar-label');
        label.textContent = value;
        bar.appendChild(label);
        bar.setAttribute('data-index', index);
        barsContainer.appendChild(bar);
        bars.push(bar);
    });
}

// Update a single bar's visual height and its label
function setBar(idx, value) {
    if (!bars[idx]) return;
    bars[idx].style.height = `${value}%`;
    const label = bars[idx].querySelector('.bar-label');
    if (label) label.textContent = value;
}

// Update the algorithm information panel
function updateAlgorithmInfo() {
    const selected = algorithmSelect.value;
    const info = algorithmInfo[selected];
    
    document.getElementById('algo-name').textContent = info.name;
    document.getElementById('time-best').textContent = info.best;
    document.getElementById('time-avg').textContent = info.average;
    document.getElementById('time-worst').textContent = info.worst;
    document.getElementById('space-comp').textContent = info.space;
    document.getElementById('algo-description').textContent = info.description;
}

// Calculate delay based on speed slider (inverse relationship)
function getDelay() {
    const speed = parseInt(speedSlider.value);
    // Higher speed = lower delay (min 10ms, max 1000ms)
    return Math.max(10, 1000 - (speed * 9.9));
}

// Sleep function to create delays for visualization
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Visual comparison function - highlights two bars being compared
async function compare(idx1, idx2) {
    bars[idx1].classList.add('compare');
    bars[idx2].classList.add('compare');
    await sleep(getDelay());
    bars[idx1].classList.remove('compare');
    bars[idx2].classList.remove('compare');
}

// Visual swap function - swaps two bars with animation
async function swap(idx1, idx2) {
    bars[idx1].classList.add('swap');
    bars[idx2].classList.add('swap');
    
    // Swap heights
    let temp = array[idx1];
    array[idx1] = array[idx2];
    array[idx2] = temp;
    
    // Update visual heights and labels
    setBar(idx1, array[idx1]);
    setBar(idx2, array[idx2]);
    
    await sleep(getDelay());
    bars[idx1].classList.remove('swap');
    bars[idx2].classList.remove('swap');
}

// Mark a bar as sorted (green)
function markSorted(idx) {
    bars[idx].classList.add('sorted');
}

// Mark all bars as sorted (for when algorithm finishes)
async function markAllSorted() {
    for (let i = 0; i < array.length; i++) {
        markSorted(i);
        await sleep(10);
    }
}

/**
 * BUBBLE SORT IMPLEMENTATION
 *
 * Time Complexity: O(n²) average and worst case
 * Space Complexity: O(1)
 *
 * Algorithm:
 * 1. Compare adjacent elements
 * 2. Swap if they are in wrong order
 * 3. Repeat until no swaps needed
 */
async function bubbleSort() {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
        // Last i elements are already in place
        for (let j = 0; j < n - i - 1; j++) {
            // Visual: Compare elements at j and j+1
            await compare(j, j + 1);
            // If current element is greater than next, swap them
            if (array[j] > array[j + 1]) {
                await swap(j, j + 1);
            }
        }
        // Mark the last element as sorted
        markSorted(n - i - 1);
    }
    // Mark the first element as sorted too
    markSorted(0);
}

/**
 * SELECTION SORT IMPLEMENTATION
 *
 * Time Complexity: O(n²) for all cases
 * Space Complexity: O(1)
 *
 * Algorithm:
 * 1. Find the minimum element in the unsorted portion
 * 2. Swap it with the first unsorted element
 * 3. Expand the sorted portion by one
 */
async function selectionSort() {
    const n = array.length;
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        // Find the minimum element in the remaining unsorted array
        for (let j = i + 1; j < n; j++) {
            await compare(minIdx, j);
            if (array[j] < array[minIdx]) {
                minIdx = j;
            }
        }
        // Swap the found minimum element with the first element
        if (minIdx !== i) {
            await swap(i, minIdx);
        }
        // Mark the current position as sorted
        markSorted(i);
    }
    // Mark the last element
    markSorted(n - 1);
}

/**
 * INSERTION SORT IMPLEMENTATION
 *
 * Time Complexity: O(n²) average and worst, O(n) best case
 * Space Complexity: O(1)
 *
 * Algorithm:
 * 1. Pick the next element
 * 2. Compare with elements in sorted portion
 * 3. Shift elements to make space
 * 4. Insert the element in correct position
 */
async function insertionSort() {
    const n = array.length;
    // First element is considered sorted
    markSorted(0);
    for (let i = 1; i < n; i++) {
        let key = array[i];
        let j = i - 1;
        // Highlight the element we're inserting
        bars[i].classList.add('compare');
        await sleep(getDelay());
        // Move elements of array[0..i-1], that are greater than key,
        // to one position ahead of their current position
        while (j >= 0) {
            await compare(j, j + 1);
            if (array[j] > key) {
                // Shift element
                array[j + 1] = array[j];
                setBar(j + 1, array[j + 1]);
                bars[j].classList.add('swap');
                await sleep(getDelay());
                bars[j].classList.remove('swap');
                j--;
            } else {
                break;
            }
        }
        bars[i].classList.remove('compare');
        array[j + 1] = key;
        setBar(j + 1, key);
        // Mark all elements up to i as sorted
        for (let k = 0; k <= i; k++) {
            markSorted(k);
        }
    }
}

/**
 * QUICK SORT IMPLEMENTATION
 *
 * Time Complexity: O(n log n) average, O(n²) worst
 * Space Complexity: O(log n) due to recursion
 *
 * Algorithm:
 * 1. Pick a pivot element
 * 2. Partition: rearrange so smaller elements are left of pivot, larger to right
 * 3. Recursively sort the sub-arrays
 */
async function quickSort(start = 0, end = array.length - 1) {
    if (start < end) {
        // Partition the array and get the pivot index
        let pivotIdx = await partition(start, end);
        markSorted(pivotIdx);
        // Recursively sort elements before and after partition
        await quickSort(start, pivotIdx - 1);
        await quickSort(pivotIdx + 1, end);
    } else if (start === end) {
        markSorted(start);
    }
}

// Helper function for Quick Sort - partitions the array
async function partition(start, end) {
    // Choose the rightmost element as pivot
    let pivotValue = array[end];
    bars[end].classList.add('pivot');
    let i = start - 1; // Index of smaller element
    for (let j = start; j < end; j++) {
        await compare(j, end);
        // If current element is smaller than or equal to pivot
        if (array[j] <= pivotValue) {
            i++;
            if (i !== j) {
                await swap(i, j);
            }
        }
    }
    // Place pivot in correct position
    await swap(i + 1, end);
    bars[end].classList.remove('pivot');
    return i + 1;
}

/**
 * MERGE SORT IMPLEMENTATION
 *
 * Time Complexity: O(n log n) for all cases
 * Space Complexity: O(n)
 *
 * Algorithm:
 * 1. Divide the array into two halves
 * 2. Recursively sort both halves
 * 3. Merge the sorted halves
 */
async function mergeSort(start = 0, end = array.length - 1) {
    if (start < end) {
        let mid = Math.floor((start + end) / 2);
        // Recursively sort first and second halves
        await mergeSort(start, mid);
        await mergeSort(mid + 1, end);
        // Merge the sorted halves
        await merge(start, mid, end);
    }
    // Mark the range as sorted
    if (end - start <= 1) {
        for (let i = start; i <= end; i++) {
            markSorted(i);
        }
    }
}

// Helper function to merge two subarrays
async function merge(start, mid, end) {
    let n1 = mid - start + 1;
    let n2 = end - mid;
    // Create temporary arrays
    let left = new Array(n1);
    let right = new Array(n2);
    // Copy data to temporary arrays
    for (let i = 0; i < n1; i++) left[i] = array[start + i];
    for (let j = 0; j < n2; j++) right[j] = array[mid + 1 + j];
    
    // Merge the temporary arrays back
    let i = 0, j = 0, k = start;
    while (i < n1 && j < n2) {
        // Visual comparison
        bars[start + i].classList.add('compare');
        bars[mid + 1 + j].classList.add('compare');
        await sleep(getDelay());
        
        if (left[i] <= right[j]) {
            array[k] = left[i];
            setBar(k, left[i]);
            bars[k].classList.add('swap');
            i++;
        } else {
            array[k] = right[j];
            setBar(k, right[j]);
            bars[k].classList.add('swap');
            j++;
        }
        await sleep(getDelay());
        bars[k].classList.remove('swap');
        bars[start + i - 1]?.classList.remove('compare');
        bars[mid + 1 + j - 1]?.classList.remove('compare');
        k++;
    }
    
    // Copy remaining elements of left[]
    while (i < n1) {
        array[k] = left[i];
        setBar(k, left[i]);
        bars[k].classList.add('swap');
        await sleep(getDelay());
        bars[k].classList.remove('swap');
        i++;
        k++;
    }
    
    // Copy remaining elements of right[]
    while (j < n2) {
        array[k] = right[j];
        setBar(k, right[j]);
        bars[k].classList.add('swap');
        await sleep(getDelay());
        bars[k].classList.remove('swap');
        j++;
        k++;
    }
    
    // Mark this range as sorted
    for (let x = start; x <= end; x++) {
        markSorted(x);
    }
}

// Main function to start sorting
async function startSort() {
    if (isSorting) return;
    
    isSorting = true;
    generateBtn.disabled = true;
    sortBtn.disabled = true;
    if (arrayInput) arrayInput.disabled = true;
    algorithmSelect.disabled = true;
    
    const algorithm = algorithmSelect.value;
    
    try {
        switch(algorithm) {
            case 'bubble':
                await bubbleSort();
                break;
            case 'selection':
                await selectionSort();
                break;
            case 'insertion':
                await insertionSort();
                break;
            case 'quick':
                await quickSort();
                break;
            case 'merge':
                await mergeSort();
                break;
            default:
                console.error('Unknown algorithm');
        }
        // Mark all as green when completely done
        await markAllSorted();
    } catch (error) {
        console.error('Error during sorting:', error);
    } finally {
        isSorting = false;
        generateBtn.disabled = false;
        sortBtn.disabled = false;
        if (arrayInput) arrayInput.disabled = false;
        algorithmSelect.disabled = false;
    }
}

// Event Listeners
generateBtn.addEventListener('click', generateArray);
sortBtn.addEventListener('click', startSort);

speedSlider.addEventListener('input', (e) => {
    speedValue.textContent = e.target.value;
});

algorithmSelect.addEventListener('change', updateAlgorithmInfo);

// Initialize on load
window.addEventListener('load', init);