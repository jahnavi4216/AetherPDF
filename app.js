// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// DOM Elements
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const browseBtn = document.getElementById('browse-btn');
const uploadSection = document.getElementById('upload-section');
const chatSection = document.getElementById('chat-section');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const loader = document.getElementById('loader');
const currentFilename = document.getElementById('current-filename');
const pageCountDisplay = document.getElementById('page-count');
const resetBtn = document.getElementById('reset-btn');
const suggestions = document.querySelectorAll('#suggestions-list li');

// State
let pdfText = "";
let fileName = "";
let isAnalyzing = false;

// Event Listeners
browseBtn.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        handleFileUpload(file);
    }
});

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
        handleFileUpload(file);
    }
});

chatInput.addEventListener('input', () => {
    sendBtn.disabled = !chatInput.value.trim();
    
    // Auto-resize textarea
    chatInput.style.height = 'auto';
    chatInput.style.height = (chatInput.scrollHeight) + 'px';
});

chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !sendBtn.disabled) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

resetBtn.addEventListener('click', () => {
    location.reload();
});

suggestions.forEach(tip => {
    tip.addEventListener('click', () => {
        chatInput.value = tip.innerText.replace(/"/g, '');
        chatInput.dispatchEvent(new Event('input'));
        chatInput.focus();
    });
});

// File Handling
async function handleFileUpload(file) {
    fileName = file.name;
    currentFilename.textContent = fileName;
    showLoader(true);

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        pageCountDisplay.textContent = `${pdf.numPages} ${pdf.numPages === 1 ? 'page' : 'pages'}`;
        
        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + "\n";
        }
        
        pdfText = fullText;
        console.log("PDF parsed successfully. Length:", pdfText.length);
        
        // Short delay to simulate "AI processing"
        setTimeout(() => {
            showLoader(false);
            switchToChat();
        }, 1500);
        
    } catch (error) {
        console.error("Error parsing PDF:", error);
        alert("Failed to parse PDF. Please try another file.");
        showLoader(false);
    }
}

function switchToChat() {
    uploadSection.classList.remove('active');
    chatSection.classList.add('active');
    resetBtn.style.display = 'block';
    
    // Add dynamic suggestion based on file name or content snippet
    if (pdfText.length > 0) {
        const firstSentence = pdfText.substring(0, 100).trim();
        console.log("Snippet:", firstSentence);
    }
}

function showLoader(show) {
    loader.style.display = show ? 'flex' : 'none';
}

// Messaging Logic
async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Add user message
    addMessage(text, 'user');
    chatInput.value = '';
    chatInput.style.height = 'auto';
    sendBtn.disabled = true;

    // Simulate AI thinking
    const typingMessage = addMessage("", 'ai', true);
    const contentDiv = typingMessage.querySelector('.message-content');
    contentDiv.classList.add('typing-cursor');
    contentDiv.textContent = "Analyzing document...";
    
    try {
        const fullResponse = await simulateAIResponse(text);
        
        // Clear analyzing text and start typewriter
        contentDiv.textContent = "";
        contentDiv.classList.remove('typing-cursor');
        
        await typeWriter(fullResponse, contentDiv);
    } catch (error) {
        contentDiv.classList.remove('typing-cursor');
        contentDiv.textContent = "I'm sorry, I encountered an error while processing your request.";
    } finally {
        chatInput.focus();
    }
}

function addMessage(text, type, isTyping = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message animate-up`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    if (!isTyping) {
        contentDiv.innerHTML = formatText(text);
    }
    
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    timeDiv.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.appendChild(contentDiv);
    messageDiv.appendChild(timeDiv);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return messageDiv;
}

async function typeWriter(text, element) {
    const words = text.split(' ');
    let currentText = "";
    element.classList.add('typing-cursor');

    for (const word of words) {
        currentText += word + " ";
        element.innerHTML = formatText(currentText);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        await new Promise(resolve => setTimeout(resolve, 40 + Math.random() * 30));
    }
    
    element.classList.remove('typing-cursor');
}

function formatText(text) {
    // Basic formatting: **bold** and line breaks
    return text
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        .replace(/\n/g, '<br>')
        .replace(/• (.*?)(?=<br>|$)/g, '<ul><li>$1</li></ul>')
        .replace(/<\/ul><ul>/g, ''); // Clean up adjacent lists
}

function removeMessage(element) {
    if (element && element.parentNode) {
        element.remove();
    }
}

// Simulated AI Agent Workflow
async function simulateAIResponse(query) {
    // Artificial delay for realism
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 500));
    
    const lowerQuery = query.toLowerCase().trim();
    
    // 1. Conversational / Meta Queries
    if (lowerQuery === 'hi' || lowerQuery === 'hello' || lowerQuery === 'hey') {
        return "Hello! I'm your AI document assistant. I've analyzed **" + fileName + "**. How can I help you understand it today?";
    }

    if (lowerQuery.includes('how are you')) {
        return "I'm doing great, thank you for asking! I'm currently fully powered up and ready to analyze **" + fileName + "** for you. What would you like to know?";
    }

    if (lowerQuery === 'i' || lowerQuery === 'me' || lowerQuery.includes('who am i')) {
        return "You are the user I'm helping! I'm focused on the document you uploaded: **" + fileName + "**. Would you like me to tell you what I found in it for you?";
    }

    if (lowerQuery.includes('who are you') || lowerQuery.includes('what are you')) {
        return "I am **AetherPDF**, an intelligent document assistant. I can extract information, summarize sections, and answer specific questions about the PDF you upload.";
    }

    // 2. Specific Document Analysis
    if (lowerQuery.includes('summary') || lowerQuery.includes('what is it about') || lowerQuery.includes('overview')) {
        const snippet = pdfText.substring(0, 300).replace(/\s+/g, ' ').trim();
        return `Based on my analysis, this document discusses **${fileName}**. \n\nHere is a brief overview: "${snippet}..." \n\nWould you like me to dive into any specific section?`;
    }
    
    if (lowerQuery.includes('date') || lowerQuery.includes('when')) {
        const dateRegex = /\b\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}\b|\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}\b/gi;
        const matches = pdfText.match(dateRegex);
        if (matches && matches.length > 0) {
            const uniqueDates = [...new Set(matches)].slice(0, 5);
            return `I detected the following key dates in the text:\n\n• ${uniqueDates.join('\n• ')}\n\nDo these dates relate to what you're looking for?`;
        }
    }

    if (lowerQuery.includes('key points') || lowerQuery.includes('bullets') || lowerQuery.includes('highlights')) {
        return `I've extracted these **key highlights** from the text:\n\n• ${pdfText.substring(100, 200).trim()}...\n• ${pdfText.substring(400, 500).trim()}...\n• ${pdfText.substring(800, 900).trim()}...\n\nDoes this help?`;
    }

    // 3. Smart Keyword Search (Refined for shorter words)
    const searchTerms = lowerQuery.split(' ').filter(w => w.length >= 2);
    let bestMatch = "";
    let foundTerm = "";
    
    // Comprehensive Stop Words (Preventing "how", "are", etc. from triggering search)
    const stopWords = ['the', 'and', 'for', 'was', 'with', 'how', 'are', 'you', 'what', 'can', 'this', 'that', 'they', 'them'];

    for (const term of searchTerms) {
        if (stopWords.includes(term)) continue;

        const index = pdfText.toLowerCase().indexOf(term);
        if (index !== -1) {
            const start = Math.max(0, index - 80);
            const end = Math.min(pdfText.length, index + 250);
            bestMatch = pdfText.substring(start, end).replace(/\s+/g, ' ').trim();
            foundTerm = term;
            break;
        }
    }

    if (bestMatch) {
        return `I found a relevant section regarding **${foundTerm}**:\n\n "...${bestMatch}..."\n\nWould you like more details on this?`;
    }

    // 4. Default Fail-safe
    return "I've analyzed the document but I couldn't find a direct answer to that. \n\n**Try asking for:**\n• A summary of the document\n• Important dates mentioned\n• Information on a specific topic like '" + (pdfText.split(' ')[10] || "math") + "'";
}
