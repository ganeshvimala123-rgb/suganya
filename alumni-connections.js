// // js/alumni-connections.js - Alumni Connection and Messaging System

// // Global variables for connection management
// let currentConnections = [];
// let pendingRequests = [];
// let sentRequests = [];
// let activeChat = null;
// let chatSocket = null;

// // ===============================
// // CONNECTION MANAGEMENT// js/alumni-connections.js - Alumni Connection and Messaging System

// // Global variables for connection management
// let currentConnections = [];
// let pendingRequests = [];
// let sentRequests = [];
// let activeChat = null;
// let chatSocket = null;

// // ===============================
// // CONNECTION MANAGEMENT
// // ===============================

// async function connectWithAlumni(alumniId, fromModal = false) {
//     try {
//         console.log(`[CONNECTIONS] Sending connection request to alumni ${alumniId}`);
        
//         const response = await window.apiService.sendConnectionRequest(alumniId);
        
//         if (response.success) {
//             showNotification(response.message || 'Connection request sent successfully!');
            
//             // Update UI to show request sent
//             updateConnectionButtonState(alumniId, 'pending');
            
//             if (fromModal) {
//                 updateModalConnectionButton(alumniId, 'pending');
//             }
//         } else {
//             showNotification(response.message || 'Failed to send connection request', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error sending connection request:', error);
//         showNotification('Failed to send connection request: ' + error.message, true);
//     }
// }

// async function acceptConnectionRequest(requestId, alumniId) {
//     try {
//         console.log(`[CONNECTIONS] Accepting connection request ${requestId}`);
        
//         const response = await window.apiService.acceptConnectionRequest(requestId);
        
//         if (response.success) {
//             showNotification('Connection request accepted!');
            
//             // Update UI
//             updateConnectionButtonState(alumniId, 'connected');
//             removeRequestFromPendingList(requestId);
            
//             // Refresh connections list
//             await loadConnections();
//         } else {
//             showNotification(response.message || 'Failed to accept connection request', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error accepting connection request:', error);
//         showNotification('Failed to accept connection request: ' + error.message, true);
//     }
// }

// async function rejectConnectionRequest(requestId) {
//     try {
//         console.log(`[CONNECTIONS] Rejecting connection request ${requestId}`);
        
//         const response = await window.apiService.rejectConnectionRequest(requestId);
        
//         if (response.success) {
//             showNotification('Connection request rejected');
//             removeRequestFromPendingList(requestId);
//         } else {
//             showNotification(response.message || 'Failed to reject connection request', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error rejecting connection request:', error);
//         showNotification('Failed to reject connection request: ' + error.message, true);
//     }
// }

// async function removeConnection(connectionId, alumniId) {
//     if (!confirm('Are you sure you want to remove this connection?')) {
//         return;
//     }
    
//     try {
//         console.log(`[CONNECTIONS] Removing connection ${connectionId}`);
        
//         const response = await window.apiService.removeConnection(connectionId);
        
//         if (response.success) {
//             showNotification('Connection removed successfully');
//             updateConnectionButtonState(alumniId, 'not_connected');
//             await loadConnections();
//         } else {
//             showNotification(response.message || 'Failed to remove connection', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error removing connection:', error);
//         showNotification('Failed to remove connection: ' + error.message, true);
//     }
// }

// // ===============================
// // LOAD AND DISPLAY CONNECTIONS
// // ===============================

// async function loadConnections() {
//     try {
//         console.log('[CONNECTIONS] Loading connections...');
        
//         const [connectionsResponse, requestsResponse] = await Promise.all([
//             window.apiService.getConnections(),
//             window.apiService.getConnectionRequests()
//         ]);
        
//         if (connectionsResponse.success) {
//             currentConnections = connectionsResponse.connections || [];
//             displayConnections(currentConnections);
//         }
        
//         if (requestsResponse.success) {
//             pendingRequests = requestsResponse.pending_requests || [];
//             sentRequests = requestsResponse.sent_requests || [];
//             displayConnectionRequests(pendingRequests);
//             updateConnectionRequestsBadge();
//         }
        
//     } catch (error) {
//         console.error('[CONNECTIONS] Error loading connections:', error);
//         showNotification('Failed to load connections: ' + error.message, true);
//     }
// }

// function displayConnections(connections) {
//     // This will be called when viewing the connections section
//     console.log(`[CONNECTIONS] Displaying ${connections.length} connections`);
// }

// function displayConnectionRequests(requests) {
//     const badge = document.getElementById('connection-requests-badge');
//     if (badge) {
//         badge.textContent = requests.length;
//         badge.style.display = requests.length > 0 ? 'block' : 'none';
//     }
// }

// function updateConnectionRequestsBadge() {
//     const badge = document.getElementById('connection-requests-badge');
//     if (badge && pendingRequests) {
//         const count = pendingRequests.length;
//         badge.textContent = count;
//         badge.style.display = count > 0 ? 'inline-block' : 'none';
//     }
// }

// // ===============================
// // UI UPDATE FUNCTIONS
// // ===============================

// function updateConnectionButtonState(alumniId, state) {
//     const buttons = document.querySelectorAll(`[data-alumni-id="${alumniId}"] .connect-btn`);
    
//     buttons.forEach(button => {
//         switch (state) {
//             case 'pending':
//                 button.textContent = 'Request Sent';
//                 button.disabled = true;
//                 button.style.background = '#95a5a6';
//                 break;
                
//             case 'connected':
//                 button.textContent = 'Message';
//                 button.disabled = false;
//                 button.style.background = '#4caf50';
//                 button.onclick = () => startPrivateChat(alumniId);
//                 break;
                
//             case 'not_connected':
//                 button.textContent = 'Connect';
//                 button.disabled = false;
//                 button.style.background = '#4fc3f7';
//                 button.onclick = () => connectWithAlumni(alumniId);
//                 break;
//         }
//     });
// }

// function updateModalConnectionButton(alumniId, state) {
//     const modal = document.getElementById('alumni-profile-modal');
//     if (!modal) return;
    
//     const connectButton = modal.querySelector('.connect-btn');
//     if (!connectButton) return;
    
//     switch (state) {
//         case 'pending':
//             connectButton.textContent = 'Request Sent';
//             connectButton.disabled = true;
//             connectButton.style.background = '#95a5a6';
//             break;
            
//         case 'connected':
//             connectButton.textContent = 'Send Message';
//             connectButton.disabled = false;
//             connectButton.style.background = '#4caf50';
//             connectButton.onclick = () => {
//                 closeAlumniModal();
//                 startPrivateChat(alumniId);
//             };
//             break;
//     }
// }

// function removeRequestFromPendingList(requestId) {
//     pendingRequests = pendingRequests.filter(req => req.id !== requestId);
//     updateConnectionRequestsBadge();
// }

// // ===============================
// // PRIVATE MESSAGING SYSTEM
// // ===============================

// async function startPrivateChat(alumniId) {
//     try {
//         console.log(`[CHAT] Starting private chat with alumni ${alumniId}`);
        
//         // Get alumni details for chat header
//         const alumniDetails = await getAlumniDetails(alumniId);
        
//         // Create or show chat modal
//         showChatModal(alumniDetails);
        
//         // Load chat history
//         await loadChatHistory(alumniId);
        
//         // Set active chat
//         activeChat = alumniId;
        
//     } catch (error) {
//         console.error('[CHAT] Error starting private chat:', error);
//         showNotification('Failed to start chat: ' + error.message, true);
//     }
// }

// function showChatModal(alumniDetails) {
//     // Remove existing chat modal
//     const existingModal = document.getElementById('chat-modal');
//     if (existingModal) {
//         existingModal.remove();
//     }
    
//     const modal = document.createElement('div');
//     modal.id = 'chat-modal';
//     modal.className = 'modal';
//     modal.style.zIndex = '10000';
    
//     const name = alumniDetails.full_name || 'Alumni';
//     const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
//     modal.innerHTML = `
//         <div class="modal-content" style="width: 500px; height: 600px; display: flex; flex-direction: column; padding: 0;">
//             <!-- Chat Header -->
//             <div style="padding: 20px; border-bottom: 1px solid #e0e0e0; display: flex; align-items: center; justify-content: space-between; background: #f8fafc;">
//                 <div style="display: flex; align-items: center;">
//                     <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 15px;">
//                         ${initials}
//                     </div>
//                     <div>
//                         <h3 style="margin: 0; color: #2c3e50; font-size: 1.1rem;">${name}</h3>
//                         <p style="margin: 0; color: #7f8c8d; font-size: 0.85rem;">${alumniDetails.position || 'Alumni'}</p>
//                     </div>
//                 </div>
//                 <button class="modal-close" onclick="closeChatModal()" style="background: none; border: none; font-size: 1.5rem; color: #666; cursor: pointer;">×</button>
//             </div>
            
//             <!-- Chat Messages Area -->
//             <div id="chat-messages" style="flex: 1; overflow-y: auto; padding: 20px; background: #ffffff;">
//                 <div style="text-align: center; padding: 20px; color: #666;">
//                     <div style="font-size: 2rem; margin-bottom: 10px;">💬</div>
//                     <p>Loading conversation...</p>
//                 </div>
//             </div>
            
//             <!-- Chat Input Area -->
//             <div style="padding: 20px; border-top: 1px solid #e0e0e0; background: #f8fafc;">
//                 <div style="display: flex; gap: 10px; align-items: flex-end;">
//                     <div style="flex: 1;">
//                         <textarea id="chat-message-input" 
//                                   placeholder="Type your message..." 
//                                   style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; resize: none; font-family: inherit; font-size: 0.9rem; max-height: 100px; min-height: 40px;"
//                                   rows="1"></textarea>
//                     </div>
//                     <button onclick="sendChatMessage()" 
//                             id="send-message-btn"
//                             style="padding: 12px 20px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; white-space: nowrap;">
//                         Send
//                     </button>
//                 </div>
//                 <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
//                     <span style="font-size: 0.8rem; color: #666;">Press Enter to send, Shift+Enter for new line</span>
//                     <div id="typing-indicator" style="font-size: 0.8rem; color: #4fc3f7; display: none;">
//                         Alumni is typing...
//                     </div>
//                 </div>
//             </div>
//         </div>
//     `;
    
//     document.body.appendChild(modal);
//     modal.style.display = 'flex';
    
//     // Setup chat input events
//     setupChatInputEvents();
// }

// function setupChatInputEvents() {
//     const messageInput = document.getElementById('chat-message-input');
//     const sendButton = document.getElementById('send-message-btn');
    
//     if (messageInput) {
//         // Auto-resize textarea
//         messageInput.addEventListener('input', function() {
//             this.style.height = 'auto';
//             this.style.height = Math.min(this.scrollHeight, 100) + 'px';
//         });
        
//         // Handle Enter key
//         messageInput.addEventListener('keydown', function(e) {
//             if (e.key === 'Enter' && !e.shiftKey) {
//                 e.preventDefault();
//                 sendChatMessage();
//             }
//         });
        
//         // Focus on input
//         messageInput.focus();
//     }
// }

// async function loadChatHistory(alumniId) {
//     try {
//         console.log(`[CHAT] Loading chat history with alumni ${alumniId}`);
        
//         const response = await window.apiService.getChatHistory(alumniId);
        
//         if (response.success) {
//             displayChatMessages(response.messages || []);
//         } else {
//             displayChatMessages([]);
//         }
        
//     } catch (error) {
//         console.error('[CHAT] Error loading chat history:', error);
//         displayChatMessages([]);
//     }
// }

// function displayChatMessages(messages) {
//     const container = document.getElementById('chat-messages');
//     if (!container) return;
    
//     if (messages.length === 0) {
//         container.innerHTML = `
//             <div style="text-align: center; padding: 40px; color: #666;">
//                 <div style="font-size: 2.5rem; margin-bottom: 15px;">👋</div>
//                 <h4 style="margin: 0 0 10px 0; color: #2c3e50;">Start the Conversation</h4>
//                 <p style="margin: 0; font-size: 0.9rem;">Send a message to connect with your fellow alumni!</p>
//             </div>
//         `;
//         return;
//     }
    
//     container.innerHTML = '';
    
//     messages.forEach(message => {
//         const messageElement = createChatMessageElement(message);
//         container.appendChild(messageElement);
//     });
    
//     // Scroll to bottom
//     container.scrollTop = container.scrollHeight;
// }

// function createChatMessageElement(message) {
//     const div = document.createElement('div');
//     const isOwn = message.sender_id === (window.currentUser?.id || 1);
    
//     div.className = `chat-message ${isOwn ? 'own' : 'other'}`;
//     div.style.cssText = `
//         display: flex;
//         justify-content: ${isOwn ? 'flex-end' : 'flex-start'};
//         margin-bottom: 15px;
//     `;
    
//     const messageTime = new Date(message.created_at).toLocaleTimeString([], {
//         hour: '2-digit',
//         minute: '2-digit'
//     });
    
//     div.innerHTML = `
//         <div style="max-width: 70%; padding: 12px 16px; border-radius: 18px; 
//                     background: ${isOwn ? '#4fc3f7' : '#f1f3f4'}; 
//                     color: ${isOwn ? 'white' : '#2c3e50'};">
//             <p style="margin: 0; line-height: 1.4; font-size: 0.9rem;">${escapeHtml(message.content)}</p>
//             <div style="font-size: 0.75rem; margin-top: 5px; opacity: 0.8; text-align: right;">
//                 ${messageTime}
//             </div>
//         </div>
//     `;
    
//     return div;
// }

// async function sendChatMessage() {
//     const messageInput = document.getElementById('chat-message-input');
//     const sendButton = document.getElementById('send-message-btn');
    
//     if (!messageInput || !activeChat) return;
    
//     const messageContent = messageInput.value.trim();
//     if (!messageContent) return;
    
//     try {
//         // Disable input and button
//         messageInput.disabled = true;
//         sendButton.disabled = true;
//         sendButton.textContent = 'Sending...';
        
//         console.log(`[CHAT] Sending message to alumni ${activeChat}`);
        
//         const response = await window.apiService.sendChatMessage(activeChat, messageContent);
        
//         if (response.success) {
//             // Clear input
//             messageInput.value = '';
//             messageInput.style.height = 'auto';
            
//             // Add message to chat immediately
//             const newMessage = {
//                 id: Date.now(),
//                 sender_id: window.currentUser?.id || 1,
//                 content: messageContent,
//                 created_at: new Date().toISOString()
//             };
            
//             const messageElement = createChatMessageElement(newMessage);
//             const container = document.getElementById('chat-messages');
//             container.appendChild(messageElement);
//             container.scrollTop = container.scrollHeight;
            
//         } else {
//             showNotification(response.message || 'Failed to send message', true);
//         }
        
//     } catch (error) {
//         console.error('[CHAT] Error sending message:', error);
//         showNotification('Failed to send message: ' + error.message, true);
//     } finally {
//         // Re-enable input and button
//         messageInput.disabled = false;
//         sendButton.disabled = false;
//         sendButton.textContent = 'Send';
//         messageInput.focus();
//     }
// }

// function closeChatModal() {
//     const modal = document.getElementById('chat-modal');
//     if (modal) {
//         modal.remove();
//     }
//     activeChat = null;
// }

// // ===============================
// // CONNECTION REQUESTS MODAL
// // ===============================

// function showConnectionRequestsModal() {
//     const modal = document.createElement('div');
//     modal.id = 'connection-requests-modal';
//     modal.className = 'modal';
//     modal.style.zIndex = '10000';
    
//     modal.innerHTML = `
//         <div class="modal-content wide">
//             <button class="modal-close" onclick="closeConnectionRequestsModal()">×</button>
//             <h2 style="margin-bottom: 30px; color: #2c3e50;">Connection Requests</h2>
            
//             <div id="connection-requests-content">
//                 <div style="text-align: center; padding: 40px; color: #666;">
//                     <div style="font-size: 2.5rem; margin-bottom: 15px;">📬</div>
//                     <p>Loading connection requests...</p>
//                 </div>
//             </div>
//         </div>
//     `;
    
//     document.body.appendChild(modal);
//     modal.style.display = 'flex';
    
//     // Load and display requests
//     displayConnectionRequestsInModal();
// }

// function displayConnectionRequestsInModal() {
//     const container = document.getElementById('connection-requests-content');
//     if (!container) return;
    
//     if (!pendingRequests || pendingRequests.length === 0) {
//         container.innerHTML = `
//             <div style="text-align: center; padding: 40px; color: #666;">
//                 <div style="font-size: 2.5rem; margin-bottom: 15px;">📭</div>
//                 <h3 style="color: #2c3e50; margin-bottom: 10px;">No Pending Requests</h3>
//                 <p>You don't have any connection requests at the moment.</p>
//             </div>
//         `;
//         return;
//     }
    
//     container.innerHTML = '';
    
//     pendingRequests.forEach(request => {
//         const requestElement = createConnectionRequestElement(request);
//         container.appendChild(requestElement);
//     });
// }

// function createConnectionRequestElement(request) {
//     const div = document.createElement('div');
//     div.className = 'connection-request-item';
//     div.style.cssText = `
//         display: flex;
//         align-items: center;
//         padding: 20px;
//         border: 1px solid #e0e0e0;
//         border-radius: 12px;
//         margin-bottom: 15px;
//         background: white;
//     `;
    
//     const name = request.sender_name || 'Alumni';
//     const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
//     div.innerHTML = `
//         <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 1.2rem; margin-right: 20px;">
//             ${initials}
//         </div>
        
//         <div style="flex: 1;">
//             <h4 style="margin: 0 0 5px 0; color: #2c3e50; font-size: 1.1rem;">${name}</h4>
//             <p style="margin: 0 0 5px 0; color: #4fc3f7; font-size: 0.9rem;">${request.sender_position || 'Alumni'}</p>
//             <p style="margin: 0; color: #7f8c8d; font-size: 0.85rem;">
//                 ${request.sender_company || 'Company'} • Batch ${request.sender_batch || 'Unknown'}
//             </p>
//             <p style="margin: 8px 0 0 0; color: #95a5a6; font-size: 0.8rem;">
//                 Sent ${new Date(request.created_at).toLocaleDateString()}
//             </p>
//         </div>
        
//         <div style="display: flex; gap: 10px;">
//             <button onclick="acceptConnectionRequest(${request.id}, ${request.sender_id})" 
//                     style="padding: 8px 16px; background: #4caf50; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
//                 Accept
//             </button>
//             <button onclick="rejectConnectionRequest(${request.id})" 
//                     style="padding: 8px 16px; background: #f44336; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
//                 Reject
//             </button>
//         </div>
//     `;
    
//     return div;
// }

// function closeConnectionRequestsModal() {
//     const modal = document.getElementById('connection-requests-modal');
//     if (modal) {
//         modal.remove();
//     }
// }

// // ===============================
// // UTILITY FUNCTIONS
// // ===============================

// async function getAlumniDetails(alumniId) {
//     try {
//         // This would typically make an API call
//         // For now, return mock data
//         return {
//             id: alumniId,
//             full_name: "Alumni Member",
//             position: "Professional",
//             company: "Company",
//             batch_year: "2020"
//         };
//     } catch (error) {
//         console.error('[CONNECTIONS] Error getting alumni details:', error);
//         return {
//             id: alumniId,
//             full_name: "Alumni Member",
//             position: "Professional"
//         };
//     }
// }

// function escapeHtml(text) {
//     const div = document.createElement('div');
//     div.textContent = text;
//     return div.innerHTML;
// }

// function getConnectionStatus(alumniId) {
//     // Check if already connected
//     const isConnected = currentConnections.some(conn => 
//         conn.user_id === alumniId || conn.connected_user_id === alumniId
//     );
//     if (isConnected) return 'connected';
    
//     // Check if request is pending
//     const hasPendingRequest = sentRequests.some(req => req.receiver_id === alumniId);
//     if (hasPendingRequest) return 'pending';
    
//     return 'not_connected';
// }

// // ===============================
// // NOTIFICATION SYSTEM
// // ===============================

// function showNotification(message, isError = false) {
//     // Remove existing notifications
//     const existingNotifications = document.querySelectorAll('.notification');
//     existingNotifications.forEach(notification => notification.remove());
    
//     // Create new notification
//     const notification = document.createElement('div');
//     notification.className = `notification ${isError ? 'error' : 'success'}`;
//     notification.style.cssText = `
//         position: fixed;
//         top: 20px;
//         right: 20px;
//         padding: 15px 20px;
//         border-radius: 8px;
//         color: white;
//         font-weight: 500;
//         font-size: 0.9rem;
//         z-index: 10001;
//         max-width: 350px;
//         box-shadow: 0 4px 12px rgba(0,0,0,0.15);
//         background: ${isError ? '#f44336' : '#4caf50'};
//         transform: translateX(100%);
//         transition: transform 0.3s ease;
//     `;
//     notification.textContent = message;
    
//     // Add to page
//     document.body.appendChild(notification);
    
//     // Animate in
//     setTimeout(() => {
//         notification.style.transform = 'translateX(0)';
//     }, 100);
    
//     // Auto-remove after 4 seconds
//     setTimeout(() => {
//         if (notification.parentElement) {
//             notification.style.transform = 'translateX(100%)';
//             setTimeout(() => {
//                 notification.remove();
//             }, 300);
//         }
//     }, 4000);
// }

// // ===============================
// // GLOBAL EXPORTS AND INITIALIZATION
// // ===============================

// // Export functions to global scope
// window.connectWithAlumni = connectWithAlumni;
// window.acceptConnectionRequest = acceptConnectionRequest;
// window.rejectConnectionRequest = rejectConnectionRequest;
// window.removeConnection = removeConnection;
// window.startPrivateChat = startPrivateChat;
// window.sendChatMessage = sendChatMessage;
// window.closeChatModal = closeChatModal;
// window.showConnectionRequestsModal = showConnectionRequestsModal;
// window.closeConnectionRequestsModal = closeConnectionRequestsModal;
// window.loadConnections = loadConnections;

// // Initialize connections system
// function initializeConnectionSystem() {
//     console.log('[CONNECTIONS] Initializing alumni connection system...');
    
//     // Load initial data
//     if (window.currentUser) {
//         loadConnections();
//     }
    
//     console.log('[CONNECTIONS] Alumni connection system initialized');
// }

// // Auto-initialize when DOM is ready
// document.addEventListener('DOMContentLoaded', function() {
//     setTimeout(() => {
//         if (window.currentUser) {
//             initializeConnectionSystem();
//         }
//     }, 2000);
// });

// console.log('[CONNECTIONS] Alumni connection and messaging system loaded!');
// // ===============================

// async function connectWithAlumni(alumniId, fromModal = false) {
//     try {
//         console.log(`[CONNECTIONS] Sending connection request to alumni ${alumniId}`);
        
//         const response = await window.apiService.sendConnectionRequest(alumniId);
        
//         if (response.success) {
//             showNotification(response.message || 'Connection request sent successfully!');
            
//             // Update UI to show request sent
//             updateConnectionButtonState(alumniId, 'pending');
            
//             if (fromModal) {
//                 updateModalConnectionButton(alumniId, 'pending');
//             }
//         } else {
//             showNotification(response.message || 'Failed to send connection request', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error sending connection request:', error);
//         showNotification('Failed to send connection request: ' + error.message, true);
//     }
// }

// async function acceptConnectionRequest(requestId, alumniId) {
//     try {
//         console.log(`[CONNECTIONS] Accepting connection request ${requestId}`);
        
//         const response = await window.apiService.acceptConnectionRequest(requestId);
        
//         if (response.success) {
//             showNotification('Connection request accepted!');
            
//             // Update UI
//             updateConnectionButtonState(alumniId, 'connected');
//             removeRequestFromPendingList(requestId);
            
//             // Refresh connections list
//             await loadConnections();
//         } else {
//             showNotification(response.message || 'Failed to accept connection request', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error accepting connection request:', error);
//         showNotification('Failed to accept connection request: ' + error.message, true);
//     }
// }

// async function rejectConnectionRequest(requestId) {
//     try {
//         console.log(`[CONNECTIONS] Rejecting connection request ${requestId}`);
        
//         const response = await window.apiService.rejectConnectionRequest(requestId);
        
//         if (response.success) {
//             showNotification('Connection request rejected');
//             removeRequestFromPendingList(requestId);
//         } else {
//             showNotification(response.message || 'Failed to reject connection request', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error rejecting connection request:', error);
//         showNotification('Failed to reject connection request: ' + error.message, true);
//     }
// }

// async function removeConnection(connectionId, alumniId) {
//     if (!confirm('Are you sure you want to remove this connection?')) {
//         return;
//     }
    
//     try {
//         console.log(`[CONNECTIONS] Removing connection ${connectionId}`);
        
//         const response = await window.apiService.removeConnection(connectionId);
        
//         if (response.success) {
//             showNotification('Connection removed successfully');
//             updateConnectionButtonState(alumniId, 'not_connected');
//             await loadConnections();
//         } else {
//             showNotification(response.message || 'Failed to remove connection', true);
//         }
//     } catch (error) {
//         console.error('[CONNECTIONS] Error removing connection:', error);
//         showNotification('Failed to remove connection: ' + error.message, true);
//     }
// }

// // ===============================
// // LOAD AND DISPLAY CONNECTIONS
// // ===============================

// async function loadConnections() {
//     try {
//         console.log('[CONNECTIONS] Loading connections...');
        
//         const [connectionsResponse, requestsResponse] = await Promise.all([
//             window.apiService.getConnections(),
//             window.apiService.getConnectionRequests()
//         ]);
        
//         if (connectionsResponse.success) {
//             currentConnections = connectionsResponse.connections || [];
//             displayConnections(currentConnections);
//         }
        
//         if (requestsResponse.success) {
//             pendingRequests = requestsResponse.pending_requests || [];
//             sentRequests = requestsResponse.sent_requests || [];
//             displayConnectionRequests(pendingRequests);
//             updateConnectionRequestsBadge();
//         }
        
//     } catch (error) {
//         console.error('[CONNECTIONS] Error loading connections:', error);
//         showNotification('Failed to load connections: ' + error.message, true);
//     }
// }

// function displayConnections(connections) {
//     // This will be called when viewing the connections section
//     console.log(`[CONNECTIONS] Displaying ${connections.length} connections`);
// }

// function displayConnectionRequests(requests) {
//     const badge = document.getElementById('connection-requests-badge');
//     if (badge) {
//         badge.textContent = requests.length;
//         badge.style.display = requests.length > 0 ? 'block' : 'none';
//     }
// }

// function updateConnectionRequestsBadge() {
//     const badge = document.getElementById('connection-requests-badge');
//     if (badge && pendingRequests) {
//         const count = pendingRequests.length;
//         badge.textContent = count;
//         badge.style.display = count > 0 ? 'inline-block' : 'none';
//     }
// }

// // ===============================
// // UI UPDATE FUNCTIONS
// // ===============================

// function updateConnectionButtonState(alumniId, state) {
//     const buttons = document.querySelectorAll(`[data-alumni-id="${alumniId}"] .connect-btn`);
    
//     buttons.forEach(button => {
//         switch (state) {
//             case 'pending':
//                 button.textContent = 'Request Sent';
//                 button.disabled = true;
//                 button.style.background = '#95a5a6';
//                 break;
                
//             case 'connected':
//                 button.textContent = 'Message';
//                 button.disabled = false;
//                 button.style.background = '#4caf50';
//                 button.onclick = () => startPrivateChat(alumniId);
//                 break;
                
//             case 'not_connected':
//                 button.textContent = 'Connect';
//                 button.disabled = false;
//                 button.style.background = '#4fc3f7';
//                 button.onclick = () => connectWithAlumni(alumniId);
//                 break;
//         }
//     });
// }

// function updateModalConnectionButton(alumniId, state) {
//     const modal = document.getElementById('alumni-profile-modal');
//     if (!modal) return;
    
//     const connectButton = modal.querySelector('.connect-btn');
//     if (!connectButton) return;
    
//     switch (state) {
//         case 'pending':
//             connectButton.textContent = 'Request Sent';
//             connectButton.disabled = true;
//             connectButton.style.background = '#95a5a6';
//             break;
            
//         case 'connected':
//             connectButton.textContent = 'Send Message';
//             connectButton.disabled = false;
//             connectButton.style.background = '#4caf50';
//             connectButton.onclick = () => {
//                 closeAlumniModal();
//                 startPrivateChat(alumniId);
//             };
//             break;
//     }
// }

// function removeRequestFromPendingList(requestId) {
//     pendingRequests = pendingRequests.filter(req => req.id !== requestId);
//     updateConnectionRequestsBadge();
// }

// // ===============================
// // PRIVATE MESSAGING SYSTEM
// // ===============================

// async function startPrivateChat(alumniId) {
//     try {
//         console.log(`[CHAT] Starting private chat with alumni ${alumniId}`);
        
//         // Get alumni details for chat header
//         const alumniDetails = await getAlumniDetails(alumniId);
        
//         // Create or show chat modal
//         showChatModal(alumniDetails);
        
//         // Load chat history
//         await loadChatHistory(alumniId);
        
//         // Set active chat
//         activeChat = alumniId;
        
//     } catch (error) {
//         console.error('[CHAT] Error starting private chat:', error);
//         showNotification('Failed to start chat: ' + error.message, true);
//     }
// }

// function showChatModal(alumniDetails) {
//     // Remove existing chat modal
//     const existingModal = document.getElementById('chat-modal');
//     if (existingModal) {
//         existingModal.remove();
//     }
    
//     const modal = document.createElement('div');
//     modal.id = 'chat-modal';
//     modal.className = 'modal';
//     modal.style.zIndex = '10000';
    
//     const name = alumniDetails.full_name || 'Alumni';
//     const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
//     modal.innerHTML = `
//         <div class="modal-content" style="width: 500px; height: 600px; display: flex; flex-direction: column; padding: 0;">
//             <!-- Chat Header -->
//             <div style="padding: 20px; border-bottom: 1px solid #e0e0e0; display: flex; align-items: center; justify-content: space-between; background: #f8fafc;">
//                 <div style="display: flex; align-items: center;">
//                     <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 15px;">
//                         ${initials}
//                     </div>
//                     <div>
//                         <h3 style="margin: 0; color: #2c3e50; font-size: 1.1rem;">${name}</h3>
//                         <p style="margin: 0; color: #7f8c8d; font-size: 0.85rem;">${alumniDetails.position || 'Alumni'}</p>
//                     </div>
//                 </div>
//                 <button class="modal-close" onclick="closeChatModal()" style="background: none; border: none; font-size: 1.5rem; color: #666; cursor: pointer;">×</button>
//             </div>
            
//             <!-- Chat Messages Area -->
//             <div id="chat-messages" style="flex: 1; overflow-y: auto; padding: 20px; background: #ffffff;">
//                 <div style="text-align: center; padding: 20px; color: #666;">
//                     <div style="font-size: 2rem; margin-bottom: 10px;">💬</div>
//                     <p>Loading conversation...</p>
//                 </div>
//             </div>
            
//             <!-- Chat Input Area -->
//             <div style="padding: 20px; border-top: 1px solid #e0e0e0; background: #f8fafc;">
//                 <div style="display: flex; gap: 10px; align-items: flex-end;">
//                     <div style="flex: 1;">
//                         <textarea id="chat-message-input" 
//                                   placeholder="Type your message..." 
//                                   style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; resize: none; font-family: inherit; font-size: 0.9rem; max-height: 100px; min-height: 40px;"
//                                   rows="1"></textarea>
//                     </div>
//                     <button onclick="sendChatMessage()" 
//                             id="send-message-btn"
//                             style="padding: 12px 20px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; white-space: nowrap;">
//                         Send
//                     </button>
//                 </div>
//                 <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
//                     <span style="font-size: 0.8rem; color: #666;">Press Enter to send, Shift+Enter for new line</span>
//                     <div id="typing-indicator" style="font-size: 0.8rem; color: #4fc3f7; display: none;">
//                         Alumni is typing...
//                     </div>
//                 </div>
//             </div>
//         </div>
//     `;
    
//     document.body.appendChild(modal);
//     modal.style.display = 'flex';
    
//     // Setup chat input events
//     setupChatInputEvents();
// }

// function setupChatInputEvents() {
//     const messageInput = document.getElementById('chat-message-input');
//     const sendButton = document.getElementById('send-message-btn');
    
//     if (messageInput) {
//         // Auto-resize textarea
//         messageInput.addEventListener('input', function() {
//             this.style.height = 'auto';
//             this.style.height = Math.min(this.scrollHeight, 100) + 'px';
//         });
        
//         // Handle Enter key
//         messageInput.addEventListener('keydown', function(e) {
//             if (e.key === 'Enter' && !e.shiftKey) {
//                 e.preventDefault();
//                 sendChatMessage();
//             }
//         });
        
//         // Focus on input
//         messageInput.focus();
//     }
// }

// async function loadChatHistory(alumniId) {
//     try {
//         console.log(`[CHAT] Loading chat history with alumni ${alumniId}`);
        
//         const response = await window.apiService.getChatHistory(alumniId);
        
//         if (response.success) {
//             displayChatMessages(response.messages || []);
//         } else {
//             displayChatMessages([]);
//         }
        
//     } catch (error) {
//         console.error('[CHAT] Error loading chat history:', error);
//         displayChatMessages([]);
//     }
// }

// function displayChatMessages(messages) {
//     const container = document.getElementById('chat-messages');
//     if (!container) return;
    
//     if (messages.length === 0) {
//         container.innerHTML = `
//             <div style="text-align: center; padding: 40px; color: #666;">
//                 <div style="font-size: 2.5rem; margin-bottom: 15px;">👋</div>
//                 <h4 style="margin: 0 0 10px 0; color: #2c3e50;">Start the Conversation</h4>
//                 <p style="margin: 0; font-size: 0.9rem;">Send a message to connect with your fellow alumni!</p>
//             </div>
//         `;
//         return;
//     }
    
//     container.innerHTML = '';
    
//     messages.forEach(message => {
//         const messageElement = createChatMessageElement(message);
//         container.appendChild(messageElement);
//     });
    
//     // Scroll to bottom
//     container.scrollTop = container.scrollHeight;
// }

// function createChatMessageElement(message) {
//     const div = document.createElement('div');
//     const isOwn = message.sender_id === (window.currentUser?.id || 1);
    
//     div.className = `chat-message ${isOwn ? 'own' : 'other'}`;
//     div.style.cssText = `
//         display: flex;
//         justify-content: ${isOwn ? 'flex-end' : 'flex-start'};
//         margin-bottom: 15px;
//     `;
    
//     const messageTime = new Date(message.created_at).toLocaleTimeString([], {
//         hour: '2-digit',
//         minute: '2-digit'
//     });
    
//     div.innerHTML = `
//         <div style="max-width: 70%; padding: 12px 16px; border-radius: 18px; 
//                     background: ${isOwn ? '#4fc3f7' : '#f1f3f4'}; 
//                     color: ${isOwn ? 'white' : '#2c3e50'};">
//             <p style="margin: 0; line-height: 1.4; font-size: 0.9rem;">${escapeHtml(message.content)}</p>
//             <div style="font-size: 0.75rem; margin-top: 5px; opacity: 0.8; text-align: right;">
//                 ${messageTime}
//             </div>
//         </div>
//     `;
    
//     return div;
// }

// async function sendChatMessage() {
//     const messageInput = document.getElementById('chat-message-input');
//     const sendButton = document.getElementById('send-message-btn');
    
//     if (!messageInput || !activeChat) return;
    
//     const messageContent = messageInput.value.trim();
//     if (!messageContent) return;
    
//     try {
//         // Disable input and button
//         messageInput.disabled = true;
//         sendButton.disabled = true;
//         sendButton.textContent = 'Sending...';
        
//         console.log(`[CHAT] Sending message to alumni ${activeChat}`);
        
//         const response = await window.apiService.sendChatMessage(activeChat, messageContent);
        
//         if (response.success) {
//             // Clear input
//             messageInput.value = '';
//             messageInput.style.height = 'auto';
            
//             // Add message to chat immediately
//             const newMessage = {
//                 id: Date.now(),
//                 sender_id: window.currentUser?.id || 1,
//                 content: messageContent,
//                 created_at: new Date().toISOString()
//             };
            
//             const messageElement = createChatMessageElement(newMessage);
//             const container = document.getElementById('chat-messages');
//             container.appendChild(messageElement);
//             container.scrollTop = container.scrollHeight;
            
//         } else {
//             showNotification(response.message || 'Failed to send message', true);
//         }
        
//     } catch (error) {
//         console.error('[CHAT] Error sending message:', error);
//         showNotification('Failed to send message: ' + error.message, true);
//     } finally {
//         // Re-enable input and button
//         messageInput.disabled = false;
//         sendButton.disabled = false;
//         sendButton.textContent = 'Send';
//         messageInput.focus();
//     }
// }

// function closeChatModal() {
//     const modal = document.getElementById('chat-modal');
//     if (modal) {
//         modal.remove();
//     }
//     activeChat = null;
// }

// // ===============================
// // CONNECTION REQUESTS MODAL
// // ===============================

// function showConnectionRequestsModal() {
//     const modal = document.createElement('div');
//     modal.id = 'connection-requests-modal';
//     modal.className = 'modal';
//     modal.style.zIndex = '10000';
    
//     modal.innerHTML = `
//         <div class="modal-content wide">
//             <button class="modal-close" onclick="closeConnectionRequestsModal()">×</button>
//             <h2 style="margin-bottom: 30px; color: #2c3e50;">Connection Requests</h2>
            
//             <div id="connection-requests-content">
//                 <div style="text-align: center; padding: 40px; color: #666;">
//                     <div style="font-size: 2.5rem; margin-bottom: 15px;">📬</div>
//                     <p>Loading connection requests...</p>
//                 </div>
//             </div>
//         </div>
//     `;
    
//     document.body.appendChild(modal);
//     modal.style.display = 'flex';
    
//     // Load and display requests
//     displayConnectionRequestsInModal();
// }

// function displayConnectionRequestsInModal() {
//     const container = document.getElementById('connection-requests-content');
//     if (!container) return;
    
//     if (!pendingRequests || pendingRequests.length === 0) {
//         container.innerHTML = `
//             <div style="text-align: center; padding: 40px; color: #666;">
//                 <div style="font-size: 2.5rem; margin-bottom: 15px;">📭</div>
//                 <h3 style="color: #2c3e50; margin-bottom: 10px;">No Pending Requests</h3>
//                 <p>You don't have any connection requests at the moment.</p>
//             </div>
//         `;
//         return;
//     }
    
//     container.innerHTML = '';
    
//     pendingRequests.forEach(request => {
//         const requestElement = createConnectionRequestElement(request);
//         container.appendChild(requestElement);
//     });
// }

// function createConnectionRequestElement(request) {
//     const div = document.createElement('div');
//     div.className = 'connection-request-item';
//     div.style.cssText = `
//         display: flex;
//         align-items: center;
//         padding: 20px;
//         border: 1px solid #e0e0e0;
//         border-radius: 12px;
//         margin-bottom: 15px;
//         background: white;
//     `;
    
//     const name = request.sender_name || 'Alumni';
//     const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
//     div.innerHTML = `
//         <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 1.2rem; margin-right: 20px;">
//             ${initials}
//         </div>
        
//         <div style="flex: 1;">
//             <h4 style="margin: 0 0 5px 0; color: #2c3e50; font-size: 1.1rem;">${name}</h4>
//             <p style="margin: 0 0 5px 0; color: #4fc3f7; font-size: 0.9rem;">${request.sender_position || 'Alumni'}</p>
//             <p style="margin: 0; color: #7f8c8d; font-size: 0.85rem;">
//                 ${request.sender_company || 'Company'} • Batch ${request.sender_batch || 'Unknown'}
//             </p>
//             <p style="margin: 8px 0 0 0; color: #95a5a6; font-size: 0.8rem;">
//                 Sent ${new Date(request.created_at).toLocaleDateString()}
//             </p>
//         </div>
        
//         <div style="display: flex; gap: 10px;">
//             <button onclick="acceptConnectionRequest(${request.id}, ${request.sender_id})" 
//                     style="padding: 8px 16px; background: #4caf50; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
//                 Accept
//             </button>
//             <button onclick="rejectConnectionRequest(${request.id})" 
//                     style="padding: 8px 16px; background: #f44336; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
//                 Reject
//             </button>
//         </div>
//     `;
    
//     return div;
// }

// function closeConnectionRequestsModal() {
//     const modal = document.getElementById('connection-requests-modal');
//     if (modal) {
//         modal.remove();
//     }
// }

// // ===============================
// // UTILITY FUNCTIONS
// // ===============================

// async function getAlumniDetails(alumniId) {
//     try {
//         // This would typically make an API call
//         // For now, return mock data
//         return {
//             id: alumniId,
//             full_name: "Alumni Member",
//             position: "Professional",
//             company: "Company",
//             batch_year: "2020"
//         };
//     } catch (error) {
//         console.error('[CONNECTIONS] Error getting alumni details:', error);
//         return {
//             id: alumniId,
//             full_name: "Alumni Member",
//             position: "Professional"
//         };
//     }
// }

// function escapeHtml(text) {
//     const div = document.createElement('div');
//     div.textContent = text;
//     return div.innerHTML;
// }

// function getConnectionStatus(alumniId) {
//     // Check if already connected
//     const isConnected = currentConnections.some(conn => 
//         conn.user_id === alumniId || conn.connected_user_id === alumniId
//     );
//     if (isConnected) return 'connected';
    
//     // Check if request is pending
//     const hasPendingRequest = sentRequests.some(req => req.receiver_id === alumniId);
//     if (hasPendingRequest) return 'pending';
    
//     return 'not_connected';
// }

// // ===============================
// // NOTIFICATION SYSTEM
// // ===============================

// function showNotification(message, isError = false) {
//     // Remove existing notifications
//     const existingNotifications = document.querySelectorAll('.notification');
//     existingNotifications.forEach(notification => notification.remove());
    
//     // Create new notification
//     const notification = document.createElement('div');
//     notification.className = `notification ${isError ? 'error' : 'success'}`;
//     notification.style.cssText = `
//         position: fixed;
//         top: 20px;
//         right: 20px;
//         padding: 15px 20px;
//         border-radius: 8px;
//         color: white;
//         font-weight: 500;
//         font-size: 0.9rem;
//         z-index: 10001;
//         max-width: 350px;
//         box-shadow: 0 4px 12px rgba(0,0,0,0.15);
//         background: ${isError ? '#f44336' : '#4caf50'};
//         transform: translateX(100%);
//         transition: transform 0.3s ease;
//     `;
//     notification.textContent = message;
    
//     // Add to page
//     document.body.appendChild(notification);
    
//     // Animate in
//     setTimeout(() => {
//         notification.style.transform = 'translateX(0)';
//     }, 100);
    
//     // Auto-remove after 4 seconds
//     setTimeout(() => {
//         if (notification.parentElement) {
//             notification.style.transform = 'translateX(100%)';
//             setTimeout(() => {
//                 notification.remove();
//             }, 300);
//         }
//     }, 4000);
// }

// // ===============================
// // GLOBAL EXPORTS AND INITIALIZATION
// // ===============================

// // Export functions to global scope
// window.connectWithAlumni = connectWithAlumni;
// window.acceptConnectionRequest = acceptConnectionRequest;
// window.rejectConnectionRequest = rejectConnectionRequest;
// window.removeConnection = removeConnection;
// window.startPrivateChat = startPrivateChat;
// window.sendChatMessage = sendChatMessage;
// window.closeChatModal = closeChatModal;
// window.showConnectionRequestsModal = showConnectionRequestsModal;
// window.closeConnectionRequestsModal = closeConnectionRequestsModal;
// window.loadConnections = loadConnections;

// // Initialize connections system
// function initializeConnectionSystem() {
//     console.log('[CONNECTIONS] Initializing alumni connection system...');
    
//     // Load initial data
//     if (window.currentUser) {
//         loadConnections();
//     }
    
//     console.log('[CONNECTIONS] Alumni connection system initialized');
// }

// // Auto-initialize when DOM is ready
// document.addEventListener('DOMContentLoaded', function() {
//     setTimeout(() => {
//         if (window.currentUser) {
//             initializeConnectionSystem();
//         }
//     }, 2000);
// });

// console.log('[CONNECTIONS] Alumni connection and messaging system loaded!');