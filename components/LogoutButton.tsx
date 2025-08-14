// components/LogoutButton.tsx
"use client";

import ory from '@/lib/ory';
import { Button } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

export default function LogoutButton() {
    const [logoutUrl, setLogoutUrl] = useState<string>('');

    useEffect(() => {
        // This fetches the secure logout URL from Ory when the component loads.
        ory.createBrowserLogoutFlow().then(({ data }) => {
            setLogoutUrl(data.logout_url);
        });
    }, []);

    return (
        <Button
            component="a"
            href={logoutUrl}
            variant="light"
            color="red"
            leftSection={<IconLogout size={16} />}
        >
            Logout
        </Button>
    );
}