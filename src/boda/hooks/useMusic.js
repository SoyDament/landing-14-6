import { useState, useEffect } from 'react';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../firebase';

export const useMusic = () => {
    const [queryText, setQueryText] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [requestedSongs, setRequestedSongs] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [votedSongsIds, setVotedSongsIds] = useState(() => {
        try { return JSON.parse(localStorage.getItem('votedSongs') || '[]'); }
        catch { return []; }
    });

    // Firestore Reference
    const requestsRef = collection(db, 'music_requests');

    // Load requested songs (Real-time) - Ordered by VOTES desc, then Time desc
    useEffect(() => {
        const q = query(requestsRef, orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const songs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            // Sort client-side to avoid Firebase composite index errors that stop sync
            songs.sort((a, b) => {
                const votesA = a.votes || 0;
                const votesB = b.votes || 0;
                if (votesB !== votesA) return votesB - votesA;
                return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
            });
            setRequestedSongs(songs);
        });
        return unsubscribe;
    }, []);

    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (queryText.length > 2) {
                performSearch(queryText);
            } else {
                setSearchResults([]);
            }
        }, 600);
        return () => clearTimeout(timer);
    }, [queryText]);

    const performSearch = async (text) => {
        setIsSearching(true);
        try {
            // iTunes Search API — no API key required, no CORS issues
            const res = await fetch(
                `https://itunes.apple.com/search?term=${encodeURIComponent(text)}&entity=song&limit=6&country=AR`
            );
            const data = await res.json();

            if (data.results && data.results.length > 0) {
                const formatted = data.results.map(item => ({
                    id: String(item.trackId),
                    videoId: String(item.trackId), // used for dedup
                    title: item.trackName,
                    artist: item.artistName,
                    thumb: item.artworkUrl100 || '',
                }));
                setSearchResults(formatted);
            } else {
                setSearchResults([]);
            }
        } catch (error) {
            console.error('iTunes Search Error:', error);
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    const requestSong = async (song, guestName) => {
        try {
            // Check for duplicates
            const existingSong = requestedSongs.find(s => s.videoId === song.videoId);

            if (existingSong) {
                // If exists, vote for it if not already voted
                if (!votedSongsIds.includes(existingSong.id)) {
                    await voteForSong(existingSong.id);
                    setQueryText('');
                    setSearchResults([]);
                    return { type: 'vote', message: '¡Temazo! Ya estaba en la lista, así que le sumamos tu voto ❤️' };
                } else {
                    setQueryText('');
                    setSearchResults([]);
                    return { type: 'vote', message: 'Ya habías pedido/votado por esta canción 😉' };
                }
            }

            // New request
            const docRef = await addDoc(requestsRef, {
                videoId: song.videoId,
                title: song.title,
                artist: song.artist,
                thumb: song.thumb,
                requestedBy: guestName || 'Anónimo',
                createdAt: serverTimestamp(),
                votes: 1, // Start with 1 vote
                youtubeUrl: `https://www.youtube.com/watch?v=${song.videoId}`
            });

            // Auto vote for the song they requested
            const newVotedIds = [...votedSongsIds, docRef.id];
            setVotedSongsIds(newVotedIds);
            localStorage.setItem('votedSongs', JSON.stringify(newVotedIds));

            setQueryText(''); // Clear search
            setSearchResults([]);
            return { type: 'add', message: '¡Agregada! Tu tema va a sonar 🎶' };

        } catch (error) {
            console.error("Error requesting song:", error);
            return { type: 'error', message: 'Ups, hubo un error. Intenta de nuevo.' };
        }
    };

    const voteForSong = async (songId) => {
        try {
            const hasVoted = votedSongsIds.includes(songId);
            const songRef = doc(db, 'music_requests', songId);

            let newVotedIds;
            if (hasVoted) {
                await updateDoc(songRef, { votes: increment(-1) });
                newVotedIds = votedSongsIds.filter(id => id !== songId);
            } else {
                await updateDoc(songRef, { votes: increment(1) });
                newVotedIds = [...votedSongsIds, songId];
            }

            setVotedSongsIds(newVotedIds);
            localStorage.setItem('votedSongs', JSON.stringify(newVotedIds));
        } catch (error) {
            console.error("Error voting:", error);
        }
    };

    return {
        query: queryText,
        setQuery: setQueryText,
        results: searchResults, // Search results
        requestedSongs,         // Firestore list
        votedSongsIds,
        isSearching,
        requestSong,
        voteForSong
    };
};
