// app/registration/page.tsx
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
import { RegistrationFlow, UiNode, UiNodeInputAttributes } from "@ory/client"
import { IconAlertCircle } from "@tabler/icons-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

// CORRECTED helper function
function OryFormNode({ node }: { node: UiNode }) {
    const attributes = node.attributes as UiNodeInputAttributes
    const nodeType = attributes.type

    if (nodeType === "submit") {
        if (attributes.name === "provider") {
            return (
                <Button
                    onClick={(e) => {
                        e.preventDefault()
                        const form = e.currentTarget.closest('form')
                        if (form) {
                            (form.elements.namedItem('provider') as HTMLInputElement).value = attributes.value;
                            form.submit()
                        }
                    }}
                    fullWidth
                    variant="default"
                    mt="md"
                >
                    Sign up with Google
                </Button>
            )
        }
        return <Button type={nodeType} name={attributes.name} value={attributes.value || ''} fullWidth mt="xl">{node.meta.label?.text}</Button>
    }

    if (nodeType === 'password') {
        return <PasswordInput label={node.meta.label?.text} name={attributes.name} required={attributes.required} mt="md" />
    }

    return <TextInput label={node.meta.label?.text} type={nodeType} name={attributes.name} required={attributes.required} />
}


export default function RegistrationPage() {
    const [flow, setFlow] = useState<RegistrationFlow | null>(null)
    const [isMounted, setIsMounted] = useState(false) // For fixing hydration errors
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        setIsMounted(true)
    }, [])

    useEffect(() => {
        if (!isMounted) {
            return
        }

        const flowId = searchParams.get("flow")
        const returnTo = searchParams.get("return_to")

        if (flowId) {
            ory
                .getRegistrationFlow({ id: flowId })
                .then(({ data }) => setFlow(data))
                .catch(err => console.error(err))
        } else {
            ory
                .createBrowserRegistrationFlow({ returnTo: returnTo || undefined })
                .then(({ data }) => setFlow(data))
                .catch(err => {
                    if (err.response?.status === 400 && err.response?.data?.redirect_browser_to) {
                        window.location.href = err.response.data.redirect_browser_to
                    } else {
                        console.error(err)
                    }
                })
        }
    }, [router, searchParams, isMounted])

    if (!isMounted || !flow) {
        return <LoadingOverlay visible={true} />
    }

    const { ui } = flow
    const messages = ui.messages || []

    const passwordNodes = ui.nodes.filter(node => node.group === "password")
    const oidcNodes = ui.nodes.filter(node => node.group === "oidc")
    const traitNodes = ui.nodes.filter(node => node.group === "default" || node.group === "traits")

    return (
        <Container size={420} my={40}>
            <Title ta="center">Create an account</Title>
            <Text c="dimmed" size="sm" ta="center" mt={5}>
                Already have an account?{' '}
                <Anchor size="sm" component="a" href="/login">
                    Sign in
                </Anchor>
            </Text>

            <Paper withBorder shadow="md" p={30} mt={30} radius="md">
                {messages.length > 0 && (
                    <Alert icon={<IconAlertCircle size="1rem" />} title="Error!" color="red" mb="md">
                        {messages.map((msg, idx) => <Text key={idx}>{msg.text}</Text>)}
                    </Alert>
                )}

                {/* The form now wraps EVERYTHING */}
                <form action={ui.action} method={ui.method}>
                    {/* Required hidden input for the provider */}
                    <input type="hidden" name="provider" value="" />

                    {oidcNodes.map((node, index) => (
                        <OryFormNode key={index} node={node} />
                    ))}

                    {(oidcNodes.length > 0 && (passwordNodes.length > 0 || traitNodes.length > 0)) && (
                        <Divider label="Or sign up with email" labelPosition="center" my="lg" />
                    )}

                    {traitNodes.map((node, index) => (
                        <OryFormNode key={index} node={node} />
                    ))}
                    {passwordNodes.map((node, index) => (
                        <OryFormNode key={index} node={node} />
                    ))}
                </form>

            </Paper>
        </Container>
    )
}