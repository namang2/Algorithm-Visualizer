// ---- Only 6 sorting algorithms; Radix and Tim removed ----

class AlgorithmVisualizer {
    constructor() {
        this.array = [];
        this.originalArray = [];
        this.isRunning = false;
        this.isPaused = false;
        this.speed = 50;
        this.comparisons = 0;
        this.swaps = 0;
        this.startTime = 0;
        this.currentAlgorithm = 'bubble';
    }

    async delay(ms = this.speed) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async waitIfPaused() {
        while (this.isPaused && this.isRunning) {
            await this.delay(10);
        }
    }

    updateStats() {
        document.getElementById('comparisons').textContent = this.comparisons;
        document.getElementById('swaps').textContent = this.swaps;
        document.getElementById('time').textContent = `${Date.now() - this.startTime}ms`;
    }

    async highlightBars(indices, className, duration = null) {
        await this.waitIfPaused();
        if (!this.isRunning) return;
        const bars = document.querySelectorAll('.array-bar');
        indices.forEach(index => {
            if (bars[index]) {
                bars[index].className = `array-bar ${className}`;
                bars[index].classList.add('animate');
            }
        });
        if (duration !== null) {
            await this.delay(duration);
        } else {
            await this.delay();
        }
        indices.forEach(index => {
            if (bars[index]) bars[index].classList.remove('animate');
        });
    }

    async resetBarColors(indices = null) {
        await this.waitIfPaused();
        if (!this.isRunning) return;
        const bars = document.querySelectorAll('.array-bar');
        const targetIndices = indices || Array.from({length: this.array.length}, (_, i) => i);
        targetIndices.forEach(index => {
            if (bars[index]) bars[index].className = 'array-bar';
        });
    }

    async swapElements(i, j) {
        await this.waitIfPaused();
        if (!this.isRunning) return;
        await this.highlightBars([i, j], 'swapping');
        [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
        const bars = document.querySelectorAll('.array-bar');
        const bar1 = bars[i], bar2 = bars[j];
        if (bar1 && bar2) {
            bar1.style.height = `${(this.array[i] / Math.max(...this.array)) * 350}px`;
            bar1.querySelector('.value').textContent = this.array[i];
            bar2.style.height = `${(this.array[j] / Math.max(...this.array)) * 350}px`;
            bar2.querySelector('.value').textContent = this.array[j];
        }
        this.swaps++; this.updateStats();
        await this.delay();
        await this.resetBarColors([i, j]);
    }

    async compare(i, j) {
        await this.waitIfPaused();
        if (!this.isRunning) return;
        await this.highlightBars([i, j], 'comparing');
        this.comparisons++; this.updateStats();
        const result = this.array[i] > this.array[j];
        await this.resetBarColors([i, j]);
        return result;
    }

    async markSorted(index) {
        await this.waitIfPaused();
        if (!this.isRunning) return;
        const bars = document.querySelectorAll('.array-bar');
        if (bars[index]) bars[index].className = 'array-bar sorted';
    }

    async markPivot(index) {
        await this.waitIfPaused();
        if (!this.isRunning) return;
        const bars = document.querySelectorAll('.array-bar');
        if (bars[index]) bars[index].className = 'array-bar pivot';
    }

    // ---- Sorting algorithms ----

    async bubbleSort() {
        const n = this.array.length;
        for (let i = 0; i < n - 1; i++) {
            let swapped = false;
            for (let j = 0; j < n - i - 1; j++) {
                if (!this.isRunning) return;
                if (await this.compare(j, j + 1)) {
                    await this.swapElements(j, j + 1);
                    swapped = true;
                }
            }
            await this.markSorted(n - i - 1);
            if (!swapped) break;
        }
        for (let i = 0; i < n; i++) await this.markSorted(i);
    }

    async selectionSort() {
        const n = this.array.length;
        for (let i = 0; i < n - 1; i++) {
            if (!this.isRunning) return;
            let minIndex = i;
            await this.highlightBars([minIndex], 'comparing');
            for (let j = i + 1; j < n; j++) {
                if (!this.isRunning) return;
                await this.highlightBars([j], 'comparing');
                this.comparisons++;
                this.updateStats();
                if (this.array[j] < this.array[minIndex]) {
                    await this.resetBarColors([minIndex]);
                    minIndex = j;
                    await this.highlightBars([minIndex], 'comparing');
                }
                await this.delay(this.speed / 2);
            }
            if (minIndex !== i) await this.swapElements(i, minIndex);
            await this.markSorted(i);
            await this.resetBarColors([minIndex]);
        }
        await this.markSorted(n - 1);
    }

    async insertionSort() {
        const n = this.array.length;
        await this.markSorted(0);
        for (let i = 1; i < n; i++) {
            if (!this.isRunning) return;
            let key = this.array[i], j = i - 1;
            await this.highlightBars([i], 'comparing');
            while (j >= 0) {
                if (!this.isRunning) return;
                await this.highlightBars([j], 'comparing');
                this.comparisons++; this.updateStats();
                if (this.array[j] > key) {
                    await this.swapElements(j, j + 1);
                    j--;
                } else break;
            }
            await this.markSorted(i);
        }
        for (let i = 0; i < n; i++) await this.markSorted(i);
    }

    async mergeSort(left = 0, right = this.array.length - 1) {
        if (left < right) {
            if (!this.isRunning) return;
            const mid = Math.floor((left + right) / 2);
            await this.mergeSort(left, mid);
            await this.mergeSort(mid + 1, right);
            await this.merge(left, mid, right);
        } else if (left === 0 && right === this.array.length - 1) {
            for (let i = 0; i < this.array.length; i++) await this.markSorted(i);
        }
    }

    async merge(left, mid, right) {
        if (!this.isRunning) return;
        const leftArr = this.array.slice(left, mid + 1), rightArr = this.array.slice(mid + 1, right + 1);
        let i = 0, j = 0, k = left;
        const mergeIndices = Array.from({length: right - left + 1}, (_, idx) => left + idx);
        await this.highlightBars(mergeIndices, 'comparing');
        while (i < leftArr.length && j < rightArr.length) {
            if (!this.isRunning) return;
            this.comparisons++; this.updateStats();
            if (leftArr[i] <= rightArr[j]) {
                this.array[k] = leftArr[i]; i++;
            } else {
                this.array[k] = rightArr[j]; j++;
            }
            const bars = document.querySelectorAll('.array-bar');
            if (bars[k]) {
                bars[k].style.height = `${(this.array[k] / Math.max(...this.array)) * 350}px`;
                bars[k].querySelector('.value').textContent = this.array[k];
            }
            await this.highlightBars([k], 'swapping', this.speed / 2);
            k++;
        }
        while (i < leftArr.length) {
            if (!this.isRunning) return;
            this.array[k] = leftArr[i];
            const bars = document.querySelectorAll('.array-bar');
            if (bars[k]) {
                bars[k].style.height = `${(this.array[k] / Math.max(...this.array)) * 350}px`;
                bars[k].querySelector('.value').textContent = this.array[k];
            }
            await this.highlightBars([k], 'swapping', this.speed / 2);
            i++; k++;
        }
        while (j < rightArr.length) {
            if (!this.isRunning) return;
            this.array[k] = rightArr[j];
            const bars = document.querySelectorAll('.array-bar');
            if (bars[k]) {
                bars[k].style.height = `${(this.array[k] / Math.max(...this.array)) * 350}px`;
                bars[k].querySelector('.value').textContent = this.array[k];
            }
            await this.highlightBars([k], 'swapping', this.speed / 2);
            j++; k++;
        }
        await this.resetBarColors(mergeIndices);
    }

    async quickSort(low = 0, high = this.array.length - 1) {
        if (low < high) {
            if (!this.isRunning) return;
            const pivotIndex = await this.partition(low, high);
            await this.quickSort(low, pivotIndex - 1);
            await this.quickSort(pivotIndex + 1, high);
        } else if (low === 0 && high === this.array.length - 1) {
            for (let i = 0; i < this.array.length; i++) await this.markSorted(i);
        }
    }

    async partition(low, high) {
        if (!this.isRunning) return low;
        const pivot = this.array[high];
        await this.markPivot(high); let i = low - 1;
        for (let j = low; j < high; j++) {
            if (!this.isRunning) return low;
            await this.highlightBars([j], 'comparing');
            this.comparisons++; this.updateStats();
            if (this.array[j] <= pivot) {
                i++;
                if (i !== j) await this.swapElements(i, j);
            }
            await this.resetBarColors([j]);
        }
        await this.swapElements(i + 1, high);
        await this.resetBarColors([high]);
        return i + 1;
    }

    async heapSort() {
        const n = this.array.length;
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await this.heapify(n, i);
        for (let i = n - 1; i > 0; i--) {
            if (!this.isRunning) return;
            await this.swapElements(0, i);
            await this.markSorted(i);
            await this.heapify(i, 0);
        }
        await this.markSorted(0);
    }

    async heapify(n, i) {
        if (!this.isRunning) return;
        let largest = i, left = 2 * i + 1, right = 2 * i + 2;
        await this.highlightBars([i], 'comparing');
        if (left < n) { this.comparisons++; this.updateStats(); if (this.array[left] > this.array[largest]) largest = left; }
        if (right < n) { this.comparisons++; this.updateStats(); if (this.array[right] > this.array[largest]) largest = right; }
        if (largest !== i) {
            await this.swapElements(i, largest);
            await this.heapify(n, largest);
        }
        await this.resetBarColors([i]);
    }

    getAlgorithmInfo(algorithm) {
        const info = {
            bubble: {
                title: "Bubble Sort",
                description: "Bubble sort repeatedly compares adjacent elements and swaps them if they are in wrong order. The largest elements 'bubble up' to the end of the array in each pass.",
                bestCase: "O(n)",
                averageCase: "O(n²)",
                worstCase: "O(n²)",
                spaceComplexity: "O(1)"
            },
            selection: {
                title: "Selection Sort",
                description: "Selection sort finds the minimum element in the unsorted portion and places it at the beginning. It maintains two subarrays: sorted and unsorted.",
                bestCase: "O(n²)",
                averageCase: "O(n²)",
                worstCase: "O(n²)",
                spaceComplexity: "O(1)"
            },
            insertion: {
                title: "Insertion Sort",
                description: "Insertion sort builds the sorted array one element at a time by repeatedly taking elements from the unsorted portion and inserting them into their correct position.",
                bestCase: "O(n)",
                averageCase: "O(n²)",
                worstCase: "O(n²)",
                spaceComplexity: "O(1)"
            },
            merge: {
                title: "Merge Sort",
                description: "Merge sort uses a divide-and-conquer approach, recursively dividing the array into halves, sorting them, and then merging the sorted halves back together.",
                bestCase: "O(n log n)",
                averageCase: "O(n log n)",
                worstCase: "O(n log n)",
                spaceComplexity: "O(n)"
            },
            quick: {
                title: "Quick Sort",
                description: "Quick sort selects a pivot element and partitions the array around it, recursively sorting the subarrays. It's one of the fastest sorting algorithms on average.",
                bestCase: "O(n log n)",
                averageCase: "O(n log n)",
                worstCase: "O(n²)",
                spaceComplexity: "O(log n)"
            },
            heap: {
                title: "Heap Sort",
                description: "Heap sort builds a max heap from the input data, then repeatedly extracts the maximum element and rebuilds the heap until the array is sorted.",
                bestCase: "O(n log n)",
                averageCase: "O(n log n)",
                worstCase: "O(n log n)",
                spaceComplexity: "O(1)"
            }
        };
        return info[algorithm] || info.bubble;
    }
}
