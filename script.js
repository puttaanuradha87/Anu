document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('resumeUpload');
    const browseBtn = document.getElementById('browseBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const resultsSection = document.getElementById('results');
    const backToUpload = document.getElementById('backToUpload');
    const tryAnotherBtn = document.getElementById('tryAnother');
    const downloadReportBtn = document.getElementById('downloadReport');

    // Sample job description keywords (in a real app, this would come from user input or API)
    const jobKeywords = [
        'JavaScript', 'React', 'Node.js', 'HTML', 'CSS', 'Python', 'Java', 
        'SQL', 'Git', 'REST API', 'Problem Solving', 'Teamwork', 'Communication',
        'Project Management', 'Agile', 'Scrum', 'Leadership', 'Responsive Design',
        'TypeScript', 'MongoDB', 'Express', 'AWS', 'Docker', 'CI/CD'
    ];

    // Initialize the application
    function init() {
        setupEventListeners();
        initCustomCursor();
        initBackgroundAnimation();
        addAnimationClasses();
    }

    // Set up event listeners
    function setupEventListeners() {
        // File upload handling
        dropZone.addEventListener('click', () => fileInput.click());
        browseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.click();
        });

        // Drag and drop events
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, highlight, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, unhighlight, false);
        });

        dropZone.addEventListener('drop', handleDrop, false);
        fileInput.addEventListener('change', handleFileSelect);

        // Navigation
        backToUpload.addEventListener('click', resetToUpload);
        tryAnotherBtn.addEventListener('click', resetToUpload);
        downloadReportBtn.addEventListener('click', downloadReport);
    }

    // Prevent default drag behaviors
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Highlight drop zone when dragging over
    function highlight() {
        dropZone.classList.add('highlight');
    }

    // Remove highlight when leaving drop zone
    function unhighlight() {
        dropZone.classList.remove('highlight');
    }

    // Handle dropped files
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }

    // Handle file selection via input
    function handleFileSelect(e) {
        const files = e.target.files;
        handleFiles(files);
    }

    // Process selected files
    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            if (isValidFileType(file)) {
                showLoading(true);
                readFileContent(file)
                    .then(content => {
                        // Simulate API call with timeout
                        setTimeout(() => {
                            const analysis = analyzeResume(content);
                            displayResults(analysis);
                            showLoading(false);
                        }, 1500);
                    })
                    .catch(error => {
                        console.error('Error reading file:', error);
                        showLoading(false);
                        alert('Error reading file. Please try again.');
                    });
            } else {
                alert('Please upload a valid file type (PDF, DOC, DOCX, or TXT).');
            }
        }
    }

    // Check if file type is valid
    function isValidFileType(file) {
        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
        return validTypes.includes(file.type);
    }

    // Read file content
    function readFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                resolve(e.target.result);
            };
            
            reader.onerror = (e) => {
                reject(new Error('Error reading file'));
            };

            if (file.type === 'application/pdf') {
                // For PDF files, we would typically use a library like pdf.js
                // This is a simplified version that just extracts text if possible
                if (reader.readAsText) {
                    reader.readAsText(file);
                } else {
                    reject(new Error('PDF text extraction not supported in this browser.'));
                }
            } else {
                // For text and doc files
                reader.readAsText(file);
            }
        });
    }

    // Analyze resume content
    function analyzeResume(content) {
        // Convert to lowercase for case-insensitive matching
        const contentLower = content.toLowerCase();
        
        // Check for common sections
        const sections = {
            contact: /(contact|personal)\s*(information|details)?/i.test(content),
            summary: /(summary|profile|objective)/i.test(content),
            experience: /(experience|work\s*history)/i.test(content),
            education: /education/i.test(content),
            skills: /(skills|technical\s*skills)/i.test(content),
            projects: /(projects|portfolio)/i.test(content)
        };

        // Find matching keywords
        const foundKeywords = jobKeywords.filter(keyword => 
            contentLower.includes(keyword.toLowerCase())
        );

        const missingKeywords = jobKeywords.filter(keyword => 
            !contentLower.includes(keyword.toLowerCase())
        );

        // Calculate score (simplified)
        const sectionScore = (Object.values(sections).filter(Boolean).length / Object.keys(sections).length) * 50;
        const keywordScore = (foundKeywords.length / jobKeywords.length) * 50;
        const totalScore = Math.min(Math.round((sectionScore + keywordScore) / 2), 100);

        // Generate suggestions
        const suggestions = generateSuggestions(sections, foundKeywords, missingKeywords);

        return {
            score: totalScore,
            sections,
            foundKeywords,
            missingKeywords,
            suggestions
        };
    }

    // Generate suggestions based on analysis
    function generateSuggestions(sections, foundKeywords, missingKeywords) {
        const suggestions = [];

        // Section suggestions
        if (!sections.contact) {
            suggestions.push('Add a contact information section with your email and phone number.');
        }
        if (!sections.summary) {
            suggestions.push('Include a professional summary to highlight your key qualifications.');
        }
        if (!sections.experience) {
            suggestions.push('Add your work experience with detailed descriptions of your roles and achievements.');
        }
        if (!sections.education) {
            suggestions.push('Include your educational background and any relevant certifications.');
        }
        if (!sections.skills) {
            suggestions.push('Create a dedicated skills section to showcase your technical and soft skills.');
        }

        // Keyword suggestions
        if (missingKeywords.length > 0) {
            const topMissing = missingKeywords.slice(0, 5);
            suggestions.push(`Consider adding these relevant keywords: ${topMissing.join(', ')}.`);
        }

        // General suggestions
        if (foundKeywords.length < 5) {
            suggestions.push('Your resume could benefit from more industry-specific keywords to improve ATS compatibility.');
        }

        return suggestions.length > 0 ? suggestions : ['Great job! Your resume looks well-optimized for ATS.'];
    }

    // Display analysis results
    function displayResults(analysis) {
        // Update score
        document.getElementById('atsScore').textContent = analysis.score;
        const scoreCircle = document.querySelector('.score-circle');
        scoreCircle.style.setProperty('--score-percent', `${analysis.score}%`);

        // Update found keywords
        const foundKeywordsContainer = document.getElementById('keywordsFound');
        foundKeywordsContainer.innerHTML = analysis.foundKeywords.length > 0 
            ? analysis.foundKeywords.map(keyword => 
                `<span class="keyword found">${keyword} <i class="fas fa-check"></i></span>`
              ).join('')
            : '<p class="text-center">No keywords matched. Consider adding more relevant skills and technologies.</p>';

        // Update missing keywords
        const missingKeywordsContainer = document.getElementById('missingKeywords');
        missingKeywordsContainer.innerHTML = analysis.missingKeywords.length > 0
            ? analysis.missingKeywords.map(keyword => 
                `<span class="keyword missing">${keyword} <i class="fas fa-times"></i></span>`
              ).join('')
            : '<p class="text-center">Great! Your resume includes all the important keywords.</p>';

        // Update suggestions
        const suggestionsContainer = document.getElementById('suggestions');
        suggestionsContainer.innerHTML = analysis.suggestions
            .map(suggestion => `
                <div class="suggestion">
                    <i class="fas fa-lightbulb"></i>
                    <p>${suggestion}</p>
                </div>
            `).join('');

        // Show results section
        document.querySelector('.upload-container').style.display = 'none';
        resultsSection.style.display = 'block';

        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    // Reset to upload screen
    function resetToUpload() {
        resultsSection.style.display = 'none';
        document.querySelector('.upload-container').style.display = 'block';
        fileInput.value = ''; // Reset file input
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Show/hide loading overlay
    function showLoading(show) {
        if (show) {
            loadingOverlay.style.opacity = '1';
            loadingOverlay.style.visibility = 'visible';
        } else {
            loadingOverlay.style.opacity = '0';
            loadingOverlay.style.visibility = 'hidden';
        }
    }

    // Download report as PDF
    function downloadReport() {
        // In a real app, this would generate and download a PDF report
        alert('In a complete implementation, this would download a PDF report of your analysis.');
    }

    // Custom cursor effect
    function initCustomCursor() {
        const cursor = document.querySelector('.cursor');
        const cursorDot = document.querySelector('.cursor-dot');
        const cursorTrail = document.querySelector('.cursor-trail');
        let mouseX = 0;
        let mouseY = 0;
        let cursorX = 0;
        let cursorY = 0;
        let trailX = 0;
        let trailY = 0;
        let isHovering = false;

        // Update cursor position
        function updateCursor() {
            // Smooth follow for main cursor
            cursorX += (mouseX - cursorX) * 0.2;
            cursorY += (mouseY - cursorY) * 0.2;
            cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`;
            
            // Slightly delayed trail
            trailX += (mouseX - trailX) * 0.1;
            trailY += (mouseY - trailY) * 0.1;
            cursorTrail.style.transform = `translate(${trailX}px, ${trailY}px)`;

            requestAnimationFrame(updateCursor);
        }

        // Track mouse movement
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Show trail when moving
            cursorTrail.style.opacity = '0.5';
            clearTimeout(window.trailTimeout);
            window.trailTimeout = setTimeout(() => {
                cursorTrail.style.opacity = '0';
            }, 300);
        });

        // Add hover effects
        const hoverElements = ['a', 'button', 'input', 'textarea', '.upload-area', '.keyword', '.btn'];
        hoverElements.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => {
                el.addEventListener('mouseenter', () => {
                    cursor.classList.add('hover');
                    cursor.style.width = '40px';
                    cursor.style.height = '40px';
                    cursor.style.opacity = '0.5';
                    cursorTrail.style.width = '60px';
                    cursorTrail.style.height = '60px';
                    cursorTrail.style.borderColor = 'var(--color-accent)';
                    isHovering = true;
                });
                el.addEventListener('mouseleave', () => {
                    cursor.classList.remove('hover');
                    cursor.style.width = '20px';
                    cursor.style.height = '20px';
                    cursor.style.opacity = '1';
                    cursorTrail.style.width = '40px';
                    cursorTrail.style.height = '40px';
                    cursorTrail.style.borderColor = 'rgba(220, 206, 247, 0.3)';
                    isHovering = false;
                });
            });
        });

        // Hide cursor when not needed
        document.addEventListener('mouseenter', () => {
            cursor.style.opacity = '1';
            cursorTrail.style.opacity = '0.5';
        });

        document.addEventListener('mouseleave', () => {
            cursor.style.opacity = '0';
            cursorTrail.style.opacity = '0';
        });

        // Start animation
        updateCursor();
    }

    // Background animation
    function initBackgroundAnimation() {
        const shapes = document.querySelectorAll('.shape');
        
        function updateShapes(e) {
            const { clientX, clientY } = e;
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            
            shapes.forEach((shape, index) => {
                // Calculate distance from center
                const moveX = (clientX - centerX) * 0.02;
                const moveY = (clientY - centerY) * 0.02;
                
                // Apply movement with different speeds for parallax effect
                const speed = 0.5 + (index * 0.1);
                shape.style.transform = `translate(${moveX * speed}px, ${moveY * speed}px)`;
            });
        }

        // Only add mousemove listener if not on mobile
        if (window.innerWidth > 768) {
            document.addEventListener('mousemove', updateShapes);
        }
    }

    // Add animation classes for scroll effects
    function addAnimationClasses() {
        const animateElements = document.querySelectorAll('.feature-card, .step, .section-title, .hero-content > *');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        animateElements.forEach((el, index) => {
            el.style.opacity = '0';
            el.classList.add(`delay-${(index % 3) + 1}`);
            observer.observe(el);
        });
    }

    // Initialize the app
    init();
});