const { useState, useEffect, useRef } = React;

function App() {
    const [followersData, setFollowersData] = useState(null);
    const [followingData, setFollowingData] = useState(null);
    const [followersFile, setFollowersFile] = useState('');
    const [followingFile, setFollowingFile] = useState('');
    const [unfollowers, setUnfollowers] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showModal, setShowModal] = useState(false);

    // Recursively extract all usernames (values inside string_list_data)
    const extractUsernames = (data) => {
        let usernames = new Set();
        
        function traverse(obj) {
            if (Array.isArray(obj)) {
                obj.forEach(traverse);
            } else if (obj !== null && typeof obj === 'object') {
                if (obj.string_list_data && Array.isArray(obj.string_list_data)) {
                    obj.string_list_data.forEach(item => {
                        if (item.value) usernames.add(item.value);
                    });
                }
                // Fallback for following.json where username is stored in 'title' instead of 'value'
                if (obj.title && typeof obj.title === 'string' && obj.title.trim() !== '') {
                    usernames.add(obj.title);
                }
                
                for (let key in obj) {
                    if (key !== 'string_list_data' && key !== 'title') {
                        traverse(obj[key]);
                    }
                }
            }
        }
        
        traverse(data);
        return Array.from(usernames);
    };

    const handleFileUpload = (event, type) => {
        const file = event.target.files[0];
        if (!file) return;

        if (type === 'followers') setFollowersFile(file.name);
        if (type === 'following') setFollowingFile(file.name);

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);
                const usernames = extractUsernames(json);
                if (type === 'followers') setFollowersData(usernames);
                if (type === 'following') setFollowingData(usernames);
            } catch (err) {
                alert(`Error parsing ${type} JSON file. Please make sure it's the correct file.`);
                if (type === 'followers') { setFollowersData(null); setFollowersFile(''); }
                if (type === 'following') { setFollowingData(null); setFollowingFile(''); }
            }
        };
        reader.readAsText(file);
    };

    const analyze = () => {
        setIsAnalyzing(true);
        setTimeout(() => {
            const followersSet = new Set(followersData);
            const notFollowingBack = followingData.filter(user => !followersSet.has(user));
            setUnfollowers(notFollowingBack);
            setIsAnalyzing(false);
        }, 500); // small delay for UI effect
    };

    const reset = () => {
        setFollowersData(null);
        setFollowingData(null);
        setFollowersFile('');
        setFollowingFile('');
        setUnfollowers(null);
    };

    return (
        <div className="container">
            <header>
                <h1>Who Dares to Unfollow?</h1>
                <p className="subtitle">Discover who you follow that doesn't follow you back</p>
                <button className="text-btn" onClick={() => setShowModal(true)}>How to get your data? 📖</button>
            </header>

            {showModal && (
                <div className="modal" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <span className="close-btn" onClick={() => setShowModal(false)}>&times;</span>
                        <h2>How to download your Instagram data</h2>
                        <div className="instructions-steps">
                            <ol>
                                <li>Open the Instagram app and go to your <strong>Profile</strong>.</li>
                                <li>Tap the <strong>☰ Menu</strong> (three lines) in the top right corner.</li>
                                <li>Select <strong>Your activity</strong>.</li>
                                <li>Scroll down and tap <strong>Download your information</strong>.</li>
                                <li>Tap <strong>Request a download</strong>.</li>
                                <li>Select your Instagram profile.</li>
                                <li>Choose <strong>Select types of information</strong>.</li>
                                <li>Check only <strong>Followers and following</strong> and click Next.</li>
                                <li>IMPORTANT: Change Format to <strong>JSON</strong> (Not HTML).</li>
                                <li>Submit the request. Instagram will email you a ZIP file when it's ready.</li>
                                <li>Extract the ZIP file. You will find <code>followers_1.json</code> and <code>following.json</code> inside the <code>connections/followers_and_following/</code> folder. Upload them here!</li>
                            </ol>
                        </div>
                    </div>
                </div>
            )}

            {!unfollowers && (
                <>
                    <div className="upload-section">
                        <div className={`upload-card ${followersData ? 'active' : ''}`}>
                            <span className="icon">👥</span>
                            <h3>Followers List</h3>
                            <p>Upload followers_1.json</p>
                            {followersFile ? (
                                <span className="status-badge success">✓ Loaded {followersData.length}</span>
                            ) : (
                                <span className="status-badge">Waiting...</span>
                            )}
                            <input 
                                type="file" 
                                accept=".json" 
                                onChange={(e) => handleFileUpload(e, 'followers')} 
                            />
                        </div>

                        <div className={`upload-card ${followingData ? 'active' : ''}`}>
                            <span className="icon">👤</span>
                            <h3>Following List</h3>
                            <p>Upload following.json</p>
                            {followingFile ? (
                                <span className="status-badge success">✓ Loaded {followingData.length}</span>
                            ) : (
                                <span className="status-badge">Waiting...</span>
                            )}
                            <input 
                                type="file" 
                                accept=".json" 
                                onChange={(e) => handleFileUpload(e, 'following')} 
                            />
                        </div>
                    </div>

                    <div className="actions">
                        <button 
                            className="btn-primary" 
                            disabled={!followersData || !followingData || isAnalyzing}
                            onClick={analyze}
                        >
                            {isAnalyzing ? 'Analyzing...' : 'Find the Betrayers 🔍'}
                        </button>
                    </div>
                </>
            )}

            {unfollowers && (
                <div className="results-section">
                    <div className="stats-row">
                        <div className="stat-item">
                            <div className="stat-value">{followingData.length}</div>
                            <div className="stat-label">You Follow</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{followersData.length}</div>
                            <div className="stat-label">Followers</div>
                        </div>
                        <div className="stat-item" style={{color: 'var(--accent-middle)'}}>
                            <div className="stat-value">{unfollowers.length}</div>
                            <div className="stat-label">Not Following Back</div>
                        </div>
                    </div>

                    {unfollowers.length === 0 ? (
                        <div style={{textAlign: 'center', padding: '2rem'}}>
                            <h2>Wow! Perfect ratio.</h2>
                            <p style={{color: 'var(--text-muted)'}}>Everyone you follow is following you back.</p>
                            <button className="visit-btn" style={{marginTop: '1rem', display: 'inline-block'}} onClick={reset}>Try another account</button>
                        </div>
                    ) : (
                        <>
                            <ul className="unfollowers-list">
                                {unfollowers.map((username, index) => (
                                    <li key={index} className="unfollower-item">
                                        <div className="user-info">
                                            <img 
                                                src={`https://unavatar.io/instagram/${username}`} 
                                                onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${username}&background=random&color=fff&size=80`; }}
                                                alt={`${username}'s avatar`} 
                                                className="user-avatar" 
                                            />
                                            <a 
                                                href={`https://instagram.com/${username}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="username"
                                            >
                                                {username}
                                            </a>
                                        </div>
                                        <a 
                                            href={`https://instagram.com/${username}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="visit-btn"
                                        >
                                            View Profile
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <div style={{textAlign: 'center', marginTop: '1.5rem'}}>
                                <button className="visit-btn" onClick={reset}>Start Over</button>
                            </div>
                        </>
                    )}
                </div>
            )}

            <footer className="app-footer">
                <p>Powered by <span className="ez-initials">EZ</span></p>
            </footer>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
