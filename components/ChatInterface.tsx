"use client";

import { ActionIcon, Avatar, Group, Paper, ScrollArea, Stack, Text, TextInput } from '@mantine/core';
import { IconSend } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import classes from './ChatInterface.module.css'; // We will update this file next

interface Message {
    from: 'user' | 'ai';
    text: string;
}

export default function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([
        { from: 'ai', text: 'Hello! How can I help you with your internal documents today?' },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const viewport = useRef<HTMLDivElement>(null);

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
                body: JSON.stringify({ question: input }),
            });

            if (!response.body) throw new Error("Response body is null.");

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

                        // ** THIS IS THE CORRECTED LOGIC **
                        // We now REPLACE the text of the last message with the new chunk.
                        setMessages(prev => {
                            const newMessages = [...prev];
                            const lastMessageIndex = newMessages.length - 1;

                            const updatedLastMessage = {
                                ...newMessages[lastMessageIndex],
                                text: data, // Replace the text, do not append it
                            };

                            newMessages[lastMessageIndex] = updatedLastMessage;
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
    return (
        <Stack className={classes.chatContainer}>
            <ScrollArea className={classes.messageArea} viewportRef={viewport}>
                <Stack gap="xl">
                    {messages.map((msg, index) => (
                        // The key change is adding a specific class for user vs. AI message groups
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