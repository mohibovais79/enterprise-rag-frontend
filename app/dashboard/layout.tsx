// app/dashboard/layout.tsx
"use client";

import LogoutButton from '@/components/LogoutButton';
import Sidebar from '@/components/Sidebar';
import { ActionIcon, AppShell, Group, Title } from '@mantine/core';

import { useDisclosure } from '@mantine/hooks';
import { IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand } from '@tabler/icons-react';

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

                        {/* THIS IS THE NEW BUTTON FOR DESKTOP */}
                        <ActionIcon onClick={toggleDesktop} variant="default" size="lg" visibleFrom="sm">
                            {desktopOpened ? <IconLayoutSidebarLeftCollapse /> : <IconLayoutSidebarLeftExpand />}
                        </ActionIcon>

                        <Title order={4}>Synapse</Title>
                    </Group>

                     <Group justify="flex-end" mb="xs">
                <LogoutButton />
            </Group>
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md">
                <Sidebar />
            </AppShell.Navbar>

            <AppShell.Main>{children}</AppShell.Main>
        </AppShell>
    );
}
