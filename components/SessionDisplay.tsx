// components/SessionDisplay.tsx
"use client"

import ory from "@/lib/ory";
import { Button, Code, Group, Loader, Text } from "@mantine/core";
import { Session } from "@ory/client";
import { useRouter } from 'next/navigation';
import { useEffect, useState } from "react";

export default function SessionDisplay() {
    const [session, setSession] = useState<Session | null>(null)
    const [logoutUrl, setLogoutUrl] = useState<string>("")
    const [backendUser, setBackendUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter();
    useEffect(() => {
        const fetchSessionAndUserData = async () => {
            try {
                const { data: sessionData } = await ory.toSession();
                setSession(sessionData);

                // THIS IS THE KEY CHANGE
                // We now call our own Next.js API route proxy
                try {
                    const response = await fetch('/api/me'); // Call the local proxy
                    if (!response.ok) {
                        throw new Error(`Backend responded with status: ${response.status}`);
                    }
                    const userData = await response.json();
                    setBackendUser(userData);
                    if (userData && userData.level === null) {
                        router.push('/setlevel');
                        return;
                    }
                } catch (error) {
                    console.error("Error fetching from backend proxy:", error);
                }


                const { data: logoutData } = await ory.createBrowserLogoutFlow();
                setLogoutUrl(logoutData.logout_url);

            } catch (error) {
                console.log("No active session found.");
            } finally {
                setLoading(false);
            }
        };

        fetchSessionAndUserData();
    }, [router]);

    if (loading) {
        return <Loader />
    }
    if (session) {
        return (
            <Group>
                <Text>Welcome, {session.identity?.traits.email}</Text>
                {backendUser ? (
                    <Code block>{JSON.stringify(backendUser, null, 2)}</Code>
                ) : (
                    <Text c="dimmed" size="sm">Fetching user data from backend...</Text>
                )}
                <Button component="a" href={logoutUrl} variant="outline">
                    Logout
                </Button>
            </Group>
        )
    }
    return (
        <Group>
            <Button component="a" href="/login" variant="default">
                Sign In
            </Button>
            <Button component="a" href="/registration">
                Sign Up
            </Button>
        </Group>
    )
}