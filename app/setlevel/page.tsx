"use client"

import { Alert, Button, Container, Group, Paper, Select, Text, Title } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SetupPage() {
    const [level, setLevel] = useState<string | null>(null);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!level) {
            setError('Please select a level.');
            return;
        }
        setLoading(true);
        setError('');

        try {
            // We will create this API route next
            const response = await fetch('/api/set-level', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ level }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to set level.');
            }

            // On success, redirect to the homepage
            router.push('/');
            router.refresh(); // Forces a refresh to get new user data
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container size={420} my={40}>
            <Title ta="center">Complete Your Profile</Title>
            <Text ta="center" c="dimmed" mt={5}>Please select your role to continue.</Text>
            <Paper withBorder shadow="md" p={30} mt={30} radius="md" component="form" onSubmit={handleSubmit}>
                <Select
                    label="Your Level"
                    placeholder="Choose one"
                    data={['general', 'manager', 'executive']}
                    value={level}
                    onChange={setLevel}
                    required
                />
                {error && <Alert color="red" title="Error" mt="md">{error}</Alert>}
                <Group justify="flex-end" mt="md">
                    <Button type="submit" loading={loading}>Save and Continue</Button>
                </Group>
            </Paper>
        </Container>
    );
}