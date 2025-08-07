// src/app/login/page.tsx
"use client"

import ory from "@/lib/ory"
import {
    Alert,
    Anchor,
    Button,
    Container,
    Divider,
    LoadingOverlay,
    Paper,
    PasswordInput,
    Text,
    TextInput,
    Title
} from "@mantine/core"
import { LoginFlow, UiNode, UiNodeInputAttributes } from "@ory/client"; // <-- Import LoginFlow for better typing
import { IconAlertCircle } from "@tabler/icons-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

// This is a helper function to render the Ory form nodes
function OryFormNode({ node }: { node: UiNode }) {
    const attributes = node.attributes as UiNodeInputAttributes
    const nodeType = attributes.type

    if (nodeType === "submit") {
        // Render a button for the social login (e.g., Google)
        if (attributes.name === "provider") {
            return (
                <Button
                    component="a"
                    // The 'onclick' attribute is an old pattern. Use 'value' for the form action.
                    // This is a more robust way to handle the form submission.
                    onClick={(e) => {
                        e.preventDefault()
                        const form = e.currentTarget.closest('form')
                        if (form) {
                            ; (form.elements.namedItem('provider') as HTMLInputElement).value = attributes.value
                            form.submit()
                        }
                    }}
                    fullWidth
                    variant="default"
                    mt="md"
                >
                    Sign in with Google
                </Button>
            )
        }
        // Render a standard submit button for the email/password form
        return <Button type={nodeType} name={attributes.name} value={attributes.value || ''} fullWidth mt="xl">{node.meta.label?.text}</Button>
    }

    if (nodeType === 'password') {
        return <PasswordInput label={node.meta.label?.text} name={attributes.name} required={attributes.required} mt="md" />
    }

    // Render a standard text input (for email)
    return <TextInput label={node.meta.label?.text} type={nodeType} name={attributes.name} required={attributes.required} />
}

export default function LoginPage() {
    const [flow, setFlow] = useState<LoginFlow | null>(null) // <-- Use LoginFlow type

    // ADD THIS STATE: This state is used to ensure the component only renders the form on the client side.
    const [isMounted, setIsMounted] = useState(false)

    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        // This effect now runs only once on the client after the component mounts
        setIsMounted(true)
    }, [])


    useEffect(() => {
        // If the component is not mounted yet, we don't want to fetch the flow
        if (!isMounted) {
            return
        }

        const flowId = searchParams.get("flow")
        const returnTo = searchParams.get("return_to")

        if (flowId) {
            ory
                .getLoginFlow({ id: flowId })
                .then(({ data }) => setFlow(data))
                .catch(err => console.error(err))
        } else {
            ory
                .createBrowserLoginFlow({ returnTo: returnTo || undefined })
                .then(({ data }) => setFlow(data))
                .catch(err => {
                    if (err.response?.status === 400 && err.response?.data?.redirect_browser_to) {
                        window.location.href = err.response.data.redirect_browser_to
                    } else {
                        console.error(err)
                    }
                })
        }
        // We add 'isMounted' to the dependency array
    }, [router, searchParams, isMounted])

    // If the component is not mounted or the flow is not ready, show a loading overlay
    if (!isMounted || !flow) {
        return <LoadingOverlay visible={true} />
    }

    const { ui } = flow
    const messages = ui.messages || []

    const passwordNodes = ui.nodes.filter(node => node.group === "password")
    const oidcNodes = ui.nodes.filter(node => node.group === "oidc")

    return (
        <Container size={420} my={40}>
            <Title ta="center">Welcome back!</Title>
            <Text c="dimmed" size="sm" ta="center" mt={5}>
                Do not have an account yet?{' '}
                <Anchor size="sm" component="a" href="/registration">
                    Create account
                </Anchor>
            </Text>

            <Paper withBorder shadow="md" p={30} mt={30} radius="md">
                {messages.length > 0 && (
                    <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
                        {messages.map((msg, idx) => <Text key={idx}>{msg.text}</Text>)}
                    </Alert>
                )}

                <form action={ui.action} method={ui.method}>
                    {/* Add the provider hidden input field */}
                    <input type="hidden" name="provider" value="" />

                    {oidcNodes.map((node, index) => (
                        <OryFormNode key={index} node={node} />
                    ))}

                    {(oidcNodes.length > 0 && passwordNodes.length > 0) && (
                        <Divider label="Or continue with email" labelPosition="center" my="lg" />
                    )}

                    {passwordNodes.map((node, index) => (
                        <OryFormNode key={index} node={node} />
                    ))}
                </form>

            </Paper>
        </Container>
    )
}