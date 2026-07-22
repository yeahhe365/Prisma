import type { ComponentProps } from 'react';
import type { ChatSession } from '@/types';
import SessionRow from '@/components/sidebar/SessionRow';

type SessionRowsProps = Omit<ComponentProps<typeof SessionRow>, 'session'> & {
  sessions: ChatSession[];
};

const SessionRows = ({ sessions, ...rowProps }: SessionRowsProps) => (
  <div>
    {sessions.map((session) => (
      <SessionRow key={session.id} session={session} {...rowProps} />
    ))}
  </div>
);

export default SessionRows;
