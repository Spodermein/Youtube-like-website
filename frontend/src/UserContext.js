// UserContext.js

import React, { createContext, useState, useContext, useEffect } from 'react';

// Create a Context for User data
const UserContext = createContext(null);

// Custom hook to use User context
export const useUser = () => useContext(UserContext);

// UserContext Provider to wrap the app
export const UserProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);

    // Fetch user data from EC2 MySQL (API)
    useEffect(() => {
        const fetchUserData = async () => {
            const storedUser = localStorage.getItem('currentUser'); // For session persistence (temporary)
            if (storedUser) {
                const parsedUser = JSON.parse(storedUser);

                try {
                    // Fetch user data from EC2
                    // Replace IP address if needed
                    // const res = await fetch(`http://3.26.156.175:5051/api/users/${parsedUser.user_id}`); // Adjust with your API URL
                    const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/${parsedUser.user_id}`); // Use environment variable for API URL
                    const userData = await res.json();

                    if (res.ok && userData) {
                        setCurrentUser({
                            ...userData,
                            id: userData.user_id || userData.id
                        });
                    } else {
                        setCurrentUser(null);
                    }
                } catch (err) {
                    console.error("Failed to fetch user data from backend:", err);
                    setCurrentUser(null);
                }
            }
        };

        fetchUserData();
    }, []);

    const login = (user) => {
        const normalizedUser = {
            ...user,
            id: user.user_id || user.id
        };
        setCurrentUser(normalizedUser);
        // Store in localStorage for session persistence (optional)
        //localStorage.setItem('currentUser', JSON.stringify(user));
    };

    const logout = () => {
        setCurrentUser(null);
        // Clear session data (localStorage)
        //localStorage.removeItem('currentUser');
    };

    return (
        <UserContext.Provider value={{ currentUser, setCurrentUser, login, logout }}>
            {children}
        </UserContext.Provider>
    );
};



/*
// UserContext.js

import React, { createContext, useState, useContext } from 'react';

// Create a Context for User data
const UserContext = createContext(null);

// Custom hook to use User context
export const useUser = () => useContext(UserContext);

// UserContext Provider to wrap the app
export const UserProvider = ({ children }) => {
    // Load user from localStorage on initial render
    const [currentUser, setCurrentUser] = useState(() => {
        const storedUser = localStorage.getItem('currentUser');
        const parsedUser = storedUser ? JSON.parse(storedUser) : null;

        // Add missing fields if not present
        return parsedUser ? {
            name: parsedUser.name || 'John Doe',
            username: parsedUser.username || 'johndoe123',
            email: parsedUser.email || 'john@example.com',
            bio: parsedUser.bio || 'This is my bio!',
            categories: parsedUser.categories || ['Cooking', 'Tech'],
            comments: parsedUser.comments || ['Great tutorial!', 'Loved the recipe!'],
            certificates: parsedUser.certificates || ['How to Cook Pasta'],
            recommendedVideos: parsedUser.recommendedVideos || ['Painting Basics', 'How to Cook Pasta'],
            skills: parsedUser.skills || { Cooking: 80, Tech: 60, Painting: 50 },
            ...parsedUser
        } : null;
    });

    const login = (user) => {
        setCurrentUser(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
    };

    const logout = () => {
        setCurrentUser(null);
        localStorage.removeItem('currentUser');
    };

    return (
        <UserContext.Provider value={{ currentUser, setCurrentUser, login, logout }}>
            {children}
        </UserContext.Provider>
    );
};

*/