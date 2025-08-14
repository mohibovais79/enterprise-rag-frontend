// app/dashboard/page.tsx
import ChatInterface from '@/components/ChatInterface';
import { Container } from '@mantine/core';

export default function DashboardPage() {
    return (
        // Set height to fill the available space within the AppShell
        <Container fluid style={{ height: 'calc(100vh - 60px - (2 * var(--mantine-spacing-md)))' }}>
            <ChatInterface />
        </Container>
    );
}