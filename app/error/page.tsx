// app/error/page.tsx
"use client"

import ory from "@/lib/ory"
import { Alert, Code, Container, Paper, Text, Title } from "@mantine/core"
import { IconAlertCircle } from "@tabler/icons-react"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

export default function ErrorPage() {
    const [error, setError] = useState<any>(null)
    const searchParams = useSearchParams()

    useEffect(() => {
        const errorId = searchParams.get("id")
        if (errorId) {
            ory
                .getFlowError({ id: errorId })
                .then(({ data }) => {
                    setError(data)
                })
                .catch(err => {
                    console.error("Error fetching flow error:", err)
                })
        }
    }, [searchParams])

    return (
        <Container size={600} my={40}>
            <Title ta="center" c="red">An Error Occurred</Title>
            <Paper withBorder shadow="md" p={30} mt={30} radius="md">
                <Text mb="md">There was an issue with your request. Here are the details:</Text>
                {error ? (
                    <Alert icon={<IconAlertCircle size="1rem" />} title="Error Details" color="red">
                        <Code block>{JSON.stringify(error, null, 2)}</Code>
                    </Alert>
                ) : (
                    <Text>Loading error details...</Text>
                )}
            </Paper>
        </Container>
    )
}