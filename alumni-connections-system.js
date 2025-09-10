// // js/alumni-connection-system.js
// // Enhanced Alumni Network with Connection System and Database Integration

// class AlumniConnectionSystem {
//     constructor() {
//         this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
//         this.apiBaseUrl = '/api'; // Your backend API base URL
//         this.init();
//     }

//     init() {
//         if (this.currentUser) {
//             this.loadConnectionRequests();
//             this.loadConnections();
//             this.loadMessages();
//             this.setupEventListeners();
//             this.startRealTimeUpdates();
//         }
//     }

//     setupEventListeners() {
//         // Add connection request handlers to existing alumni cards
//         document.addEventListener('click', (e) => {
//             if (e.target.classList.contains('btn-connect')) {
//                 const alumniId = e.target.dataset.alumniId;
//                 this.showConnectionModal(alumniId);
//             }
            
//             if (e.target.classList.contains('btn-accept-connection')) {
//                 const requestId = e.target.dataset.requestId;
//                 this.acceptConnectionRequest(requestId);
//             }
            
//             if (e.target.classList.contains('btn-reject-connection')) {
//                 const requestId = e.target.dataset.requestId;
//                 this.rejectConnectionRequest(requestId);
//             }
            
//             if (e.target.classList.contains('btn-message')) {
//                 const alumniId = e.target.dataset.alumniId;
//                 this.openChatModal(alumniId);
//             }
//         });

//         // Message input handler
//         document.getElementById('message-input')?.addEventListener('keypress', (e) => {
//             if (e.key === 'Enter') {
//                 this.sendMessage();
//             }
//         });
//     }

//     // Connection Request System
//     async sendConnectionRequest(recipientId, message = '') {
//         try {
//             const response = await fetch(`${this.apiBaseUrl}/connections/request`, {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 },
//                 body: JSON.stringify({
//                     recipient_id: recipientId,
//                     message: message || 'I would like to connect with you on our alumni network.'
//                 })
//             });

//             if (response.ok) {
//                 const result = await response.json();
//                 this.showNotification('Connection request sent successfully!', 'success');
//                 this.updateAlumniCardStatus(recipientId, 'pending');
//                 this.closeModal('connection-modal');
//             } else {
//                 throw new Error('Failed to send connection request');
//             }
//         } catch (error) {
//             console.error('Error sending connection request:', error);
//             this.showNotification('Failed to send connection request', 'error');
//         }
//     }

//     async loadConnectionRequests() {
//         try {
//             const response = await fetch(`${this.apiBaseUrl}/connections/requests/received`, {
//                 headers: {
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 }
//             });

//             if (response.ok) {
//                 const requests = await response.json();
//                 this.displayConnectionRequests(requests);
//                 this.updateConnectionNotificationCount(requests.length);
//             }
//         } catch (error) {
//             console.error('Error loading connection requests:', error);
//         }
//     }

//     displayConnectionRequests(requests) {
//         const container = document.getElementById('connection-requests-container');
//         if (!container) {
//             this.createConnectionRequestsContainer();
//         }

//         const requestsHtml = requests.map(request => `
//             <div class="connection-request-card" id="request-${request.id}">
//                 <div class="request-header">
//                     <div class="alumni-avatar">${this.getInitials(request.sender.name)}</div>
//                     <div class="request-info">
//                         <h4>${request.sender.name}</h4>
//                         <p>${request.sender.position} at ${request.sender.company}</p>
//                         <p class="batch-info">Batch of ${request.sender.batch}</p>
//                     </div>
//                 </div>
//                 <div class="request-message">
//                     <p>"${request.message}"</p>
//                 </div>
//                 <div class="request-actions">
//                     <button class="btn-accept-connection" data-request-id="${request.id}">
//                         Accept
//                     </button>
//                     <button class="btn-reject-connection" data-request-id="${request.id}">
//                         Decline
//                     </button>
//                 </div>
//                 <div class="request-time">
//                     ${this.formatTimeAgo(request.created_at)}
//                 </div>
//             </div>
//         `).join('');

//         document.getElementById('connection-requests-list').innerHTML = requestsHtml;
//     }

//     async acceptConnectionRequest(requestId) {
//         try {
//             const response = await fetch(`${this.apiBaseUrl}/connections/request/${requestId}/accept`, {
//                 method: 'POST',
//                 headers: {
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 }
//             });

//             if (response.ok) {
//                 document.getElementById(`request-${requestId}`).remove();
//                 this.showNotification('Connection request accepted!', 'success');
//                 this.loadConnections(); // Refresh connections
//                 this.updateConnectionNotificationCount(-1);
//             }
//         } catch (error) {
//             console.error('Error accepting connection request:', error);
//             this.showNotification('Failed to accept connection request', 'error');
//         }
//     }

//     async rejectConnectionRequest(requestId) {
//         try {
//             const response = await fetch(`${this.apiBaseUrl}/connections/request/${requestId}/reject`, {
//                 method: 'POST',
//                 headers: {
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 }
//             });

//             if (response.ok) {
//                 document.getElementById(`request-${requestId}`).remove();
//                 this.showNotification('Connection request declined', 'info');
//                 this.updateConnectionNotificationCount(-1);
//             }
//         } catch (error) {
//             console.error('Error rejecting connection request:', error);
//         }
//     }

//     // Load existing connections
//     async loadConnections() {
//         try {
//             const response = await fetch(`${this.apiBaseUrl}/connections`, {
//                 headers: {
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 }
//             });

//             if (response.ok) {
//                 const connections = await response.json();
//                 this.updateConnectionCount(connections.length);
//                 this.updateAlumniCardsWithConnectionStatus(connections);
//             }
//         } catch (error) {
//             console.error('Error loading connections:', error);
//         }
//     }

//     // Messaging System
//     async loadMessages() {
//         try {
//             const response = await fetch(`${this.apiBaseUrl}/messages/conversations`, {
//                 headers: {
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 }
//             });

//             if (response.ok) {
//                 const conversations = await response.json();
//                 this.displayConversations(conversations);
//             }
//         } catch (error) {
//             console.error('Error loading messages:', error);
//         }
//     }

//     async sendMessage() {
//         const messageInput = document.getElementById('message-input');
//         const recipientId = document.getElementById('chat-modal').dataset.recipientId;
//         const messageText = messageInput.value.trim();

//         if (!messageText || !recipientId) return;

//         try {
//             const response = await fetch(`${this.apiBaseUrl}/messages/send`, {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 },
//                 body: JSON.stringify({
//                     recipient_id: recipientId,
//                     message: messageText
//                 })
//             });

//             if (response.ok) {
//                 const message = await response.json();
//                 this.appendMessageToChat(message, true);
//                 messageInput.value = '';
//                 this.scrollChatToBottom();
//             }
//         } catch (error) {
//             console.error('Error sending message:', error);
//             this.showNotification('Failed to send message', 'error');
//         }
//     }

//     async loadChatMessages(recipientId) {
//         try {
//             const response = await fetch(`${this.apiBaseUrl}/messages/conversation/${recipientId}`, {
//                 headers: {
//                     'Authorization': `Bearer ${this.currentUser.token}`
//                 }
//             });

//             if (response.ok) {
//                 const messages = await response.json();
//                 this.displayChatMessages(messages);
//             }
//         } catch (error) {
//             console.error('Error loading chat messages:', error);
//         }
//     }

//     // UI Helper Methods
//     showConnectionModal(alumniId) {
//         // Create or show connection modal
//         if (!document.getElementById('connection-modal')) {
//             this.createConnectionModal();
//         }
        
//         document.getElementById('connection-modal').style.display = 'block';
//         document.getElementById('connection-modal').dataset.alumniId = alumniId;
        
//         // Set default message
//         document.getElementById('connection-message').value = 
//             'Hi! I would like to connect with you on our alumni network.';
//     }

//     createConnectionModal() {
//         const modal = document.createElement('div');
//         modal.id = 'connection-modal';
//         modal.className = 'modal';
//         modal.innerHTML = `
//             <div class="modal-content">
//                 <div class="modal-header">
//                     <h3>Send Connection Request</h3>
//                     <button class="close-btn" onclick="alumniConnectionSystem.closeModal('connection-modal')">&times;</button>
//                 </div>
//                 <div class="modal-body">
//                     <p>Add a personal note to your connection request:</p>
//                     <textarea id="connection-message" 
//                               placeholder="Hi! I would like to connect with you on our alumni network."
//                               rows="4"
//                               maxlength="500"></textarea>
//                     <div class="char-count">
//                         <span id="message-char-count">0</span>/500 characters
//                     </div>
//                 </div>
//                 <div class="modal-actions">
//                     <button class="btn-cancel" onclick="alumniConnectionSystem.closeModal('connection-modal')">
//                         Cancel
//                     </button>
//                     <button class="btn-send" onclick="alumniConnectionSystem.confirmConnectionRequest()">
//                         Send Request
//                     </button>
//                 </div>
//             </div>
//         `;
//         document.body.appendChild(modal);
//     }

//     async confirmConnectionRequest() {
//         const alumniId = document.getElementById('connection-modal').dataset.alumniId;
//         const message = document.getElementById('connection-message').value;
//         await this.sendConnectionRequest(alumniId, message);
//     }

//     openChatModal(alumniId) {
//         if (!document.getElementById('chat-modal')) {
//             this.createChatModal();
//         }
        
//         document.getElementById('chat-modal').style.display = 'block';
//         document.getElementById('chat-modal').dataset.recipientId = alumniId;
        
//         this.loadChatMessages(alumniId);
//         this.updateChatHeader(alumniId);
//     }

//     createChatModal() {
//         const modal = document.createElement('div');
//         modal.id = 'chat-modal';
//         modal.className = 'modal chat-modal';
//         modal.innerHTML = `
//             <div class="modal-content chat-content">
//                 <div class="chat-header">
//                     <div class="chat-user-info">
//                         <div class="chat-avatar" id="chat-avatar"></div>
//                         <div>
//                             <h4 id="chat-user-name"></h4>
//                             <span id="chat-user-status">Online</span>
//                         </div>
//                     </div>
//                     <button class="close-btn" onclick="alumniConnectionSystem.closeModal('chat-modal')">&times;</button>
//                 </div>
//                 <div class="chat-messages" id="chat-messages-container">
//                     <!-- Messages will be loaded here -->
//                 </div>
//                 <div class="chat-input-container">
//                     <input type="text" 
//                            id="message-input" 
//                            placeholder="Type your message..." 
//                            autocomplete="off">
//                     <button onclick="alumniConnectionSystem.sendMessage()" class="send-btn">
//                         Send
//                     </button>
//                 </div>
//             </div>
//         `;
//         document.body.appendChild(modal);
//     }

//     createConnectionRequestsContainer() {
//         // Add to your existing dashboard or create a notifications panel
//         const container = document.createElement('div');
//         container.id = 'connection-requests-container';
//         container.className = 'dashboard-card';
//         container.innerHTML = `
//             <div class="card-header">
//                 <div class="card-icon">🤝</div>
//                 <div>
//                     <div class="card-title">Connection Requests</div>
//                     <div class="card-subtitle">Pending connection requests</div>
//                 </div>
//                 <div class="notification-badge" id="connection-notification-badge">0</div>
//             </div>
//             <div id="connection-requests-list">
//                 <!-- Requests will be loaded here -->
//             </div>
//         `;
        
//         // Add to dashboard grid
//         document.querySelector('.dashboard-grid').appendChild(container);
//     }

//     // Update existing alumni cards with connection functionality
//     enhanceAlumniCards() {
//         const alumniCards = document.querySelectorAll('.alumni-card');
        
//         alumniCards.forEach((card, index) => {
//             const alumniId = card.dataset.alumniId || (index + 1);
//             card.dataset.alumniId = alumniId;
            
//             // Add connection buttons if not exists
//             let actionsDiv = card.querySelector('.alumni-actions');
//             if (!actionsDiv) {
//                 actionsDiv = document.createElement('div');
//                 actionsDiv.className = 'alumni-actions';
//                 card.appendChild(actionsDiv);
//             }
            
//             // Update buttons based on connection status
//             this.updateAlumniCardButtons(card, alumniId);
//         });
//     }

//     updateAlumniCardButtons(card, alumniId) {
//         const actionsDiv = card.querySelector('.alumni-actions');
//         const connectionStatus = this.getConnectionStatus(alumniId);
        
//         let buttonsHtml = '';
        
//         switch (connectionStatus) {
//             case 'connected':
//                 buttonsHtml = `
//                     <button class="btn-message" data-alumni-id="${alumniId}">
//                         💬 Message
//                     </button>
//                     <button class="btn-view-profile" data-alumni-id="${alumniId}">
//                         👤 View Profile
//                     </button>
//                 `;
//                 break;
//             case 'pending':
//                 buttonsHtml = `
//                     <button class="btn-pending" disabled>
//                         ⏳ Request Sent
//                     </button>
//                     <button class="btn-view-profile" data-alumni-id="${alumniId}">
//                         👤 View Profile
//                     </button>
//                 `;
//                 break;
//             default:
//                 buttonsHtml = `
//                     <button class="btn-connect" data-alumni-id="${alumniId}">
//                         🤝 Connect
//                     </button>
//                     <button class="btn-view-profile" data-alumni-id="${alumniId}">
//                         👤 View Profile
//                     </button>
//                 `;
//         }
        
//         actionsDiv.innerHTML = buttonsHtml;
//     }

//     // Real-time updates using WebSockets or polling
//     startRealTimeUpdates() {
//         // WebSocket implementation for real-time updates
//         if (typeof WebSocket !== 'undefined') {
//             this.setupWebSocket();
//         } else {
//             // Fallback to polling
//             this.setupPolling();
//         }
//     }

//     setupWebSocket() {
//         this.ws = new WebSocket(`wss://yourserver.com/ws/${this.currentUser.id}`);
        
//         this.ws.onmessage = (event) => {
//             const data = JSON.parse(event.data);
            
//             switch (data.type) {
//                 case 'connection_request':
//                     this.loadConnectionRequests();
//                     this.showNotification('New connection request received!', 'info');
//                     break;
//                 case 'connection_accepted':
//                     this.loadConnections();
//                     this.showNotification(`${data.sender_name} accepted your connection request!`, 'success');
//                     break;
//                 case 'new_message':
//                     if (document.getElementById('chat-modal').style.display === 'block') {
//                         this.appendMessageToChat(data.message, false);
//                     }
//                     this.updateConversationsList();
//                     break;
//             }
//         };
//     }

//     setupPolling() {
//         // Poll for updates every 30 seconds
//         setInterval(() => {
//             this.loadConnectionRequests();
//             this.loadMessages();
//         }, 30000);
//     }

//     // Utility methods
//     getInitials(name) {
//         return name.split(' ').map(n => n[0]).join('').toUpperCase();
//     }

//     formatTimeAgo(timestamp) {
//         const now = new Date();
//         const time = new Date(timestamp);
//         const diffInSeconds = Math.floor((now - time) / 1000);
        
//         if (diffInSeconds < 60) return 'just now';
//         if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
//         if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
//         return `${Math.floor(diffInSeconds / 86400)}d ago`;
//     }

//     showNotification(message, type = 'info') {
//         // Implementation for showing notifications
//         const notification = document.createElement('div');
//         notification.className = `notification ${type}`;
//         notification.textContent = message;
//         notification.style.cssText = `
//             position: fixed;
//             top: 20px;
//             right: 20px;
//             padding: 15px 20px;
//             background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
//             color: white;
//             border-radius: 8px;
//             z-index: 1000;
//             animation: slideIn 0.3s ease-out;
//         `;
        
//         document.body.appendChild(notification);
        
//         setTimeout(() => {
//             notification.remove();
//         }, 5000);
//     }

//     closeModal(modalId) {
//         document.getElementById(modalId).style.display = 'none';
//     }

//     updateConnectionNotificationCount(change) {
//         const badge = document.getElementById('connection-notification-badge');
//         if (badge) {
//             const current = parseInt(badge.textContent) || 0;
//             const newCount = typeof change === 'number' ? current + change : change;
//             badge.textContent = Math.max(0, newCount);
//             badge.style.display = newCount > 0 ? 'block' : 'none';
//         }
//     }
// }

// // Initialize the system when DOM is loaded
// document.addEventListener('DOMContentLoaded', function() {
//     window.alumniConnectionSystem = new AlumniConnectionSystem();
    
//     // Enhance existing alumni cards
//     if (window.alumniConnectionSystem.currentUser) {
//         window.alumniConnectionSystem.enhanceAlumniCards();
//     }
// });

// // CSS for connection system (add to your existing style.css)
// const connectionSystemCSS = `
// .connection-request-card {
//     background: white;
//     border-radius: 12px;
//     padding: 20px;
//     margin-bottom: 15px;
//     box-shadow: 0 2px 8px rgba(0,0,0,0.1);
//     border-left: 4px solid #4fc3f7;
// }

// .request-header {
//     display: flex;
//     align-items: center;
//     gap: 15px;
//     margin-bottom: 15px;
// }

// .request-info h4 {
//     margin: 0 0 5px 0;
//     color: #2c3e50;
// }

// .request-message {
//     background: #f8fafc;
//     padding: 12px;
//     border-radius: 8px;
//     margin: 15px 0;
//     font-style: italic;
//     color: #64748b;
// }

// .request-actions {
//     display: flex;
//     gap: 10px;
//     margin-top: 15px;
// }

// .btn-accept-connection {
//     background: #10b981;
//     color: white;
//     border: none;
//     padding: 8px 16px;
//     border-radius: 6px;
//     cursor: pointer;
// }

// .btn-reject-connection {
//     background: #6b7280;
//     color: white;
//     border: none;
//     padding: 8px 16px;
//     border-radius: 6px;
//     cursor: pointer;
// }

// .notification-badge {
//     background: #ef4444;
//     color: white;
//     border-radius: 50%;
//     width: 24px;
//     height: 24px;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     font-size: 0.8rem;
//     font-weight: bold;
// }

// .chat-modal .modal-content {
//     width: 90%;
//     max-width: 600px;
//     height: 70vh;
//     display: flex;
//     flex-direction: column;
// }

// .chat-messages {
//     flex: 1;
//     overflow-y: auto;
//     padding: 20px;
//     background: #f8fafc;
// }

// .chat-input-container {
//     display: flex;
//     gap: 10px;
//     padding: 15px;
//     border-top: 1px solid #e2e8f0;
// }

// .chat-input-container input {
//     flex: 1;
//     padding: 10px;
//     border: 1px solid #e2e8f0;
//     border-radius: 20px;
// }

// .alumni-actions {
//     display: flex;
//     gap: 8px;
//     margin-top: 15px;
// }

// .alumni-actions button {
//     flex: 1;
//     padding: 8px 12px;
//     border: none;
//     border-radius: 6px;
//     font-size: 0.9rem;
//     cursor: pointer;
//     transition: all 0.2s;
// }

// .btn-connect {
//     background: #4fc3f7;
//     color: white;
// }

// .btn-message {
//     background: #10b981;
//     color: white;
// }

// .btn-pending {
//     background: #f59e0b;
//     color: white;
//     opacity: 0.7;
// }

// .btn-view-profile {
//     background: #f8fafc;
//     color: #4fc3f7;
//     border: 1px solid #4fc3f7;
// }
// `;

// // Add CSS to the page
// const style = document.createElement('style');
// style.textContent = connectionSystemCSS;
// document.head.appendChild(style);