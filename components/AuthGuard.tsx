// components/AuthGuard.tsx
"use client";

import ory from '@/lib/ory';
import { Center, Loader } from '@mantine/core';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const checkSessionAndRedirect = async () => {
            const publicPaths = ['/login', '/registration', '/setup', '/error'];
            
            try {
                // Check for an Ory session
                await ory.toSession();

                // --- LOGIC FOR LOGGED-IN USERS ---

                // 1. If a logged-in user is on a public page, redirect to dashboard
                if (publicPaths.includes(pathname)) {
                    router.replace('/dashboard');
                    return;
                }

                // 2. Fetch user data to check their level
                const response = await fetch('/api/me');
                if (!response.ok) {
                    throw new Error('Failed to fetch user data');
                }
                const userData = await response.json();

                // 3. If user's level is null, redirect to setup page
                if (userData && userData.level === null) {
                    router.replace('/setlevel');
                    return;
                }
                
                // 4. If a logged-in user is on the homepage, redirect to dashboard
                if (pathname === '/') {
                    router.replace('/dashboard');
                    return;
                }

                // If none of the above, the user is logged in, configured, and on a protected page.
                setLoading(false);

            } catch (error) {
                // --- LOGIC FOR LOGGED-OUT USERS ---
                
                // If a logged-out user tries to access a protected page, redirect to login
                if (!publicPaths.includes(pathname)) {
                    console.log('No session, redirecting to login.');
                    router.replace('/login');
                } else {
                    // If they are already on a public page, just show it
                    setLoading(false);
                }
            }
        };

        checkSessionAndRedirect();
    }, [pathname, router]);

    if (loading) {
        return (
            <Center style={{ height: '100vh' }}>
                <Loader size="xl" />
            </Center>
        );
    }

    return <>{children}</>;
}