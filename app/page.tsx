// app/page.tsx

import SessionDisplay from '@/components/SessionDisplay'; // Import the new component
import { Container, Group, Text, Title } from '@mantine/core';
import classes from './page.module.css';

export default function HomePage() {
  return (
    <Container className={classes.root}>
      <Title className={classes.title}>
        Welcome to{' '}
        <Text component="span" variant="gradient" gradient={{ from: 'blue', to: 'cyan' }}>
          Synapse
        </Text>
      </Title>

      <Text className={classes.description} mt="xl">
        Your intelligent assistant for internal documentation.
      </Text>

      {/* This is the part that was missing. It displays the user's session. */}
      <Group mt="xl" justify="center">
        <SessionDisplay />
      </Group>
    </Container>
  );
}