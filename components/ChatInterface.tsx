"use client";

import { ActionIcon, Alert, Avatar, Center, Group, Loader, Paper, ScrollArea, Stack, Text, TextInput } from '@mantine/core';
import { IconAlertCircle, IconSend } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import classes from './ChatInterface.module.css';

interface Message {
    from: 'user' | 'ai';
    text: string;
    sources?: string[];
}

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

    // Fetch conversation history
    useEffect(() => {
        const fetchHistory = async () => {
            if (conversationId) {
                try {
                    const response = await fetch(`/api/conversations/${conversationId}`);
                    if (!response.ok) throw new Error('Failed to fetch conversation history.');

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

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });

                let boundary;
                while ((boundary = buffer.indexOf("\n\n")) !== -1) {
                    const event = buffer.slice(0, boundary).trim();
                    buffer = buffer.slice(boundary + 2);

                    if (!event.startsWith("data: ")) continue;

                    const jsonString = event.slice(6);
                    try {
                        const data = JSON.parse(jsonString);

                        setMessages(prev => {
                            const newMessages = [...prev];
                            const lastMessage = newMessages[newMessages.length - 1];
                            if (!lastMessage) return newMessages;

                            if (data.type === 'text' && typeof data.content === 'string') {
                                lastMessage.text += data.content;
                            } else if (data.type === 'sources') {
                                if (Array.isArray(data.content)) {
                                    lastMessage.sources = data.content;
                                } else if (typeof data.content === 'string') {
                                    lastMessage.sources = data.content.split("\n\n");
                                }
                            }

                            return newMessages;
                        });
                    } catch (err) {
                        console.error("Failed to parse chunk:", jsonString, err);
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
                                {msg.sources && msg.sources.length > 0 && (
                                    <Stack mt="xs" gap="xs">
                                        {msg.sources.map((src, i) => (
                                            <Text key={i} size="sm" color="dimmed">{src}</Text>
                                        ))}
                                    </Stack>
                                )}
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
