// components/SessionDisplay.tsx
"use client"

import apiClient from "@/lib/api";
import ory from "@/lib/ory";
import { Button, Code, Group, Loader, Text } from "@mantine/core";
import { Session } from "@ory/client";
import { useEffect, useState } from "react";

export default function SessionDisplay() {
    const [session, setSession] = useState<Session | null>(null)
    const [logoutUrl, setLogoutUrl] = useState<string>("")
    const [backendUser, setBackendUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchSessionAndUserData = async () => {
            try {
                const { data: sessionData } = await ory.toSession()
                setSession(sessionData)

                // THIS IS THE KEY CHANGE
                // We add the session token to the Authorization header for our API call
                try {
                    const { data: userData } = await apiClient.get('/users/me', {
                        headers: {
                            Authorization: `Bearer ${sessionData.token}`
                        }
                    })
                    setBackendUser(userData)
                } catch (error) {
                    console.error("Error fetching from backend:", error)
                }

                const { data: logoutData } = await ory.createBrowserLogoutFlow()
                setLogoutUrl(logoutData.logout_url)

            } catch (error) {
                console.log("No session found, user is logged out.")
            } finally {
                setLoading(false)
            }
        }

        fetchSessionAndUserData()
    }, [])

    // ... (rest of the component is the same)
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