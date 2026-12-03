import { useCallback, useEffect, useState } from 'react';
import { launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from 'expo-image-picker';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { createAssistantTask, getAssistantStatus } from '@/services/host/assistant.api';
import { preparePhoto, type PreparedPhoto } from '@/utils/host/preparePhoto';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';

const maxPhotos = 6;
const exampleKeys = ['examples.one', 'examples.two', 'examples.three', 'examples.four'];
const rotateMs = 4500;

type Options = { ownerId: string; locked: boolean; onLocked: () => void; onCreated: (taskId: string) => void };

export const useAssistantComposer = ({ ownerId, locked, onLocked, onCreated }: Options) => {
  const { client } = useSession();
  const assistant = useAssistantCopy();
  const { copy } = assistant;
  const [request, setRequest] = useState('');
  const [photos, setPhotos] = useState<PreparedPhoto[]>([]);
  const [allowSubmit, setAllowSubmit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(true);
  const [exampleIndex, setExampleIndex] = useState(0);

  useEffect(() => {
    let live = true;
    void getAssistantStatus(client)
      .then((value) => {
        if (live) setConfigured(value);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client]);

  useEffect(() => {
    if (request) return;
    const timer = setInterval(() => setExampleIndex((value) => (value + 1) % exampleKeys.length), rotateMs);
    return () => clearInterval(timer);
  }, [request]);

  const addAssets = useCallback(
    async (assets: { uri: string; width: number; height: number }[]) => {
      try {
        const prepared = await Promise.all(assets.slice(0, maxPhotos).map((asset, index) => preparePhoto(asset, index)));
        setPhotos((current) => [...current, ...prepared].slice(0, maxPhotos));
      } catch {
        setError(assistant.error('AGENT_ATTACHMENT_INVALID'));
      }
    },
    [assistant],
  );

  const pickFromLibrary = useCallback(async () => {
    const room = Math.max(1, maxPhotos - photos.length);
    const result = await launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: room, quality: 1 });
    if (!result.canceled) await addAssets(result.assets);
  }, [addAssets, photos.length]);

  const takePhoto = useCallback(async () => {
    const permission = await requestCameraPermissionsAsync();
    if (!permission.granted) return;
    const result = await launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
    if (!result.canceled) await addAssets(result.assets);
  }, [addAssets]);

  const canSend = configured && !busy && (request.trim() !== '' || photos.length > 0);

  const send = useCallback(async () => {
    if (!canSend) return;
    if (locked) {
      onLocked();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const attachments = photos.map(({ fileName, mimeType, contentBase64 }) => ({ fileName, mimeType, contentBase64 }));
      const result = await createAssistantTask(client, { ownerId, request: request.trim(), locale: assistant.language, allowSubmit, attachments });
      if (!result.data) {
        setError(assistant.error(result.error));
        void haptic.failure();
        return;
      }
      setRequest('');
      setPhotos([]);
      onCreated(result.data.id);
    } catch {
      setError(assistant.error(null));
    } finally {
      setBusy(false);
    }
  }, [canSend, locked, onLocked, photos, client, ownerId, request, assistant, allowSubmit, onCreated]);

  return {
    request,
    setRequest,
    photos,
    allowSubmit,
    toggleSubmit: () => setAllowSubmit((value) => !value),
    busy,
    error,
    configured,
    canSend,
    send,
    pickFromLibrary,
    takePhoto,
    removePhoto: (index: number) => setPhotos((current) => current.filter((_, position) => position !== index)),
    canAttach: photos.length < maxPhotos,
    labels: {
      placeholder: copy(exampleKeys[exampleIndex] ?? 'examples.one'),
      send: copy('send'),
      attach: copy('attachPhotos'),
      remove: copy('removeFile'),
      allowSubmit: copy('allowSubmit'),
      notConfigured: copy('notConfigured'),
      composer: copy('composerLabel'),
    },
  };
};

export type AssistantComposerView = ReturnType<typeof useAssistantComposer>;
