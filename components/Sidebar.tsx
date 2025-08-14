// components/Sidebar.tsx
"use client";

import { Button, Center, Loader, Modal, NavLink, ScrollArea, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconPlus, IconTrash, IconUpload } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import DocumentUploader from './DocumentUploader'; // We will create this next

// Mock data for chat history - you would fetch this from your backend
const mockChatHistory = [
    { id: '1', label: 'Q1 2025 Sales Report Analysis' },
    { id: '2', label: 'Onboarding Policy Questions' },
    { id: '3', label: 'Technical Specs for Project X' },
];

export default function Sidebar() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [uploadModalOpened, { open: openUploadModal, close: closeUploadModal }] = useDisclosure(false);

    // Fetch the current user's data to check their level
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch('/api/me');
                if (response.ok) {
                    const userData = await response.json();
                    setUser(userData);
                }
            } catch (error) {
                console.error("Failed to fetch user for sidebar", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const isExecutive = user?.level === 'executive';

    if (loading) {
        return <Center><Loader /></Center>;
    }

    return (
        <Stack style={{ height: '100%' }}>
            <Button leftSection={<IconPlus size={16} />} fullWidth>
                New Chat
            </Button>

            <Text size="xs" c="dimmed" mt="md">Chat History</Text>
            <ScrollArea style={{ flex: 1 }}>
                {mockChatHistory.map((chat) => (
                    <NavLink key={chat.id} href={`/dashboard/chat/${chat.id}`} label={chat.label} />
                ))}
            </ScrollArea>

            {/* ** CONDITIONAL UI FOR EXECUTIVES ** */}
            {isExecutive && (
                <>
                    <Title order={5} mt="xl">Admin Controls</Title>
                    <Text size="xs" c="dimmed">Document Management</Text>
                    <Button
                        leftSection={<IconUpload size={16} />}
                        variant="light"
                        fullWidth
                        onClick={openUploadModal}
                    >
                        Upload Documents
                    </Button>
                    <Button
                        leftSection={<IconTrash size={16} />}
                        variant="light"
                        color="red"
                        fullWidth
                    // TODO: Implement delete functionality
                    >
                        Delete Documents
                    </Button>
                </>
            )}

            <Modal opened={uploadModalOpened} onClose={closeUploadModal} title="Upload New Document" centered>
                <DocumentUploader />
            </Modal>
        </Stack>
    );
}