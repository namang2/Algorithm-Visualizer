// Main visualizer application
class SortingVisualizerApp {
    constructor() {
        this.visualizer = new AlgorithmVisualizer();
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.initializeApp();
        this.setupEventListeners();
        this.generateArray();
        this.updateAlgorithmInfo();
        this.applyTheme();
    }

    initializeApp() {
        // Initialize theme
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        
        // Initialize controls
        this.updateSpeedDisplay();
        this.updateArraySizeDisplay();
        
        // Set initial algorithm
        this.setActiveAlgorithm('bubble');
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Info modal
        const infoBtn = document.getElementById('infoBtn');
        const modal = document.getElementById('infoModal');
        const modalClose = document.getElementById('modalClose');

        infoBtn.addEventListener('click', () => {
            modal.classList.add('active');
        });

        modalClose.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });

        // Algorithm buttons
        document.querySelectorAll('.algorithm-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const algorithm = btn.getAttribute('data-algorithm');
                this.setActiveAlgorithm(algorithm);
            });
        });

        // Control buttons
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startSorting();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetArray();
        });

        document.getElementById('randomizeBtn').addEventListener('click', () => {
            this.generateArray();
        });

        // Sliders
        const arraySizeSlider = document.getElementById('arraySize');
        const speedSlider = document.getElementById('speed');

        arraySizeSlider.addEventListener('input', (e) => {
            this.updateArraySize(parseInt(e.target.value));
        });

        speedSlider.addEventListener('input', (e) => {
            this.updateSpeed(parseInt(e.target.value));
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcut(e);
        });
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        localStorage.setItem('theme', this.currentTheme);
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        const themeIcon = document.querySelector('#themeToggle i');
        themeIcon.className = this.currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    setActiveAlgorithm(algorithm) {
        // Update active button
        document.querySelectorAll('.algorithm-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[data-algorithm="${algorithm}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        this.visualizer.currentAlgorithm = algorithm;
        this.updateAlgorithmInfo();
        
        // Reset if currently running
        if (this.visualizer.isRunning) {
            this.resetArray();
        }
    }

    updateAlgorithmInfo() {
        const info = this.visualizer.getAlgorithmInfo(this.visualizer.currentAlgorithm);
        
        document.getElementById('algorithmTitle').textContent = info.title;
        document.getElementById('algorithmDesc').textContent = info.description;
        document.getElementById('bestCase').textContent = info.bestCase;
        document.getElementById('averageCase').textContent = info.averageCase;
        document.getElementById('worstCase').textContent = info.worstCase;
        document.getElementById('spaceComplexity').textContent = info.spaceComplexity;
    }

    generateArray() {
        if (this.visualizer.isRunning) return;

        const size = parseInt(document.getElementById('arraySize').value);
        this.visualizer.array = [];
        
        // Generate random numbers between 10 and 500
        for (let i = 0; i < size; i++) {
            this.visualizer.array.push(Math.floor(Math.random() * 490) + 10);
        }
        
        this.visualizer.originalArray = [...this.visualizer.array];
        this.renderArray();
        this.resetStats();
    }

    renderArray() {
        const container = document.getElementById('arrayContainer');
        container.innerHTML = '';
        
        const maxValue = Math.max(...this.visualizer.array);
        const containerWidth = container.clientWidth;
        const barWidth = Math.max(2, (containerWidth - (this.visualizer.array.length * 2)) / this.visualizer.array.length);
        
        this.visualizer.array.forEach((value, index) => {
            const bar = document.createElement('div');
            bar.className = 'array-bar';
            bar.style.width = `${barWidth}px`;
            bar.style.height = `${(value / maxValue) * 350}px`;
            
            const valueSpan = document.createElement('span');
            valueSpan.className = 'value';
            valueSpan.textContent = barWidth > 20 ? value : '';
            bar.appendChild(valueSpan);
            
            // Add click event for manual inspection
            bar.addEventListener('click', () => {
                if (!this.visualizer.isRunning) {
                    this.showValueTooltip(bar, value, index);
                }
            });
            
            container.appendChild(bar);
        });
    }

    showValueTooltip(element, value, index) {
        // Remove any existing tooltips
        document.querySelectorAll('.value-tooltip').forEach(tooltip => {
            tooltip.remove();
        });
        
        const tooltip = document.createElement('div');
        tooltip.className = 'value-tooltip';
        tooltip.innerHTML = `
            <div>Index: ${index}</div>
            <div>Value: ${value}</div>
        `;
        tooltip.style.cssText = `
            position: absolute;
            background: var(--bg-secondary);
            border: 1px solid var(--border);
            border-radius: var(--radius-sm);
            padding: var(--spacing-xs);
            font-size: 0.75rem;
            color: var(--text-primary);
            z-index: 1000;
            pointer-events: none;
            box-shadow: 0 4px 6px var(--shadow);
        `;
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2}px`;
        tooltip.style.top = `${rect.top - 60}px`;
        tooltip.style.transform = 'translateX(-50%)';
        
        document.body.appendChild(tooltip);
        
        // Remove tooltip after 2 seconds
        setTimeout(() => {
            tooltip.remove();
        }, 2000);
    }

    resetStats() {
        this.visualizer.comparisons = 0;
        this.visualizer.swaps = 0;
        this.visualizer.startTime = 0;
        this.updateStatsDisplay();
    }

    updateStatsDisplay() {
        document.getElementById('comparisons').textContent = this.visualizer.comparisons;
        document.getElementById('swaps').textContent = this.visualizer.swaps;
        const elapsed = this.visualizer.startTime > 0 ? Date.now() - this.visualizer.startTime : 0;
        document.getElementById('time').textContent = `${elapsed}ms`;
    }

    updateArraySize(size) {
        document.getElementById('arraySizeValue').textContent = size;
        if (!this.visualizer.isRunning) {
            this.generateArray();
        }
    }

    updateArraySizeDisplay() {
        const size = document.getElementById('arraySize').value;
        document.getElementById('arraySizeValue').textContent = size;
    }

    updateSpeed(speed) {
        // Invert speed so higher values = faster
        this.visualizer.speed = 201 - speed;
        document.getElementById('speedValue').textContent = `${this.visualizer.speed}ms`;
    }

    updateSpeedDisplay() {
        const speed = 201 - this.visualizer.speed;
        document.getElementById('speed').value = speed;
        document.getElementById('speedValue').textContent = `${this.visualizer.speed}ms`;
    }

    async startSorting() {
        if (this.visualizer.isRunning) return;
        
        this.visualizer.isRunning = true;
        this.visualizer.isPaused = false;
        this.visualizer.startTime = Date.now();
        
        this.updateButtonStates();
        
        try {
            // Execute the selected algorithm
            switch (this.visualizer.currentAlgorithm) {
                case 'bubble':
                    await this.visualizer.bubbleSort();
                    break;
                case 'selection':
                    await this.visualizer.selectionSort();
                    break;
                case 'insertion':
                    await this.visualizer.insertionSort();
                    break;
                case 'merge':
                    await this.visualizer.mergeSort();
                    break;
                case 'quick':
                    await this.visualizer.quickSort();
                    break;
                case 'heap':
                    await this.visualizer.heapSort();
                    break;
                default:
                    await this.visualizer.bubbleSort();
            }
            
            // Show completion animation
            if (this.visualizer.isRunning) {
                await this.showCompletionAnimation();
            }
        } catch (error) {
            console.error('Sorting error:', error);
        }
        
        this.visualizer.isRunning = false;
        this.visualizer.isPaused = false;
        this.updateButtonStates();
    }

    togglePause() {
        if (!this.visualizer.isRunning) return;
        
        this.visualizer.isPaused = !this.visualizer.isPaused;
        this.updateButtonStates();
    }

    resetArray() {
        this.visualizer.isRunning = false;
        this.visualizer.isPaused = false;
        this.visualizer.array = [...this.visualizer.originalArray];
        this.renderArray();
        this.resetStats();
        this.updateButtonStates();
    }

    updateButtonStates() {
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        const randomizeBtn = document.getElementById('randomizeBtn');
        const algorithmBtns = document.querySelectorAll('.algorithm-btn');
        const sliders = document.querySelectorAll('.slider');
        
        if (this.visualizer.isRunning) {
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            resetBtn.disabled = false;
            randomizeBtn.disabled = true;
            
            // Update pause button text
            const pauseIcon = pauseBtn.querySelector('i');
            pauseIcon.className = this.visualizer.isPaused ? 'fas fa-play' : 'fas fa-pause';
            
            algorithmBtns.forEach(btn => btn.disabled = true);
            sliders.forEach(slider => slider.disabled = true);
        } else {
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            resetBtn.disabled = false;
            randomizeBtn.disabled = false;
            
            // Reset pause button
            const pauseIcon = pauseBtn.querySelector('i');
            pauseIcon.className = 'fas fa-pause';
            
            algorithmBtns.forEach(btn => btn.disabled = false);
            sliders.forEach(slider => slider.disabled = false);
        }
    }

    async showCompletionAnimation() {
        const bars = document.querySelectorAll('.array-bar');
        
        // Wave animation from left to right
        for (let i = 0; i < bars.length; i++) {
            if (!this.visualizer.isRunning) return;
            
            bars[i].style.transform = 'scale(1.1)';
            bars[i].style.boxShadow = '0 4px 8px rgba(16, 185, 129, 0.3)';
            
            setTimeout(() => {
                bars[i].style.transform = 'scale(1)';
                bars[i].style.boxShadow = '';
            }, 200);
            
            await this.visualizer.delay(50);
        }
        
        // Final flash
        bars.forEach(bar => {
            bar.style.backgroundColor = 'var(--color-sorted)';
            bar.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.5)';
        });
        
        setTimeout(() => {
            bars.forEach(bar => {
                bar.style.boxShadow = '';
            });
        }, 1000);
    }

    handleKeyboardShortcut(e) {
        // Prevent shortcuts when modal is open or input is focused
        if (document.querySelector('.modal.active') || 
            document.activeElement.tagName === 'INPUT') {
            return;
        }
        
        switch (e.code) {
            case 'Space':
                e.preventDefault();
                if (this.visualizer.isRunning) {
                    this.togglePause();
                } else {
                    this.startSorting();
                }
                break;
            case 'KeyR':
                e.preventDefault();
                this.resetArray();
                break;
            case 'KeyG':
                e.preventDefault();
                if (!this.visualizer.isRunning) {
                    this.generateArray();
                }
                break;
            case 'KeyT':
                e.preventDefault();
                this.toggleTheme();
                break;
            case 'KeyI':
                e.preventDefault();
                document.getElementById('infoBtn').click();
                break;
            case 'Digit1':
                e.preventDefault();
                this.setActiveAlgorithm('bubble');
                break;
            case 'Digit2':
                e.preventDefault();
                this.setActiveAlgorithm('selection');
                break;
            case 'Digit3':
                e.preventDefault();
                this.setActiveAlgorithm('insertion');
                break;
            case 'Digit4':
                e.preventDefault();
                this.setActiveAlgorithm('merge');
                break;
            case 'Digit5':
                e.preventDefault();
                this.setActiveAlgorithm('quick');
                break;
            case 'Digit6':
                e.preventDefault();
                this.setActiveAlgorithm('heap');
                break;
        }
    }
}

// Utility functions for responsive design
function handleResize() {
    const app = window.sortingApp;
    if (app && !app.visualizer.isRunning) {
        app.renderArray();
    }
}

// Performance optimization
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.sortingApp = new SortingVisualizerApp();
    
    // Handle window resize
    window.addEventListener('resize', debounce(handleResize, 250));
    
    // Add loading state
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    console.log('🎉 AlgoViz Pro loaded successfully!');
    console.log('📘 Keyboard shortcuts:');
    console.log('  Space: Start/Pause sorting');
    console.log('  R: Reset array');
    console.log('  G: Generate new array');
    console.log('  T: Toggle theme');
    console.log('  I: Show info modal');
    console.log('  1-8: Select algorithm');
});

// Add some helpful methods to the global scope for debugging
window.debugSort = {
    array: () => window.sortingApp.visualizer.array,
    stats: () => ({
        comparisons: window.sortingApp.visualizer.comparisons,
        swaps: window.sortingApp.visualizer.swaps,
        time: Date.now() - window.sortingApp.visualizer.startTime
    }),
    algorithms: () => Object.keys(window.sortingApp.visualizer.getAlgorithmInfo('bubble')),
    theme: () => window.sortingApp.currentTheme
};
