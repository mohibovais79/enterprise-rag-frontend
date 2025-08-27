// components/Sidebar.tsx
"use client";

import { Button, Center, Loader, Modal, NavLink, ScrollArea, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconPlus, IconTrash, IconUpload } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DocumentDeleter from './DocumentDeleter';
import DocumentUploader from './DocumentUploader';


interface ConversationHistory {
    conversation_id: number;
    title: string;
}

export default function Sidebar() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [chatHistory, setChatHistory] = useState<ConversationHistory[]>([]);

    const [uploadModalOpened, { open: openUploadModal, close: closeUploadModal }] = useDisclosure(false);
    const [deleteModalOpened, { open: openDeleteModal, close: closeDeleteModal }] = useDisclosure(false);
    const router = useRouter();

    // Fetch the current user's data to check their level
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [userResponse, historyResponse] = await Promise.all([
                    fetch('/api/me'),
                    fetch('/api/conversations')
                ]);

                if (userResponse.ok) {
                    const userData = await userResponse.json();
                    setUser(userData);
                }

                if (historyResponse.ok) {
                    const historyData = await historyResponse.json();
                    setChatHistory(historyData);
                }

            } catch (error) {
                console.error("Failed to fetch sidebar data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);
    const handleUploadSuccess = () => {
        closeUploadModal();
        notifications.show({
            title: 'Upload Complete',
            message: 'Your document has been successfully uploaded and is being processed.',
            color: 'teal',
            icon: <IconCheck size={18} />,
        });;
    };
    const handleNewChat = async () => {
        try {
            const response = await fetch('/api/conversations', {
                method: 'POST',
            });
            if (!response.ok) {
                throw new Error('Failed to create new chat.');
            }
            const newConversation = await response.json();
            router.push(`/dashboard/chat/${newConversation.conversation_id}`);
        } catch (error) {
            console.error("Error creating new chat:", error);
            // You could show an error notification here
        }
    };


    const isExecutive = user?.level === 'executive';

    if (loading) {
        return <Center><Loader /></Center>;
    }

    return (
        <Stack style={{ height: '100%' }}>
            <Button
                leftSection={<IconPlus size={16} />}
                fullWidth
                onClick={handleNewChat}
            >
                New Chat
            </Button>

            <Text size="xs" c="dimmed" mt="md">Chat History</Text>
            <ScrollArea style={{ flex: 1 }}>
                {/* ** Use the real chat history data ** */}
                {chatHistory.length > 0 ? (
                    chatHistory.map((chat) => (
                        <NavLink
                            key={chat.conversation_id}
                            href={`/dashboard/chat/${chat.conversation_id}`}
                            label={chat.title}
                        />
                    ))
                ) : (
                    <Text size="sm" c="dimmed" ta="center" mt="md">No chats yet.</Text>
                )}
            </ScrollArea>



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
                        onClick={openDeleteModal}
                    >
                        Delete Documents
                    </Button>
                </>
            )
            }

            <Modal opened={uploadModalOpened} onClose={closeUploadModal} title="Upload New Document" centered>
                <DocumentUploader onUploadSuccess={handleUploadSuccess} />
            </Modal>
            <Modal opened={deleteModalOpened} onClose={closeDeleteModal} title="Delete Documents" centered size="lg">
                <DocumentDeleter />
            </Modal>


        </Stack >
    );
}