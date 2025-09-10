// js/enhanced-alumni-network.js - Add this to your existing JavaScript files

// ===============================
// NETWORKING STATE MANAGEMENT
// ===============================

let networkingState = {
    connections: [],
    conversations: [],
    pendingRequests: [],
    sentRequests: [],
    unreadMessages: 0,
    currentConversation: null,
    currentChatUser: null,
    messagePollInterval: null
};

// ===============================
// CONNECTION MANAGEMENT
// ===============================

async function sendConnectionRequest(userId, message = '') {
    try {
        showNotification('Sending connection request...', 'info');
        
        const response = await apiCall('/api/connections/send', 'POST', {
            recipient_id: userId,
            message: message
        });
        
        if (response.success) {
            showNotification('Connection request sent successfully!', 'success');
            
            // Update UI to show request sent
            updateConnectionButtonUI(userId, 'request_sent');
            
            // Update networking stats
            loadNetworkingStats();
            
            return true;
        } else {
            showNotification(response.message || 'Failed to send connection request', 'error');
            return false;
        }
    } catch (error) {
        console.error('Send connection request error:', error);
        showNotification('Failed to send connection request. Please try again.', 'error');
        return false;
    }
}

async function respondToConnectionRequest(connectionId, action) {
    try {
        const response = await apiCall('/api/connections/respond', 'POST', {
            connection_id: connectionId,
            action: action
        });
        
        if (response.success) {
            const message = action === 'accept' ? 
                'Connection request accepted!' : 
                'Connection request declined';
            
            showNotification(message, 'success');
            
            // Refresh connection requests
            loadConnectionRequests();
            loadNetworkingStats();
            
            return true;
        } else {
            showNotification(response.message || 'Failed to respond to request', 'error');
            return false;
        }
    } catch (error) {
        console.error('Respond to connection request error:', error);
        showNotification('Failed to respond to request. Please try again.', 'error');
        return false;
    }
}

async function loadConnections(type = 'accepted', page = 1, search = '') {
    try {
        const params = new URLSearchParams({
            type: type,
            page: page.toString(),
            limit: '20'
        });
        
        if (search) {
            params.append('search', search);
        }
        
        const response = await apiCall(`/api/connections?${params.toString()}`);
        
        if (response.success) {
            if (type === 'accepted') {
                networkingState.connections = response.connections;
            } else if (type === 'pending') {
                networkingState.pendingRequests = response.connections;
            } else if (type === 'sent') {
                networkingState.sentRequests = response.connections;
            }
            
            return response;
        }
        
        return null;
    } catch (error) {
        console.error('Load connections error:', error);
        return null;
    }
}

async function getConnectionStatus(userId) {
    try {
        const response = await apiCall(`/api/connections/${userId}/status`);
        return response.success ? response.status : 'not_connected';
    } catch (error) {
        console.error('Get connection status error:', error);
        return 'not_connected';
    }
}

// ===============================
// MESSAGING SYSTEM
// ===============================

async function sendMessage(recipientId, content) {
    try {
        const response = await apiCall('/api/messages/send', 'POST', {
            recipient_id: recipientId,
            content: content
        });
        
        if (response.success) {
            // Add message to current conversation
            if (networkingState.currentConversation && 
                networkingState.currentChatUser.id === recipientId) {
                displayNewMessage(response.message_data);
            }
            
            // Clear message input
            const messageInput = document.getElementById('message-input');
            if (messageInput) {
                messageInput.value = '';
            }
            
            return true;
        } else {
            showNotification(response.message || 'Failed to send message', 'error');
            return false;
        }
    } catch (error) {
        console.error('Send message error:', error);
        showNotification('Failed to send message. Please try again.', 'error');
        return false;
    }
}

async function loadConversations() {
    try {
        const response = await apiCall('/api/messages/conversations');
        
        if (response.success) {
            networkingState.conversations = response.conversations;
            displayConversationList();
            return response.conversations;
        }
        
        return [];
    } catch (error) {
        console.error('Load conversations error:', error);
        return [];
    }
}

async function loadMessages(userId, page = 1) {
    try {
        const response = await apiCall(`/api/messages/${userId}?page=${page}&limit=50`);
        
        if (response.success) {
            return response.messages;
        }
        
        return [];
    } catch (error) {
        console.error('Load messages error:', error);
        return [];
    }
}

async function loadUnreadMessageCount() {
    try {
        const response = await apiCall('/api/messages/unread-count');
        
        if (response.success) {
            networkingState.unreadMessages = response.unread_count;
            updateUnreadBadge();
            return response.unread_count;
        }
        
        return 0;
    } catch (error) {
        console.error('Load unread count error:', error);
        return 0;
    }
}

// ===============================
// UI ENHANCEMENT FUNCTIONS
// ===============================

function updateConnectionButtonUI(userId, status) {
    const buttons = document.querySelectorAll(`[data-user-id="${userId}"]`);
    
    buttons.forEach(button => {
        switch (status) {
            case 'not_connected':
                button.innerHTML = '<i class="connect-icon">🤝</i> Connect';
                button.className = 'connect-btn';
                button.onclick = () => showConnectionRequestModal(userId);
                break;
                
            case 'request_sent':
                button.innerHTML = '<i class="pending-icon">⏳</i> Request Sent';
                button.className = 'connect-btn sent';
                button.disabled = true;
                break;
                
            case 'request_received':
                button.innerHTML = '<i class="received-icon">📩</i> Respond';
                button.className = 'connect-btn received';
                button.onclick = () => showConnectionResponseModal(userId);
                break;
                
            case 'connected':
                button.innerHTML = '<i class="message-icon">💬</i> Message';
                button.className = 'message-btn';
                button.onclick = () => openChatWithUser(userId);
                break;
        }
    });
}

function renderAlumniCardEnhanced(alumni) {
    const connectionButton = getConnectionButtonHTML(alumni.id, alumni.connection_status);
    
    return `
        <div class="alumni-card enhanced" data-alumni-id="${alumni.id}">
            <div class="alumni-card-header">
                <div class="alumni-avatar">${getInitials(alumni.full_name)}</div>
                <div class="connection-status-indicator ${alumni.connection_status}"></div>
            </div>
            
            <div class="alumni-card-body">
                <h3 class="alumni-name">${escapeHtml(alumni.full_name)}</h3>
                <p class="alumni-position">${escapeHtml(alumni.position)}</p>
                <p class="alumni-company">${escapeHtml(alumni.company)}</p>
                
                <div class="alumni-details">
                    <div class="detail-item">
                        <span class="detail-icon">🎓</span>
                        <span>Batch ${alumni.batch_year}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">🏢</span>
                        <span>${escapeHtml(alumni.industry)}</span>
                    </div>
                    ${alumni.location ? `
                        <div class="detail-item">
                            <span class="detail-icon">📍</span>
                            <span>${escapeHtml(alumni.location)}</span>
                        </div>
                    ` : ''}
                    ${alumni.experience ? `
                        <div class="detail-item">
                            <span class="detail-icon">⏱️</span>
                            <span>${alumni.experience}</span>
                        </div>
                    ` : ''}
                </div>
                
                ${alumni.bio ? `
                    <div class="alumni-bio">
                        <p>${escapeHtml(alumni.bio.substring(0, 120))${alumni.bio.length > 120 ? '...' : ''}}</p>
                    </div>
                ` : ''}
                
                <div class="profile-completeness">
                    <div class="completeness-bar">
                        <div class="completeness-fill" style="width: ${alumni.profile_completeness}%"></div>
                    </div>
                    <span>${alumni.profile_completeness}% Complete</span>
                </div>
            </div>
            
            <div class="alumni-card-actions">
                ${connectionButton}
                <button class="view-profile-btn" onclick="showAlumniProfile(${alumni.id})">
                    <i class="profile-icon">👤</i> View Profile
                </button>
            </div>
        </div>
    `;
}

function getConnectionButtonHTML(userId, status) {
    switch (status) {
        case 'not_connected':
            return `<button class="connect-btn" data-user-id="${userId}" onclick="showConnectionRequestModal(${userId})">
                        <i class="connect-icon">🤝</i> Connect
                    </button>`;
                    
        case 'request_sent':
            return `<button class="connect-btn sent" data-user-id="${userId}" disabled>
                        <i class="pending-icon">⏳</i> Request Sent
                    </button>`;
                    
        case 'request_received':
            return `<button class="connect-btn received" data-user-id="${userId}" onclick="showConnectionResponseModal(${userId})">
                        <i class="received-icon">📩</i> Respond
                    </button>`;
                    
        case 'connected':
            return `<button class="message-btn" data-user-id="${userId}" onclick="openChatWithUser(${userId})">
                        <i class="message-icon">💬</i> Message
                    </button>`;
                    
        default:
            return `<button class="connect-btn disabled" disabled>
                        <i class="unknown-icon">❓</i> Unknown
                    </button>`;
    }
}

// ===============================
// MODAL FUNCTIONS
// ===============================

function showConnectionRequestModal(userId) {
    const user = findUserById(userId);
    if (!user) return;
    
    const modal = createModal('connection-request-modal', 'Send Connection Request');
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Send Connection Request</h3>
                <button class="modal-close" onclick="closeModal('connection-request-modal')">×</button>
            </div>
            
            <div class="modal-body">
                <div class="connection-request-user">
                    <div class="user-avatar">${getInitials(user.full_name)}</div>
                    <div class="user-info">
                        <h4>${escapeHtml(user.full_name)}</h4>
                        <p>${escapeHtml(user.position)} at ${escapeHtml(user.company)}</p>
                        <p class="batch-info">Batch ${user.batch_year}</p>
                    </div>
                </div>
                
                <div class="connection-message">
                    <label for="connection-message-input">Add a personal message (optional):</label>
                    <textarea id="connection-message-input" 
                              placeholder="Hi ${user.full_name.split(' ')[0]}, I'd like to connect with you on Alumni Meet..."
                              maxlength="500"
                              rows="4"></textarea>
                    <div class="char-counter">
                        <span id="message-char-count">0</span>/500 characters
                    </div>
                </div>
            </div>
            
            <div class="modal-actions">
                <button class="btn-secondary" onclick="closeModal('connection-request-modal')">Cancel</button>
                <button class="btn-primary" onclick="submitConnectionRequest(${userId})">Send Request</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    // Add character counter
    const textarea = document.getElementById('connection-message-input');
    const charCount = document.getElementById('message-char-count');
    
    textarea.addEventListener('input', () => {
        charCount.textContent = textarea.value.length;
    });
    
    textarea.focus();
}

async function submitConnectionRequest(userId) {
    const message = document.getElementById('connection-message-input').value.trim();
    const success = await sendConnectionRequest(userId, message);
    
    if (success) {
        closeModal('connection-request-modal');
    }
}

function showConnectionResponseModal(userId) {
    // Find the connection request
    const request = networkingState.pendingRequests.find(req => req.requester_id === userId);
    if (!request) return;
    
    const modal = createModal('connection-response-modal', 'Connection Request');
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Connection Request</h3>
                <button class="modal-close" onclick="closeModal('connection-response-modal')">×</button>
            </div>
            
            <div class="modal-body">
                <div class="connection-request-user">
                    <div class="user-avatar">${getInitials(request.requester.full_name)}</div>
                    <div class="user-info">
                        <h4>${escapeHtml(request.requester.full_name)}</h4>
                        <p>${escapeHtml(request.requester.position)} at ${escapeHtml(request.requester.company)}</p>
                        <p class="batch-info">Batch ${request.requester.batch_year}</p>
                    </div>
                </div>
                
                ${request.message ? `
                    <div class="connection-message-display">
                        <h5>Personal Message:</h5>
                        <p>${escapeHtml(request.message)}</p>
                    </div>
                ` : ''}
                
                <div class="request-date">
                    <small>Sent ${formatDateTime(request.requested_at)}</small>
                </div>
            </div>
            
            <div class="modal-actions">
                <button class="btn-secondary" onclick="respondToRequest(${request.id}, 'reject')">Decline</button>
                <button class="btn-primary" onclick="respondToRequest(${request.id}, 'accept')">Accept</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

async function respondToRequest(connectionId, action) {
    const success = await respondToConnectionRequest(connectionId, action);
    
    if (success) {
        closeModal('connection-response-modal');
    }
}

// ===============================
// CHAT SYSTEM
// ===============================

function openChatWithUser(userId) {
    const user = findUserById(userId);
    if (!user) return;
    
    networkingState.currentChatUser = user;
    showChatModal(user);
    loadChatMessages(userId);
}

function showChatModal(user) {
    const modal = createModal('chat-modal', `Chat with ${user.full_name}`);
    modal.className = 'modal chat-modal';
    
    modal.innerHTML = `
        <div class="modal-content chat-content">
            <div class="chat-header">
                <div class="chat-user-info">
                    <div class="user-avatar small">${getInitials(user.full_name)}</div>
                    <div>
                        <h4>${escapeHtml(user.full_name)}</h4>
                        <p>${escapeHtml(user.position)} at ${escapeHtml(user.company)}</p>
                    </div>
                </div>
                <button class="modal-close" onclick="closeChatModal()">×</button>
            </div>
            
            <div class="chat-messages" id="chat-messages">
                <div class="loading-messages">
                    <div class="loading-spinner"></div>
                    <p>Loading messages...</p>
                </div>
            </div>
            
            <div class="chat-input-container">
                <div class="chat-input-wrapper">
                    <textarea id="message-input" 
                              placeholder="Type your message..." 
                              maxlength="5000"
                              rows="2"></textarea>
                    <button id="send-message-btn" onclick="sendChatMessage()" disabled>
                        <i class="send-icon">📤</i>
                    </button>
                </div>
                <div class="chat-input-footer">
                    <span class="char-counter">
                        <span id="chat-char-count">0</span>/5000
                    </span>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    // Setup message input
    setupChatInput();
}

function setupChatInput() {
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-message-btn');
    const charCount = document.getElementById('chat-char-count');
    
    messageInput.addEventListener('input', () => {
        const length = messageInput.value.length;
        charCount.textContent = length;
        sendBtn.disabled = length === 0 || length > 5000;
    });
    
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!sendBtn.disabled) {
                sendChatMessage();
            }
        }
    });
    
    messageInput.focus();
}

async function loadChatMessages(userId) {
    try {
        const messages = await loadMessages(userId);
        displayChatMessages(messages);
        scrollToLatestMessage();
    } catch (error) {
        console.error('Failed to load chat messages:', error);
        showChatError('Failed to load messages');
    }
}

function displayChatMessages(messages) {
    const chatContainer = document.getElementById('chat-messages');
    const currentUserId = parseInt(localStorage.getItem('currentUserId'));
    
    if (messages.length === 0) {
        chatContainer.innerHTML = `
            <div class="empty-chat">
                <div class="empty-chat-icon">💬</div>
                <h4>Start the conversation</h4>
                <p>Send your first message to ${networkingState.currentChatUser.full_name}</p>
            </div>
        `;
        return;
    }
    
    chatContainer.innerHTML = messages.map(message => {
        const isOwnMessage = message.sender_id === currentUserId;
        const messageTime = formatDateTime(message.created_at);
        
        return `
            <div class="message ${isOwnMessage ? 'own' : 'other'}">
                <div class="message-content">
                    <div class="message-text">${escapeHtml(message.content)}</div>
                    <div class="message-time">${messageTime}</div>
                </div>
            </div>
        `;
    }).join('');
}

function displayNewMessage(message) {
    const chatContainer = document.getElementById('chat-messages');
    const currentUserId = parseInt(localStorage.getItem('currentUserId'));
    
    // Remove empty state if exists
    const emptyChat = chatContainer.querySelector('.empty-chat');
    if (emptyChat) {
        emptyChat.remove();
    }
    
    const isOwnMessage = message.sender_id === currentUserId;
    const messageTime = formatDateTime(message.created_at);
    
    const messageElement = document.createElement('div');
    messageElement.className = `message ${isOwnMessage ? 'own' : 'other'}`;
    messageElement.innerHTML = `
        <div class="message-content">
            <div class="message-text">${escapeHtml(message.content)}</div>
            <div class="message-time">${messageTime}</div>
        </div>
    `;
    
    chatContainer.appendChild(messageElement);
    scrollToLatestMessage();
}

async function sendChatMessage() {
    const messageInput = document.getElementById('message-input');
    const content = messageInput.value.trim();
    
    if (!content || !networkingState.currentChatUser) return;
    
    const success = await sendMessage(networkingState.currentChatUser.id, content);
    
    if (success) {
        // Message will be displayed via displayNewMessage in the sendMessage function
        scrollToLatestMessage();
    }
}

function scrollToLatestMessage() {
    const chatContainer = document.getElementById('chat-messages');
    if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
}

function closeChatModal() {
    closeModal('chat-modal');
    networkingState.currentChatUser = null;
    
    // Stop any message polling
    if (networkingState.messagePollInterval) {
        clearInterval(networkingState.messagePollInterval);
        networkingState.messagePollInterval = null;
    }
}

// ===============================
// NETWORKING DASHBOARD
// ===============================

function showNetworkingDashboard() {
    const section = document.getElementById('networking-section');
    if (!section) {
        createNetworkingSection();
    }
    
    showSection('networking');
    loadNetworkingData();
}

function createNetworkingSection() {
    const mainContent = document.querySelector('.main-content');
    
    const networkingSection = document.createElement('div');
    networkingSection.id = 'networking-section';
    networkingSection.className = 'hidden';
    
    networkingSection.innerHTML = `
        <div class="networking-dashboard">
            <div class="networking-header">
                <h2>My Network</h2>
                <p>Manage your professional connections and messages</p>
                
                <div class="networking-stats" id="networking-stats">
                    <div class="stat-card">
                        <div class="stat-number" id="total-connections">0</div>
                        <div class="stat-label">Connections</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number" id="pending-requests">0</div>
                        <div class="stat-label">Pending Requests</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number" id="unread-messages">0</div>
                        <div class="stat-label">Unread Messages</div>
                    </div>
                </div>
            </div>
            
            <div class="networking-tabs">
                <button class="networking-tab active" onclick="showNetworkingTab('connections')">
                    My Connections
                </button>
                <button class="networking-tab" onclick="showNetworkingTab('requests')">
                    Requests <span id="request-badge" class="tab-badge">0</span>
                </button>
                <button class="networking-tab" onclick="showNetworkingTab('messages')">
                    Messages <span id="message-badge" class="tab-badge">0</span>
                </button>
            </div>
            
            <div class="networking-content">
                <div id="connections-tab" class="networking-tab-content active">
                    <div class="connections-search">
                        <input type="text" id="connections-search-input" placeholder="Search your connections...">
                    </div>
                    <div class="connections-list" id="connections-list">
                        <!-- Connections will be loaded here -->
                    </div>
                </div>
                
                <div id="requests-tab" class="networking-tab-content">
                    <div class="requests-container">
                        <div class="request-type-tabs">
                            <button class="request-tab active" onclick="showRequestType('received')">
                                Received <span id="received-count">0</span>
                            </button>
                            <button class="request-tab" onclick="showRequestType('sent')">
                                Sent <span id="sent-count">0</span>
                            </button>
                        </div>
                        
                        <div id="received-requests" class="request-list active">
                            <!-- Received requests will be loaded here -->
                        </div>
                        
                        <div id="sent-requests" class="request-list">
                            <!-- Sent requests will be loaded here -->
                        </div>
                    </div>
                </div>
                
                <div id="messages-tab" class="networking-tab-content">
                    <div class="conversations-container">
                        <div class="conversations-header">
                            <h3>Recent Conversations</h3>
                        </div>
                        <div class="conversations-list" id="conversations-list">
                            <!-- Conversations will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    mainContent.appendChild(networkingSection);
    
    // Add to sidebar if not already there
    addNetworkingToSidebar();
}

function addNetworkingToSidebar() {
    const sidebar = document.querySelector('.sidebar-menu');
    const networkingItem = document.querySelector('[onclick="showSection(\'networking\')"]');
    
    if (!networkingItem && sidebar) {
        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#" onclick="showSection('networking')">
                <span class="icon">🤝</span>My Network
                <span id="network-notification-badge" class="notification-badge" style="display: none;">0</span>
            </a>
        `;
        
        // Insert after Alumni Network
        const alumniItem = sidebar.querySelector('[onclick="showSection(\'alumni\')"]')?.parentElement;
        if (alumniItem) {
            alumniItem.after(li);
        } else {
            sidebar.appendChild(li);
        }
    }
}

async function loadNetworkingData() {
    try {
        await Promise.all([
            loadNetworkingStats(),
            loadConnections('accepted'),
            loadConnectionRequests(),
            loadConversations(),
            loadUnreadMessageCount()
        ]);
        
        displayNetworkingData();
    } catch (error) {
        console.error('Failed to load networking data:', error);
    }
}

async function loadNetworkingStats() {
    try {
        const response = await apiCall('/api/connections/stats');
        
        if (response.success) {
            const stats = response.stats;
            
            // Update dashboard stats
            document.getElementById('total-connections').textContent = stats.total_connections;
            document.getElementById('pending-requests').textContent = stats.pending_requests;
            document.getElementById('unread-messages').textContent = stats.unread_messages;
            
            // Update badges
            const requestBadge = document.getElementById('request-badge');
            const messageBadge = document.getElementById('message-badge');
            const networkBadge = document.getElementById('network-notification-badge');
            
            if (requestBadge) {
                requestBadge.textContent = stats.pending_requests;
                requestBadge.style.display = stats.pending_requests > 0 ? 'inline' : 'none';
            }
            
            if (messageBadge) {
                messageBadge.textContent = stats.unread_messages;
                messageBadge.style.display = stats.unread_messages > 0 ? 'inline' : 'none';
            }
            
            if (networkBadge) {
                const totalNotifications = stats.pending_requests + stats.unread_messages;
                networkBadge.textContent = totalNotifications;
                networkBadge.style.display = totalNotifications > 0 ? 'inline' : 'none';
            }
            
            return stats;
        }
        
        return null;
    } catch (error) {
        console.error('Failed to load networking stats:', error);
        return null;
    }
}

async function loadConnectionRequests() {
    try {
        const [received, sent] = await Promise.all([
            loadConnections('pending'),
            loadConnections('sent')
        ]);
        
        displayConnectionRequests(received?.connections || [], sent?.connections || []);
        
        // Update counts
        const receivedCount = document.getElementById('received-count');
        const sentCount = document.getElementById('sent-count');
        
        if (receivedCount) receivedCount.textContent = `(${received?.connections.length || 0})`;
        if (sentCount) sentCount.textContent = `(${sent?.connections.length || 0})`;
        
    } catch (error) {
        console.error('Failed to load connection requests:', error);
    }
}

function displayNetworkingData() {
    displayConnectionsList();
    displayConversationList();
}

function displayConnectionsList() {
    const container = document.getElementById('connections-list');
    if (!container) return;
    
    if (networkingState.connections.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🤝</div>
                <h3>No connections yet</h3>
                <p>Start connecting with fellow alumni to build your professional network</p>
                <button class="btn-primary" onclick="showSection('alumni')">Browse Alumni</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = networkingState.connections.map(connection => {
        const otherUser = connection.requester_id === parseInt(localStorage.getItem('currentUserId')) 
            ? connection.recipient 
            : connection.requester;
            
        return `
            <div class="connection-item">
                <div class="connection-avatar">${getInitials(otherUser.full_name)}</div>
                <div class="connection-info">
                    <h4>${escapeHtml(otherUser.full_name)}</h4>
                    <p>${escapeHtml(otherUser.position)} at ${escapeHtml(otherUser.company)}</p>
                    <span class="batch-info">Batch ${otherUser.batch_year}</span>
                </div>
                <div class="connection-actions">
                    <button class="message-btn small" onclick="openChatWithUser(${otherUser.id})">
                        Message
                    </button>
                    <button class="view-profile-btn small" onclick="showAlumniProfile(${otherUser.id})">
                        View Profile
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function displayConnectionRequests(received, sent) {
    const receivedContainer = document.getElementById('received-requests');
    const sentContainer = document.getElementById('sent-requests');
    
    if (receivedContainer) {
        if (received.length === 0) {
            receivedContainer.innerHTML = `
                <div class="empty-state small">
                    <p>No pending connection requests</p>
                </div>
            `;
        } else {
            receivedContainer.innerHTML = received.map(request => `
                <div class="request-item">
                    <div class="request-avatar">${getInitials(request.requester.full_name)}</div>
                    <div class="request-info">
                        <h4>${escapeHtml(request.requester.full_name)}</h4>
                        <p>${escapeHtml(request.requester.position)} at ${escapeHtml(request.requester.company)}</p>
                        <span class="batch-info">Batch ${request.requester.batch_year}</span>
                        ${request.message ? `
                            <div class="request-message">
                                <small>"${escapeHtml(request.message)}"</small>
                            </div>
                        ` : ''}
                        <div class="request-date">
                            <small>Sent ${formatDateTime(request.requested_at)}</small>
                        </div>
                    </div>
                    <div class="request-actions">
                        <button class="btn-primary small" onclick="respondToRequest(${request.id}, 'accept')">
                            Accept
                        </button>
                        <button class="btn-secondary small" onclick="respondToRequest(${request.id}, 'reject')">
                            Decline
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    if (sentContainer) {
        if (sent.length === 0) {
            sentContainer.innerHTML = `
                <div class="empty-state small">
                    <p>No sent connection requests</p>
                </div>
            `;
        } else {
            sentContainer.innerHTML = sent.map(request => `
                <div class="request-item sent">
                    <div class="request-avatar">${getInitials(request.recipient.full_name)}</div>
                    <div class="request-info">
                        <h4>${escapeHtml(request.recipient.full_name)}</h4>
                        <p>${escapeHtml(request.recipient.position)} at ${escapeHtml(request.recipient.company)}</p>
                        <span class="batch-info">Batch ${request.recipient.batch_year}</span>
                        <div class="request-status">
                            <small>Request sent ${formatDateTime(request.requested_at)}</small>
                        </div>
                    </div>
                    <div class="request-actions">
                        <span class="status-badge pending">Pending</span>
                    </div>
                </div>
            `).join('');
        }
    }
}

function displayConversationList() {
    const container = document.getElementById('conversations-list');
    if (!container) return;
    
    if (networkingState.conversations.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">💬</div>
                <h3>No conversations yet</h3>
                <p>Start messaging your connections to build relationships</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = networkingState.conversations.map(conversation => {
        const hasUnread = conversation.unread_count > 0;
        
        return `
            <div class="conversation-item ${hasUnread ? 'unread' : ''}" onclick="openChatWithUser(${conversation.other_user.id})">
                <div class="conversation-avatar">
                    ${getInitials(conversation.other_user.full_name)}
                    ${hasUnread ? '<div class="unread-indicator"></div>' : ''}
                </div>
                <div class="conversation-info">
                    <div class="conversation-header">
                        <h4>${escapeHtml(conversation.other_user.full_name)}</h4>
                        <span class="conversation-time">${formatDateTime(conversation.last_activity)}</span>
                    </div>
                    <p class="conversation-preview">
                        ${conversation.last_message ? 
                            escapeHtml(conversation.last_message.content.substring(0, 60)) + 
                            (conversation.last_message.content.length > 60 ? '...' : '') :
                            'No messages yet'
                        }
                    </p>
                    <div class="conversation-meta">
                        <span class="position-info">${escapeHtml(conversation.other_user.position)}</span>
                        ${hasUnread ? `<span class="unread-count">${conversation.unread_count}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ===============================
// TAB MANAGEMENT
// ===============================

function showNetworkingTab(tabName) {
    // Remove active class from all tabs
    document.querySelectorAll('.networking-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.networking-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Add active class to selected tab
    event.target.classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Load data for the selected tab if needed
    if (tabName === 'requests') {
        loadConnectionRequests();
    } else if (tabName === 'messages') {
        loadConversations();
    }
}

function showRequestType(type) {
    document.querySelectorAll('.request-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.request-list').forEach(list => {
        list.classList.remove('active');
    });
    
    event.target.classList.add('active');
    document.getElementById(`${type}-requests`).classList.add('active');
}

// ===============================
// UTILITY FUNCTIONS
// ===============================

function findUserById(userId) {
    // Try to find user in current alumni list
    const alumniGrid = document.getElementById('alumni-grid');
    if (alumniGrid) {
        const alumniCard = alumniGrid.querySelector(`[data-alumni-id="${userId}"]`);
        if (alumniCard) {
            // Extract user data from the card (this is a simplified approach)
            const name = alumniCard.querySelector('.alumni-name')?.textContent;
            const position = alumniCard.querySelector('.alumni-position')?.textContent;
            const company = alumniCard.querySelector('.alumni-company')?.textContent;
            
            if (name && position && company) {
                return {
                    id: userId,
                    full_name: name,
                    position: position,
                    company: company,
                    batch_year: 2020 // Default, should be extracted properly
                };
            }
        }
    }
    
    // Try to find in connections
    const connection = networkingState.connections.find(conn => 
        conn.requester_id === userId || conn.recipient_id === userId
    );
    
    if (connection) {
        const currentUserId = parseInt(localStorage.getItem('currentUserId'));
        return connection.requester_id === currentUserId ? connection.recipient : connection.requester;
    }
    
    // Try to find in requests
    const request = [...networkingState.pendingRequests, ...networkingState.sentRequests]
        .find(req => req.requester_id === userId || req.recipient_id === userId);
    
    if (request) {
        const currentUserId = parseInt(localStorage.getItem('currentUserId'));
        return request.requester_id === currentUserId ? request.recipient : request.requester;
    }
    
    return null;
}

function getInitials(name) {
    if (!name) return '??';
    return name.split(' ')
        .map(word => word.charAt(0))
        .join('')
        .toUpperCase()
        .substring(0, 2);
}

function formatDateTime(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    
    return date.toLocaleDateString();
}

function createModal(id, title) {
    // Remove existing modal if it exists
    const existingModal = document.getElementById(id);
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.id = id;
    modal.className = 'modal';
    modal.style.display = 'none';
    
    return modal;
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        modal.remove();
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updateUnreadBadge() {
    const badge = document.getElementById('message-badge');
    if (badge) {
        badge.textContent = networkingState.unreadMessages;
        badge.style.display = networkingState.unreadMessages > 0 ? 'inline' : 'none';
    }
}

function showChatError(message) {
    const chatContainer = document.getElementById('chat-messages');
    if (chatContainer) {
        chatContainer.innerHTML = `
            <div class="chat-error">
                <div class="error-icon">⚠️</div>
                <h4>Error</h4>
                <p>${message}</p>
                <button onclick="loadChatMessages(${networkingState.currentChatUser.id})">
                    Try Again
                </button>
            </div>
        `;
    }
}

// ===============================
// ENHANCED ALUMNI SECTION INTEGRATION
// ===============================

// Override the existing searchAlumni function to include connection status
async function searchAlumniEnhanced() {
    try {
        showLoading('alumni-grid');
        
        const search = document.getElementById('alumni-search')?.value || '';
        const industry = document.getElementById('industry-filter')?.value || '';
        const batch = document.getElementById('batch-filter')?.value || '';
        const location = document.getElementById('location-filter')?.value || '';
        
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (industry) params.append('industry', industry);
        if (batch) params.append('batch', batch);
        if (location) params.append('location', location);
        params.append('page', '1');
        params.append('limit', '12');
        
        const response = await apiCall(`/api/alumni?${params.toString()}`);
        
        if (response.success) {
            displayAlumniResults(response);
            updateAlumniSearchInfo(response);
        } else {
            showError('alumni-grid', 'Failed to load alumni data');
        }
    } catch (error) {
        console.error('Search alumni error:', error);
        showError('alumni-grid', 'Failed to search alumni');
    }
}

function displayAlumniResults(response) {
    const container = document.getElementById('alumni-grid');
    if (!container) return;
    
    if (response.alumni.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">👥</div>
                <h3>No alumni found</h3>
                <p>Try adjusting your search criteria</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = response.alumni.map(alumni => 
        renderAlumniCardEnhanced(alumni)
    ).join('');
}

// Initialize networking features when the page loads
function initializeNetworking() {
    // Check if user is authenticated
    const token = localStorage.getItem('authToken');
    if (!token) return;
    
    // Load initial networking data
    loadUnreadMessageCount();
    
    // Set up periodic updates for unread messages
    setInterval(loadUnreadMessageCount, 30000); // Check every 30 seconds
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeNetworking);
} else {
    initializeNetworking();
}