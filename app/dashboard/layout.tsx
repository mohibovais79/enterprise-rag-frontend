// app/dashboard/layout.tsx
"use client";

import LogoutButton from '@/components/LogoutButton';
import Sidebar from '@/components/Sidebar';
import { AppShell, Burger, Group, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // 'mobileOpened' is for the burger menu on small screens
    const [mobileOpened, { toggle: toggleMobile }] = useDisclosure();
    // 'desktopOpened' is for the collapse button on larger screens
    const [desktopOpened, { toggle: toggleDesktop }] = useDisclosure(true);

    return (
        <AppShell
            header={{ height: 60 }}
            navbar={{
                width: 300,
                breakpoint: 'sm',
                // This controls the collapsed state for both mobile and desktop
                collapsed: { mobile: !mobileOpened, desktop: !desktopOpened },
            }}
            padding="md"
        >
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group>
                        {/* Burger for mobile */}
                        <Burger opened={mobileOpened} onClick={toggleMobile} hiddenFrom="sm" size="sm" />
                        {/* Burger for desktop (the collapse button) */}
                        <Burger opened={desktopOpened} onClick={toggleDesktop} visibleFrom="sm" size="sm" />
                        <Title order={4}>Synapse</Title>
                    </Group>

                    {/* Use the correct LogoutButton component here */}
                    <LogoutButton />

                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md">
                <Sidebar />
            </AppShell.Navbar>

            <AppShell.Main>{children}</AppShell.Main>
        </AppShell>
    );
}
