// KeyLearningNotes.js

import React, { useState, useEffect } from 'react';
import { useUser } from './UserContext';
import './styles/KeyLearningNotes.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faSave, faEdit, faTrashAlt } from '@fortawesome/free-solid-svg-icons';

/**
 * KeyLearningNotes component allows users to write, edit, and delete personal notes
 * for a specific video. Notes are stored locally and are visible only to the logged-in student user.
 */

const KeyLearningNotes = ({ videoId, videoTitle }) => {
    const { currentUser } = useUser();

    // State for the user's notes, input field, and editing index
    const [reflections, setReflections] = useState([]);
    const [input, setInput] = useState('');
    const [editingIndex, setEditingIndex] = useState(null);

    // Load notes for this video from localStorage and filter by current user
    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem(`reflections_${videoId}`) || '[]');
        const userOnly = stored.filter(entry => entry.user === currentUser?.username);
        setReflections(userOnly);
    }, [videoId, currentUser]);

    // Block access for tutors to private notes
    if (currentUser?.role === 'tutor') {
        return (
            <div className="key-learning-container">
                <h3 className="key-learning-heading">📝 Private Notes Unavailable</h3>
                <p className="key-learning-description" style={{ fontStyle: 'italic' }}>
                    This feature is only available to Students. Tutors do not have access to private notes.
                </p>
            </div>
        );
    }

    // Handle adding or editing a note
    const handleAddOrEdit = () => {
        if (!input.trim()) return;

        const all = JSON.parse(localStorage.getItem(`reflections_${videoId}`) || '[]');
        const newEntry = {
            user: currentUser.username,
            text: input.trim(),
            timestamp: new Date().toISOString(),
        };

        if (editingIndex !== null) {
            const userEntries = all.filter(entry => entry.user === currentUser.username);
            const globalIndex = all.findIndex(
                entry => entry.user === currentUser.username &&
                         entry.timestamp === userEntries[editingIndex].timestamp
            );
            all[globalIndex] = newEntry;
            setEditingIndex(null);
        } else {
            all.unshift(newEntry);
        }

        localStorage.setItem(`reflections_${videoId}`, JSON.stringify(all));
        setReflections(all.filter(entry => entry.user === currentUser.username));
        setInput('');
    };

    // Handle deleting a note by filtering out the one with the matching timestamp
    const handleDelete = (index) => {
        const all = JSON.parse(localStorage.getItem(`reflections_${videoId}`) || '[]');
        const userEntries = all.filter(entry => entry.user === currentUser.username);
        const targetTimestamp = userEntries[index].timestamp;
        const updated = all.filter(entry => entry.timestamp !== targetTimestamp);
        localStorage.setItem(`reflections_${videoId}`, JSON.stringify(updated));
        setReflections(updated.filter(entry => entry.user === currentUser.username));
    };

    // Set note text in input field for editing
    const handleEdit = (index) => {
        setInput(reflections[index].text);
        setEditingIndex(index);
    };

    // Static instructional message
    const getKeyLearningContent = () => {
        return "📝 This section is for your personal notes. Only you can see what you write here. Use it to write down your thoughts or key points from the video. You can add, edit, or delete your notes anytime - they'll be saved automatically.";
    };

    return (
        <div className="key-learning-container">
            <h3 className="key-learning-heading">Your Private Notes for {videoTitle}</h3>
            <p className="key-learning-description">{getKeyLearningContent()}</p>

            {currentUser && (
                <div className="key-learning-input-container">
                    <textarea
                        className="key-learning-textarea"
                        placeholder="Type your notes here..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <button className="key-learning-button" onClick={handleAddOrEdit}>
                        <FontAwesomeIcon icon={editingIndex !== null ? faSave : faPlus} style={{ marginRight: '6px' }} />
                        {editingIndex !== null ? 'Save Changes' : 'Add Note'}
                    </button>
                </div>
            )}

            {/* Display saved notes */}
            <ul className="key-learning-list">
                {reflections.length === 0 ? (
                    <p className="key-learning-placeholder">You haven't added any notes yet.</p>
                ) : (
                    reflections.map((entry, index) => (
                        <li key={index} className="key-learning-item">
                            <div className="key-learning-meta">
                                <strong>{entry.user}</strong> · {new Date(entry.timestamp).toLocaleString()}
                            </div>
                            <p className="key-learning-text">{entry.text}</p>
                            <div className="key-learning-actions">
                                <button onClick={() => handleEdit(index)} className="key-learning-edit">
                                    <FontAwesomeIcon icon={faEdit} style={{ marginRight: '4px' }} /> Edit
                                </button>

                                <button onClick={() => handleDelete(index)} className="key-learning-delete">
                                    <FontAwesomeIcon icon={faTrashAlt} style={{ marginRight: '4px' }} /> Delete
                                </button>
                            </div>
                        </li>
                    ))
                )}
            </ul>
        </div>
    );
};

export default KeyLearningNotes;