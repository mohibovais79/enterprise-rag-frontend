"use client"

import ory from "@/lib/ory"
import { Button, Group, Text } from "@mantine/core"
import { Session } from "@ory/client"
import { useEffect, useState } from "react"

export default function SessionDisplay() {
    const [session, setSession] = useState<Session | null>(null)
    const [logoutUrl, setLogoutUrl] = useState<string>("")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Check for a session
        ory
            .toSession()
            .then(({ data }) => {
                setSession(data)
                // Get the logout URL
                return ory.createBrowserLogoutFlow()
            })
            .then(({ data }) => {
                setLogoutUrl(data.logout_url)
            })
            .catch(() => {
                // No session found, do nothing
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    if (loading) {
        return <Text>Loading...</Text>
    }

    if (session) {
        // User is logged in
        return (
            <Group>
                <Text>Welcome, {session.identity?.traits.email}</Text>
                <Button component="a" href={logoutUrl} variant="outline">
                    Logout
                </Button>
            </Group>
        )
    }

    // User is not logged in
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