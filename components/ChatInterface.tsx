// components/ChatInterface.tsx
"use client";

import { ActionIcon, Alert, Avatar, Center, Group, Loader, Paper, ScrollArea, Stack, Text, TextInput } from '@mantine/core';
import { IconAlertCircle, IconSend } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import classes from './ChatInterface.module.css';

interface Message {
    from: 'user' | 'ai';
    text: string;
}

// ** THE FIX IS HERE **
// We define the props that this component can accept.
// The 'conversationId' is optional, marked with a '?'.
interface ChatInterfaceProps {
    conversationId?: string;
}

export default function ChatInterface({ conversationId }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [error, setError] = useState('');

    const currentConversationId = useRef<string | null>(conversationId || null);

    const router = useRouter();
    const viewport = useRef<HTMLDivElement>(null);

    // This effect runs to fetch the initial chat history if an ID is provided
    useEffect(() => {
        const fetchHistory = async () => {
            if (conversationId) {
                try {
                    const response = await fetch(`/api/conversations/${conversationId}`);
                    if (!response.ok) {
                        throw new Error('Failed to fetch conversation history.');
                    }
                    const historyData = await response.json();
                    const formattedMessages = historyData.map((msg: { role: string; content: string }) => ({
                        from: msg.role,
                        text: msg.content,
                    }));
                    setMessages(formattedMessages);
                } catch (err: any) {
                    setError(err.message);
                }
            } else {
                // This is a new chat
                setMessages([{ from: 'ai', text: 'Hello! How can I help you with your internal documents today?' }]);
            }
            setInitialLoading(false);
        };

        fetchHistory();
    }, [conversationId]);


    const scrollToBottom = () => {
        if (viewport.current) {
            viewport.current.scrollTo({ top: viewport.current.scrollHeight, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async () => {
        if (input.trim() === '' || loading) return;

        const userMessage: Message = { from: 'user', text: input };
        setMessages(prev => [...prev, userMessage, { from: 'ai', text: '' }]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch('/api/chat/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question: input,
                    conversation_id: currentConversationId.current ? parseInt(currentConversationId.current, 10) : null,
                }),
            });

            if (!response.body) throw new Error("Response body is null.");

            if (!currentConversationId.current) {
                console.log("New conversation started. Sidebar will update on next navigation.");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.substring(6);
                        setMessages(prev => {
                            const newMessages = [...prev];
                            const lastMessage = newMessages[newMessages.length - 1];
                            lastMessage.text += data;
                            return newMessages;
                        });
                    }
                }
            }
        } catch (error) {
            console.error("Error fetching AI response:", error);
            const errorResponse: Message = { from: 'ai', text: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => [...prev.slice(0, -1), errorResponse]);
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return <Center style={{ height: '100%' }}><Loader /></Center>;
    }

    if (error) {
        return <Alert color="red" title="Error" icon={<IconAlertCircle />}>{error}</Alert>;
    }

    return (
        <Stack className={classes.chatContainer}>
            <ScrollArea className={classes.messageArea} viewportRef={viewport}>
                <Stack gap="xl">
                    {messages.map((msg, index) => (
                        <Group key={index} wrap="nowrap" align="flex-start" className={msg.from === 'user' ? classes.userMessageGroup : classes.aiMessageGroup}>
                            <Avatar size="sm" color={msg.from === 'user' ? 'blue' : 'teal'}>
                                {msg.from === 'user' ? 'You' : 'AI'}
                            </Avatar>
                            <Paper className={classes.messageBubble}>
                                <Text style={{ whiteSpace: 'pre-wrap' }}>{msg.text || '...'}</Text>
                            </Paper>
                        </Group>
                    ))}
                </Stack>
            </ScrollArea>
            <Paper withBorder radius="md" p="xs" className={classes.inputWrapper}>
                <TextInput
                    value={input}
                    onChange={(event) => setInput(event.currentTarget.value)}
                    onKeyDown={(event) => { if (event.key === 'Enter' && !loading) handleSendMessage() }}
                    placeholder="Ask anything about your documents..."
                    variant="unstyled"
                    rightSection={
                        <ActionIcon onClick={handleSendMessage} variant="filled" size="lg" radius="xl" loading={loading}>
                            <IconSend size={18} />
                        </ActionIcon>
                    }
                    size="md"
                    disabled={loading}
                    styles={{ input: { fontSize: '1rem' } }}
                />
            </Paper>
        </Stack>
    );
}