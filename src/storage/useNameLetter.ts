import { useEffect, useState } from 'react';
import { nameLetter } from '../domain/letter';
import { deviceStore } from './nameClip';
import { watchName } from './profile';

/** Çocuğun adının ilk harfi (F8-E); ad burada tutulmaz. */
export function useNameLetter() {
  const [letter, setLetter] = useState<string | null>(null);
  const [nameLoaded, setNameLoaded] = useState(false);
  useEffect(
    () =>
      watchName(deviceStore, (name) => {
        setLetter(nameLetter(name));
        setNameLoaded(true);
      }),
    [],
  );
  return { letter, nameLoaded };
}
