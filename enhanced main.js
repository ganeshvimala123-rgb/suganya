// Enhanced main.js functions - Add these to your existing main.js file

// ===============================
// ENHANCED SECTION SHOWING WITH CONNECTIONS
// ===============================

function showSection(sectionName) {
    console.log(`[MAIN] Showing section: ${sectionName}`);
    
    // Hide all sections
    const sections = document.querySelectorAll('.dashboard-container > main > div[id$="-section"]');
    sections.forEach(section => {
        section.classList.add('hidden');
        section.style.display = 'none';
    });
    
    // Update sidebar active states
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.remove('hidden');
        targetSection.style.display = 'block';
        
        // Mark sidebar link as active
        const sidebarLink = document.querySelector(`a[onclick="showSection('${sectionName}')"]`);
        if (sidebarLink) {
            sidebarLink.classList.add('active');
        }
        
        // Load section-specific data
        loadSectionData(sectionName);
    }
}

function loadSectionData(sectionName) {
    switch (sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'jobs':
            if (typeof loadJobs === 'function') {
                loadJobs();
            }
            break;
        case 'alumni':
            if (typeof loadAlumni === 'function') {
                loadAlumni();
            }
            break;
        case 'business':
            if (typeof loadBusinesses === 'function') {
                loadBusinesses();
            }
            break;
        case 'events':
            if (typeof loadEvents === 'function') {
                loadEvents();
            }
            break;
        case 'connections':
            loadConnectionsSection();
            break;
        case 'messages':
            loadMessagesSection();
            break;
        case 'profile':
            if (typeof loadProfile === 'function') {
                loadProfile();
            }
            break;
    }
}

// ===============================
// CONNECTIONS SECTION FUNCTIONS
// ===============================

async function loadConnectionsSection() {
    console.log('[CONNECTIONS] Loading connections section...');
    
    try {
        // Load connections data
        await loadConnections();
        
        // Update connection stats
        updateConnectionStats();
        
        // Display connections
        displayConnectionsGrid();
        
    } catch (error) {
        console.error('[CONNECTIONS] Error loading connections section:', error);
        showConnectionsError('Failed to load connections data');
    }
}

function displayConnectionsGrid() {
    const container = document.getElementById('connections-grid');
    if (!container) return;
    
    if (!currentConnections || currentConnections.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #7f8c8d;">
                <div style="font-size: 4rem; margin-bottom: 20px;">🤝</div>
                <h3 style="margin-bottom: 10px; color: #2c3e50;">No Connections Yet</h3>
                <p style="margin-bottom: 25px;">Start building your professional network by connecting with fellow alumni!</p>
                <button onclick="showSection('alumni')" style="padding: 12px 24px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem;">
                    Browse Alumni
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    currentConnections.forEach(connection => {
        const connectionCard = createConnectionCard(connection);
        container.appendChild(connectionCard);
    });
}

function createConnectionCard(connection) {
    const card = document.createElement('div');
    card.className = 'connection-card';
    
    const name = connection.connected_user_name || 'Alumni';
    const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
    const connectedDate = new Date(connection.connected_at);
    const timeSince = getTimeSince(connectedDate);
    
    card.innerHTML = `
        <div style="display: flex; align-items: center; margin-bottom: 20px;">
            <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 1.3rem; margin-right: 15px; position: relative;">
                ${initials}
                <div class="online-indicator" style="display: none;"></div>
            </div>
            <div style="flex: 1;">
                <h3 style="margin: 0 0 5px 0; color: #2c3e50; font-size: 1.1rem; font-weight: 600;">
                    ${name}
                </h3>
                <p style="margin: 0 0 3px 0; color: #4fc3f7; font-size: 0.9rem; font-weight: 500;">
                    ${connection.connected_user_position || 'Professional'}
                </p>
                <p style="margin: 0; color: #7f8c8d; font-size: 0.8rem;">
                    ${connection.connected_user_company || 'Company'} • Batch ${connection.connected_user_batch || 'Unknown'}
                </p>
            </div>
        </div>
        
        <div style="margin-bottom: 20px; padding: 15px; background: #f8fafc; border-radius: 10px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 0.85rem;">
                <div>
                    <span style="color: #666; display: block;">Industry:</span>
                    <span style="color: #2c3e50; font-weight: 500;">${connection.connected_user_industry || 'Not specified'}</span>
                </div>
                <div>
                    <span style="color: #666; display: block;">Location:</span>
                    <span style="color: #2c3e50; font-weight: 500;">${connection.connected_user_location || 'Not specified'}</span>
                </div>
            </div>
        </div>
        
        <div style="display: flex; gap: 10px; margin-bottom: 15px;">
            <button onclick="startPrivateChat(${connection.connected_user_id})" 
                    class="message-btn" 
                    style="flex: 1; padding: 10px; font-size: 0.9rem;">
                💬 Message
            </button>
            ${connection.connected_user_linkedin ? `
            <button onclick="window.open('${connection.connected_user_linkedin}', '_blank')" 
                    style="padding: 10px 15px; background: #0077b5; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
                LinkedIn
            </button>
            ` : ''}
            <button onclick="showConnectionActions(${connection.id}, ${connection.connected_user_id})" 
                    style="padding: 10px 15px; background: #f5f5f5; color: #666; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; font-size: 0.9rem;">
                ⋯
            </button>
        </div>
        
        <div style="text-align: center; color: #95a5a6; font-size: 0.8rem; border-top: 1px solid #f0f0f0; padding-top: 15px;">
            Connected ${timeSince}
        </div>
    `;
    
    return card;
}

function updateConnectionStats() {
    // Update total connections count
    const totalElement = document.getElementById('total-connections-count');
    if (totalElement) {
        totalElement.textContent = currentConnections?.length || 0;
    }
    
    // Update pending requests count
    const pendingElement = document.getElementById('pending-requests-count');
    if (pendingElement) {
        pendingElement.textContent = pendingRequests?.length || 0;
    }
    
    // Update recent connections count (this month)
    const recentElement = document.getElementById('recent-connections-count');
    if (recentElement && currentConnections) {
        const thisMonth = new Date();
        thisMonth.setDate(1);
        const recentCount = currentConnections.filter(conn => 
            new Date(conn.connected_at) >= thisMonth
        ).length;
        recentElement.textContent = recentCount;
    }
    
    // Update badge on requests button
    const requestsBadge = document.getElementById('requests-badge');
    if (requestsBadge) {
        const count = pendingRequests?.length || 0;
        if (count > 0) {
            requestsBadge.textContent = count;
            requestsBadge.style.display = 'flex';
            requestsBadge.classList.add('notification-badge');
        } else {
            requestsBadge.style.display = 'none';
        }
    }
}

function showConnectionActions(connectionId, userId) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.zIndex = '10000';
    
    modal.innerHTML = `
        <div class="modal-content" style="width: 300px; padding: 0; border-radius: 12px; overflow: hidden;">
            <div style="padding: 20px; border-bottom: 1px solid #e0e0e0; text-align: center;">
                <h3 style="margin: 0; color: #2c3e50;">Connection Actions</h3>
            </div>
            <div style="padding: 0;">
                <button onclick="startPrivateChat(${userId}); closeModal()" 
                        style="width: 100%; padding: 15px 20px; border: none; background: white; color: #2c3e50; text-align: left; cursor: pointer; font-size: 0.9rem; border-bottom: 1px solid #f0f0f0; transition: background 0.2s;">
                    💬 Send Message
                </button>
                <button onclick="viewAlumniProfile(${userId}); closeModal()" 
                        style="width: 100%; padding: 15px 20px; border: none; background: white; color: #2c3e50; text-align: left; cursor: pointer; font-size: 0.9rem; border-bottom: 1px solid #f0f0f0; transition: background 0.2s;">
                    👤 View Profile
                </button>
                <button onclick="removeConnection(${connectionId}, ${userId}); closeModal()" 
                        style="width: 100%; padding: 15px 20px; border: none; background: white; color: #e74c3c; text-align: left; cursor: pointer; font-size: 0.9rem; transition: background 0.2s;">
                    🗑️ Remove Connection
                </button>
            </div>
            <div style="padding: 15px; text-align: center;">
                <button onclick="closeModal()" 
                        style="padding: 8px 20px; background: #f5f5f5; color: #666; border: none; border-radius: 6px; cursor: pointer;">
                    Cancel
                </button>
            </div>
        </div>
    `;
    
    // Add hover effects
    modal.querySelectorAll('button[style*="background: white"]').forEach(btn => {
        btn.addEventListener('mouseover', () => btn.style.background = '#f8fafc');
        btn.addEventListener('mouseout', () => btn.style.background = 'white');
    });
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    
    // Close modal function
    window.closeModal = function() {
        modal.remove();
    };
}

// ===============================
// MESSAGES SECTION FUNCTIONS
// ===============================

async function loadMessagesSection() {
    console.log('[MESSAGES] Loading messages section...');
    
    try {
        // Load recent conversations
        const response = await window.apiService.getRecentConversations();
        
        if (response.success) {
            displayConversationsList(response.conversations || []);
        } else {
            showMessagesError('Failed to load conversations');
        }
        
    } catch (error) {
        console.error('[MESSAGES] Error loading messages section:', error);
        showMessagesError('Failed to load conversations: ' + error.message);
    }
}

function displayConversationsList(conversations) {
    const container = document.getElementById('conversations-list');
    if (!container) return;
    
    if (conversations.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #7f8c8d;">
                <div style="font-size: 4rem; margin-bottom: 20px;">💬</div>
                <h3 style="margin-bottom: 10px; color: #2c3e50;">No Conversations Yet</h3>
                <p style="margin-bottom: 25px;">Start messaging your connections to begin conversations!</p>
                <button onclick="showSection('connections')" style="padding: 12px 24px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem;">
                    View Connections
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    conversations.forEach(conversation => {
        const conversationElement = createConversationElement(conversation);
        container.appendChild(conversationElement);
    });
}

function createConversationElement(conversation) {
    const div = document.createElement('div');
    div.className = 'conversation-item';
    div.onclick = () => startPrivateChat(conversation.participant_id);
    
    const name = conversation.participant_name || 'Alumni';
    const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
    const lastMessageTime = new Date(conversation.last_message_time);
    const timeAgo = getTimeAgo(lastMessageTime);
    
    div.innerHTML = `
        ${conversation.unread_count > 0 ? '<div class="unread-indicator"></div>' : '<div style="width: 12px;"></div>'}
        
        <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 1.1rem; position: relative;">
            ${initials}
        </div>
        
        <div style="flex: 1; min-width: 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <h4 style="margin: 0; color: #2c3e50; font-size: 1rem; font-weight: 600; truncate;">
                    ${name}
                </h4>
                <span style="color: #95a5a6; font-size: 0.8rem; white-space: nowrap;">
                    ${timeAgo}
                </span>
            </div>
            <p style="margin: 0 0 3px 0; color: #4fc3f7; font-size: 0.85rem; truncate;">
                ${conversation.participant_position || 'Alumni'} at ${conversation.participant_company || 'Company'}
            </p>
            <p style="margin: 0; color: #7f8c8d; font-size: 0.85rem; truncate;">
                ${conversation.last_message || 'No messages yet'}
            </p>
        </div>
        
        ${conversation.unread_count > 0 ? `
        <div style="background: #4caf50; color: white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: bold;">
            ${conversation.unread_count}
        </div>
        ` : ''}
    `;
    
    return div;
}

// ===============================
// ENHANCED ALUMNI CARD WITH CONNECTION STATUS
// ===============================

// Override the existing createAlumniCard function to include connection status
function createAlumniCardWithConnection(alumni) {
    const card = document.createElement('div');
    card.className = 'alumni-card';
    card.setAttribute('data-alumni-id', alumni.id);
    
    const name = alumni.full_name || alumni.username || 'Alumni';
    const initials = name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().substring(0, 2);
    
    const yearsExp = alumni.years_since_graduation || 0;
    const expText = yearsExp === 0 ? 'Recent Graduate' : 
                   yearsExp === 1 ? '1 year experience' : 
                   `${yearsExp} years experience`;
    
    const completeness = alumni.profile_completeness || 0;
    const completenessColor = completeness >= 80 ? '#4caf50' : 
                             completeness >= 50 ? '#ff9800' : '#f44336';
    
    // Determine connection status
    const connectionStatus = getConnectionStatus(alumni.id);
    
    card.innerHTML = `
        <div style="position: relative;">
            <div style="position: absolute; top: 10px; right: 10px; background: ${completenessColor}; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">
                ${completeness}%
            </div>
            
            <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #4fc3f7, #29b6f6); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 1.5rem; margin: 0 auto 20px;">
                ${initials}
            </div>
            
            <div style="text-align: center; margin-bottom: 20px;">
                <h3 style="margin: 0 0 8px 0; color: #2c3e50; font-size: 1.2rem; font-weight: 600;">
                    ${name}
                </h3>
                <p style="margin: 0 0 5px 0; color: #4fc3f7; font-weight: 500; font-size: 0.95rem;">
                    ${alumni.position || 'Professional'}
                </p>
                <p style="margin: 0 0 8px 0; color: #7f8c8d; font-size: 0.9rem;">
                    ${alumni.company || 'Company'} • ${alumni.industry || 'Industry'}
                </p>
                <p style="margin: 0; color: #95a5a6; font-size: 0.85rem;">
                    Batch ${alumni.batch_year || 'Unknown'} • ${expText}
                </p>
                ${alumni.location ? `
                <p style="margin: 5px 0 0 0; color: #95a5a6; font-size: 0.85rem;">
                    📍 ${alumni.location}
                </p>
                ` : ''}
            </div>
            
            ${alumni.bio ? `
            <div style="margin-bottom: 20px; padding: 15px; background: #f8fafc; border-radius: 10px; text-align: left;">
                <p style="margin: 0; color: #5a6c7d; font-size: 0.85rem; line-height: 1.4;">
                    ${alumni.bio.length > 100 ? alumni.bio.substring(0, 100) + '...' : alumni.bio}
                </p>
            </div>
            ` : ''}
            
            <div style="display: flex; gap: 10px; justify-content: center; margin-bottom: 15px;">
                ${getConnectionButton(alumni.id, connectionStatus)}
                <button onclick="viewAlumniProfile(${alumni.id})" 
                        style="flex: 1; padding: 10px; font-size: 0.9rem; background: #f8fafc; color: #4fc3f7; border: 1px solid #4fc3f7; border-radius: 6px; cursor: pointer;">
                    View Profile
                </button>
            </div>
            
            ${alumni.chapter ? `
            <div style="text-align: center;">
                <span style="background: #e3f2fd; color: #1976d2; padding: 4px 12px; border-radius: 15px; font-size: 0.75rem; font-weight: 500;">
                    ${alumni.chapter.replace('-', ' ').toUpperCase()}
                </span>
            </div>
            ` : ''}
        </div>
    `;
    
    return card;
}

function getConnectionButton(alumniId, status) {
    switch (status) {
        case 'connected':
            return `<button onclick="startPrivateChat(${alumniId})" 
                           class="connect-btn" 
                           style="flex: 1; background: #4caf50;">
                        💬 Message
                    </button>`;
        case 'pending':
            return `<button class="connect-btn" 
                           style="flex: 1; background: #95a5a6;" 
                           disabled>
                        Request Sent
                    </button>`;
        case 'not_connected':
        default:
            return `<button onclick="connectWithAlumni(${alumniId})" 
                           class="connect-btn" 
                           style="flex: 1;">
                        🤝 Connect
                    </button>`;
    }
}

// ===============================
// UTILITY FUNCTIONS
// ===============================

function getTimeSince(date) {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
    
    return date.toLocaleDateString();
}

function getTimeAgo(date) {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function showConnectionsError(message) {
    const container = document.getElementById('connections-grid');
    if (container) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #e74c3c;">
                <div style="font-size: 4rem; margin-bottom: 20px;">⚠️</div>
                <h3 style="margin-bottom: 10px; color: #2c3e50;">Error Loading Connections</h3>
                <p style="margin-bottom: 20px;">${message}</p>
                <button onclick="loadConnectionsSection()" style="padding: 12px 24px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem;">
                    Try Again
                </button>
            </div>
        `;
    }
}

function showMessagesError(message) {
    const container = document.getElementById('conversations-list');
    if (container) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #e74c3c;">
                <div style="font-size: 4rem; margin-bottom: 20px;">⚠️</div>
                <h3 style="margin-bottom: 10px; color: #2c3e50;">Error Loading Messages</h3>
                <p style="margin-bottom: 20px;">${message}</p>
                <button onclick="loadMessagesSection()" style="padding: 12px 24px; background: #4fc3f7; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 1rem;">
                    Try Again
                </button>
            </div>
        `;
    }
}

// Export functions to global scope
window.showSection = showSection;
window.loadConnectionsSection = loadConnectionsSection;
window.loadMessagesSection = loadMessagesSection;
window.showConnectionActions = showConnectionActions;

console.log('[MAIN] Enhanced main functions loaded with connection support!');