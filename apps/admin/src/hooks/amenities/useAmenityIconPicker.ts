import { useState } from 'react';
import { amenityIconNames } from './amenityIcons';

export const useAmenityIconPicker = () => {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  return {
    query,
    setQuery,
    names: needle ? amenityIconNames.filter((name) => name.toLowerCase().includes(needle)) : amenityIconNames,
  };
};
