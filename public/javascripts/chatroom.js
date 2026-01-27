'use strict';
/**
 * @fileoverview Frontend logic for the chatroom page.
 * Handles message fetching (polling), editing, search, and real-time updates.
 * NOTE: Add and Delete use form submissions (not fetch) per requirements.
 * @module chatroom
 */

/**
 * Polling interval in milliseconds (10 seconds).
 * @constant {number}
 */
const POLLING = 10000;

/**
 * Base API endpoint for message operations.
 * @constant {string}
 */
const API_BASE = '/chatroom/api/messages';

/**
 * Current user's ID retrieved from data attributes.
 * @type {number|null}
 */
let currentUserId = null;

/**
 * Reference to the polling interval timer.
 * @type {number|null}
 */
let pollingInterval = null;

/**
 * Current search query string.
 * @type {string}
 */
let searchQuery = '';

/**
 * Flag indicating if a message fetch is currently in progress.
 * @type {boolean}
 */
let isLoading = false;

/**
 * Timestamp of the last message update for optimization.
 * @type {string|null}
 */
let lastUpdate = null;

/**
 * Initializes the chatroom when DOM is ready.
 * Sets up event listeners, loads messages, and starts polling.
 * @listens DOMContentLoaded
 */
document.addEventListener('DOMContentLoaded', () => {
    initializeChatroom();
});

/**
 * Initializes the chatroom functionality.
 * Retrieves user ID from data attributes and sets up all event listeners.
 * @function initializeChatroom
 * @throws {Error} If container or user ID is not found
 */
function initializeChatroom() {
    // Get current user ID from data attributes
    const container = document.querySelector('.container-fluid');
    if (!container) {
        console.error('Container not found');
        return;
    }

    currentUserId = parseInt(container.dataset.userId, 10);

    if (!currentUserId) {
        console.error('User ID not found');
        return;
    }

    // Setup event listeners
    setupEventListeners();

    // Load initial messages
    fetchMessages();

    // Start polling for new messages
    startPolling();

    // Update status indicator
    updateStatus('Connected', true);

    // Setup cross-tab logout detection
    setupCrossTabLogout();
}

/**
 * Sets up all event listeners for the chatroom page.
 * Attaches handlers for search and modal interactions.
 * NOTE: Form submission is handled by browser, not JavaScript.
 * @function setupEventListeners
 */
function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearchInput);
    }

    // Search button
    const searchBtn = document.getElementById('searchBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }

    // Clear search button
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', clearSearch);
    }

    // Edit modal save button
    const saveEditBtn = document.getElementById('saveEditBtn');
    if (saveEditBtn) {
        saveEditBtn.addEventListener('click', handleSaveEdit);
    }

    // Clear search on Escape key
    if (searchInput) {
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                clearSearch();
            }
        });
    }

    // Logout form submission - notify other tabs
    // Logout form submission - notify other tabs
    const logoutForm = document.querySelector('form[action="/logout"]');
    if (logoutForm) {
        logoutForm.addEventListener('submit', (e) => {
            // Set flag in localStorage before submitting to notify other tabs
            localStorage.setItem('chatroom_logout', Date.now().toString());
        });
    }
}

/**
 * Sets up cross-tab logout detection using localStorage.
 * When a user logs out in one tab, all other tabs will be notified.
 * @function setupCrossTabLogout
 */
function setupCrossTabLogout() {
    // Listen for storage changes (logout from other tabs)
    window.addEventListener('storage', (e) => {
        if (e.key === 'chatroom_logout' && e.newValue) {
            // User logged out in another tab
            handleSessionExpired();
        }
    });

    // Check on page visibility change (when tab regains focus)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            // Tab became visible - check if logout happened in another tab
            const logoutFlag = localStorage.getItem('chatroom_logout');
            if (logoutFlag) {
                // Check if logout happened recently (within last 5 seconds)
                const logoutTime = parseInt(logoutFlag, 10);
                const now = Date.now();
                if (now - logoutTime < 5000) {
                    handleSessionExpired();
                }
            }
        }
    });

    // Periodic check for logout flag (backup mechanism)
    setInterval(() => {
        const logoutFlag = localStorage.getItem('chatroom_logout');
        if (logoutFlag) {
            const logoutTime = parseInt(logoutFlag, 10);
            const now = Date.now();
            // If logout happened in last 2 seconds, redirect
            if (now - logoutTime < 2000) {
                handleSessionExpired();
            }
        }
    }, 1000); // Check every second
}

/**
 * Fetches messages from the server API.
 * Supports search queries and incremental updates using lastUpdate timestamp.
 * @async
 * @function fetchMessages
 * @returns {Promise<void>}
 */
async function fetchMessages() {
    if (isLoading) return;

    isLoading = true;
    updateStatus('Loading...', true);

    try {
        // Build URL with search query or lastUpdate timestamp
        let url = API_BASE;
        const params = new URLSearchParams();

        if (searchQuery) {
            params.append('q', searchQuery);
        } else if (lastUpdate) {
            // Only fetch updates since last check (optimization)
            params.append('lastUpdate', lastUpdate);
        }

        if (params.toString()) {
            url += '?' + params.toString();
        }

        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include',// Include session cookie
            signal: AbortSignal.timeout(10000) // 10 second timeout
        });

        if (response.status === 401 || response.status === 403) {
            handleSessionExpired();
            return;
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Update lastUpdate timestamp if provided
        if (data.timestamp && !searchQuery) {
            lastUpdate = data.timestamp;
        }

        // Only render if there are updates or it's initial load
        if (data.hasUpdates !== false || lastUpdate === null || searchQuery) {
            renderMessages(data.messages || data || []);
        }

        updateStatus('Connected', true);

    } catch (error) {
        if (error.name === 'TimeoutError') {
            updateStatus('Connection timeout', false);
            showError('Server is not responding. Retrying...');
        } else if (!navigator.onLine) {
            updateStatus('Offline', false);
            showError('No internet connection');
        } else {
        console.error('Error fetching messages:', error);
        updateStatus('Connection error', false);
        showError('Failed to load messages. Please refresh the page.');
        }
    } finally {
        isLoading = false;
    }
}

/**
 * Updates an existing message.
 * Only works for messages owned by the current user.
 * Uses fetch per requirements (edit is allowed via REST API).
 * @async
 * @function updateMessage
 * @param {number} messageId - The ID of the message to update
 * @param {string} content - The new message content
 * @returns {Promise<void>}
 */
async function updateMessage(messageId, content) {
    if (!content || !content.trim()) {
        showError('Message cannot be empty');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${messageId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ content: content.trim() })
        });

        if (response.status === 401 || response.status === 403) {
            handleSessionExpired();
            return;
        }

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update message');
        }

        // Close modal
        const editModal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
        if (editModal) editModal.hide();

        // Refresh messages immediately
        fetchMessages();

    } catch (error) {
        console.error('Error updating message:', error);
        showError(error.message || 'Failed to update message. Please try again.');
    }
}

/**
 * Handles search input with debouncing.
 * Waits 500ms after user stops typing before searching.
 * @function handleSearchInput
 * @param {Event} e - The input event
 */
function handleSearchInput(e) {
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchSection = document.querySelector('.search-section');

    // Real-time search as user types (debounced)
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
        if (e.target.value.trim()) {
            searchQuery = e.target.value.trim();
            fetchMessages();

            // Show clear button and add active class
            if (clearSearchBtn) {
                clearSearchBtn.style.display = 'block';
            }
            if (e.target) {
                e.target.classList.add('searching');
            }
            if (searchSection) {
                searchSection.classList.add('active');
            }
        } else {
            clearSearch();
        }
    }, 500);
}

/**
 * Handles search button click.
 * @function handleSearch
 */
function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchSection = document.querySelector('.search-section');

    if (searchInput && searchInput.value.trim()) {
        searchQuery = searchInput.value.trim();
        fetchMessages();

        // Visual feedback
        if (clearSearchBtn) {
            clearSearchBtn.style.display = 'block';
        }
        if (searchInput) {
            searchInput.classList.add('searching');
        }
        if (searchSection) {
            searchSection.classList.add('active');
        }
    } else {
        clearSearch();
    }
}

/**
 * Clears the search query and refreshes messages.
 * @function clearSearch
 */
function clearSearch() {
    searchQuery = '';
    lastUpdate = null;


    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchSection = document.querySelector('.search-section');
    const searchResults = document.getElementById('searchResults');

    if (searchInput) {
        searchInput.value = '';
        searchInput.classList.remove('searching');
    }

    if (clearSearchBtn) {
        clearSearchBtn.style.display = 'none';
    }

    if (searchSection) {
        searchSection.classList.remove('active');
    }

    if (searchResults) {
        searchResults.style.display = 'none';
    }

    fetchMessages();
}

/**
 * Opens the edit modal for a specific message.
 * @function handleEditMessage
 * @param {number} messageId - The ID of the message to edit
 */
function handleEditMessage(messageId) {
    // Find the message in the DOM
    const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
    if (!messageElement) return;

    const contentElement = messageElement.querySelector('.message-content');
    if (!contentElement) return;

    const currentContent = contentElement.textContent;

    // Set modal content
    const editContent = document.getElementById('editMessageContent');
    const editId = document.getElementById('editMessageId');

    if (editContent) editContent.value = currentContent;
    if (editId) editId.value = messageId;

    // Show modal
    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    editModal.show();
}

/**
 * Handles save button click in edit modal.
 * Validates input and calls updateMessage.
 * @function handleSaveEdit
 */
function handleSaveEdit() {
    const editId = document.getElementById('editMessageId');
    const editContent = document.getElementById('editMessageContent');

    if (!editId || !editContent) return;

    const messageId = parseInt(editId.value, 10);
    const content = editContent.value;

    if (messageId && content) {
        updateMessage(messageId, content);
    }
}

/**
 * Opens the delete confirmation modal for a specific message.
 * Sets the hidden form field with message ID.
 * @function handleDeleteMessage
 * @param {number} messageId - The ID of the message to delete
 */
function handleDeleteMessage(messageId) {
    // Find the message in the DOM
    const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
    if (!messageElement) return;

    const contentElement = messageElement.querySelector('.message-content');
    if (!contentElement) return;

    const messageContent = contentElement.textContent;

    // Set modal content
    const deleteContent = document.getElementById('deleteMessageContent');
    const deleteIdInput = document.getElementById('deleteMessageId');

    if (deleteContent) {
        deleteContent.textContent = messageContent;
    }

    if (deleteIdInput) {
        deleteIdInput.value = messageId;
    }

    // Show modal
    const deleteModal = document.getElementById('deleteModal');
    const modal = new bootstrap.Modal(deleteModal);
    modal.show();
}

/**
 * Renders all messages to the DOM.
 * @function renderMessages
 * @param {Array<Object>} messages - Array of message objects to render
 */
function renderMessages(messages) {
    const messagesList = document.getElementById('messagesList');
    const searchResults = document.getElementById('searchResults');
    const searchCount = document.getElementById('searchCount');

    if (!messagesList) return;

    if (messages.length === 0) {
        messagesList.innerHTML = searchQuery
            ? '<p class="text-center text-muted">No messages found matching your search.</p>'
            : '<p class="text-center text-muted">No messages yet. Be the first to post!</p>';

        // Hide search results if no results
        if (searchResults) {
            searchResults.style.display = 'none';
        }
        return;
    }

    messagesList.innerHTML = messages.map(message => renderMessage(message)).join('');

    // Show search result count if searching
    if (searchQuery && searchResults && searchCount) {
        searchCount.textContent = messages.length;
        searchResults.style.display = 'block';
    } else if (searchResults) {
        searchResults.style.display = 'none';
    }

    // Attach event listeners to edit/delete buttons
    attachMessageEventListeners();

    // Scroll to the top
    scrollToTop();
}

/**
 * Renders a single message to HTML string.
 * Conditionally shows edit/delete buttons for own messages.
 * @function renderMessage
 * @param {Object} message - The message object to render
 * @param {number} message.id - Message ID
 * @param {string} message.content - Message content
 * @param {number} message.userId - ID of the user who created the message
 * @param {string} message.createdAt - Creation timestamp
 * @param {string} message.updatedAt - Last update timestamp
 * @param {Object} message.User - User object with firstName and lastName
 * @returns {string} HTML string for the message
 */
function renderMessage(message) {
    const isOwnMessage = message.userId === currentUserId;

    // Build action buttons HTML only if it's the user's message
    const actionButtons = isOwnMessage ? `
        <div class="message-actions">
            <button class="btn btn-sm btn-outline-primary edit-btn" data-message-id="${message.id}" title="Edit message">
                ✏️ Edit
            </button>
            <button class="btn btn-sm btn-outline-danger delete-btn" data-message-id="${message.id}" title="Delete message">
                🗑️ Delete
            </button>
        </div>
    ` : '';

    // Get user info (handle both User object and direct properties)
    const user = message.User || message.user || {};
    const firstName = user.firstName || message.firstName || 'Unknown';
    const lastName = user.lastName || message.lastName || 'User';

    return `
        <div class="message-item mb-3 p-3 border rounded ${isOwnMessage ? 'bg-light' : ''}" data-message-id="${message.id}">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <div>
                    <strong>${escapeHtml(capitalize(firstName))} ${escapeHtml(capitalize(lastName))}</strong>
                    <small class="text-muted ms-2">${formatTimestamp(message.createdAt)}</small>
                    ${message.updatedAt && message.updatedAt !== message.createdAt ? '<small class="text-muted ms-1">(edited)</small>' : ''}
                </div>
                ${actionButtons}
            </div>
            <div class="message-content">${escapeHtml(message.content)}</div>
        </div>
    `;
}

/**
 * Attaches event listeners to edit and delete buttons.
 * Called after rendering messages to ensure new buttons are functional.
 * @function attachMessageEventListeners
 */
function attachMessageEventListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const messageId = parseInt(e.target.closest('.edit-btn').dataset.messageId, 10);
            handleEditMessage(messageId);
        });
    });

    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const messageId = parseInt(e.target.closest('.delete-btn').dataset.messageId, 10);
            handleDeleteMessage(messageId);
        });
    });
}

/**
 * Escapes HTML special characters to prevent XSS attacks.
 * @function escapeHtml
 * @param {string} text - Text to escape
 * @returns {string} Escaped HTML string
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Capitalizes the first letter of a string and lowercases the rest.
 * @function capitalize
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Formats a timestamp to a human-readable relative time string.
 * Examples: "Just now", "5 minutes ago", "2 hours ago", "3 days ago"
 * @function formatTimestamp
 * @param {string|Date} timestamp - ISO timestamp string or Date object
 * @returns {string} Formatted time string
 */
function formatTimestamp(timestamp) {
    if (!timestamp) return '';

    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Scrolls the messages container to the top.
 * Used to show the most recent messages since they are in descending order (newest first).
 * Messages are displayed with newest at the top as per backend ordering (createdAt DESC).
 * @function scrollToTop
 */
function scrollToTop() {
    const messagesContainer = document.getElementById('messagesContainer');
    if (messagesContainer) {
        messagesContainer.scrollTop = 0;
    }
}

/**
 * Updates the connection status indicator.
 * @function updateStatus
 * @param {string} text - Status text to display
 * @param {boolean} isConnected - Whether the connection is active
 */
function updateStatus(text, isConnected) {
    const statusText = document.getElementById('statusText');
    const statusIndicator = document.getElementById('statusIndicator');

    if (statusText) statusText.textContent = text;
    if (statusIndicator) {
        statusIndicator.className = 'status-dot ' + (isConnected ? 'status-online' : 'status-offline');
    }
}

/**
 * Shows an error message as a dismissible Bootstrap alert.
 * Auto-hides after 5 seconds.
 * @function showError
 * @param {string} message - Error message to display
 */
function showError(message) {
    // Create or update error alert
    let errorAlert = document.getElementById('chatroomErrorAlert');

    if (!errorAlert) {
        errorAlert = document.createElement('div');
        errorAlert.id = 'chatroomErrorAlert';
        errorAlert.className = 'alert alert-danger alert-dismissible fade show';
        errorAlert.setAttribute('role', 'alert');
        errorAlert.innerHTML = `
            <span id="chatroomErrorText"></span>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        const container = document.querySelector('.container-fluid');
        if (container) {
            container.insertBefore(errorAlert, container.firstChild);
        }
    }

    const errorText = document.getElementById('chatroomErrorText');
    if (errorText) errorText.textContent = message;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (errorAlert) {
            const bsAlert = new bootstrap.Alert(errorAlert);
            bsAlert.close();
        }
    }, 5000);
}

/**
 * Handles session expiration.
 * Shows error message and redirects to login page after 2 seconds.
 * @function handleSessionExpired
 */
function handleSessionExpired() {
    updateStatus('Session expired', false);
    showError('Your session has expired. Redirecting to login...');

    // Stop polling to prevent additional requests
    stopPolling();

    setTimeout(() => {
        window.location.href = '/';
    }, 2000);
}

/**
 * Starts polling for new messages at regular intervals.
 * Polling pauses when loading or searching.
 * @function startPolling
 */
function startPolling() {
    // Clear any existing interval
    stopPolling();

    // Start polling
    pollingInterval = setInterval(() => {
        if (!isLoading && !searchQuery) {
            fetchMessages();
        }
    }, POLLING);
}

/**
 * Stops the polling interval.
 * @function stopPolling
 */
function stopPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
}

/**
 * Handles page visibility changes.
 * Pauses polling when tab is hidden, resumes when visible.
 * @listens visibilitychange
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        stopPolling();
    } else {
        startPolling();
        fetchMessages(); // Refresh immediately when tab becomes visible
    }
});

/**
 * Cleans up polling on page unload.
 * @listens beforeunload
 */
window.addEventListener('beforeunload', () => {
    stopPolling();
});