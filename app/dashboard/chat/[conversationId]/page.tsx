"use client";

import ChatInterface from '@/components/ChatInterface';
import { Center, Container, Loader } from '@mantine/core';
import { useEffect, useState } from 'react';

export default function ChatHistoryPage({ params }: { params: { conversationId: string } }) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return (
            <Center style={{ height: '100%' }}>
                <Loader />
            </Center>
        );
    }

    const { conversationId } = params;

    return (
        <Container
            fluid
            style={{
                height: 'calc(100vh - 60px - (2 * var(--mantine-spacing-md)))',
                display: 'flex',
                justifyContent: 'center'
            }}
        >
            <div style={{ width: '100%', maxWidth: '800px' }}>
                <ChatInterface conversationId={conversationId} />
            </div>
        </Container>
    );
}