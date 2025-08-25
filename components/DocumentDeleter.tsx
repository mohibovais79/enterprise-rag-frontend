// components/DocumentDeleter.tsx
"use client";

import { Alert, Button, Center, Checkbox, Group, Loader, ScrollArea, Stack, Text } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconCheck } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

interface Document {
    id: number;
    filename: string;
}



export default function DocumentDeleter() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDocuments = async () => {
        setLoading(true);
        setError('');
        try {
            // We will create this API route next
            const response = await fetch('/api/documents/list');
            if (!response.ok) {
                if (response.status === 404) {
                    setDocuments([]); // No documents found, which is not an error
                    return;
                }
                throw new Error('Failed to fetch documents.');
            }
            const data = await response.json();
            setDocuments(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const handleDelete = async () => {
        if (selectedDocs.length === 0) {
            setError('Please select at least one document to delete.');
            return;
        }
        setLoading(true);
        setError('');
        const deletedCount = selectedDocs.length;

        try {
            // Delete each selected document one by one
            for (const docId of selectedDocs) {
                // We will create this dynamic API route next
                const response = await fetch(`/api/documents/${docId}`, {
                    method: 'DELETE',
                });
                if (!response.ok) {
                    throw new Error(`Failed to delete document with ID ${docId}.`);
                }
            }
            notifications.show({
                title: 'Deletion Successful',
                message: `${deletedCount} document(s) have been deleted.`,
                color: 'teal',
                icon: <IconCheck size={18} />,
            }); setSelectedDocs([]);
            await fetchDocuments();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckboxChange = (docId: number, checked: boolean) => {
        if (checked) {
            setSelectedDocs(prev => [...prev, docId]);
        } else {
            setSelectedDocs(prev => prev.filter(id => id !== docId));
        }
    };

    if (loading && documents.length === 0) {
        return <Center><Loader /></Center>;
    }

    return (
        <Stack>
            {documents.length > 0 ? (
                <ScrollArea style={{ height: 300 }}>
                    <Stack>
                        {documents.map(doc => (
                            <Checkbox
                                key={doc.id}
                                label={doc.filename}
                                checked={selectedDocs.includes(doc.id)}
                                onChange={(event) => handleCheckboxChange(doc.id, event.currentTarget.checked)}
                            />
                        ))}
                    </Stack>
                </ScrollArea>
            ) : (
                <Text c="dimmed">No documents available to delete.</Text>
            )}

            {error && <Alert color="red" title="Error" icon={<IconAlertCircle />}>{error}</Alert>}

            <Group justify="flex-end" mt="md">
                <Button color="red" onClick={handleDelete} loading={loading} disabled={selectedDocs.length === 0}>
                    Delete Selected ({selectedDocs.length})

                </Button>
            </Group>
        </Stack>
    );
}