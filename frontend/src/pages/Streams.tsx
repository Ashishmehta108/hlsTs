import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStreams, createStream, deleteStream } from '../api';

export default function Streams() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [userId, setUserId] = useState('');

  const { data: streams, isLoading } = useQuery({ queryKey: ['streams'], queryFn: getStreams });

  const createMutation = useMutation({
    mutationFn: createStream,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['streams'] });
      setTitle('');
      setUserId('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStream,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['streams'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ title, userId: Number(userId) });
  };

  if (isLoading) return <div>Loading streams...</div>;

  return (
    <div>
      <h2>Streams</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Stream Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
        />
        <button type="submit" disabled={createMutation.isPending}>Create Stream</button>
      </form>

      <ul>
        {streams?.map((s: any) => (
          <li key={s.id}>
            <strong>{s.title}</strong> - Stream Key: {s.streamKey} (Live: {s.isLive ? 'Yes' : 'No'})
            <button onClick={() => deleteMutation.mutate(s.id)} disabled={deleteMutation.isPending}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
