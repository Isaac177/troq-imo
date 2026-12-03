import { useContext } from 'react';
import { MediaUrlContext } from './MediaUrlContext';

export const useMediaUrl = () => useContext(MediaUrlContext);
