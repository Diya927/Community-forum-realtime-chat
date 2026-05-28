import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { socket } from '../sockets/socket';

export default function Dashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState('');

    // Forums & Threads State Tracker
    const [discussions, setDiscussions] = useState([]);
    const [activeThread, setActiveThread] = useState(null);
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');

    // Comments & Live Chat State Tracker
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [chatMessages, setChatMessages] = useState([]);
    const [liveMsgText, setLiveMsgText] = useState('');
    
    // Auto-scroll management for live messaging boxes
    const chatEndRef = useRef(null);

    // 1. Initial Dashboard Context Setup Verification
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');

        if (!storedUser || !storedToken) {
            localStorage.clear();
            navigate('/login');
            return;
        }

        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);

        // Fetch overall thread index list
        fetchDiscussions();

        // Connect WebSocket if offline
        if (!socket.connected) {
            socket.connect();
        }
    }, [navigate]);

    // 2. Real-Time WebSocket Listener Hook Channel
    useEffect(() => {
        // Listen closely for instant broadcasts dropping out of the server engine
        socket.on('receive_message', (incomingMessage) => {
            if (activeThread && incomingMessage.discussion === activeThread._id) {
                setChatMessages((prev) => [...prev, incomingMessage]);
            }
        });

        return () => {
            socket.off('receive_message');
        };
    }, [activeThread]);

    // Auto scroll view window to newest live message
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    // 3. Database HTTP Fetch Methods
    const fetchDiscussions = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/discussions');
            setDiscussions(res.data);
        } catch (err) {
            console.error('Failed compiling discussion listing feed.', err);
        }
    };

    const handleSelectThread = async (thread) => {
        setActiveThread(thread);
        setChatMessages([]); // Reset message queue
        
        // Fetch static chronological comment records
        try {
            const commentFeed = await axios.get(`http://localhost:5000/api/comments/${thread._id}`);
            setComments(commentFeed.data);
        } catch (err) {
            console.error('Failed fetching core comments history.', err);
        }

        // Fire websocket join room activation code
        socket.emit('join_room', thread._id);
    };

    // 4. Data Creation Post Handlers
    const handleCreateThread = async (e) => {
        e.preventDefault();
        if (!newTitle.trim() || !newContent.trim()) return;

        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post('http://localhost:5000/api/discussions', { title: newTitle, content: newContent }, config);
            
            // Clear input metrics and reload dashboard topics
            setNewTitle('');
            setNewContent('');
            fetchDiscussions();
            alert('🎉 Brand new discussion topic published successfully!');
        } catch (err) {
            alert(err.response?.data?.message || 'Error processing your discussion upload.');
        }
    };

    const handlePostComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim() || !activeThread) return;

        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.post('http://localhost:5000/api/comments', { content: newComment, discussionId: activeThread._id }, config);
            setComments((prev) => [...prev, res.data]);
            setNewComment('');
        } catch (err) {
            alert('Could not map comment onto current index feed.');
        }
    };

    const handleSendLiveMessage = (e) => {
        e.preventDefault();
        if (!liveMsgText.trim() || !activeThread || !user) return;

        const payload = {
            discussionId: activeThread._id,
            senderId: user.id,
            text: liveMsgText
        };

        // Beam payload out across instant WebSocket pipeline instantly
        socket.emit('send_message', payload);
        setLiveMsgText('');
    };

    const handleLogout = () => {
        socket.disconnect();
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', boxSizing: 'border-box' }}>
            {/* CENTRAL TOP APP LOGBAR */}
            <div style={{ background: '#2c3e50', color: '#fff', padding: '15px 25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0 }}>🌐 Central Discussion Platform Dashboard</h2>
                {user && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span>Welcome, <strong>@{user.username}</strong> ✅</span>
                        <button onClick={handleLogout} style={{ background: '#e74c3c', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Logout Session</button>
                    </div>
                )}
            </div>

            {/* THREE COLUMN GRID INTERFACE PANELS */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                
                {/* COLUMN 1: NEW THREAD FORM & DISCUSSIONS INDEX FEED */}
                <div style={{ width: '30%', borderRight: '2px solid #ddd', padding: '20px', overflowY: 'auto', background: '#fff' }}>
                    <h3 style={{ marginTop: 0, borderBottom: '2px solid #34495e', paddingBottom: '8px' }}>🔨 Launch New Discussion Thread</h3>
                    <form onSubmit={handleCreateThread} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '25px' }}>
                        <input type="text" placeholder="Topic Heading Title..." value={newTitle} onChange={e => setNewTitle(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} required />
                        <textarea placeholder="Describe context parameters here..." value={newContent} onChange={e => setNewContent(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '70px', resize: 'vertical' }} required />
                        <button type="submit" style={{ background: '#3498db', color: '#fff', border: 'none', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Publish Thread Topic</button>
                    </form>

                    <h3 style={{ borderBottom: '2px solid #34495e', paddingBottom: '8px' }}>📂 Active Platform Topics</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {discussions.map((topic) => (
                            <div key={topic._id} onClick={() => handleSelectThread(topic)} style={{ padding: '12px', borderRadius: '6px', border: activeThread?._id === topic._id ? '2px solid #3498db' : '1px solid #ddd', background: activeThread?._id === topic._id ? '#ebf5fb' : '#fcfcfc', cursor: 'pointer', transition: '0.2s' }}>
                                <h4 style={{ margin: '0 0 5px 0', color: '#2c3e50' }}>{topic.title}</h4>
                                <small style={{ color: '#7f8c8d' }}>Opened by: @{topic.creator?.username || 'anonymous'}</small>
                            </div>
                        ))}
                    </div>
                </div>

                               {/* PANELS COLUMN 2 & 3: DYNAMIC CONTEXT VIEWPORTS */}
                {activeThread ? (
                    <div style={{ display: 'flex', width: '70%', height: '100%' }}>
                        
                        {/* COLUMN 2: STATIC CONTEXT DISCUSSIONS & CHRONOLOGICAL COMMENTS */}
                        <div style={{ width: '50%', borderRight: '2px solid #ddd', padding: '20px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                            <div style={{ borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '15px' }}>
                                <h2 style={{ margin: '0 0 10px 0', color: '#2c3e50' }}>📌 {activeThread.title}</h2>
                                <p style={{ background: '#f8f9fa', padding: '15px', borderRadius: '6px', borderLeft: '4px solid #3498db', margin: 0, color: '#555', lineHeight: '1.5' }}>{activeThread.content}</p>
                            </div>

                            <h3>💬 Chronological Commentary Feed</h3>
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px', overflowY: 'auto' }}>
                                {comments.length === 0 ? (
                                    <p style={{ color: '#999', fontStyle: 'italic' }}>No discussion commentary left behind yet.</p>
                                ) : (
                                    comments.map((c) => (
                                        <div key={c._id} style={{ background: '#fff', padding: '10px 14px', borderRadius: '6px', border: '1px solid #eee', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                            <small style={{ color: '#2980b9', fontWeight: 'bold' }}>@{c.author?.username || 'user'}:</small>
                                            <p style={{ margin: '4px 0 0 0', color: '#444', fontSize: '15px' }}>{c.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>

                            <form onSubmit={handlePostComment} style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                                <input type="text" placeholder="Write a response onto feed list..." value={newComment} onChange={e => setNewComment(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} required />
                                <button type="submit" style={{ background: '#2ecc71', color: '#fff', border: 'none', padding: '0 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Comment</button>
                            </form>
                        </div>

                        {/* COLUMN 3: REAL-TIME SUB-SECOND LIVE WEBSOCKET ROOM CHAT */}
                        <div style={{ width: '50%', padding: '20px', display: 'flex', flexDirection: 'column', background: '#f9fbfd', height: '100%' }}>
                            <h3 style={{ marginTop: 0, borderBottom: '2px solid #2ecc71', paddingBottom: '8px', color: '#27ae60' }}>⚡ Real-Time Room Live Chat</h3>
                            
                            {/* Message Stream View */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '10px', background: '#fff', borderRadius: '6px', border: '1px solid #e1e8ed', marginBottom: '15px' }}>
                                {chatMessages.length === 0 ? (
                                    <p style={{ color: '#bbb', fontStyle: 'italic', textAlign: 'center', marginTop: '20px' }}>Tunnel open. Send an instant message to start real-time chat updates!</p>
                                ) : (
                                    chatMessages.map((msg, i) => {
                                        const isMe = msg.sender?._id === user?.id || msg.sender === user?.id;
                                        return (
                                            <div key={i} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '75%', background: isMe ? '#d5f5e3' : '#eaeded', padding: '8px 12px', borderRadius: '12px', borderTopRightRadius: isMe ? '0px' : '12px', borderTopLeftRadius: isMe ? '12px' : '0px', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                                <small style={{ display: 'block', fontWeight: 'bold', color: isMe ? '#1e8449' : '#5d6d7e', marginBottom: '2px' }}>{msg.sender?.username || 'User'}</small>
                                                <span style={{ color: '#333', fontSize: '14.5px' }}>{msg.text}</span>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={chatEndRef} />
                            </div>

                            <form onSubmit={handleSendLiveMessage} style={{ display: 'flex', gap: '8px' }}>
                                <input type="text" placeholder="Type instant broadcast message..." value={liveMsgText} onChange={e => setLiveMsgText(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} required />
                                <button type="submit" style={{ background: '#27ae60', color: '#fff', border: 'none', padding: '0 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Send</button>
                            </form>
                        </div>

                    </div>
                ) : (
                    <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#fafafa', color: '#bbb', flexDirection: 'column', gap: '10px', padding: '30px', textAlign: 'center' }}>
                        <span style={{ fontSize: '48px' }}>📢</span>
                        <h3>Select an active topic thread on the sidebar left pane to begin community conversations and enter the live chat channel room!</h3>
                    </div>
                )}

            </div>
        </div>
    );
}