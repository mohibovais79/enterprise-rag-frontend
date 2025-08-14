// components/ChatInterface.tsx
"use client";

import { ActionIcon, Avatar, Group, Paper, ScrollArea, Stack, Text, TextInput } from '@mantine/core';
import { IconSend } from '@tabler/icons-react';
import { useState } from 'react';
import classes from './ChatInterface.module.css';

// Mock messages
const initialMessages = [
    { from: 'ai', text: 'Hello! How can I help you with your internal documents today?' },
];

export default function ChatInterface() {
    const [messages, setMessages] = useState(initialMessages);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendMessage = async () => {
        if (input.trim() === '') return;

        const userMessage = { from: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            // TODO: Create the /api/chat Next.js API route to talk to your LLM
            // For now, we'll simulate a delayed AI response
            await new Promise(resolve => setTimeout(resolve, 1000));
            const aiResponse = { from: 'ai', text: `This is a simulated response to: "${input}"` };
            setMessages(prev => [...prev, aiResponse]);
        } catch (error) {
            console.error("Error getting AI response:", error);
            const errorResponse = { from: 'ai', text: "Sorry, I encountered an error." };
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Stack className={classes.chatContainer}>
            <ScrollArea className={classes.messageArea}>
                {messages.map((msg, index) => (
                    <Paper key={index} className={msg.from === 'user' ? classes.userMessage : classes.aiMessage}>
                        <Group wrap="nowrap">
                            <Avatar size="sm" color={msg.from === 'user' ? 'blue' : 'teal'}>
                                {msg.from === 'user' ? 'You' : 'AI'}
                            </Avatar>
                            <Text>{msg.text}</Text>
                        </Group>
                    </Paper>
                ))}
            </ScrollArea>
            <TextInput
                value={input}
                onChange={(event) => setInput(event.currentTarget.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') handleSendMessage() }}
                placeholder="Ask anything about your documents..."
                rightSection={
                    <ActionIcon onClick={handleSendMessage} variant="filled" size="lg" loading={loading}>
                        <IconSend size={18} />
                    </ActionIcon>
                }
                size="lg"
            />
        </Stack>
    );
}