// js/enhanced-api-service.js
// Enhanced API service with connection and messaging features

class EnhancedAPIService {
    constructor() {
        this.baseURL = '/api';
        this.token = localStorage.getItem('authToken');
        this.socket = null;
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.initializeWebSocket();
    }

    // Authentication methods
    async login(credentials) {
        try {
            const response = await fetch(`${this.baseURL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials)
            });

            if (response.ok) {
                const data = await response.json();
                this.token = data.token;
                this.currentUser = data.user;
                localStorage.setItem('authToken', this.token);
                localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                this.initializeWebSocket();
                return data;
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    logout() {
        if (this.socket) {
            this.socket.disconnect();
        }
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        window.location.href = '/';
    }

    // WebSocket initialization for real-time features
    initializeWebSocket() {
        if (!this.currentUser || !io) return;

        this.socket = io('/', {
            auth: {
                token: this.token
            }
        });

        this.socket.emit('join', { user_id: this.currentUser.id });

        // Handle real-time events
        this.socket.on('connection_request', (data) => {
            this.handleNewConnectionRequest(data);
        });

        this.socket.on('connection_accepted', (data) => {
            this.handleConnectionAccepted(data);
        });

        this.socket.on('new_message', (data) => {
            this.handleNewMessage(data);
        });
    }

    // Connection request methods
    async sendConnectionRequest(recipientId, message) {
        try {
            const response = await fetch(`${this.baseURL}/connections/request`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({
                    recipient_id: recipientId,
                    message: message
                })
            });

            if (response.ok) {
                return await response.json();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to send connection request');
            }
        } catch (error) {
            console.error('Error sending connection request:', error);
            throw error;
        }
    }

    async getConnectionRequests() {
        try {
            const response = await fetch(`${this.baseURL}/connections/requests/received`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch connection requests');
            }
        } catch (error) {
            console.error('Error getting connection requests:', error);
            throw error;
        }
    }

    async acceptConnectionRequest(requestId) {
        try {
            const response = await fetch(`${this.baseURL}/connections/request/${requestId}/accept`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to accept connection request');
            }
        } catch (error) {
            console.error('Error accepting connection request:', error);
            throw error;
        }
    }

    async rejectConnectionRequest(requestId) {
        try {
            const response = await fetch(`${this.baseURL}/connections/request/${requestId}/reject`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to reject connection request');
            }
        } catch (error) {
            console.error('Error rejecting connection request:', error);
            throw error;
        }
    }

    async getUserConnections() {
        try {
            const response = await fetch(`${this.baseURL}/connections`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch connections');
            }
        } catch (error) {
            console.error('Error getting connections:', error);
            throw error;
        }
    }

    // Messaging methods
    async getUserConversations() {
        try {
            const response = await fetch(`${this.baseURL}/messages/conversations`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch conversations');
            }
        } catch (error) {
            console.error('Error getting conversations:', error);
            throw error;
        }
    }

    async getConversationMessages(otherUserId) {
        try {
            const response = await fetch(`${this.baseURL}/messages/conversation/${otherUserId}`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to fetch messages');
            }
        } catch (error) {
            console.error('Error getting conversation messages:', error);
            throw error;
        }
    }

    async sendMessage(recipientId, message) {
        try {
            const response = await fetch(`${this.baseURL}/messages/send`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({
                    recipient_id: recipientId,
                    message: message
                })
            });

            if (response.ok) {
                return await response.json();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to send message');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    }

    // Alumni search and discovery
    async searchAlumni(filters = {}) {
        try {
            const queryParams = new URLSearchParams();
            
            Object.keys(filters).forEach(key => {
                if (filters[key] && filters[key] !== '') {
                    queryParams.append(key, filters[key]);
                }
            });

            const response = await fetch(`${this.baseURL}/alumni/search?${queryParams}`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to search alumni');
            }
        } catch (error) {
            console.error('Error searching alumni:', error);
            throw error;
        }
    }

    async getAlumniSuggestions() {
        try {
            const response = await fetch(`${this.baseURL}/alumni/suggestions`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to get alumni suggestions');
            }
        } catch (error) {
            console.error('Error getting alumni suggestions:', error);
            throw error;
        }
    }

    // Real-time event handlers
    handleNewConnectionRequest(data) {
        // Update connection requests count
        this.updateConnectionRequestCount(1);
        
        // Show notification
        this.showNotification(
            `New connection request from ${data.sender_name}`,
            'info',
            () => this.showConnectionRequestsModal()
        );

        // Refresh connection requests if modal is open
        if (document.getElementById('connection-requests-modal')?.style.display === 'block') {
            this.loadConnectionRequests();
        }
    }

    handleConnectionAccepted(data) {
        // Show notification
        this.showNotification(
            `${data.accepter_name} accepted your connection request!`,
            'success'
        );

        // Update alumni grid if visible
        if (document.getElementById('alumni-grid')) {
            this.refreshAlumniGrid();
        }
    }

    handleNewMessage(data) {
        // Update conversation list
        if (document.getElementById('conversations-list')) {
            this.refreshConversationsList();
        }

        // If chat is open with sender, add message
        const chatModal = document.getElementById('chat-modal');
        if (chatModal?.style.display === 'block' && 
            chatModal.dataset.recipientId == data.sender_id) {
            this.addMessageToChat(data, false);
        } else {
            // Show notification for new message
            this.showNotification(
                `New message from ${data.sender_name}`,
                'info',
                () => this.openChatModal(data.sender_id)
            );
        }
    }

    // UI Helper methods
    updateConnectionRequestCount(change) {
        const badge = document.getElementById('connection-notification-badge');
        if (badge) {
            const current = parseInt(badge.textContent) || 0;
            const newCount = current + change;
            badge.textContent = Math.max(0, newCount);
            badge.style.display = newCount > 0 ? 'flex' : 'none';
        }

        // Update sidebar notification count
        const sidebarBadge = document.querySelector('.nav-link[data-section="pending"] .notification-badge');
        if (sidebarBadge) {
            const current = parseInt(sidebarBadge.textContent) || 0;
            const newCount = current + change;
            sidebarBadge.textContent = Math.max(0, newCount);
            sidebarBadge.style.display = newCount > 0 ? 'block' : 'none';
        }
    }

    showNotification(message, type = 'info', onClick = null) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-message">${message}</div>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
            </div>
        `;

        if (onClick) {
            notification.style.cursor = 'pointer';
            notification.addEventListener('click', (e) => {
                if (!e.target.classList.contains('notification-close')) {
                    onClick();
                    notification.remove();
                }
            });
        }

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            z-index: 1001;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
            cursor: ${onClick ? 'pointer' : 'default'};
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideOutRight 0.3s ease-out';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    // Utility methods
    getInitials(name) {
        return name.split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }

    formatTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffInSeconds = Math.floor((now - time) / 1000);

        if (diffInSeconds < 60) return 'just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        return time.toLocaleDateString();
    }

    formatTime(timestamp) {
        const time = new Date(timestamp);
        return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
}

// Initialize enhanced API service
window.enhancedAPI = new EnhancedAPIService();

// Enhanced Alumni Network Manager
class EnhancedAlumniManager {
    constructor() {
        this.api = window.enhancedAPI;
        this.currentSection = 'network';
        this.currentChatUser = null;
        this.connections = new Map();
        this.conversations = new Map();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.setupConnectionRequestModal();
        this.setupChatModal();
    }

    setupEventListeners() {
        // Section navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                if (section) {
                    this.switchSection(section);
                }
            });
        });

        // Search and filters
        const searchInput = document.getElementById('alumni-search');
        if (searchInput) {
            searchInput.addEventListener('input', debounce(() => this.performSearch(), 300));
        }

        document.querySelectorAll('.filter-select').forEach(filter => {
            filter.addEventListener('change', () => this.performSearch());
        });

        // Connection request buttons (delegated event handling)
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-connect')) {
                const alumniId = e.target.dataset.alumniId;
                this.showConnectionModal(alumniId);
            } else if (e.target.classList.contains('btn-message')) {
                const alumniId = e.target.dataset.alumniId;
                this.openChatModal(alumniId);
            } else if (e.target.classList.contains('btn-accept-connection')) {
                const requestId = e.target.dataset.requestId;
                this.acceptConnectionRequest(requestId);
            } else if (e.target.classList.contains('btn-reject-connection')) {
                const requestId = e.target.dataset.requestId;
                this.rejectConnectionRequest(requestId);
            }
        });
    }

    async loadInitialData() {
        try {
            // Load connections
            const connections = await this.api.getUserConnections();
            connections.forEach(conn => {
                this.connections.set(conn.id, conn);
            });

            // Load connection requests
            await this.loadConnectionRequests();

            // Load conversations
            const conversations = await this.api.getUserConversations();
            conversations.forEach(conv => {
                this.conversations.set(conv.other_user.id, conv);
            });

            // Initial alumni grid load
            this.performSearch();
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    async performSearch() {
        try {
            const filters = {
                search: document.getElementById('alumni-search')?.value || '',
                industry: document.getElementById('filter-industry')?.value || '',
                batch: document.getElementById('filter-batch')?.value || '',
                page: 1,
                limit: 20
            };

            const result = await this.api.searchAlumni(filters);
            this.renderAlumniGrid(result.alumni);
        } catch (error) {
            console.error('Error searching alumni:', error);
            this.api.showNotification('Error searching alumni', 'error');
        }
    }

    renderAlumniGrid(alumni) {
        const grid = document.getElementById('alumni-grid');
        if (!grid) return;

        if (alumni.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 50px; color: #64748b;">
                    <h3>No alumni found</h3>
                    <p>Try adjusting your search criteria or filters.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = alumni.map(user => `
            <div class="alumni-card" data-alumni-id="${user.id}">
                <div class="connection-status status-${user.connection_status}">
                    ${this.getStatusText(user.connection_status)}
                </div>
                
                <div class="alumni-header">
                    <div class="alumni-avatar">${this.api.getInitials(user.name)}</div>
                    <div class="alumni-info">
                        <div class="alumni-name">${user.name}</div>
                        <div class="alumni-position">${user.position || ''}</div>
                        <div class="alumni-company">${user.company || ''}</div>
                    </div>
                </div>
                
                <div class="alumni-details">
                    <div style="margin-bottom: 8px;">
                        <strong>Batch:</strong> ${user.batch_year || 'N/A'} | 
                        <strong>Industry:</strong> ${user.industry || 'N/A'}
                    </div>
                    ${user.location ? `<div><strong>Location:</strong> ${user.location}</div>` : ''}
                    ${user.bio ? `<div style="margin-top: 8px;">${user.bio}</div>` : ''}
                </div>
                
                <div class="alumni-actions">
                    ${this.getActionButtons(user)}
                </div>
            </div>
        `).join('');
    }

    getStatusText(status) {
        switch (status) {
            case 'connected': return 'Connected';
            case 'pending': return 'Pending';
            default: return '';
        }
    }

    getActionButtons(user) {
        switch (user.connection_status) {
            case 'connected':
                return `
                    <button class="btn-message" data-alumni-id="${user.id}">
                        💬 Message
                    </button>
                    <button class="btn-view-profile" data-alumni-id="${user.id}">
                        👤 Profile
                    </button>
                `;
            case 'pending':
                return `
                    <button class="btn-pending" disabled>
                        ⏳ Request Sent
                    </button>
                    <button class="btn-view-profile" data-alumni-id="${user.id}">
                        👤 Profile
                    </button>
                `;
            default:
                return `
                    <button class="btn-connect" data-alumni-id="${user.id}">
                        🤝 Connect
                    </button>
                    <button class="btn-view-profile" data-alumni-id="${user.id}">
                        👤 Profile
                    </button>
                `;
        }
    }

    async showConnectionModal(alumniId) {
        const modal = document.getElementById('connection-modal');
        const messageTextarea = document.getElementById('connection-message');
        
        modal.style.display = 'block';
        modal.dataset.alumniId = alumniId;
        messageTextarea.value = 'Hi! I would like to connect with you on our alumni network.';
        messageTextarea.focus();
    }

    async sendConnectionRequest() {
        const modal = document.getElementById('connection-modal');
        const alumniId = modal.dataset.alumniId;
        const message = document.getElementById('connection-message').value;

        try {
            await this.api.sendConnectionRequest(parseInt(alumniId), message);
            this.api.showNotification('Connection request sent successfully!', 'success');
            
            // Update the alumni card status
            const card = document.querySelector(`[data-alumni-id="${alumniId}"]`);
            if (card) {
                card.querySelector('.connection-status').textContent = 'Pending';
                card.querySelector('.connection-status').className = 'connection-status status-pending';
                card.querySelector('.alumni-actions').innerHTML = `
                    <button class="btn-pending" disabled>⏳ Request Sent</button>
                    <button class="btn-view-profile" data-alumni-id="${alumniId}">👤 Profile</button>
                `;
            }
            
            this.closeModal('connection-modal');
        } catch (error) {
            this.api.showNotification(error.message, 'error');
        }
    }

    async loadConnectionRequests() {
        try {
            const requests = await this.api.getConnectionRequests();
            this.displayConnectionRequests(requests);
            this.api.updateConnectionRequestCount(requests.length - (this.previousRequestCount || 0));
            this.previousRequestCount = requests.length;
        } catch (error) {
            console.error('Error loading connection requests:', error);
        }
    }

    displayConnectionRequests(requests) {
        let container = document.getElementById('connection-requests-container');
        if (!container) {
            container = this.createConnectionRequestsContainer();
        }

        const requestsList = container.querySelector('#connection-requests-list');
        requestsList.innerHTML = requests.map(request => `
            <div class="connection-request-card" id="request-${request.id}">
                <div class="request-header">
                    <div class="alumni-avatar">${this.api.getInitials(request.sender.name)}</div>
                    <div class="request-info">
                        <h4>${request.sender.name}</h4>
                        <p>${request.sender.position || ''} ${request.sender.company ? `at ${request.sender.company}` : ''}</p>
                        <p class="batch-info">Batch of ${request.sender.batch || 'N/A'}</p>
                    </div>
                </div>
                <div class="request-message">
                    <p>"${request.message}"</p>
                </div>
                <div class="request-actions">
                    <button class="btn-accept-connection" data-request-id="${request.id}">
                        Accept
                    </button>
                    <button class="btn-reject-connection" data-request-id="${request.id}">
                        Decline
                    </button>
                </div>
                <div class="request-time">
                    ${this.api.formatTimeAgo(request.created_at)}
                </div>
            </div>
        `).join('');
    }

    createConnectionRequestsContainer() {
        const container = document.createElement('div');
        container.id = 'connection-requests-container';
        container.className = 'dashboard-card';
        container.innerHTML = `
            <div class="card-header">
                <div class="card-icon">🤝</div>
                <div>
                    <div class="card-title">Connection Requests</div>
                    <div class="card-subtitle">Pending connection requests</div>
                </div>
                <div class="notification-badge" id="connection-notification-badge" style="display: none;">0</div>
            </div>
            <div id="connection-requests-list">
                <!-- Requests will be loaded here -->
            </div>
        `;

        const dashboardGrid = document.querySelector('.dashboard-grid');
        if (dashboardGrid) {
            dashboardGrid.insertBefore(container, dashboardGrid.firstChild);
        }

        return container;
    }

    async acceptConnectionRequest(requestId) {
        try {
            await this.api.acceptConnectionRequest(parseInt(requestId));
            this.api.showNotification('Connection request accepted!', 'success');
            document.getElementById(`request-${requestId}`)?.remove();
            this.api.updateConnectionRequestCount(-1);
            this.performSearch(); // Refresh alumni grid
        } catch (error) {
            this.api.showNotification(error.message, 'error');
        }
    }

    async rejectConnectionRequest(requestId) {
        try {
            await this.api.rejectConnectionRequest(parseInt(requestId));
            this.api.showNotification('Connection request declined', 'info');
            document.getElementById(`request-${requestId}`)?.remove();
            this.api.updateConnectionRequestCount(-1);
        } catch (error) {
            this.api.showNotification(error.message, 'error');
        }
    }

    setupConnectionRequestModal() {
        if (document.getElementById('connection-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'connection-modal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-body">
                    <p>Add a personal note to your connection request:</p>
                    <textarea id="connection-message" 
                              placeholder="Hi! I would like to connect with you on our alumni network."
                              rows="4"
                              maxlength="500"></textarea>
                    <div class="char-count">
                        <span id="message-char-count">0</span>/500 characters
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn-cancel" onclick="alumniManager.closeModal('connection-modal')">
                        Cancel
                    </button>
                    <button class="btn-send" onclick="alumniManager.sendConnectionRequest()">
                        Send Request
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Character counter
        const textarea = modal.querySelector('#connection-message');
        const counter = modal.querySelector('#message-char-count');
        textarea.addEventListener('input', () => {
            counter.textContent = textarea.value.length;
        });
    }

    setupChatModal() {
        if (document.getElementById('chat-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'chat-modal';
        modal.className = 'modal chat-modal';
        modal.innerHTML = `
            <div class="modal-content chat-content">
                <div class="chat-header">
                    <div class="chat-user-info">
                        <div class="chat-avatar" id="chat-avatar"></div>
                        <div>
                            <h4 id="chat-user-name"></h4>
                            <span id="chat-user-status">Online</span>
                        </div>
                    </div>
                    <button class="close-btn" onclick="alumniManager.closeModal('chat-modal')">&times;</button>
                </div>
                <div class="chat-messages" id="chat-messages-container">
                    <!-- Messages will be loaded here -->
                </div>
                <div class="chat-input-container">
                    <input type="text" 
                           id="message-input" 
                           placeholder="Type your message..." 
                           autocomplete="off"
                           onkeypress="if(event.key==='Enter') alumniManager.sendMessage()">
                    <button onclick="alumniManager.sendMessage()" class="send-btn">
                        Send
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    async openChatModal(userId) {
        const modal = document.getElementById('chat-modal');
        modal.style.display = 'block';
        modal.dataset.recipientId = userId;

        // Find user info (from connections or search)
        let userInfo = this.connections.get(parseInt(userId));
        if (!userInfo && this.lastSearchResults) {
            userInfo = this.lastSearchResults.find(u => u.id == userId);
        }

        if (userInfo) {
            document.getElementById('chat-avatar').textContent = this.api.getInitials(userInfo.name);
            document.getElementById('chat-user-name').textContent = userInfo.name;
        }

        await this.loadChatMessages(userId);
    }

    async loadChatMessages(userId) {
        try {
            const messages = await this.api.getConversationMessages(parseInt(userId));
            const container = document.getElementById('chat-messages-container');
            
            container.innerHTML = messages.map(message => `
                <div class="message ${message.is_own ? 'own' : ''}">
                    <div class="message-bubble">
                        ${message.message}
                        <div class="message-time">${this.api.formatTime(message.created_at)}</div>
                    </div>
                </div>
            `).join('');

            container.scrollTop = container.scrollHeight;
        } catch (error) {
            console.error('Error loading chat messages:', error);
            this.api.showNotification('Error loading messages', 'error');
        }
    }

    async sendMessage() {
        const modal = document.getElementById('chat-modal');
        const recipientId = modal.dataset.recipientId;
        const messageInput = document.getElementById('message-input');
        const messageText = messageInput.value.trim();

        if (!messageText) return;

        try {
            const message = await this.api.sendMessage(parseInt(recipientId), messageText);
            this.addMessageToChat(message, true);
            messageInput.value = '';
        } catch (error) {
            this.api.showNotification(error.message, 'error');
        }
    }

    addMessageToChat(message, isOwn) {
        const container = document.getElementById('chat-messages-container');
        const messageElement = document.createElement('div');
        messageElement.className = `message ${isOwn ? 'own' : ''}`;
        messageElement.innerHTML = `
            <div class="message-bubble">
                ${message.message}
                <div class="message-time">${this.api.formatTime(message.created_at)}</div>
            </div>
        `;

        container.appendChild(messageElement);
        container.scrollTop = container.scrollHeight;
    }

    switchSection(section) {
        this.currentSection = section;
        
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        document.querySelector(`[data-section="${section}"]`)?.classList.add('active');

        // Update content based on section
        switch (section) {
            case 'network':
                this.performSearch();
                break;
            case 'connections':
                this.loadConnections();
                break;
            case 'pending':
                this.loadConnectionRequests();
                break;
            case 'suggestions':
                this.loadSuggestions();
                break;
        }
    }

    async loadConnections() {
        try {
            const connections = await this.api.getUserConnections();
            this.renderAlumniGrid(connections);
        } catch (error) {
            console.error('Error loading connections:', error);
        }
    }

    async loadSuggestions() {
        try {
            const suggestions = await this.api.getAlumniSuggestions();
            this.renderAlumniGrid(suggestions);
        } catch (error) {
            console.error('Error loading suggestions:', error);
        }
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
        if (modalId === 'chat-modal') {
            this.currentChatUser = null;
        }
    }
}

// Utility function for debouncing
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

// Initialize the enhanced alumni manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (window.enhancedAPI.currentUser) {
        window.alumniManager = new EnhancedAlumniManager();
    }
});

// CSS for enhanced connection system (add to existing style.css)
const enhancedConnectionCSS = `
/* Enhanced connection request styles */
.connection-request-card {
    background: white;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 15px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    border-left: 4px solid #4fc3f7;
    transition: all 0.3s ease;
}

.connection-request-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.request-header {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 15px;
}

.request-info h4 {
    margin: 0 0 5px 0;
    color: #2c3e50;
    font-size: 1.1rem;
}

.request-info p {
    margin: 2px 0;
    color: #64748b;
    font-size: 0.9rem;
}

.batch-info {
    color: #4fc3f7 !important;
    font-weight: 500;
}

.request-message {
    background: #f8fafc;
    padding: 12px 15px;
    border-radius: 8px;
    margin: 15px 0;
    font-style: italic;
    color: #64748b;
    border-left: 3px solid #4fc3f7;
}

.request-actions {
    display: flex;
    gap: 10px;
    margin-top: 15px;
}

.btn-accept-connection {
    background: #10b981;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
    flex: 1;
}

.btn-accept-connection:hover {
    background: #059669;
    transform: translateY(-1px);
}

.btn-reject-connection {
    background: #6b7280;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
    flex: 1;
}

.btn-reject-connection:hover {
    background: #4b5563;
    transform: translateY(-1px);
}

.request-time {
    text-align: right;
    color: #9ca3af;
    font-size: 0.8rem;
    margin-top: 10px;
}

/* Enhanced chat modal styles */
.chat-modal .modal-content {
    width: 90%;
    max-width: 600px;
    height: 70vh;
    max-height: 700px;
    display: flex;
    flex-direction: column;
    padding: 0;
    border-radius: 20px;
    overflow: hidden;
}

.chat-header {
    background: linear-gradient(45deg, #667eea, #764ba2);
    color: white;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.chat-user-info {
    display: flex;
    align-items: center;
    gap: 15px;
}

.chat-avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: bold;
    font-size: 1.2rem;
}

.chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.message {
    display: flex;
    align-items: flex-start;
    gap: 10px;
}

.message.own {
    flex-direction: row-reverse;
}

.message-bubble {
    max-width: 70%;
    padding: 12px 16px;
    border-radius: 18px;
    font-size: 0.9rem;
    line-height: 1.4;
    position: relative;
}

.message.own .message-bubble {
    background: linear-gradient(45deg, #667eea, #764ba2);
    color: white;
    border-bottom-right-radius: 4px;
}

.message:not(.own) .message-bubble {
    background: white;
    color: #1e293b;
    border: 1px solid #e2e8f0;
    border-bottom-left-radius: 4px;
}

.message-time {
    font-size: 0.75rem;
    opacity: 0.7;
    margin-top: 5px;
    text-align: right;
}

.message:not(.own) .message-time {
    text-align: left;
}

.chat-input-container {
    display: flex;
    gap: 10px;
    padding: 20px;
    border-top: 1px solid #e2e8f0;
    background: white;
}

.chat-input-container input {
    flex: 1;
    padding: 12px 16px;
    border: 1px solid #e2e8f0;
    border-radius: 25px;
    font-size: 0.9rem;
    outline: none;
}

.chat-input-container input:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.send-btn {
    background: linear-gradient(45deg, #667eea, #764ba2);
    color: white;
    border: none;
    padding: 12px 20px;
    border-radius: 25px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
}

.send-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* Enhanced notification styles */
.notification {
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.12);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.1);
}

.notification-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
}

.notification-close {
    background: rgba(255,255,255,0.2);
    border: none;
    color: white;
    border-radius: 50%;
    width: 24px;
    height: 24px;
    cursor: pointer;
    font-size: 16px;
    line-height: 1;
}

/* Enhanced alumni card actions */
.alumni-actions {
    display: flex;
    gap: 8px;
    margin-top: 15px;
}

.alumni-actions button {
    flex: 1;
    padding: 10px 12px;
    border: none;
    border-radius: 8px;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.3s;
    font-weight: 500;
}

.btn-connect {
    background: linear-gradient(45deg, #4fc3f7, #29b6f6);
    color: white;
}

.btn-connect:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(79, 195, 247, 0.3);
}

.btn-message {
    background: linear-gradient(45deg, #10b981, #059669);
    color: white;
}

.btn-message:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.btn-pending {
    background: #f59e0b;
    color: white;
    opacity: 0.8;
    cursor: not-allowed;
}

.btn-view-profile {
    background: white;
    color: #4fc3f7;
    border: 1px solid #4fc3f7;
}

.btn-view-profile:hover {
    background: #4fc3f7;
    color: white;
    transform: translateY(-1px);
}

/* Notification badge */
.notification-badge {
    background: #ef4444;
    color: white;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: bold;
    position: absolute;
    top: -8px;
    right: -8px;
}

/* Animation keyframes */
@keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}

@keyframes slideOutRight {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
}

@media (max-width: 768px) {
    .chat-modal .modal-content {
        width: 95%;
        height: 80vh;
    }
    
    .alumni-actions {
        flex-direction: column;
    }
    
    .request-actions {
        flex-direction: column;
    }
}
`;

// Add enhanced CSS to the page
const enhancedStyle = document.createElement('style');
enhancedStyle.textContent = enhancedConnectionCSS;
document.head.appendChild(enhancedStyle);