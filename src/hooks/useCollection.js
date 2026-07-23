import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';

export function useCollection(name, userId) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return undefined;
    const q = query(collection(db, name), where('ownerId', '==', userId));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error(`Failed to subscribe to ${name}:`, err);
        setLoading(false);
      },
    );
    return unsub;
  }, [name, userId]);

  if (!userId) return [[], false];
  return [docs, loading];
}
