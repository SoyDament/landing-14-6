import { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase';

export const useMessages = () => {
    const [messages, setMessages] = useState([]);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        const q = query(
            collection(db, 'live_messages'),
            orderBy('createdAt', 'desc'),
            limit(50) // Limit to last 50 messages for performance
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            // Reverse to show newest at bottom
            setMessages(msgs.reverse());
        });

        return () => unsubscribe();
    }, []);

    const sendMessage = async (text, guestName) => {
        if (!text.trim()) return false;

        setSending(true);
        try {
            await addDoc(collection(db, 'live_messages'), {
                text: text.trim(),
                sender: guestName || 'Anónimo',
                createdAt: serverTimestamp()
            });
            setSending(false);
            return true;
        } catch (error) {
            console.error("Error sending message:", error);
            setSending(false);
            return false;
        }
    };

    return {
        messages,
        sendMessage,
        sending
    };
};
