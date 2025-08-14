// app/page.tsx
"use client";

import ory from '@/lib/ory';
import { Container, Text, Title } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import classes from './page.module.css';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const checkForSessionAndRedirect = async () => {
      try {
        // Check if a session exists
        await ory.toSession();
        // If the above line does not throw an error, the user is logged in.
        // Immediately redirect them to the dashboard.
        router.replace('/dashboard');
      } catch {
        // An error means no session was found.
        // The user is logged out, so we do nothing and just show this page.
        console.log("User is not logged in, showing homepage.");
      }
    };

    checkForSessionAndRedirect();
  }, [router]);

  // This content will only be seen by logged-out users.
  return (
    <Container className={classes.root}>
      <Title className={classes.title}>
        Welcome to{' '}
        <Text component="span" variant="gradient" gradient={{ from: 'blue', to: 'cyan' }}>
          Synapse
        </Text>
      </Title>
      <Text className={classes.description} mt="xl">
        Your intelligent assistant for internal documentation. Please log in to continue.
      </Text>
    </Container>
  );
}