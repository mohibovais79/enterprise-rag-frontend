// components/DocumentUploader.tsx
"use client";

import { Alert, Button, Checkbox, FileInput, Group, MultiSelect, Select, Stack } from '@mantine/core';
import { IconAlertCircle, IconUpload } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

interface SelectData {
    value: string;
    label: string;
}
interface DocumentUploaderProps {
    onUploadSuccess: () => void;
}
export default function DocumentUploader({ onUploadSuccess }: DocumentUploaderProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isOrganizational, setIsOrganizational] = useState(false);
    const [requiredLevel, setRequiredLevel] = useState<string | null>('general');
    const [teamIds, setTeamIds] = useState<string[]>([]);
    const [userIds, setUserIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [teams, setTeams] = useState<SelectData[]>([]);
    const [users, setUsers] = useState<SelectData[]>([]);
    const [initialDataLoading, setInitialDataLoading] = useState(true);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // TODO: Create the /api/teams/all Next.js API route
                // For now, we will use mock data for teams.
                const mockTeams = [
                    { value: '1', label: 'Sales' },
                    { value: '2', label: 'Engineering' },
                    { value: '3', label: 'Marketing' },
                ];
                setTeams(mockTeams);

                // Fetch the list of all users from your backend
                // TODO: Create the /api/users/all Next.js API route proxy
                const usersResponse = await fetch('/api/users/all');
                if (!usersResponse.ok) {
                    throw new Error('Failed to fetch users.');
                }
                const usersData = await usersResponse.json();

                // Transform the data to match the format Mantine's MultiSelect needs
                const formattedUsers = usersData.map((user: { id: string; email: string }) => ({
                    value: user.id,
                    label: user.email,
                }));
                setUsers(formattedUsers);

            } catch (err: any) {
                setError('Could not load initial data. ' + err.message);
            } finally {
                setInitialDataLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    const handleUpload = async () => {
        if (!file) {
            setError('Please select a file to upload.');
            return;
        }
        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('filename', file.name);
        formData.append('is_organizational', String(isOrganizational));
        formData.append('required_level', requiredLevel || 'general');
        formData.append('team_ids_json', JSON.stringify(teamIds));
        formData.append('user_ids_json', JSON.stringify(userIds));

        try {
            // TODO: Create the /api/documents/upload Next.js API route
            const response = await fetch('/api/documents/upload', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error('Upload failed. Please check the console for details.');
            }

            console.log('Upload successful!');
            //show success alert
            onUploadSuccess();


            // You would typically close the modal and show a success notification here
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Stack>
            <FileInput
                label="Document File"
                placeholder="Select a document"
                value={file}
                onChange={setFile}
                required
                leftSection={<IconUpload size={16} />}
            />
            <Checkbox
                label="Make this document organizational"
                checked={isOrganizational}
                onChange={(event) => setIsOrganizational(event.currentTarget.checked)}
            />
            <Select
                label="Minimum Required Level"
                data={['general', 'manager', 'executive']}
                value={requiredLevel}
                onChange={setRequiredLevel}
                disabled={isOrganizational}
            />
            <MultiSelect
                label="Restrict to Teams"
                placeholder="Select teams"
                data={teams}
                value={teamIds}
                onChange={setTeamIds}
                disabled={isOrganizational}
            />
            <MultiSelect
                label="Restrict to Individual Users"
                placeholder="Select users"
                data={users}
                value={userIds}
                onChange={setUserIds}
                disabled={isOrganizational}
            />
            {error && <Alert color="red" title="Error" icon={<IconAlertCircle />}>{error}</Alert>}
            <Group justify="flex-end" mt="md">
                <Button onClick={handleUpload} loading={loading}>
                    Upload Document
                </Button>
            </Group>
        </Stack>
    );
}